// Accessibilité lot 5 (simulation Chromium) : mouvement réduit, parcours au clavier, débordements à 300 px (zoom 130 % sur 390 px)
// Usage : node app/scripts-ci/essai-l5-acces.cjs <app/www> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = process.argv[2], [w, h] = [+process.argv[3] || 390, +process.argv[4] || 844];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await c.addInitScript(() => { if (sessionStorage.getItem('a')) return; sessionStorage.setItem('a', 1); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  await p.goto(`http://localhost:${srv.address().port}/carte/`); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const C = window.__CARTE; C.unsolo(); C.sel.clear(); C.sel.add('collection'); C.state.vide = false; C.comptes(); C.applyFilter(); C.atlas.flyTo(1700, -1650, 0.3, 0); }); await p.waitForTimeout(900);
  // clavier : atteindre « Voir la liste » à la tabulation, ouvrir avec Entrée
  let trouve = false; await p.focus('.atp-sbar input, input[type=search]'); await p.waitForTimeout(300); let nt = 0; for (let i = 0; i < 80 && !trouve; i++, nt++) { await p.keyboard.press('Tab'); await p.waitForTimeout(i ? 0 : 200); trouve = await p.evaluate(() => document.activeElement && (document.activeElement.dataset.l4b === 'liste' || document.activeElement.hasAttribute('data-acs-liste'))); }
  ok(trouve, `clavier : « Voir la liste » atteint à la tabulation (${nt + 1} pressions depuis la recherche)`); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelector('.l4').dataset.vue === 'zone' && document.activeElement.id === 'l4-t'), 'clavier : zone ouverte, focus sur le titre');
  const seq = []; for (let i = 0; i < 30; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return a && a.closest('.l4') ? (a.dataset.l5Fam || a.dataset.l5Port || (a.dataset.l5Prep && 'prep:' + a.dataset.l5Prep) || (a.hasAttribute('data-l5-liste') && 'liste') || a.tagName) : 'HORS'; })); }
  // panneau non modal (la carte reste utilisable, par exemple pour choisir le départ) : ses commandes viennent d'abord, dans l'ordre de lecture
  const nb = await p.evaluate(() => [...document.querySelectorAll('.l4 button')].filter((b) => b.getClientRects().length).length), av = seq.indexOf('HORS');
  ok(av >= nb - 1, `clavier : toutes les commandes du panneau atteintes avant la carte (${av} arrêts pour ${nb} boutons : ${seq.slice(0, av).join(', ')})`);
  await p.evaluate(() => document.querySelector('[data-l5-fam="collection"]').click()); await p.waitForTimeout(250);
  await p.focus('[data-l5-prep]'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await p.focus('[data-l5-go]'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.querySelector('.l4').dataset.vue === 'col'), 'clavier : collecte commencée à la touche Entrée');
  await p.focus('[data-l5-ok]'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-l5-suiv')), 'clavier : après « Marquer », le focus va sur « Suivante »');
  ok(await p.evaluate(() => /marqué comme trouvé/.test(document.querySelector('.l4 + .sr-only, [aria-live=polite].sr-only') ? [...document.querySelectorAll('.sr-only[aria-live]')].map((x) => x.textContent).join(' ') : '')), 'lecteur d’écran : annonce « marqué comme trouvé »');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.l5-pl') || document.body).strokeDasharray === 'none' || !document.querySelector('.l5-pl')), 'mouvement réduit : tracé sans animation (trait continu atténué)');
  const deb = await p.evaluate(() => [...document.querySelectorAll('.l4 *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.className || e.tagName).slice(0, 4));
  ok(!deb.length, `aucun débordement horizontal du panneau à ${w} px (${deb.join(', ')})`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.querySelector('.l4').hidden), 'Échap ferme le panneau (collecte mise en pause)');
  ok(!errs.length, `erreurs JavaScript : ${errs.length}`); console.log(`${w}×${h} accessibilité lot 5 : ${n - ko}/${n}`); await b.close(); srv.close();
});
