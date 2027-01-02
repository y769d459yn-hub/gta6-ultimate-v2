// Complément lots 7-9 (points 1 à 3) : reprise de collecte après retrait de données, éligibilité, sessions invalides, Annuler.
// Usage : node app/scripts-ci/essai-l7-reprise.cjs <racine (docs ou app/www)> [page carte]
// Exécute le code intégré (carte.js + appli-carte-l4.js) sous Chromium. Données de la carte réelles, session et progression de démonstration locales.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, page0 = 'carte/index.html'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: 390, height: 844 } } } : {}) });
  await c.addInitScript(() => { if (sessionStorage.getItem('e7r')) return; sessionStorage.setItem('e7r', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  await p.goto(`http://localhost:${srv.address().port}/${page0}`); await p.waitForTimeout(4500);
  ok(await p.evaluate(() => !!(window.__L5R && window.__CARTE && window.__CARTE.atlas)), 'carte et reprise chargées');
  // 490 couples « étape active / élément retiré » sur 5, 10 et 20 étapes (A trouvé, B passé, C active, pause, retrait, reprise)
  const r = await p.evaluate(() => {
    const C = window.__CARTE, F = C.atlas.feats();
    // série réelle : 20 objets distincts (clé cg ou id), un emplacement admissible chacun
    const par = new Map(); F.filter((f) => f.cat === 'collection' && !f.hv && !f.dbl && !f.cx && !f.label && C.statutDe(f) !== 'nonverif').forEach((f) => { const k = f.cg || f.id; if (!par.has(k)) par.set(k, f); });
    const objs = [...par.entries()].slice(0, 20);
    const res = { total: 0, decalages: 0, exemples: [] };
    for (const N of [5, 10, 20]) {
      const L = objs.slice(0, N);
      for (let a = 0; a < N; a++) for (let rm = 0; rm < N; rm++) { if (rm === a) continue;
        const et = L.map(([k, f]) => ({ id: f.id, k, x: f.x, y: f.y }));
        const s = { v: 1, serie: 'x', et, cur: a, pas: [et[(a + 1) % N].id].filter((id, i) => (a + 1) % N !== rm), ici: [], actif: false };
        // retrait de l'élément rm : supprimé du jeu de données (tous ses emplacements), puis réconciliation
        const k = et[rm].k, pos = []; for (let i = F.length - 1; i >= 0; i--) if ((F[i].cg || F[i].id) === k) pos.push([i, F.splice(i, 1)[0]]);
        const o = window.__L5R.reconcilier(JSON.parse(JSON.stringify(s)));
        pos.reverse().forEach(([i, f]) => F.splice(i, 0, f));
        res.total++; const got = o && o.s.et[o.s.cur] && o.s.et[o.s.cur].k;
        if (got !== et[a].k) { res.decalages++; if (res.exemples.length < 3) res.exemples.push({ N, a, rm, attendu: et[a].k, obtenu: got }); }
      }
    }
    return res;
  });
  ok(r.total === 490, `490 combinaisons rejouées (${r.total})`);
  ok(r.decalages === 0, `aucun décalage quand la cible reste disponible (${r.decalages}${r.exemples.length ? ' : ' + JSON.stringify(r.exemples) : ''})`);
  // cas limites
  const L2 = await p.evaluate(() => {
    const C = window.__CARTE, F = C.atlas.feats(), R = window.__L5R;
    const par = new Map(); F.filter((f) => f.cat === 'collection' && !f.hv && !f.dbl && !f.cx && !f.label && C.statutDe(f) !== 'nonverif').forEach((f) => { const k = f.cg || f.id; if (!par.has(k)) par.set(k, f); });
    const L = [...par.entries()].slice(0, 6), et = L.map(([k, f]) => ({ id: f.id, k, x: f.x, y: f.y }));
    const retirer = (ks) => { const out = []; for (let i = F.length - 1; i >= 0; i--) if (ks.includes(F[i].cg || F[i].id)) out.push([i, F.splice(i, 1)[0]]); return () => out.reverse().forEach(([i, f]) => F.splice(i, 0, f)); };
    const out = {};
    // 1. la cible elle-même disparaît : la suivante encore à faire selon l'ordre initial
    let rs = retirer([et[2].k]); let o = R.reconcilier({ v: 1, et: JSON.parse(JSON.stringify(et)), cur: 2, pas: [], ici: [] }); rs();
    out.cible = [o.s.et[o.s.cur].k === et[3].k, o.notes.some((x) => /n’est plus disponible/.test(x))];
    // 2. cible retirée en dernière position : retour au début (premier encore à faire)
    rs = retirer([et[5].k]); o = R.reconcilier({ v: 1, et: JSON.parse(JSON.stringify(et)), cur: 5, pas: [], ici: [] }); rs();
    out.fin = o.s.et[o.s.cur].k === et[0].k;
    // 3. retraits multiples avant et après la cible
    rs = retirer([et[0].k, et[1].k, et[4].k]); o = R.reconcilier({ v: 1, et: JSON.parse(JSON.stringify(et)), cur: 3, pas: [et[1].id], ici: [] }); rs();
    out.multi = [o.s.et[o.s.cur].k === et[3].k, o.s.et.length === 3, !o.s.pas.includes(et[1].id)];
    // 4. coordonnées changées : même étape, position mise à jour
    o = R.reconcilier({ v: 1, et: JSON.parse(JSON.stringify(et)).map((e, i) => (i === 2 ? { ...e, x: e.x + 50 } : e)), cur: 2, pas: [], ici: [] });
    out.coord = [o.s.et[2].x === et[2].x, o.s.cur === 2, o.notes.some((x) => /position/.test(x))];
    // 5. autre emplacement du même objet (cg) : l'étape suit l'objet, « pas » suit l'identifiant
    const grp = [...F.reduce((m, f) => { if (f.cg && f.cat === 'collection' && !f.hv && !f.dbl && !f.cx && !f.label && C.statutDe(f) !== 'nonverif') (m.get(f.cg) || m.set(f.cg, []).get(f.cg)).push(f); return m; }, new Map()).values()].find((g) => g.length >= 2);
    if (grp) { const [g1, g2] = grp, et2 = [...et.slice(0, 2), { id: g1.id, k: g1.cg, x: g1.x, y: g1.y }];
      const i1 = F.indexOf(g1); F.splice(i1, 1); o = R.reconcilier({ v: 1, et: et2, cur: 2, pas: [g1.id], ici: [] }); F.splice(i1, 0, g1);
      out.cg = [o.s.et[o.s.cur].k === g1.cg, o.s.et[o.s.cur].id !== g1.id, o.s.pas.includes(o.s.et[2].id)]; } else out.cg = ['aucun objet à plusieurs emplacements'];
    // 6. session JSON valide mais entrées invalides
    o = R.reconcilier({ v: 1, et: [null] }); out.nul = !!o && o.s.et.length === 0;
    o = R.reconcilier({ v: 1, et: [null, { id: et[1].id, k: et[1].k, x: 'a' }, 5, { id: et[3].id }], cur: 'x', pas: 'z', ici: null }); out.mixte = [o.s.et.length === 2, o.s.cur === 0, Array.isArray(o.s.pas), o.notes.some((x) => /illisible/.test(x))];
    // 7. point devenu cx / masqué : un autre emplacement admissible du même objet, sinon retiré sans effacer la progression
    const f3 = F.find((f) => f.id === et[3].id), cx0 = f3.cx; f3.cx = 1; o = R.reconcilier({ v: 1, et: JSON.parse(JSON.stringify(et)), cur: 3, pas: [], ici: [] }); f3.cx = cx0;
    out.cx = !o.s.et.some((e) => e.id === et[3].id);
    return out;
  });
  ok(L2.cible.every(Boolean), 'cible retirée : la suivante encore à faire, avec une explication');
  ok(L2.fin, 'cible retirée en dernier : retour au début de la collecte');
  ok(L2.multi.every(Boolean), 'retraits multiples : même étape, « passées » nettoyées');
  ok(L2.coord.every(Boolean), 'coordonnées changées : même étape, position à jour et signalée');
  ok(Array.isArray(L2.cg) && L2.cg.every((x) => x === true), `autre emplacement du même objet : l'étape suit l'objet (${JSON.stringify(L2.cg)})`);
  ok(L2.nul, 'session {"v":1,"et":[null]} : aucune erreur');
  ok(L2.mixte.every(Boolean), 'entrées mixtes invalides : validées, signalées, indices bornés');
  ok(L2.cx, 'point devenu non admissible (cx) : jamais reproposé');
  // session illisible sur l'appareil : seule cette collecte est écartée ; favoris et progression intacts
  const L3 = await p.evaluate(() => { const u = 'gf:carte-collecte:invite'; localStorage.setItem('lg:favs', '[{"id":"a","type":"lieu"}]'); localStorage.setItem('lg:carte-trouves', '["x1"]');
    localStorage.setItem(u, '{"v":1,"et":[null]}'); const r1 = window.__L5R.reprendre();
    localStorage.setItem(u, '{pas du json'); const r2 = window.__L5R.reprendre();
    return { r1, r2, reste: localStorage.getItem(u), favs: localStorage.getItem('lg:favs'), tr: localStorage.getItem('lg:carte-trouves') }; });
  ok(L3.r1 === false && L3.r2 === false && L3.reste === null, 'session vide ou illisible : reprise refusée proprement, collecte écartée');
  ok(L3.favs.includes('"a"') && L3.tr.includes('x1'), 'favoris et progression intacts');
  // planCollecte : objet déjà trouvé via un emplacement hors zone -> jamais reproposé
  const L4 = await p.evaluate(() => { const C = window.__CARTE, F = C.atlas.feats();
    const g = [...F.reduce((m, f) => { if (f.cg && f.cat === 'collection' && !f.hv && !f.dbl && !f.cx) (m.get(f.cg) || m.set(f.cg, []).get(f.cg)).push(f); return m; }, new Map()).values()].find((x) => x.length >= 2);
    if (!g) return null; C.trouves.add(g[1].id); const plan = C.planCollecte([g[0]], g[0].x, g[0].y, 20); C.trouves.delete(g[1].id); return plan.ordre.length; });
  ok(L4 === 0, `objet trouvé ailleurs (autre emplacement hors zone) : pas reproposé (${L4})`);
  ok(!errs.length, `aucune erreur JavaScript${errs.length ? ' : ' + errs.join(' | ') : ''}`);
  console.log(`\n${n - ko}/${n} contrôles réussis`);
  await c.close(); await b.close(); srv.close(); process.exit(ko ? 1 : 0); // fermer le contexte écrit la vidéo (VIDEO)
});
