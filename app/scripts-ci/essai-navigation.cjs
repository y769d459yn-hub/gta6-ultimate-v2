// Essai de navigation de l'appli (parcours réels, écran tactile) : flèche retour sur les écrans secondaires,
// retour à la vraie provenance, filtres, recherche, défilement et sections dépliées conservés, y compris après
// un passage par une page du site (rechargement). Usage : node essai-navigation.cjs <app/www> [largeur hauteur]
const http = require('http'), fs = require('fs'), path = require('path');
async function essaiNavigation(page, base, journal) {
  const ok = (c, m) => { journal.push((c ? '✓ ' : '✗ ') + m); return c; };
  const h = () => page.evaluate(() => location.hash);
  const attendre = (ms = 700) => page.waitForTimeout(ms);
  const tap = async (sel) => { const e = page.locator(sel).first(); await e.scrollIntoViewIfNeeded(); await e.tap(); await attendre(); };
  await page.goto(base + 'index.html#/'); await attendre(1200);
  // 1. Accueil → Guides (onglet) → Véhicules → flèche
  await tap('.tab a[href="#/guides"]'); await tap('#app a[href="#/vehicules"]');
  ok(await page.locator('#app .ut a[aria-label="Retour"]').count() === 1, 'Véhicules : flèche retour présente');
  // filtre + recherche + défilement
  // longue liste : défilement, fiche, retour
  await page.evaluate(() => scrollTo(0, 1800)); await attendre(400); const yL = await page.evaluate(() => scrollY);
  const fL = await page.evaluate(() => { const a = [...document.querySelectorAll('#app .vc-a')].find((x) => x.getBoundingClientRect().top > 80); return a && a.getAttribute('href'); });
  await page.evaluate((f) => document.querySelector(`#app .vc-a[href="${f}"]`).click(), fL); await attendre(); await tap('#app a[aria-label="Retour"]');
  const yL2 = await page.evaluate(() => scrollY); ok(yL > 1000 && Math.abs(yL2 - yL) < 30, `liste complète : position de défilement conservée (${Math.round(yL)} → ${Math.round(yL2)})`);
  const inp = page.locator('#app input[type="search"]').first(); await inp.fill('pegassi'); await attendre(600);
  await page.evaluate(() => scrollTo(0, 400)); await attendre(200); const y0 = await page.evaluate(() => scrollY);
  const n0 = await page.locator('#app .vc-a').count();
  const fiche = await page.evaluate(() => { const a = [...document.querySelectorAll('#app .vc-a')].find((x) => x.getBoundingClientRect().top > 60); return a && a.getAttribute('href'); });
  await page.evaluate((f) => { const a = document.querySelector(`#app .vc-a[href="${f}"]`); a.click(); }, fiche); await attendre();
  ok((await h()) === fiche, `fiche ouverte (${fiche})`);
  await tap('#app a[aria-label="Retour"]');
  ok((await h()) === '#/vehicules', 'retour de la fiche : liste des véhicules');
  const r1 = await page.evaluate(() => ({ q: (document.querySelector('#app input[type="search"]') || {}).value, y: scrollY, n: document.querySelectorAll('#app .vc-a').length }));
  ok(r1.q === 'pegassi' && r1.n === n0, `recherche conservée (« ${r1.q} », ${r1.n} résultats)`);
  ok(Math.abs(r1.y - y0) < 30, `position de défilement conservée (${Math.round(y0)} → ${Math.round(r1.y)})`);
  await tap('#app .ut a[aria-label="Retour"]');
  ok((await h()) === '#/guides', 'retour de la liste : menu Guides, sans repasser par l’onglet');
  // 2. Missions : chapitre déplié, mission, retour
  await tap('#app a[href="#/missions"]');
  const chap = page.locator('#app details.chap').nth(3); await chap.locator('summary').scrollIntoViewIfNeeded(); await chap.locator('summary').tap(); await attendre(300);
  const nomChap = await chap.locator('summary b').textContent();
  const m = await chap.locator('a[href^="#/m/"]').first().getAttribute('href'); await page.evaluate(() => scrollBy(0, 120)); const y1 = await page.evaluate(() => scrollY);
  await page.evaluate((u) => document.querySelector(`#app a[href="${u}"]`).click(), m); await attendre();
  await tap('#app a[aria-label="Retour"]');
  const r2 = await page.evaluate((n) => ({ h: location.hash, ouv: [...document.querySelectorAll('#app details.chap')].filter((d) => d.open).map((d) => d.querySelector('summary b').textContent), y: scrollY }), nomChap);
  ok(r2.h === '#/missions' && r2.ouv.includes(nomChap), `missions : chapitre « ${nomChap} » toujours déplié au retour`);
  ok(Math.abs(r2.y - y1) < 40, `missions : position conservée (${Math.round(y1)} → ${Math.round(r2.y)})`);
  // 3. passage par une page du site (fiche complète) puis retour du navigateur (geste natif / bouton Android)
  await page.evaluate((u) => document.querySelector(`#app a[href="${u}"]`).click(), m); await attendre();
  const lien = page.locator('#app a.lien-fiche[href*="missions/"]'); if (await lien.count()) { await lien.first().scrollIntoViewIfNeeded(); await lien.first().tap(); await page.waitForLoadState('load'); await attendre(800);
    ok(/\/missions\/[^/]+\/(index\.html)?$/.test(page.url().split('#')[0]), 'page du site ouverte'); await page.goBack(); await attendre(1200);
    ok((await h()) === m, 'retour depuis la page du site : même mission'); await tap('#app a[aria-label="Retour"]');
    const r3 = await page.evaluate(() => ({ h: location.hash, ouv: [...document.querySelectorAll('#app details.chap')].filter((d) => d.open).map((d) => d.querySelector('summary b').textContent) }));
    ok(r3.h === '#/missions' && r3.ouv.includes(nomChap), 'après rechargement : retour aux missions, chapitre toujours déplié'); }
  // 4. geste de retour du système (history.back) = flèche
  await page.goForward(); await attendre(); ok((await h()) === m, 'geste « avancer » : retour sur la mission');
  await page.goBack(); await attendre(); ok((await h()) === '#/missions', 'geste de retour du système (balayage iOS, bouton Android) : missions');
  // 5. lien direct (appli rouverte sur un écran) : la flèche mène à l'écran parent
  { const p2 = await page.context().newPage(); await p2.goto(base + 'index.html#/collections'); await p2.waitForTimeout(1200); // appli rouverte directement sur un écran (nouvelle session)
    await p2.locator('#app .ut a[aria-label="Retour"]').first().tap(); await p2.waitForTimeout(700);
    ok((await p2.evaluate(() => location.hash)) === '#/guides', 'lien direct : la flèche mène au menu Guides'); await p2.close(); }
  // 6. onglets : chaque onglet garde son écran ; la flèche reste dans l'onglet
  await tap('.tab a[href="#/profil"]'); const g = page.locator('#app a[href="#/garage"]'); if (await g.count()) { await g.first().scrollIntoViewIfNeeded(); await g.first().tap(); await attendre();
    await tap('#app a[aria-label="Retour"]'); ok((await h()) === '#/profil', 'Profil → Mon garage → retour : Profil'); }
  // 7. écrans secondaires : tous ont une flèche
  const manque = []; for (const r of ['#/vehicules', '#/armes', '#/missions', '#/collections', '#/codes', '#/astuces', '#/secrets', '#/garage', '#/arsenal', '#/favoris', '#/badges', '#/parametres', '#/comparer']) {
    await page.goto(base + 'index.html' + r); await attendre(500); if (!(await page.locator('#app a[aria-label="Retour"]').count())) manque.push(r); }
  ok(!manque.length, `flèche retour sur les 13 écrans secondaires${manque.length ? ' (manque : ' + manque.join(' ') + ')' : ''}`);
}
module.exports = { essaiNavigation };
if (require.main === module) {
  const www = process.argv[2], W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
  const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
    const { chromium } = require('playwright'); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }); const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
    const J = []; try { await essaiNavigation(p, `http://localhost:${srv.address().port}/`, J); } catch (e) { J.push('✗ arrêt : ' + e.message.split('\n')[0]); }
    J.push((err.length ? '✗ ' : '✓ ') + `erreurs JavaScript : ${err.length} ${err.slice(0, 2).join(' | ')}`);
    const ko = J.filter((x) => x.startsWith('✗')).length; console.log(`${J.length - ko}/${J.length}\n` + J.join('\n')); await b.close(); srv.close(); process.exit(ko ? 1 : 0); });
}
