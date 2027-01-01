// Complément 7-9, points 7-8 (appli) : focus après retrait d'un favori en « favoris uniquement », puces ≥ 44 px,
// prix inconnu ≠ gratuit dans le comparateur de garages. Simulation Chromium (Playwright), données locales de démonstration.
// Usage : NODE_PATH=/opt/node-tools/node_modules node app/scripts-ci/essai-l7-appli.cjs app/www [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root = 'app/www', W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || ''); r.end(d); }); });
const res = []; const ok = (c, m) => { res.push(!!c); console.log((c ? '✓ ' : '✗ ') + m); };
srv.listen(0, async () => {
  const port = srv.address().port, w = +W, h = +H, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
  await c.addInitScript(() => { if (sessionStorage.getItem('essai7a')) return; sessionStorage.setItem('essai7a', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1');
    localStorage.setItem('lg:favs', JSON.stringify([{ id: 'obey-8f-drafter', type: 'vehicule', t: 'Obey 8F Drafter' }, { id: 'bravado-banshee', type: 'vehicule', t: 'Bravado Banshee' }]));
    sessionStorage.setItem('ui:galerie', JSON.stringify({ q: '', g: '', tri: 'nom', f: ['fav'] })); });
  const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message)); const att = (ms) => p.waitForTimeout(ms);
  const base = `http://localhost:${port}/index.html`;

  // ---------- 7. « favoris uniquement » : retirer un favori ne perd jamais le focus ----------
  await p.goto(base + '#/vehicules'); await att(2600);
  const n0 = await p.evaluate(() => document.querySelectorAll('.cat7 [data-cid]').length);
  await p.locator('.cat7 [data-cid] .cfav').first().focus(); await p.keyboard.press('Enter'); await att(500);
  const f1 = await p.evaluate(() => { const a = document.activeElement, cd = a && a.closest('[data-cid]'); return { n: document.querySelectorAll('.cat7 [data-cid]').length, cfav: !!a && a.classList.contains('cfav'), id: cd && cd.dataset.cid, toast: (document.querySelector('.toast[role=status]') || {}).textContent }; });
  ok(n0 === 2 && f1.n === 1 && f1.cfav, `favoris uniquement (${n0} → ${f1.n}) : focus sur le cœur de la carte suivante (${f1.id})`);
  ok(/retiré des favoris/i.test(f1.toast || ''), `annonce : « ${f1.toast} »`);
  await p.keyboard.press('Enter'); await att(500);
  const f2 = await p.evaluate(() => { const a = document.activeElement; return { n: document.querySelectorAll('.cat7 [data-cid]').length, vide: !!a && !!a.closest('.cvide'), tag: a && (a.className || a.tagName) }; });
  ok(f2.n === 0 && f2.vide, `dernier favori retiré : focus sur le message « aucun résultat » (${f2.tag})`);

  // ---------- 7. puces des familles et raccourcis ≥ 44 px ----------
  for (const r of ['vehicules', 'armes']) {
    await p.goto(base + '#/' + r); await att(1800);
    const m = await p.evaluate(() => { const L = [...document.querySelectorAll('.cfam .chip, .craccs .chip')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect().height); return L.length ? Math.round(Math.min(...L)) : 0; });
    ok(m >= 44, `${r} : puces familles et raccourcis ≥ 44 px (min ${m})`);
  }

  // ---------- 8. comparateur de garages : prix inconnu ≠ gratuit ----------
  await p.goto(base + '#/gcomp/mitchel-auto-center,paradise-garage'); await att(1800);
  const g = await p.evaluate(() => { return [...document.querySelectorAll('.gr-cmp-r')].map((r) => { const v = r.querySelectorAll('.gr-cmp-v'); return [r.querySelector('.gr-cmp-l').textContent.trim(), v[0].textContent.trim(), v[0].classList.contains('win'), v[1].textContent.trim(), v[1].classList.contains('win')]; }); });
  const prix = g.find((x) => /^Prix$/.test(x[0])), pp = g.find((x) => /par place/.test(x[0]));
  ok(prix && !prix[4], `garages : l’édition sans prix ne « gagne » pas comme la moins chère (${prix ? prix.join(' | ') : 'ligne absente'})`);
  ok(pp && !/Gratuit/.test(pp[3]), `garages : prix par place d’une édition sans prix ≠ « Gratuit » (${pp ? pp[3] : 'ligne absente'})`);
  if (!prix) console.log(JSON.stringify(g).slice(0, 400));

  ok(!err.length, `aucune erreur JS ${err.slice(0, 2).join(' | ')}`);
  console.log(`\n${res.filter(Boolean).length}/${res.length} contrôles réussis`);
  await b.close(); srv.close(); process.exit(res.every(Boolean) ? 0 : 1);
});
