// Fonction Supabase « apple » : révocation de « Se connecter avec Apple » à la suppression du compte.
// - action « enregistrer » (juste après la connexion) : échange le code d'autorisation contre un jeton
//   de rafraîchissement Apple, après avoir vérifié qu'il appartient bien à l'utilisateur connecté ;
// - action « revoquer » (juste avant la suppression du compte) : révoque ce jeton chez Apple ; le jeton
//   n'est effacé qu'une fois la révocation confirmée par Apple (sinon il reste pour une nouvelle tentative).
// Session : vérifiée ici auprès de Supabase Auth (compatible avec les clés de signature asymétriques) ;
// déployer avec « Verify JWT » désactivé.
// Secrets à créer dans Supabase (Edge Functions → Secrets), jamais dans le dépôt :
//   APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_KEY_P8 (clé « Sign in with Apple »), APPLE_CLIENT_ID = fr.gta6facile.app
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};
const rep = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES });
const b64url = (b: Uint8Array | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const CLIENT_ID = () => Deno.env.get('APPLE_CLIENT_ID') ?? '';

// clé de service : clé historique, sinon nouvelle clé secrète (sb_secret_…)
function cleService(): string {
  const h = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (h) return h;
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); return k.default ?? Object.values(k)[0] ?? ''; } catch { return ''; }
}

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
  for (let essai = 0; essai < 3; essai++) {
    if (essai) await new Promise((r) => setTimeout(r, 500 * essai));
    try {
      const r = await apple('revoke', { token: jeton, token_type_hint: 'refresh_token' });
      if (r.ok) return { ok: true, detail: '' };
      detail = `Apple ${r.status} ${(await r.text().catch(() => '')).slice(0, 200)}`;
      if (r.status < 500 && r.status !== 429) break; // refus définitif (configuration) : inutile d'insister
    } catch (e) { detail = 'réseau : ' + String((e as Error)?.message ?? e).slice(0, 200); }
  }
  return { ok: false, detail };
}

// contenu d'un jeton d'identité reçu directement d'Apple (connexion TLS vers appleid.apple.com)
function contenuJeton(jwt: unknown): Record<string, unknown> | null {
  if (typeof jwt !== 'string' || jwt.split('.').length !== 3) return null;
  try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: ENTETES });
  if (req.method !== 'POST') return rep({ ok: false, erreur: 'méthode' }, 405);
  const cle = cleService();
  if (!Deno.env.get('SUPABASE_URL') || !cle) return rep({ ok: false, erreur: 'configuration Supabase incomplète' }, 500);
  if (!CLIENT_ID() || !Deno.env.get('APPLE_TEAM_ID') || !Deno.env.get('APPLE_KEY_ID') || !Deno.env.get('APPLE_KEY_P8')) return rep({ ok: false, erreur: 'secrets Apple manquants' }, 500);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, cle, { auth: { persistSession: false, autoRefreshToken: false } });

  // utilisateur connecté : jeton de session vérifié par Supabase Auth (signature, expiration, session active)
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return rep({ ok: false, erreur: 'non connecté' }, 401);
  const { data: u, error: eu } = await admin.auth.getUser(jwt);
  if (eu || !u?.user) return rep({ ok: false, erreur: 'non connecté' }, 401);
  const idApple = (u.user.identities ?? []).filter((i) => i.provider === 'apple')
    .flatMap((i) => [(i as { provider_id?: string }).provider_id, i.identity_data?.sub, i.id]).filter(Boolean) as string[];
  const { action, code } = await req.json().catch(() => ({}));

  try {
    if (action === 'enregistrer') {
      if (typeof code !== 'string' || !code || code.length > 500) return rep({ ok: false, erreur: 'code invalide' }, 400);
      if (!idApple.length) return rep({ ok: false, erreur: 'compte non lié à Apple' }, 403);
      const r = await apple('token', { grant_type: 'authorization_code', code });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.refresh_token) return rep({ ok: false, erreur: 'échange refusé par Apple' }, 400);
      // le code doit appartenir à l'identité Apple de l'utilisateur connecté, pour cette appli
      const c = contenuJeton(j.id_token);
      const conforme = !!c && c.iss === 'https://appleid.apple.com' && c.aud === CLIENT_ID() && typeof c.sub === 'string' && idApple.includes(c.sub);
      if (!conforme) {
        await revoquerChezApple(j.refresh_token); // accès obtenu pour une autre identité : on ne le garde pas
        return rep({ ok: false, erreur: 'code Apple d\'une autre identité' }, 403);
      }
      const { error } = await admin.from('apple_jetons').upsert({ user_id: u.user.id, refresh_token: j.refresh_token, cree_le: new Date().toISOString() });
      if (error) {
        await revoquerChezApple(j.refresh_token); // jeton impossible à conserver : pas d'accès orphelin chez Apple
        return rep({ ok: false, erreur: 'enregistrement impossible' }, 500);
      }
      return rep({ ok: true, enregistre: true });
    }

    if (action === 'revoquer') {
      const { data, error } = await admin.from('apple_jetons').select('refresh_token').eq('user_id', u.user.id).maybeSingle();
      if (error) return rep({ ok: false, erreur: 'lecture du jeton impossible' }, 500);
      if (!data?.refresh_token) return rep({ ok: true, revoque: false, motif: 'aucun jeton Apple enregistré' });
      const res = await revoquerChezApple(data.refresh_token);
      if (!res.ok) return rep({ ok: false, revoque: false, erreur: 'révocation refusée ou indisponible, jeton conservé pour une nouvelle tentative', detail: res.detail }, 502);
      const { error: ed } = await admin.from('apple_jetons').delete().eq('user_id', u.user.id);
      if (ed) return rep({ ok: false, revoque: true, erreur: 'révoqué chez Apple, mais jeton non effacé' }, 500);
      return rep({ ok: true, revoque: true });
    }
  } catch (_e) {
    return rep({ ok: false, erreur: 'erreur interne' }, 500);
  }
  return rep({ ok: false, erreur: 'action inconnue' }, 400);
});
