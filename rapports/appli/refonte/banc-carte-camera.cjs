// non-régression caméra : aucune dérive entre 0 et 5 s ; 1re ouverture = Leonida ; position volontaire rejouée ; position invalide ignorée ; lien profond non mémorisé
const pw = require('playwright'); const ok = [], ko = []; const T = (n, v, d = '') => (v ? ok : ko).push(n + (d ? ' — ' + d : ''));
(async () => { const br = await pw.chromium.launch();
  const ouvrir = async (c, url = 'carte/index.html') => { const p = await c.newPage(); await p.goto('http://localhost:8765/' + url); const L = []; const t0 = Date.now();
    for (const t of [250, 1000, 3000, 5000]) { while (Date.now() - t0 < t) await p.waitForTimeout(25); L.push(await p.evaluate(() => { const a = window.__CARTE && __CARTE.atlas; return a ? [Math.round(a.cam.x), Math.round(a.cam.y), +a.cam.s.toFixed(4)] : null; })); } return [p, L]; };
  const stable = (L) => L.every((v) => v && JSON.stringify(v) === JSON.stringify(L[0]));
  const ctx = async (init) => { const c = await br.newContext({ viewport: { width: 440, height: 956 }, hasTouch: true, isMobile: true }); await c.addInitScript((init) => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); if (init && !sessionStorage.getItem('i')) { sessionStorage.setItem('i', 1); for (const [k, v] of Object.entries(init)) localStorage.setItem(k, v); } }, init); return c; };
  // 1. première ouverture
  let c = await ctx(); let [p, L] = await ouvrir(c); T('1re ouverture : aucune dérive de 0,25 à 5 s', stable(L), JSON.stringify(L));
  const leo = L[0]; T('1re ouverture : Leonida entière (vue initiale)', leo && leo[0] === -3200 && leo[1] === 700, JSON.stringify(leo));
  T('1re ouverture sans geste : rien de mémorisé', !(await p.evaluate(() => localStorage.getItem('gf:carte-cam2'))));
  // 2. geste volontaire (glisser) puis réouverture
  const st = await p.$('.atp-stage'); const bb = await st.boundingBox(); await p.mouse.move(bb.x + 220, bb.y + 500); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(bb.x + 220 - i * 8, bb.y + 500 - i * 6); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(2600);
  const apres = await p.evaluate(() => [Math.round(__CARTE.atlas.cam.x), Math.round(__CARTE.atlas.cam.y), +__CARTE.atlas.cam.s.toFixed(4)]); const mem = await p.evaluate(() => localStorage.getItem('gf:carte-cam2'));
  T('après glisser : position mémorisée', !!mem, mem); await p.close();
  [p, L] = await ouvrir(c); T('réouverture : dernière position volontaire, sans saut', stable(L) && JSON.stringify(L[0]) === JSON.stringify(apres), JSON.stringify(L[0]) + ' attendu ' + JSON.stringify(apres));
  // 3. bouton recentrer
  await p.click('[data-recentrer]'); await p.waitForTimeout(1500); const r = await p.evaluate(() => [Math.round(__CARTE.atlas.cam.x), Math.round(__CARTE.atlas.cam.y)]); T('Recentrer : retour sur Leonida', r[0] === -3200 && r[1] === 700, JSON.stringify(r)); await c.close();
  // 4. position invalide (océan) ou ancienne clé : ignorée
  c = await ctx({ 'gf:carte-cam2': JSON.stringify({ x: -9000, y: 700, s: 0.05 }), 'gf:carte-cam': JSON.stringify({ x: -9000, y: 700, s: 0.05 }) }); [p, L] = await ouvrir(c);
  T('position mémorisée hors Leonida : ignorée, Leonida affichée, sans dérive', stable(L) && L[0][0] === -3200, JSON.stringify(L)); await c.close();
  // 5. lien profond vers un repère : la vue n'est pas mémorisée sans geste
  c = await ctx(); [p, L] = await ouvrir(c, 'carte/index.html?focus=' + encodeURIComponent((await (async () => { const q = await c.newPage(); await q.goto('http://localhost:8765/carte/index.html'); await q.waitForTimeout(800); const id = await q.evaluate(() => __CARTE.atlas.feats().find((f) => !f.label && f.cat === 'vehicules').id); await q.close(); return id; })())));
  T('lien profond : position non mémorisée sans geste', !(await p.evaluate(() => localStorage.getItem('gf:carte-cam2')))); await c.close();
  console.log(ok.map((x) => 'OK  ' + x).concat(ko.map((x) => 'KO  ' + x)).join('\n')); await br.close(); process.exit(ko.length ? 1 : 0); })();
