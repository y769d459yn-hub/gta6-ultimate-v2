// Captures brutes réelles de la rubrique « Garages et propriétés » (app/www), pour le visuel App Store proposé (1.0.2).
// Données de démonstration (aucun compte) : 6 garages cochés, 2 véhicules rangés. Aucune image d'origine Rockstar à l'écran
// (illustrations propres à l'appli, pas de photo de véhicule dans le cadre).
// Usage : node app/store/aso/garages/captures-garages.cjs <app/www> <dossier de sortie>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [W, OUT] = process.argv.slice(2).map((p) => path.resolve(p)); fs.mkdirSync(OUT, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
const TR = ['possede:o-garage-002', 'possede:o-garage-005', 'possede:o-garage-003', 'possede:o-garage-013', 'possede:o-garage-010', 'possede:o-garage-016', 'possede:gplus:o-garage-009',
  'possede:veh:pfister-growler', 'possede:veh:annis-venturas-blvd-elegy-90', 'possede:vinfo:pfister-growler|o-garage-016||1', 'possede:vinfo:annis-venturas-blvd-elegy-90|o-garage-013||2'];
const G = { 'gf:bienvenue': '1', 'gf:demo': '1', 'lg:carte-trouves': JSON.stringify(TR), 'lg:prefs': JSON.stringify({ spoil: 'off' }) };
(async () => {
  await new Promise((ok) => srv.listen(8797, ok));
  const b = await chromium.launch();
  for (const [dev, w, h, dpr] of [['iphone', 390, 844, 3], ['ipad', 820, 1180, 2]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
    await c.addInitScript((g) => { Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('gf:ouv', '1'); }, G);
    const p = await c.newPage();
    await p.goto('http://localhost:8797/index.html#/garages'); await p.waitForSelector('.gr-dash'); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, `${dev}-9-garages.png`) });
    if (dev === 'iphone') {
      await p.goto('http://localhost:8797/index.html#/gcomp/mitchel-auto-center,pegassi-residences-garage'); await p.waitForSelector('.gr-cmp'); await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(OUT, 'iphone-9b-comparer.png') });
    }
    await c.close();
  }
  await b.close(); srv.close(); console.log('captures brutes garages :', OUT);
})();
