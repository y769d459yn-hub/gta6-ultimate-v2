// Fonction Supabase « apple » : révocation de « Se connecter avec Apple » à la suppression du compte.
// - action « enregistrer » (juste après la connexion) : échange le code d'autorisation contre un jeton
//   de rafraîchissement Apple, après avoir vérifié qu'il appartient bien à l'utilisateur connecté ;
// - action « revoquer » (juste avant la suppression du compte) : révoque ce jeton chez Apple ; le jeton
//   n'est effacé qu'une fois la révocation confirmée par Apple (sinon il reste pour une nouvelle tentative).
// Session : vérifiée ici auprès de Supabase Auth (compatible avec les clés de signature asymétriques) ;
// déployer avec « Verify JWT » désactivé.
// Secrets à créer dans Supabase (Edge Functions → Secrets), jamais dans le dépôt :
//   APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_KEY_P8 (clé « Sign in with Apple »), APPLE_CLIENT_ID = fr.gta6facile.app
import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};
const rep = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES });
const b64url = (b: Uint8Array | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const CLIENT_ID = () => Deno.env.get('APPLE_CLIENT_ID') ?? '';

// clés de service possibles : nouvelle clé secrète (sb_secret_…) d'abord, puis clé historique
// (désactivée sur les projets qui n'utilisent plus les anciennes clés : on essaie alors la suivante)
function clesService(): string[] {
  const l: unknown[] = [];
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); l.push(k.default, ...Object.values(k)); } catch { /* absent */ }
  l.push(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  return [...new Set(l.filter((v) => typeof v === 'string' && v))] as string[];
}
// journal de diagnostic (Supabase → Edge Functions → apple → Logs) : étape et codes d'erreur seulement, jamais de jeton
const journal = (etape: string, info: unknown = '') => console.error(`apple: ${etape} ${String(info).slice(0, 200)}`);

// secret client Apple : jeton JWT ES256 signé avec la clé .p8 (valable 5 minutes)
async function secretClient(): Promise<string> {
  const pem = (Deno.env.get('APPLE_KEY_P8') ?? '').replace(/-----[^-]+-----|\s/g, '');
  const cle = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = Math.floor(Date.now() / 1000);
  const tete = b64url(JSON.stringify({ alg: 'ES256', kid: Deno.env.get('APPLE_KEY_ID') }));
  const corps = b64url(JSON.stringify({ iss: Deno.env.get('APPLE_TEAM_ID'), iat: t, exp: t + 300, aud: 'https://appleid.apple.com', sub: CLIENT_ID() }));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, new TextEncoder().encode(`${tete}.${corps}`)));
  return `${tete}.${corps}.${b64url(sig)}`;
}

async function apple(chemin: string, champs: Record<string, string>) {
  return fetch('https://appleid.apple.com/auth/' + chemin, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID(), client_secret: await secretClient(), ...champs }),
  });
}

// révocation chez Apple : 3 essais si le réseau ou Apple est momentanément indisponible ; true seulement si Apple confirme (200)
async function revoquerChezApple(jeton: string): Promise<{ ok: boolean; detail: string }> {
  let detail = '';
  try { await secretClient(); } catch (e) { // configuration (clé .p8 mal copiée) : inutile de réessayer
    journal('clé Apple illisible', (e as Error)?.message ?? e);
    return { ok: false, detail: 'clé Apple (.p8) illisible : ' + String((e as Error)?.message ?? e).slice(0, 80) };
  }
  for (let essai = 0; essai < 3; essai++) {
    if (essai) await new Promise((r) => setTimeout(r, 500 * essai));
    try {
      const r = await apple('revoke', { token: jeton, token_type_hint: 'refresh_token' });
      if (r.ok) return { ok: true, detail: '' };
      detail = `Apple ${r.status} ${(await r.text().catch(() => '')).replace(/[A-Za-z0-9_.-]{40,}/g, '…').slice(0, 200)}`;
      journal('révocation refusée', detail);
      if (r.status < 500 && r.status !== 429) break; // refus définitif (configuration) : inutile d'insister
    } catch (e) { detail = 'réseau : ' + String((e as Error)?.message ?? e).slice(0, 200); journal('révocation', detail); }
  }
  return { ok: false, detail };
}

// contenu d'un jeton d'identité reçu directement d'Apple (connexion TLS vers appleid.apple.com)
function contenuJeton(jwt: unknown): Record<string, unknown> | null {
  if (typeof jwt !== 'string' || jwt.split('.').length !== 3) return null;
  try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
}

// échange d'un code d'autorisation Apple contre un jeton de rafraîchissement, réservé à l'identité Apple de l'utilisateur
async function echanger(code: unknown, idApple: string[]): Promise<{ jeton?: string; statut?: number; erreur?: string }> {
  if (typeof code !== 'string' || !code || code.length > 500) return { statut: 400, erreur: 'code invalide' };
  if (!idApple.length) return { statut: 403, erreur: 'compte non lié à Apple' };
  const r = await apple('token', { grant_type: 'authorization_code', code });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token) { journal('échange refusé', `Apple ${r.status} ${j.error ?? ''}`); return { statut: 400, erreur: 'échange refusé par Apple' }; }
  const c = contenuJeton(j.id_token);
  const conforme = !!c && c.iss === 'https://appleid.apple.com' && c.aud === CLIENT_ID() && typeof c.sub === 'string' && idApple.includes(c.sub);
  if (!conforme) {
    await revoquerChezApple(j.refresh_token); // accès obtenu pour une autre identité : on ne le garde pas
    journal('code d\'une autre identité');
    return { statut: 403, erreur: 'code Apple d\'une autre identité' };
  }
  return { jeton: j.refresh_token };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: ENTETES });
  if (req.method !== 'POST') return rep({ ok: false, erreur: 'méthode' }, 405);
  const cles = clesService();
  if (!Deno.env.get('SUPABASE_URL') || !cles.length) { journal('configuration Supabase incomplète'); return rep({ ok: false, etape: 'configuration', erreur: 'configuration Supabase incomplète' }, 500); }
  if (!CLIENT_ID() || !Deno.env.get('APPLE_TEAM_ID') || !Deno.env.get('APPLE_KEY_ID') || !Deno.env.get('APPLE_KEY_P8')) { journal('secrets Apple manquants'); return rep({ ok: false, etape: 'configuration', erreur: 'secrets Apple manquants' }, 500); }

  // utilisateur connecté : jeton de session vérifié par Supabase Auth (signature, expiration, session active),
  // avec la première clé de service acceptée par le projet
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return rep({ ok: false, etape: 'session', erreur: 'non connecté' }, 401);
  let admin = null as SupabaseClient | null;
  let utilisateur = null as User | null;
  let motifSession = '';
  for (const cle of cles) {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, cle, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client.auth.getUser(jwt);
    if (!error && data?.user) { admin = client; utilisateur = data.user; break; }
    motifSession = `${error?.status ?? ''} ${error?.message ?? 'utilisateur absent'}`;
    if (error?.status !== 401 && error?.status !== 403) break; // jeton de session refusé pour une autre raison : inutile d'essayer une autre clé
  }
  if (!admin || !utilisateur) { journal('session refusée', motifSession); return rep({ ok: false, etape: 'session', erreur: 'non connecté', detail: motifSession.slice(0, 120) }, 401); }
  const idApple = (utilisateur.identities ?? []).filter((i) => i.provider === 'apple')
    .flatMap((i) => [(i as { provider_id?: string }).provider_id, i.identity_data?.sub, i.id]).filter(Boolean) as string[];
  const { action, code } = await req.json().catch(() => ({}));

  try {
    if (action === 'enregistrer') {
      const e = await echanger(code, idApple);
      if (!e.jeton) return rep({ ok: false, etape: 'echange', erreur: e.erreur }, e.statut);
      const { error } = await admin.from('apple_jetons').upsert({ user_id: utilisateur.id, refresh_token: e.jeton, cree_le: new Date().toISOString() });
      if (error) {
        journal('enregistrement impossible', error.message);
        await revoquerChezApple(e.jeton); // jeton impossible à conserver : pas d'accès orphelin chez Apple
        return rep({ ok: false, etape: 'enregistrement', erreur: 'enregistrement impossible' }, 500);
      }
      return rep({ ok: true, enregistre: true });
    }

    if (action === 'revoquer') {
      const { data, error } = await admin.from('apple_jetons').select('refresh_token').eq('user_id', utilisateur.id).maybeSingle();
      if (error) { journal('lecture du jeton impossible', error.message); return rep({ ok: false, etape: 'lecture', erreur: 'lecture du jeton impossible' }, 500); }
      if (!data?.refresh_token) {
        // aucun jeton enregistré (échange manqué à la connexion) : l'appli redemande une autorisation Apple
        // et envoie un nouveau code, échangé puis révoqué aussitôt, sans être conservé
        if (!code) return rep({ ok: false, revoque: false, etape: 'jeton', motif: 'aucun_jeton', erreur: 'aucun jeton Apple enregistré : nouvelle autorisation Apple nécessaire' }, 409);
        const e = await echanger(code, idApple);
        if (!e.jeton) return rep({ ok: false, revoque: false, etape: 'echange', erreur: e.erreur }, e.statut);
        const r2 = await revoquerChezApple(e.jeton);
        if (!r2.ok) return rep({ ok: false, revoque: false, etape: 'apple', erreur: 'révocation refusée ou indisponible', detail: r2.detail }, 502);
        return rep({ ok: true, revoque: true });
      }
      const res = await revoquerChezApple(data.refresh_token);
      if (!res.ok) return rep({ ok: false, revoque: false, etape: 'apple', erreur: 'révocation refusée ou indisponible, jeton conservé pour une nouvelle tentative', detail: res.detail }, 502);
      const { error: ed } = await admin.from('apple_jetons').delete().eq('user_id', utilisateur.id);
      if (ed) { journal('effacement impossible', ed.message); return rep({ ok: false, revoque: true, etape: 'effacement', erreur: 'révoqué chez Apple, mais jeton non effacé' }, 500); }
      return rep({ ok: true, revoque: true });
    }
  } catch (e) {
    journal('erreur interne', (e as Error)?.message ?? e); // ex. clé .p8 mal copiée (importKey)
    return rep({ ok: false, etape: 'interne', erreur: 'erreur interne', detail: String((e as Error)?.name ?? '').slice(0, 40) }, 500);
  }
  return rep({ ok: false, erreur: 'action inconnue' }, 400);
});
