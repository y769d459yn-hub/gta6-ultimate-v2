// Non-régression de la carte de l'appli (essais iPhone 1.0.2 build 141, 29/12) :
// 1) relance : carte entière de Leonida à chaque lancement, position gardée pendant la session (fiche, retour), liens vers un repère respectés,
//    filtres et repères trouvés conservés ;
// 2) zoom : repères et regroupements recalculés pendant et après chaque changement de zoom (pincements longs, successifs,
//    interrompus, boutons +/−), sans regroupements restés à l'ancien niveau.
// Simulé : node app/scripts-ci/essai-carte-zoom.cjs app/www [largeur hauteur] [horsLigne]. Gestes : événements tactiles CDP.
// relancer() : ferme l'appli et renvoie la page d'une nouvelle session (Chromium : nouvel onglet ; Android : arrêt forcé puis relance).
async function essaiZoom(page, base, journal = console.log, relancer) {
  let ko = 0; const R = []; const ok = (v, m) => { if (!v) ko++; R.push(`${v ? '✓' : '✗'} ${m}`); journal(`${v ? '✓' : '✗'} ${m}`); return v; };
  const att = (ms) => page.waitForTimeout(ms);
  const pret = async (p) => { await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 30000 }); await p.waitForTimeout(1200); };
  const ouvrir = async (p, q = '') => { await p.goto(base + 'carte/index.html' + q); await pret(p); };
  const cam = (p) => p.evaluate(() => { const c = window.__CARTE.atlas.cam; return { x: c.x, y: c.y, s: c.s }; });
  let cdp = await page.context().newCDPSession(page);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  // point de pincement : le plus proche du point d'origine (centre, 45 % de la hauteur) où la carte est réellement libre sur ±65 px
  // horizontalement (écart des doigts) et ±20 px verticalement ; à défaut, le point d'origine (le geste échoue alors : défaut réel)
  const centre = () => page.evaluate(() => { const r = document.querySelector('.atp-stage').getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height * 0.45;
    const libre = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('.atp-stage') && !e.closest('.acs, .atp-top, .atp-ctrl, .tabbar, button, a, input, .l4, .l4-bas, .l4-row'); };
    let b = null; for (let y = r.top + 24; y < r.bottom - 24; y += 6) for (let x = r.left + 70; x < r.right - 70; x += 6) if (libre(x, y) && libre(x - 65, y) && libre(x + 65, y) && libre(x, y - 20) && libre(x, y + 20)) { const d = (x - x0) ** 2 + (y - y0) ** 2; if (!b || d < b[2]) b = [x, y, d]; }
    return b ? [b[0], b[1]] : [x0, y0]; });
  // disposition à l'écran (repères et groupes visibles) et chevauchements : deux pastilles qui se recouvrent de plus de la moitié
  const etat = () => page.evaluate(() => {
    const L = [...document.querySelectorAll('.at-layer .at-cl, .at-layer .at-dot')].map((e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(b.width, b.height) / 2, n: (e.querySelector('b') || {}).textContent || '1' }; })
      .filter((q) => q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight);
    let sup = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y) < Math.min(L[i].r, L[j].r)) sup++;
    return { n: L.length, sup, pts: L.map((q) => [q.x, q.y, String(q.n)]), sig: L.map((q) => `${Math.round(q.x / 4)},${Math.round(q.y / 4)},${q.n}`).sort().join(';') };
  });
  // disposition qu'aurait la carte si elle était recalculée maintenant (même caméra)
  const neuf = () => page.evaluate(() => { window.__CARTE.atlas.render(true); }).then(etat);
  const pince = async (f, n = 10, ms = 16, garder = false, [cx, cy] = [0, 0]) => {
    if (!cx) [cx, cy] = await centre(); const d0 = 60, d1 = d0 * f;
    await T('touchStart', [[cx - d0, cy, 0], [cx + d0, cy, 1]]);
    for (let k = 1; k <= n; k++) { const d = d0 + (d1 - d0) * k / n; await T('touchMove', [[cx - d, cy, 0], [cx + d, cy, 1]]); await att(ms); }
    if (!garder) await T('touchEnd', []);
  };

  // ===== 1. relance =====
  await page.goto(base + 'carte/index.html'); await page.evaluate(() => sessionStorage.clear()); await ouvrir(page); const c0 = await cam(page); // vue entière de référence
  await pince(3); await att(400); const [cx, cy] = await centre();
  await T('touchStart', [[cx, cy, 0]]); for (let k = 1; k <= 6; k++) { await T('touchMove', [[cx - k * 6, cy - k * 3, 0]]); await att(16); } await T('touchEnd', []);
  await att(2600); const c1 = await cam(page);
  ok(c1.s > c0.s * 1.5, `geste de zoom pris en compte (×${(c1.s / c0.s).toFixed(2)})`);
  // même session : ouverture d'une fiche puis retour à la carte
  await page.goto(base + 'vehicules/index.html'); await att(400); await ouvrir(page); const c2 = await cam(page);
  ok(Math.abs(c2.s / c1.s - 1) < 0.02 && Math.hypot(c2.x - c1.x, c2.y - c1.y) < 40 / c1.s, `même session : position conservée après une fiche (×${(c2.s / c0.s).toFixed(2)}, avant ${JSON.stringify(c1, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v)}, après ${JSON.stringify(c2, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v)})`);
  // interruption système (arrière-plan puis retour) : aucune réinitialisation
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pageshow')); });
  await att(500); const c3 = await cam(page); ok(Math.abs(c3.s / c2.s - 1) < 0.02, 'interruption temporaire : position conservée');
  // filtres et repères trouvés posés pendant la session
  await page.evaluate(() => { localStorage.setItem('gf:essai-trouve', '1'); });
  const fil0 = await page.evaluate(() => localStorage.getItem('gf:carte-filtres'));
  // relance : nouvelle session (sessionStorage vide), mêmes données sur l'appareil
  await att(5000); // le navigateur enregistre le stockage de l'appareil après un court délai : arrêt forcé après l'écriture
  page = await relancer(); cdp = await page.context().newCDPSession(page); const p2 = page; await ouvrir(p2); const r1 = await cam(p2);
  ok(Math.abs(r1.s / c0.s - 1) < 0.01 && Math.hypot(r1.x - c0.x, r1.y - c0.y) < 2 / c0.s, `relance : carte entière centrée (zoom ×${(r1.s / c0.s).toFixed(2)}, écart ${Math.round(Math.hypot(r1.x - c0.x, r1.y - c0.y))})`);
  ok(await p2.evaluate((f) => localStorage.getItem('gf:essai-trouve') === '1' && localStorage.getItem('gf:carte-filtres') === f, fil0), 'relance : données de l’appareil (filtres, progression) conservées');
  // lien direct vers un repère précis, dans une nouvelle session
  const id = await page.evaluate(() => window.__CARTE.atlas.feats().find((f) => !f.label && !f.commu && f.cat === 'vehicules').id);
  const p3 = page; await ouvrir(p3, '?focus=' + encodeURIComponent(id)); await p3.waitForTimeout(1500);
  const foc = await p3.evaluate((id) => { const A = window.__CARTE.atlas, f = A.feats().find((x) => x.id === id), [sx, sy] = A.toScreen(f.x, f.y), r = A.stage.getBoundingClientRect(); return { act: A.active(), s: A.cam.s, dedans: sx > 0 && sy > 0 && sx < r.width && sy < r.height }; }, id);
  ok(foc.act === id && foc.dedans && foc.s > c0.s * 1.5, `lien direct vers un repère : repère choisi et zoomé (${foc.act === id ? 'choisi' : 'non choisi : ' + foc.act}, ${foc.dedans ? 'à l’écran' : 'hors écran'}, zoom ×${(foc.s / c0.s).toFixed(2)})`);

  // ===== 2. zoom =====
  await page.evaluate(() => { sessionStorage.clear(); }); await ouvrir(page);
  await page.evaluate(() => { const C = window.__CARTE; Object.keys(C.cats).forEach((k) => C.sel.add(k)); C.state.vide = false; C.applyFilter(); if (C.closePanel) C.closePanel(); }); await att(500);
  // intégration 1-9 : l'ancienne signature arrondissait les positions à une grille de 4 px ; un écart de 0,2 px de part et d'autre
  // d'une limite de la grille comptait comme une disposition différente. Même tolérance (4 px), sans effet de grille : chaque pastille
  // affichée doit correspondre à une pastille recalculée (même libellé, à 4 px au plus), et réciproquement.
  const apparie = (A, B) => { const u = new Set(); return A.every((p) => { const j = B.findIndex((q, k) => !u.has(k) && q[2] === p[2] && Math.abs(q[0] - p[0]) <= 4 && Math.abs(q[1] - p[1]) <= 4); if (j < 0) return false; u.add(j); return true; }); };
  const ecart = async (lib) => { const a = await etat(), b = await neuf(); const d = a.pts.length === b.pts.length && apparie(a.pts, b.pts) && apparie(b.pts, a.pts);
    const ex = d ? '' : ' ; écart max ' + Math.max(0, ...a.pts.map((p) => Math.min(...b.pts.filter((q) => q[2] === p[2]).map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])), 1e9))).toFixed(1) + ' px';
    ok(d, `${lib} : disposition à jour (${a.n} pastilles, ${b.n} attendues${ex})`); };
  // a) pincement long vers l'arrière, doigts encore posés : les groupes doivent se recomposer pendant le geste
  await page.evaluate(() => { const A = window.__CARTE.atlas; A.setVue({ x: A.cam.x, y: A.cam.y, s: A.cam.s * 4 }); }); await att(500);
  await pince(0.3, 24, 20, true); await att(250);
  const m1 = await etat(); await T('touchEnd', []); await att(400);
  const f1 = await etat(); ok(m1.sup <= Math.max(2, f1.sup + 2), `pincement arrière en cours : pas de pastilles superposées d’un ancien zoom (${m1.sup} superpositions, ${f1.sup} après recalcul)`);
  await ecart('après le pincement arrière');
  // b) pincement avant en cours
  await pince(3.2, 24, 20, true); await att(250); const m2 = await etat(); await T('touchEnd', []); await att(400); const f2 = await etat();
  ok(m2.n >= f2.n * 0.6, `pincement avant en cours : groupes déjà séparés (${m2.n} pastilles pendant, ${f2.n} après)`);
  await ecart('après le pincement avant');
  // c) pincements successifs sans lever tous les doigts : un doigt reste posé, l'autre se lève et revient 3 fois
  { const [x, y] = await centre(); let d = 60;
    for (let k = 0; k < 3; k++) { await T('touchStart', [[x - 60, y, 0], [x + d, y, 1]]); for (let j = 1; j <= 8; j++) { await T('touchMove', [[x - 60, y, 0], [x + d - j * 6, y, 1]]); await att(16); } d = d - 48 + 0; await T('touchEnd', [[x - 60, y, 0]]); await att(60); d = 60; }
    await att(400); await ecart('pincements successifs, un doigt encore posé'); await T('touchEnd', []); await att(400); await ecart('pincements successifs terminés'); }
  // d) geste interrompu par le système (appel, centre de contrôle) : aucun « pointerup » reçu pour un doigt
  await page.evaluate(() => { const s = document.querySelector('.atp-stage'), r = s.getBoundingClientRect();
    s.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: r.left + 80, clientY: r.top + 200, bubbles: true }));
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await att(300); await pince(0.45); await att(500); await ecart('après un geste interrompu puis un pincement');
  // e) boutons de zoom (animation) : regroupements recalculés pendant l'animation
  const bz = async (fn, lib) => { await page.evaluate((fn) => window.__CARTE.atlas[fn](), fn); await att(260); const m = await etat(); await att(900); const f = await etat();
    ok(m.sup <= Math.max(2, f.sup + 2), `${lib} pendant l’animation : ${m.sup} superpositions (${f.sup} à l’arrivée)`); await ecart(lib + ', arrivée'); };
  await bz('zoomOut', 'bouton −'); await bz('zoomIn', 'bouton +');
  // f) pincement et déplacement simultanés, rapides, relâchés en mouvement (inertie)
  { const [x, y] = await centre(); await T('touchStart', [[x - 50, y, 0], [x + 50, y, 1]]);
    for (let j = 1; j <= 6; j++) { await T('touchMove', [[x - 50 - j * 14 + j * 9, y + j * 6, 0], [x + 50 + j * 14 + j * 9, y + j * 6, 1]]); await att(16); }
    await T('touchEnd', [[x + 50 + 84 + 54, y + 36, 1]]); for (let j = 1; j <= 4; j++) { await T('touchMove', [[x + 188 - j * 25, y + 36, 1]]); await att(12); } await T('touchEnd', []);
    await att(1600); await ecart('pincement + glissement relâché en mouvement'); }
  // g) fluidité : durée des images pendant un pincement (processeur ralenti ×4)
  const lent = await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }).then(() => true, () => false); // indisponible dans la WebView native : mesure à vitesse réelle
  await page.evaluate(() => { window.__im = []; let t = performance.now(); const f = (n) => { window.__im.push(n - t); t = n; if (window.__im.length < 400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await pince(0.35, 30, 16); await pince(2.8, 30, 16);
  const im = await page.evaluate(() => { const L = window.__im.slice(2).sort((a, b) => a - b); return { med: L[L.length >> 1], p95: L[Math.floor(L.length * 0.95)], n: L.length }; });
  if (lent) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  R.push(`  fluidité (${lent ? 'CPU ×4' : 'appareil'}) : image médiane ${im.med.toFixed(1)} ms, 95e centile ${im.p95.toFixed(1)} ms`);
  journal(`  fluidité (${lent ? 'CPU ×4' : 'appareil'}) : image médiane ${im.med.toFixed(1)} ms, 95e centile ${im.p95.toFixed(1)} ms`);
  return { ko, R, im, page };
}
module.exports = essaiZoom;
if (require.main === module) {
  const [www, W = '390', H = '844', hl] = process.argv.slice(2);
  (async () => {
    const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
    const racine = path.resolve(www), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
    const srv = http.createServer((q, r) => { let f = path.join(racine, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
    const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    if (hl) await c.route(/^https?:\/\/(?!localhost)/, (r) => r.abort('internetdisconnected')); // hors ligne : rien hors de l'appli
    await c.addInitScript(() => { try { localStorage.setItem('gf:bienvenue', '1'); } catch (e) {} });
    let pg = await c.newPage(); const r = await essaiZoom(pg, `http://localhost:${srv.address().port}/`, console.log, async () => { await pg.close(); pg = await c.newPage(); return pg; }); console.log(r.ko ? `${r.ko} échec(s)` : 'tout est conforme'); await b.close(); srv.close(); process.exit(r.ko ? 1 : 0);
  })();
}
