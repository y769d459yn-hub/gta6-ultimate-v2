// Banc longue session (local uniquement) : 300 navigations (fiches, recherches, catégories, carte) ; mémoire JS (performance.memory, Chromium)
// et temps de rendu mesurés tous les 50 pas, pour détecter fuite ou ralentissement progressif. Usage : node banc-longue-session.cjs [url]
const { chromium } = require('playwright'); const B = process.argv[2] || 'http://localhost:8765/';
(async () => { const br = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }); const c = await br.newContext({ viewport: { width: 440, height: 956 }, isMobile: true, hasTouch: true });
  await c.addInitScript(() => localStorage.setItem('gf:bienvenue', '1')); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(B + 'index.html#/'); await p.waitForTimeout(1500);
  const ids = await p.evaluate(async () => { const d = await (await fetch('data/ui-donnees.json')).json(); return { v: d.vehicules.map((x) => x.s), a: d.armes.map((x) => x.id), m: d.missions.map((x) => x.id) }; });
  const R = []; for (let i = 0; i < 300; i++) { const k = i % 6; R.push(k === 0 ? '#/v/' + ids.v[i % ids.v.length] : k === 1 ? '#/a/' + ids.a[i % ids.a.length] : k === 2 ? '#/m/' + ids.m[i % ids.m.length] : k === 3 ? '#/recherche' : k === 4 ? '#/vehicules' : '#/missions'); }
  const mesures = []; const t0 = Date.now();
  for (let i = 0; i < R.length; i++) {
    const d = Date.now(); await p.evaluate((h) => { location.hash = h; }, R[i]); await p.waitForFunction(() => document.querySelector('#app') && document.querySelector('#app').children.length > 0); await p.waitForTimeout(60);
    if (R[i] === '#/recherche') { const s = await p.$('input[type=search]'); if (s) await s.fill(['cheetah', 'lucia', 'couteau', ''][i % 4]); }
    if (i % 50 === 0 || i === R.length - 1) { await p.evaluate(() => window.gc && window.gc()); const m = await p.evaluate(() => [performance.memory.usedJSHeapSize / 1048576, document.getElementsByTagName('*').length]); mesures.push({ pas: i, heap_mo: +m[0].toFixed(1), noeuds: m[1], ms_navigation: Date.now() - d }); }
  }
  // carte : 40 ouvertures/fermetures avec déplacement
  for (let j = 0; j < 40; j++) { await p.goto(B + 'carte/index.html'); await p.waitForTimeout(400); await p.mouse.move(220, 480); await p.mouse.down(); await p.mouse.move(120, 380, { steps: 5 }); await p.mouse.up(); await p.goto(B + 'index.html#/'); await p.waitForTimeout(150); }
  await p.evaluate(() => window.gc && window.gc()); const fin = await p.evaluate(() => performance.memory.usedJSHeapSize / 1048576);
  console.log(JSON.stringify({ mesures, heap_apres_carte_mo: +fin.toFixed(1), duree_s: Math.round((Date.now() - t0) / 1000), erreurs_js: [...new Set(errs)].slice(0, 5) }, null, 1));
  await br.close(); })();
