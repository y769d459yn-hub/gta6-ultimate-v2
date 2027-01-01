// Essai du bouton Retour d'Android (lot 6.1) sur la copie de l'appli : plugin App de Capacitor simulé (appel du gestionnaire
// « backButton » enregistré par natif.js). Vérifie que chaque appui ferme d'abord ce qui est ouvert sur la carte, qu'une page
// ouverte sans historique revient à l'accueil, et qu'à l'accueil il faut deux appuis rapprochés pour quitter.
// Usage : node app/scripts-ci/essai-retour.cjs <app/www> [largeur hauteur]
// Simulation Chromium (Playwright), pas un appareil Android.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: +W < 900 });
  await c.addInitScript(() => {
    localStorage.setItem('gf:bienvenue', '1');
    window.__ls = {}; window.__exit = 0;
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (n) => n === 'App', Plugins: { App: { addListener: (n, f) => { window.__ls[n] = f; return Promise.resolve({ remove() {} }); }, exitApp: () => { window.__exit++; } } } };
  });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms), ev = (fn, a) => p.evaluate(fn, a);
  const retour = async (canGoBack) => { await ev((g) => window.__ls.backButton({ canGoBack: g }), canGoBack); await att(500); };
  const vu = (q) => ev((q) => { const e = document.querySelector(q); return !!e && !e.hidden && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }, q);
  const base = `http://localhost:${srv.address().port}/`;
  await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000 && window.__ls && window.__ls.backButton, null, { timeout: 60000 }); await att(800);
  ok(typeof (await ev(() => typeof window.__ls.backButton)) === 'string' && await ev(() => typeof window.__ls.backButton === 'function'), 'gestionnaire du bouton Retour enregistré');
  // fiche avec photo → visionneuse : Retour ferme la visionneuse, puis la fiche, sans quitter la carte
  await ev(() => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.img && !x.dbl && !x.hv && !x.commu); C.unsolo(); C.sel.add(f.cat); C.state.vide = false; C.comptes(); C.applyFilter(); C.atlas.select(f, { fly: true, s: 0.6 }); }); await att(1500);
  ok(await vu('.acs'), 'fiche ouverte');
  await ev(() => { const z = document.querySelector('[data-acs-zoom]'); if (z) z.click(); }); await att(500);
  const z0 = await vu('.l6-z'); await retour(true);
  ok(z0 && !(await vu('.l6-z')) && await vu('.acs') && /\/carte\//.test(p.url()), 'Retour ferme la visionneuse photo, la fiche reste ouverte');
  await ev(() => { const s = document.querySelector('[data-acs-part]'); if (s) s.click(); }); await att(400);
  const p0 = await vu('.l6-pt'); await retour(true);
  ok(p0 && !(await vu('.l6-pt')) && await vu('.acs'), 'Retour ferme le partage, la fiche reste ouverte');
  await retour(true);
  ok(!(await vu('.atp-panel')) && !(await ev(() => !!document.querySelector('.acs [data-acs-zoom], .acs [data-acs-part]'))) && /\/carte\//.test(p.url()) && (await ev(() => window.__exit)) === 0, 'Retour ferme la fiche (retour à la liste de la zone) sans quitter la carte ni l\'appli');
  // vue Zone visible ouverte
  await ev(() => { const b = document.querySelector('.l4-bb'); if (b) b.click(); }); await att(700);
  const l0 = await vu('.l4'); await retour(true);
  ok(l0 && !(await vu('.l4')) && /\/carte\//.test(p.url()), 'Retour ferme la vue Zone visible');
  // plein écran
  await ev(() => { const b = document.querySelector('[data-explore], .atp-ctrl [aria-label*="plein" i]'); if (b) b.click(); }); await att(500);
  const e0 = await ev(() => document.documentElement.classList.contains('lg-explore')); await retour(true);
  ok(e0 && !(await ev(() => document.documentElement.classList.contains('lg-explore'))) && /\/carte\//.test(p.url()), 'Retour quitte le plein écran sans quitter la carte');
  // plus rien d'ouvert, page ouverte sans historique (lien direct) : retour à l'accueil, pas de fermeture
  await retour(false);
  ok((await ev(() => window.__exit)) === 0 && /\/index\.html$|\/$/.test(new URL(p.url()).pathname), `sans historique : Retour mène à l'accueil (${new URL(p.url()).pathname}), appli non fermée`);
  await p.waitForFunction(() => window.__ls && window.__ls.backButton, null, { timeout: 30000 }); await att(600);
  // accueil : un appui = avis, deux appuis rapprochés = fermeture
  await retour(false);
  const avis = await ev(() => { const t = document.getElementById('retour-avis'); return t ? t.textContent : ''; });
  ok((await ev(() => window.__exit)) === 0 && /encore/.test(avis), `accueil, 1er appui : avis « ${avis} », appli non fermée`);
  await retour(false);
  ok((await ev(() => window.__exit)) === 1, 'accueil, 2e appui en moins de 2 s : fermeture demandée');
  await att(2300); await retour(false);
  ok((await ev(() => window.__exit)) === 1, 'accueil, appui isolé plus tard : avis à nouveau, pas de fermeture');
  ok(!errs.length, `erreurs JavaScript : ${errs.length} ${errs.slice(0, 2).join(' | ')}`);
  console.log(`retour Android ${W}×${H} : ${n - ko}/${n}`); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
