// Audit de la carte (refonte des fiches, 31/12) : liste des repères réellement visibles par défaut dans l'appli construite.
// Usage : NODE_PATH=/opt/node-tools/node_modules node tools/carte-visibles.cjs app/www sortie.json
// Ouvre carte/index.html sans préférence enregistrée (premier lancement), choisit « Tout afficher » (toutes les catégories,
// options par défaut), récupère le filtre appliqué par carte.js et liste les repères qui le passent ; aucune donnée personnelle, aucune requête externe (fichiers embarqués seulement).
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [www, out] = process.argv.slice(2);
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : r.abort('internetdisconnected')));
  const p = await c.newPage(); await p.goto(`http://localhost:${srv.address().port}/carte/index.html`);
  await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => { const C = window.__CARTE, a = C.atlas; let fn = null; const sf = a.setFilter; a.setFilter = (f) => { fn = f; sf(f); }; const vide = C.state.vide, sel0 = [...C.sel]; C.sel.clear(); Object.keys(C.cats).forEach((k) => C.sel.add(k)); C.state.vide = false; C.applyFilter(); a.setFilter = sf; // « Tout afficher » : toutes les catégories, options par défaut
    const F = a.feats().filter((f) => !f.label); return { total: F.length, visibles: F.filter((f) => fn(f)).map((f) => f.id), selection: [...C.sel], premierLancement: { vide, categories: sel0 } }; });
  fs.writeFileSync(out, JSON.stringify(R)); console.log(`repères : ${R.total}, visibles par défaut : ${R.visibles.length}, catégories : ${R.selection.join(',')}`);
  await b.close(); srv.close();
});
