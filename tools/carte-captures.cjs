// Captures avant/après de la fiche de repère de l'appli (refonte du 31/12), aux mêmes coordonnées et au même zoom.
// Usage : NODE_PATH=/opt/node-tools/node_modules node tools/carte-captures.cjs <www> <dossier sortie> [largeur hauteur] [échelle]
// Hors ligne (fichiers embarqués seulement), premier lancement, aucune donnée personnelle.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [www, out, w = '390', h = '844', ech = '2'] = process.argv.slice(2);
const CAS = [
  ['1-saw', 'o-easter-egg-035'], ['2-chariot-rdr', 'o-easter-egg-283'], ['3-caisse-jaune', 'o-yellow-loot-box-007'],
  ['5-cache-motards', 'o-random-event-837'], ['6-vraie-photo', 'o-vehicle-mod-shop-015'],
];
fs.mkdirSync(out, { recursive: true });
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), base = `http://localhost:${srv.address().port}/`;
  const ctx = async () => { const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 900, hasTouch: true, deviceScaleFactor: +ech });
    await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
    await c.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected'))); return c; };
  const ouvrir = async (p) => { await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await p.waitForTimeout(1200); };
  const mesures = [];
  for (const [nom, id] of CAS) {
    const c = await ctx(), p = await c.newPage(); await ouvrir(p);
    const t0 = await p.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); if (!f) return -1; const t = performance.now(); C.atlas.select(f, { fly: false, s: 0.6 }); C.atlas.flyTo(f.x, f.y, 0.6, 0); return t; }, id);
    if (t0 < 0) { console.log(nom, 'introuvable'); await c.close(); continue; }
    await p.waitForSelector('.acs:not([hidden]) h2', { timeout: 10000 }).catch(() => {});
    const dt = await p.evaluate((t) => performance.now() - t, t0); await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(out, `${nom}-a-premier-toucher.png`) });
    const g = await p.$('[data-acs-p]'); if (g) { await g.click(); await p.waitForTimeout(600); await p.screenshot({ path: path.join(out, `${nom}-b-deplie.png`) }); }
    const info = await p.evaluate(() => { const s = document.querySelector('.acs'); if (!s || s.hidden) return null; const r = s.getBoundingClientRect(); return { h: Math.round(r.height), titre: (s.querySelector('h2') || {}).textContent, coupe: [...s.querySelectorAll('h2,p,small')].some((e) => e.scrollWidth > e.clientWidth + 1) }; });
    mesures.push({ cas: nom, id, ouverture_ms: Math.round(dt), feuille: info }); await c.close();
  }
  // 4 : plusieurs catégories actives, vue d'une région entière (cercles de regroupement et noms de zones)
  { const c = await ctx(), p = await c.newPage(); await ouvrir(p);
    await p.evaluate(() => { const C = window.__CARTE; C.sel.clear(); ['collection', 'secrets', 'missions', 'argent'].forEach((k) => C.sel.add(k)); C.state.vide = false; C.applyFilter(); C.atlas.flyTo(-2600, 4200, 0.08, 0); });
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, '4-categories-region.png') });
    mesures.push({ cas: '4-categories-region', groupes: await p.$$eval('.at-cl', (L) => L.length), noms_de_zone: await p.$$eval('.at-lbl', (L) => L.filter((e) => e.getClientRects().length).length) }); await c.close(); }
  fs.writeFileSync(path.join(out, 'mesures.json'), JSON.stringify(mesures, null, 1)); console.log(JSON.stringify(mesures));
  await b.close(); srv.close();
});
