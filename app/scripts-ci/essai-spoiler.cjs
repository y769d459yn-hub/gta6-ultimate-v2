// Essai de non-régression du mode sans spoiler de l'appli (02/01/2027) :
// 1. recherche générale : une mission terminée (ou décochée) apparaît (ou disparaît) aussitôt, sans rechargement (cache CORPUS) ;
// 2. accessibilité : un élément flouté n'expose pas son texte aux lecteurs d'écran tant qu'il n'est pas révélé
//    (missions, fiche de mission, secrets, favoris, guides), puis l'expose une fois révélé.
// Usage : node app/scripts-ci/essai-spoiler.cjs <app/www> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(path.resolve(root), p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/index.html`, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: +W < 900 });
  await c.addInitScript(() => { if (sessionStorage.getItem('essaiSp')) return; sessionStorage.setItem('essaiSp', '1'); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:missions', '[]'); });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let ko = 0; const ok = (v, m) => { if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); }; const att = (ms) => p.waitForTimeout(ms);
  const spoil = (on) => p.evaluate((on) => { const P = JSON.parse(localStorage.getItem('lg:prefs') || '{}'); P.spoil = on ? 'off' : ''; localStorage.setItem('lg:prefs', JSON.stringify(P)); }, on);
  const chercher = async (q) => { if (!/#\/recherche$/.test(p.url())) { await p.goto(`${base}#/recherche`); await att(1500); } await p.fill('[data-rq]', ''); await att(200); await p.fill('[data-rq]', q); await att(900);
    return p.evaluate(() => [...document.querySelectorAll('[data-rr] a[href^="#/m/"]')].map((a) => a.getAttribute('href').slice(4))); };
  await p.goto(`${base}#/`); await att(2500);
  // 1. cache de la recherche générale
  await spoil(false); const tous = await chercher('SAW');
  await p.goto(`${base}#/`); await att(400); await spoil(true); await p.reload(); await att(2500);
  const caches = await chercher('SAW'); const cand = tous.filter((id) => !caches.includes(id));
  ok(tous.length > 0 && cand.length > 0, `« SAW » : ${tous.length} mission(s) sans filtre, ${cand.length} masquée(s) en mode sans spoiler`);
  if (cand.length) {
    const id = cand[0];
    await p.goto(`${base}#/m/${encodeURIComponent(id)}`); await att(1200); await p.click('[data-mfait]'); await att(500);
    let L = await chercher('SAW'); ok(L.includes(id), `mission « ${id} » marquée faite : présente aussitôt dans la recherche (sans rechargement)`);
    await p.goto(`${base}#/m/${encodeURIComponent(id)}`); await att(1200); await p.click('[data-mfait]'); await att(500);
    L = await chercher('SAW'); ok(!L.includes(id), `mission décochée : de nouveau masquée aussitôt`);
    // changement de compte ou synchronisation : la progression stockée change sans passer par la fiche
    await p.evaluate((id) => { localStorage.setItem('lg:missions', JSON.stringify([id])); dispatchEvent(new StorageEvent('storage', { key: 'lg:missions' })); }, id);
    await p.fill('[data-rq]', ''); await att(200); L = await chercher('SAW'); ok(L.includes(id), 'progression remplacée (compte, synchronisation) : prise en compte à la recherche suivante');
    await p.evaluate(() => localStorage.setItem('lg:missions', '[]'));
  }
  // 2. accessibilité des éléments floutés (texte absent de l'arbre d'accessibilité tant qu'il n'est pas révélé)
  const fuites = async () => p.evaluate(() => { const vis = (e) => e.getClientRects().length > 0;
    const F = [...document.querySelectorAll('#app .flou')].filter(vis), T = [...new Set(F.map((e) => e.textContent.trim()).filter((t) => t.length > 3))];
    const clairs = [...document.querySelectorAll('#app *')].filter((e) => !e.closest('.flou') && !e.children.length && vis(e)).map((e) => e.textContent.trim());
    return { n: F.length, T: T.filter((t) => !clairs.some((x) => x.includes(t))) }; });
  for (const [h, nom] of [['#/missions', 'liste des missions'], [`#/secrets`, 'secrets'], ['#/favoris', 'favoris'], ['#/guides', 'guides']]) {
    await p.goto(`${base}${h}`); await att(1800); if (h !== '#/secrets') { await p.evaluate(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true; })); await att(400); }
    const f = await fuites(); if (!f.n) { console.log(`· ${nom} : aucun élément flouté affiché (rien à contrôler)`); continue; }
    const snap = await p.locator('#app').ariaSnapshot(); const vus = f.T.filter((t) => snap.includes(t));
    ok(!vus.length, `${nom} : ${f.n} élément(s) flouté(s), aucun texte masqué lisible par un lecteur d'écran (${vus.length}${vus.length ? ' : « ' + vus.slice(0, 2).join(' », « ') + ' »' : ''})`);
    ok(/\(mode sans spoiler\)/.test(snap), `${nom} : libellé générique accessible (« … masqué(e) (mode sans spoiler) »)`);
    if (h === '#/missions' && f.T.length) { const t = f.T[0]; await p.evaluate((t) => { const e = [...document.querySelectorAll('#app .flou')].find((x) => x.textContent.trim() === t); if (e) e.classList.remove('flou'); }, t); await att(300);
      const s2 = await p.locator('#app').ariaSnapshot(); ok(s2.includes(t), `${nom} : une fois révélée, « ${t} » est lue normalement`); }
    if (h === '#/secrets') { const r = await p.evaluate(() => { const d = [...document.querySelectorAll('#app .sx')].find((x) => x.querySelector('summary .flou')); if (!d) return null; for (let x = d; x; x = x.parentElement && x.parentElement.closest('details')) x.open = true; return d.querySelector('summary .flou').textContent.trim(); }); await att(300);
      if (r) { const s3 = await p.locator('#app').ariaSnapshot(); ok(s3.includes(r.slice(0, 40)), `secrets : un secret déplié (flou levé à l'écran) est lu normalement`); } }
  }
  if (cand.length) { await p.goto(`${base}#/m/${encodeURIComponent(cand[0])}`); await att(1300); const f = await fuites(); const snap = await p.locator('#app').ariaSnapshot(); const vus = f.T.filter((t) => snap.includes(t));
    ok(!f.n || !vus.length, `fiche de mission : ${f.n} élément(s) flouté(s), aucun texte masqué lisible (${vus.length})`); }
  ok(!errs.length, `aucune erreur JavaScript (${errs.length}${errs.length ? ' : ' + errs.slice(0, 2).join(' | ') : ''})`);
  console.log(ko ? `${ko} échec(s)` : 'tout est conforme'); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
