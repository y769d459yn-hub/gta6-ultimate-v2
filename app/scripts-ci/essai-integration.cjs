// Intégration lots 1 à 9 : recherches « SAW » et « Papa AudaCity » (carte et recherche du site), repères masqués par défaut
// toujours accessibles par lien direct, et total des repères visibles au premier lancement (8 940, inchangé depuis le lot 1).
// Usage : node app/scripts-ci/essai-integration.cjs <racine (docs ou app/www)> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), w = +W, h = +H;
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  // aucune requête externe : les essais tournent sur les fichiers locaux seulement
  await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : r.abort('internetdisconnected')));
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const u = `http://localhost:${srv.address().port}/`, att = (ms) => p.waitForTimeout(ms);
  // 1. recherche du site (page Recherche, identique sur le site et dans l'appli)
  await p.goto(u + 'recherche/'); await att(1500);
  const rs = async (q) => { await p.fill('#rs-input', q); await att(900); return p.evaluate(() => [...document.querySelectorAll('#rs-results a')].map((a) => a.getAttribute('href') || '')); };
  for (const q of ['Papa AudaCity', 'papa audacity', 'PAPA AUDACITY']) { const R = await rs(q); ok(R.length && /audacity/.test(R[0]) && R.slice(0, 3).filter((x) => /audacity/.test(x)).length === 2, `recherche du site « ${q} » : les deux missions AudaCity en tête (${R.slice(0, 2).map((x) => x.replace(/.*missions\//, '')).join(', ')})`); }
  let R = await rs('SAW'); ok(R.some((x) => /manhunt-hyde-island/.test(x)), `recherche du site « SAW » : mission Chasse à l’homme — SAW (${R.length} résultat(s))`);
  // 2. recherche de la carte
  await p.goto(u + 'carte/'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(1500);
  const rc = async (q) => { await p.fill('#atp-q', q); await att(500); return p.evaluate(() => { const bx = document.querySelector('.l4'); return { R: [...bx.querySelectorAll('[data-l4-go]')].map((x) => x.querySelector('b').textContent), vide: (bx.querySelector('.l4-vide') || {}).textContent || '' }; }); };
  for (const q of ['SAW', 'saw']) { const r = await rc(q); ok(r.R[0] === 'Saw Easter Egg', `carte « ${q} » : « Saw Easter Egg » en tête (${r.R.length} résultat(s))`); }
  // aucune mission AudaCity n'a de repère sur la carte : réponse honnête, aucun résultat inventé
  const ref = await p.evaluate(() => window.__CARTE.atlas.feats().filter((f) => /audacity/i.test(JSON.stringify(f))).length);
  const ra = await rc('Papa AudaCity'); ok(ref === 0 ? !ra.R.length && /Aucun repère ne correspond/.test(ra.vide) : ra.R.length > 0, `carte « Papa AudaCity » : ${ref} repère dans les données, ${ra.R.length} résultat affiché (« ${ra.vide.slice(0, 50)} »)`);
  await p.fill('#atp-q', ''); await att(300);
  // 3. total visible au premier lancement (toutes catégories, options par défaut) : même filtre que la carte
  const vis = await p.evaluate(() => { const C = window.__CARTE, a = C.atlas; let fn = null; const sf = a.setFilter; a.setFilter = (f) => { fn = f; sf(f); }; const bt = [...document.querySelectorAll('button')].find((x) => /Tout afficher/.test(x.textContent)); if (bt) bt.click(); a.setFilter = sf; const F = a.feats().filter((f) => !f.label); return fn ? { t: F.length, v: F.filter((f) => fn(f)).length, hv: F.filter((f) => f.hv && !f.dbl).map((f) => f.id), dbl: F.filter((f) => f.dbl).map((f) => f.id), nv: F.filter((f) => !f.hv && !fn(f)).map((f) => f.id) } : null; });
  ok(vis && vis.t === 9200 && vis.v === 8940, `repères : ${vis && vis.t} (hors 6 étiquettes de lieux), visibles au premier lancement : ${vis && vis.v}`);
  // 4. repères masqués par défaut : chacun s'ouvre par un lien direct (carte/?focus=…), deux par cause
  const ech = vis ? [...vis.hv.slice(0, 2), ...vis.dbl.slice(0, 2), ...vis.nv.slice(0, 2)] : [];
  for (const id of ech) {
    await p.goto(u + 'carte/?focus=' + encodeURIComponent(id)); await att(3200);
    const s = await p.evaluate((id) => { const f = window.__CARTE.atlas.feats().find((x) => x.id === id); const t = document.querySelector('.acs-t'); return { nom: f && f.nom, t: t && t.textContent.trim() }; }, id);
    ok(s.t && s.nom && s.t.includes(s.nom.slice(0, 20)), `lien direct vers un repère masqué (${id}) : fiche « ${s.t} »`);
  }
  ok(!errs.length, `erreurs JavaScript : ${errs.length} ${errs.slice(0, 2).join(' | ')}`);
  console.log(`intégration 1-9 (${root.includes('www') ? 'appli' : 'site'} ${w}×${h}) : ${n - ko}/${n}`);
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
