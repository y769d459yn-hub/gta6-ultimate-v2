// Fonction Supabase « apple » : révocation de « Se connecter avec Apple » à la suppression du compte.
// - action « enregistrer » (juste après la connexion) : échange le code d'autorisation contre un jeton
//   de rafraîchissement Apple, gardé dans public.apple_jetons ;
// - action « revoquer » (juste avant la suppression du compte) : révoque ce jeton chez Apple.
// Secrets à créer dans Supabase (Edge Functions → Secrets), jamais dans le dépôt :
//   APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_KEY_P8 (clé « Sign in with Apple »), APPLE_CLIENT_ID = fr.gta6facile.app
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENTETES = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type', 'Content-Type': 'application/json' };
const rep = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES });
const b64url = (b: Uint8Array | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

// secret client Apple : jeton JWT ES256 signé avec la clé .p8 (valable 5 minutes)
async function secretClient(): Promise<string> {
  const pem = (Deno.env.get('APPLE_KEY_P8') ?? '').replace(/-----[^-]+-----|\s/g, '');
  const cle = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = Math.floor(Date.now() / 1000);
  const tete = b64url(JSON.stringify({ alg: 'ES256', kid: Deno.env.get('APPLE_KEY_ID') }));
  const corps = b64url(JSON.stringify({ iss: Deno.env.get('APPLE_TEAM_ID'), iat: t, exp: t + 300, aud: 'https://appleid.apple.com', sub: Deno.env.get('APPLE_CLIENT_ID') }));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, new TextEncoder().encode(`${tete}.${corps}`)));
  return `${tete}.${corps}.${b64url(sig)}`;
}

async function apple(chemin: string, champs: Record<string, string>) {
  return fetch('https://appleid.apple.com/auth/' + chemin, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: Deno.env.get('APPLE_CLIENT_ID') ?? '', client_secret: await secretClient(), ...champs }),
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: ENTETES });
  if (req.method !== 'POST') return rep({ erreur: 'méthode' }, 405);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  // utilisateur connecté (jeton de session envoyé par l'appli)
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
  const { data: u } = await admin.auth.getUser(jwt);
  if (!u?.user) return rep({ erreur: 'non connecté' }, 401);
  const { action, code } = await req.json().catch(() => ({}));

  if (action === 'enregistrer' && typeof code === 'string' && code.length < 500) {
    const r = await apple('token', { grant_type: 'authorization_code', code });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.refresh_token) return rep({ erreur: 'échange refusé par Apple' }, 400);
    await admin.from('apple_jetons').upsert({ user_id: u.user.id, refresh_token: j.refresh_token });
    return rep({ ok: true });
  }
  if (action === 'revoquer') {
    const { data } = await admin.from('apple_jetons').select('refresh_token').eq('user_id', u.user.id).maybeSingle();
    if (data?.refresh_token) await apple('revoke', { token: data.refresh_token, token_type_hint: 'refresh_token' });
    await admin.from('apple_jetons').delete().eq('user_id', u.user.id);
    return rep({ ok: true });
  }
  return rep({ erreur: 'action inconnue' }, 400);
});
