(() => { const db = (t) => JSON.parse(localStorage.getItem('mock:' + t) || '{}'), dbW = (t, d) => localStorage.setItem('mock:' + t, JSON.stringify(d));
  let cb = null, sess = null; window.__mock = { offline: false, absent: localStorage.getItem('mock:absent') === '1', appels: 0, login(id) { sess = { user: { id } }; cb && cb('SIGNED_IN', sess); }, db, dbW };
  window.supabase = { createClient: () => ({
    auth: { onAuthStateChange(f) { cb = f; return { data: { subscription: { unsubscribe() {} } } }; }, async getSession() { return { data: { session: sess } }; }, async signOut() { sess = null; cb && cb('SIGNED_OUT', null); return {}; } },
    async rpc() { return { data: null, error: null }; },
    from(t) { const q = { _id: null, select() { return q; }, eq(k, v) { q._id = v; return q; },
      async maybeSingle() { if (t === 'espace_appli') { window.__mock.appels++; if (window.__mock.absent) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.espace_appli' in the schema cache" } }; const d = db(t)[q._id]; return { data: d || null, error: null }; }
        const d = db(t)[q._id]; return { data: d ? { donnees: d } : null, error: null }; },
      async upsert(r) { if (window.__mock.offline) return { error: { message: 'hors ligne' } }; const d = db(t); d[r.user_id] = t === 'espace' ? r.donnees : r; dbW(t, d); return { error: null }; } }; return q; } }) };
})();
