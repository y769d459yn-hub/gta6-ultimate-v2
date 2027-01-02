// Compatibilité des mises à jour distantes : parcourt toutes les rubriques de l'appli (code installé) et relève les erreurs
// JavaScript, le nombre d'éléments affichés et les textes d'erreur. À lancer sur l'appli avec ses données embarquées, puis
// avec les données d'une nouvelle publication (copie hybride) : les deux relevés doivent être équivalents.
// Usage : node app/scripts-ci/essai-fumee-rubriques.cjs <app/www> [sortie.json]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, out] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const manq = new Set();
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { manq.add(p); r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'data/ui-donnees.json'), 'utf8'));
  const un = (k) => (Array.isArray(D[k]) && D[k][0] && D[k][0].id) || '';
  const R = ['#/', '#/guides', '#/missions', '#/m/' + (D.missions && D.missions[0].id), '#/vehicules', '#/v/' + un('vehicules'), '#/armes', '#/a/' + un('armes'), '#/arsenal',
    '#/collections', '#/c/' + ((D.collections && D.collections[0] && (D.collections[0].id || D.collections[0].slug)) || ''), '#/garage', '#/garages', '#/g/' + un('garages'), '#/astuces', '#/t/' + un('astuces'),
    '#/codes', '#/secrets', '#/favoris', '#/profil', '#/reperes', '#/historique', '#/parametres', '#/recherche', '#/plustard', '#/horsligne'];
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { if (sessionStorage.getItem('ef')) return; sessionStorage.setItem('ef', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1');
    localStorage.setItem('lg:favs', JSON.stringify([{ id: 'bravado-banshee', type: 'vehicule', t: 'Bravado Banshee' }])); localStorage.setItem('lg:missions', JSON.stringify(['prologue-1'])); localStorage.setItem('lg:carte-trouves', JSON.stringify(['possede:veh:pegassi-tempesta'])); });
  await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : r.abort('internetdisconnected')));
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForTimeout(2500);
  const res = {};
  for (const h of R) {
    const e0 = errs.length; await p.evaluate((h) => { location.hash = h.slice(1); }, h); await p.waitForTimeout(900);
    res[h] = await p.evaluate(() => { const m = document.querySelector('main, #app, .app, body'); const t = m.innerText || ''; return { n: m.querySelectorAll('*').length, txt: t.length, err: /undefined|NaN|\[object Object\]|null null/.test(t) }; });
    res[h].js = errs.slice(e0).map((x) => x.slice(0, 120));
  }
  // carte de l'appli
  const e0 = errs.length; await p.goto(`http://localhost:${srv.address().port}/carte/index.html`); await p.waitForTimeout(4000);
  res.carte = await p.evaluate(() => ({ n: window.__CARTE && window.__CARTE.atlas ? window.__CARTE.atlas.feats().length : -1 })); res.carte.js = errs.slice(e0);
  res.fichiersAbsents = [...manq].filter((x) => !/favicon/.test(x)).slice(0, 20);
  if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
  const ko = Object.entries(res).filter(([k, v]) => v && (v.js && v.js.length || v.err));
  for (const [k, v] of Object.entries(res)) if (k !== 'fichiersAbsents') console.log(`${v.js && v.js.length || v.err ? '✗' : '✓'} ${k} : ${v.n} éléments${v.txt != null ? `, ${v.txt} caractères` : ''}${v.err ? ', texte suspect (undefined/NaN)' : ''}${v.js && v.js.length ? ', erreurs : ' + v.js.join(' | ') : ''}`);
  console.log(`fichiers absents demandés : ${res.fichiersAbsents.length} ${res.fichiersAbsents.join(', ')}`);
  console.log(`rubriques : ${Object.keys(res).length - 1 - ko.length}/${Object.keys(res).length - 1}`);
  await b.close(); srv.close(); process.exit(ko.length ? 1 : 0);
});
