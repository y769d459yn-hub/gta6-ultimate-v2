// Supabase simulé, base partagée entre plusieurs « appareils » (contextes du navigateur) via window.__db (Node)
(() => {
  let cb = null, sess = null; const hl = () => localStorage.getItem('mock:hl') === '1';
  window.__mock = { login(id) { sess = { user: { id, email: id + '@test' } }; localStorage.setItem('mock:sess', id); cb && cb('SIGNED_IN', sess); },
    expirer() { sess = null; localStorage.removeItem('mock:sess'); cb && cb('SIGNED_OUT', null); } };
  const s0 = localStorage.getItem('mock:sess'); if (s0) sess = { user: { id: s0, email: s0 + '@test' } };
  const net = { message: 'Failed to fetch' };
  window.supabase = { createClient: () => ({
    auth: { onAuthStateChange(f) { cb = f; if (sess) setTimeout(() => f('INITIAL_SESSION', sess), 0); return { data: { subscription: { unsubscribe() {} } } }; }, async getSession() { await new Promise((r) => setTimeout(r, 20)); return { data: { session: sess } }; },
      async signOut() { sess = null; localStorage.removeItem('mock:sess'); cb && cb('SIGNED_OUT', null); return {}; } },
    async rpc(n) { if (n === 'supprimer_mon_compte') { if (hl()) return { error: net }; await window.__db('supprimer', { id: sess.user.id }); } return { data: null, error: null }; },
    from(t) { const q = { _id: null, select() { return q; }, eq(k, v) { q._id = v; return q; },
      async maybeSingle() { if (hl()) return { data: null, error: net }; const d = await window.__db('lire', { t, id: q._id }); return { data: d ? (t === 'espace' ? { donnees: d } : d) : null, error: null }; },
      async upsert(r) { if (hl()) return { error: net }; if (!sess || r.user_id !== sess.user.id) return { error: { message: 'RLS' } }; const av = t === 'espace' ? null : await window.__db('lire', { t, id: r.user_id }); await window.__db('ecrire', { t, id: r.user_id, v: t === 'espace' ? r.donnees : Object.assign({ perso: {} }, av || {}, r) }); return { error: null }; } }; return q; } }) };
})();
