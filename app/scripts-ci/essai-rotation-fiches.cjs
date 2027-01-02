// Essai de non-régression : rotation d'une fiche de l'appli (véhicule, arme, garage, mission), 956 × 440 ↔ 440 × 956 (02/01/2027).
// Défaut corrigé : la disposition liste + fiche (.md, à partir de 900 px) restait en place après le passage en portrait ;
// le catalogue entier s'affichait au-dessus de la fiche (fiche à plusieurs milliers de pixels du haut).
// Usage : node app/scripts-ci/essai-rotation-fiches.cjs <app/www> [largeur hauteur du portrait]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, PW = '440', PH = '956'] = process.argv.slice(2); const pw = +PW, ph = +PH;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(path.resolve(root), p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/index.html`, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: ph, height: pw }, hasTouch: true, isMobile: true });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let ko = 0; const ok = (v, m) => { if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms);
  const etat = () => p.evaluate(() => { const f = document.querySelector('#app .fiche'), h = document.querySelector('#app .fiche h1') || document.querySelector('#app .fiche h2'), l = document.querySelector('.md > .liste');
    return { md: !!document.querySelector('.md'), liste: !!l && l.getClientRects().length > 0 && getComputedStyle(l).display !== 'none', haut: f ? Math.round(f.getBoundingClientRect().top + scrollY) : -1, titre: h ? h.textContent.trim() : '', hash: location.hash, y: Math.round(scrollY), fh: f ? f.getBoundingClientRect().height : 0 }; });
  for (const [rub, pre] of [['vehicules', 'v'], ['arsenal', 'a'], ['garages', 'g'], ['missions', 'm']]) {
    await p.setViewportSize({ width: ph, height: pw }); await p.goto(`${base}#/${rub}`); await att(2200);
    const lien = await p.evaluate((pre) => { const a = [...document.querySelectorAll(`a[href^="#/${pre}/"]`)][3] || document.querySelector(`a[href^="#/${pre}/"]`); return a && a.getAttribute('href'); }, pre);
    if (!lien) { ok(false, `${rub} : aucune fiche trouvée`); continue; }
    await p.goto(`${base}${lien}`); await att(1800);
    const MD = ph >= 900; let e0 = await etat(); ok(MD ? e0.md && e0.liste : !e0.md, `${rub} (${ph} × ${pw}) : ${MD ? 'liste + fiche côte à côte' : 'fiche seule (moins de 900 px de large)'} (« ${e0.titre} »)`);
    await p.evaluate(() => scrollTo(0, 260)); await att(300); e0 = await etat();
    await p.setViewportSize({ width: pw, height: ph }); await att(1200); let e = await etat();
    ok(!e.liste && e.haut >= 0 && e.haut < 400, `${rub} → portrait : fiche en haut de l'écran (à ${e.haut} px du haut ; avant correction plusieurs milliers), catalogue non empilé`);
    ok(e.titre === e0.titre && e.hash === e0.hash, `${rub} → portrait : même fiche (« ${e.titre} »), même adresse`);
    const hMax = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); ok(!MD || Math.abs(e.y - Math.min(e0.y, hMax)) <= 60, `${rub} → portrait : défilement conservé (${e0.y} → ${e.y} px ; défilement possible ${hMax} px)`);
    await p.setViewportSize({ width: ph, height: pw }); await att(1200); e = await etat();
    ok((MD ? e.md && e.liste : !e.md) && e.titre === e0.titre, `${rub} → paysage : ${MD ? 'liste + fiche rétablies' : 'fiche seule'}, même fiche`);
    for (let i = 0; i < 7; i++) { await p.setViewportSize(i % 2 ? { width: ph, height: pw } : { width: pw, height: ph }); await att(i % 3 ? 40 : 300); }
    await att(1200); e = await etat(); ok(e.titre === e0.titre && !e.liste && e.haut < 400, `${rub} : 7 rotations rapides (dernière en portrait), fiche conservée et en haut en portrait (${e.haut} px)`);
  }
  ok(!errs.length, `aucune erreur JavaScript (${errs.length}${errs.length ? ' : ' + errs.slice(0, 2).join(' | ') : ''})`);
  console.log(ko ? `${ko} échec(s)` : 'tout est conforme'); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
