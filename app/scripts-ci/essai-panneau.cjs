// Essai de la fiche du repère sur la carte de l'appli (retour testeur du 29/12) : trois niveaux (réduit, intermédiaire, développé),
// poignée et commande accessibles, glissements de la fiche sans effet sur la carte, carte déplaçable et zoomable sans perdre le repère,
// commandes toujours au-dessus de la fiche, plein écran, aucune source affichée sur la carte.
// Simulé : node app/scripts-ci/essai-panneau.cjs app/www [largeur hauteur]. Gestes : événements tactiles CDP.
const http = require('http'), fs = require('fs'), path = require('path');
async function essaiPanneau(page, base, journal = console.log) {
  let ko = 0; const ok = (c, m) => { journal((c ? '✓ ' : '✗ ') + m); if (!c) ko++; return c; };
  const att = (ms) => page.waitForTimeout(ms), err = []; page.on('pageerror', (e) => err.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  // camGeste : caméra juste avant de lâcher (un geste sur la poignée ne doit jamais faire glisser la carte)
  let camGeste = null; const camNow = () => page.evaluate(() => { const c = window.__CARTE.atlas.cam; return [c.x, c.y, c.s]; });
  const glisser = async (x, y0, y1, n = 10) => { await T('touchStart', [[x, y0, 1]]); for (let i = 1; i <= n; i++) { await T('touchMove', [[x, y0 + (y1 - y0) * i / n, 1]]); await att(16); } camGeste = await camNow(); await T('touchEnd', []); await att(900); }; // 0,9 s : fin de l'animation de hauteur (0,26 s) puis du recentrage éventuel (0,3 s)
  const pincer = async (cx, cy, d0, d1, n = 12) => { await T('touchStart', [[cx - d0, cy, 1], [cx + d0, cy, 2]]); for (let i = 1; i <= n; i++) { const d = d0 + (d1 - d0) * i / n; await T('touchMove', [[cx - d, cy, 1], [cx + d, cy, 2]]); await att(16); } await T('touchEnd', []); await att(700); };
  const etat = () => page.evaluate(() => { const s = document.querySelector('.acs'), r = s.getBoundingClientRect(), ct = document.querySelector('.atp-ctrl'), cr = ct.getBoundingClientRect(), cam = window.__CARTE.atlas.cam;
    return { vis: !s.hidden, niv: s.classList.contains('acs-r') ? 'réduit' : s.classList.contains('acs-g') ? 'développé' : 'intermédiaire', nom: (s.querySelector('h2') || {}).textContent, top: r.top, h: r.height, ih: innerHeight,
      ctrlBas: cr.bottom, ctrlVu: cr.width > 0 && getComputedStyle(ct).opacity !== '0', cam: [cam.x, cam.y, cam.s] }; });
  const memeCam = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
  // intégration 1-9 : depuis le complément 7-9 (5), quand la nouvelle hauteur de la fiche cache le repère choisi (petit écran),
  // la carte se recentre après le geste, sans changer le zoom, pour garder ce repère visible. « Carte immobile » signifie donc :
  // aucun mouvement pendant le geste, puis soit aucun mouvement, soit ce seul recentrage (même zoom, repère visible hors fiche).
  let idVise = null; const repereLibre = () => page.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); if (!f) return false;
    // même espace utile que garderVisible (src/appli-carte.js) : sous la barre du haut, hors fiche (latérale ou du bas), au-dessus de la barre du site
    const st = document.querySelector('.atp-stage').getBoundingClientRect(), r = document.querySelector('.acs').getBoundingClientRect(), tp = document.querySelector('.atp-top'), tb = document.querySelector('.tabbar');
    const cote = r.width < st.width * 0.7, y0 = tp ? Math.max(0, tp.getBoundingClientRect().bottom - st.top) : 0, x0 = cote ? r.right - st.left : 0; let y1 = cote ? st.height : r.top - st.top;
    if (tb && getComputedStyle(tb).display !== 'none') { const b = tb.getBoundingClientRect(); if (b.height && b.top < st.bottom) y1 = Math.min(y1, b.top - st.top); }
    const [sx, sy] = C.atlas.toScreen(f.x, f.y); return sx >= x0 && sx <= st.width && sy >= y0 && sy <= y1; }, idVise);
  const immobile = async (c0, e, geste = true) => (!geste || memeCam(c0, camGeste)) && (memeCam(c0, e.cam) || (Math.abs(c0[2] - e.cam[2]) < 1e-9 && await repereLibre()));
  await page.goto(base + 'carte/index.html'); await page.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 30000 });
  const id = await page.evaluate(() => window.__CARTE.atlas.feats().find((f) => f.cat === 'vehicules' && f.vs).id);
  idVise = id;
  await page.goto(base + 'carte/index.html?focus=' + id); await page.waitForFunction(() => window.__CARTE && window.__CARTE.atlas, null, { timeout: 30000 }); await att(2500);
  let e = await etat(); const nom = e.nom;
  ok(e.vis && e.niv === 'intermédiaire', `repère choisi : fiche à mi-hauteur (« ${nom} », ${Math.round(e.h / e.ih * 100)} % de l'écran)`);
  const lab = await page.evaluate(() => ({ p: document.querySelector('[data-acs-p]').getAttribute('aria-label'), n: document.querySelector('[data-acs-niv]').getAttribute('aria-label') }));
  ok(/Fiche intermédiaire/.test(lab.p) && lab.n === 'Réduire la fiche', `poignée et commande accessibles (« ${lab.p} » ; « ${lab.n} »)`);
  ok(e.ctrlBas <= e.top + 1, 'commandes de la carte au-dessus de la fiche intermédiaire');
  await page.click('[data-acs-niv]'); await att(500); e = await etat();
  ok(e.niv === 'réduit' && e.h / e.ih < 0.16 && e.nom === nom, `commande « Réduire » : fiche réduite (${Math.round(e.h / e.ih * 100)} % de l'écran), même repère`);
  ok(e.ctrlBas <= e.top + 1 && e.ctrlVu, 'commandes visibles au-dessus de la fiche réduite');
  const g = await page.evaluate(() => { const r = document.querySelector('[data-acs-p]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  let c0 = e.cam; await glisser(g[0], g[1], g[1] - 160); e = await etat();
  ok(e.niv === 'intermédiaire' && await immobile(c0, e), 'glisser la poignée vers le haut : intermédiaire, carte immobile');
  const g2 = await page.evaluate(() => { const r = document.querySelector('[data-acs-p]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  c0 = e.cam; await glisser(g2[0], g2[1], g2[1] - 160); e = await etat();
    ok(e.niv === 'développé' && await immobile(c0, e) && !e.ctrlVu, 'encore vers le haut : développée, carte immobile, commandes masquées');
  const g3 = await page.evaluate(() => { const r = document.querySelector('[data-acs-p]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  c0 = e.cam; await glisser(g3[0], g3[1], g3[1] + 160); e = await etat();
  ok(e.niv === 'intermédiaire' && await immobile(c0, e), 'vers le bas : intermédiaire');
  // déplacer la carte au-dessus de la fiche : réduction automatique, repère conservé
  c0 = e.cam; await glisser(e.ih * 0.15 + 40, 200, 290, 8); e = await etat();
  ok(e.vis && e.niv === 'réduit' && e.nom === nom && !memeCam(c0, e.cam), 'déplacer la carte : fiche réduite automatiquement, repère conservé, carte déplacée');
  c0 = e.cam; await pincer(195, 300, 40, 110); e = await etat();
  ok(e.vis && e.niv === 'réduit' && e.nom === nom && e.cam[2] !== c0[2], 'zoom à deux doigts avec la fiche réduite : zoom appliqué, fiche et repère conservés');
  c0 = e.cam; { const b = await page.locator('[data-acs-p]').first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2; await T('touchStart', [[x, y, 1]]); await att(60); await T('touchEnd', []); } await att(900); e = await etat(); // vrai toucher (CDP) : page.tap exige hasTouch, absent de la WebView Android pilotée
  ok(e.niv === 'intermédiaire' && await immobile(c0, e, false), 'toucher la poignée : retour à mi-hauteur');
  const sel = await page.evaluate(() => { const s = window.__CARTE.atlas.selected && window.__CARTE.atlas.selected(); return s ? s.id : document.querySelector('.atp-panel h2') && document.querySelector('.atp-panel h2').textContent; });
  ok(!!sel, 'repère toujours sélectionné sur la carte');
  // aucune source ni attribution sur la carte
  const src = await page.evaluate(() => { const t = document.querySelector('.atp').innerHTML + document.querySelector('.acs').innerHTML; return /GTADB|Open GTA 6 Map|Sources et licences|<dt>Source<|at-credit/.test(t); });
  ok(!src, 'aucune source affichée sur la carte');
  await page.click('[data-acs-x]'); await att(700);
  const cr = await page.evaluate(() => { const a = document.querySelector('.at-cr'); if (!a) return null; const r = a.getBoundingClientRect(); return { lab: a.getAttribute('aria-label'), href: a.getAttribute('href'), h: r.height, vu: r.width > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a }; });
  ok(cr && cr.vu && cr.h <= 24 && cr.lab === 'Crédits et licences de la carte' && /a-propos\/.*#sources$/.test(cr.href), 'attribution discrète « © » accessible, vers les crédits de la page À propos');
  await page.goto(base + 'carte/index.html?focus=' + id); await page.waitForFunction(() => window.__CARTE && window.__CARTE.atlas, null, { timeout: 30000 }); await att(2500);
  // plein écran : commandes gardées, sortie visible, fiche conservée
  await page.click('[data-explore]'); await att(900);
  const pe = await page.evaluate(() => { const b = document.querySelector('[data-explore]'), r = b.getBoundingClientRect(); return { on: document.documentElement.classList.contains('lg-explore'), sortie: r.width > 0 && r.bottom <= innerHeight && b.getAttribute('aria-label') }; });
  e = await etat();
  ok(pe.on && pe.sortie === 'Quitter le mode exploration' && e.nom === nom && e.ctrlBas <= e.top + 1, 'plein écran : bouton « Quitter » visible, commandes au-dessus de la fiche, même repère');
  await page.click('[data-explore]'); await att(900);
  ok(!(await page.evaluate(() => document.documentElement.classList.contains('lg-explore'))) && (await etat()).nom === nom, 'sortie du plein écran : fiche et repère conservés');
  await page.click('[data-acs-x]'); await att(700); e = await etat();
  ok(!e.vis || e.nom !== nom, `fermer : fiche du repère fermée${e.vis ? ` (vue rendue : « ${e.nom} »)` : ''}`);
  ok(!err.length, `aucune erreur JavaScript${err.length ? ' : ' + err[0] : ''}`);
  return { ko };
}
module.exports = essaiPanneau;
if (require.main === module) {
  const [www, W = '390', H = '844'] = process.argv.slice(2);
  (async () => {
    const { chromium } = require('playwright'); const racine = path.resolve(www);
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
    const srv = http.createServer((q, r) => { let f = path.join(racine, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(8153);
    const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await c.addInitScript(() => { try { localStorage.setItem('gf:bienvenue', '1'); } catch (e) {} });
    const r = await essaiPanneau(await c.newPage(), 'http://localhost:8153/');
    console.log(r.ko ? `${r.ko} échec(s)` : 'tout est bon'); await b.close(); srv.close(); process.exit(r.ko ? 1 : 0);
  })();
}
