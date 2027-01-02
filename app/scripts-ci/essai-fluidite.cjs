// Essai de fluidité et de mémoire de la carte (9 200 repères) : zooms rapides, déplacements, regroupements, changements de filtres.
// Mesures : images par seconde et pires images pendant les gestes, tâches longues (> 50 ms), tas JavaScript et nombre de nœuds
// avant / après 10 cycles (fuite = croissance continue), images du fond gardées en mémoire (limite du moteur).
// Usage : node app/scripts-ci/essai-fluidite.cjs <app/www | docs> [largeur hauteur] [ralentissement processeur]
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [root, W = '390', H = '844', CPU = '1'] = process.argv.slice(2);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(path.resolve(root), p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const c = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: +W < 900, hasTouch: true });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1');
    window.__lt = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(e.duration))).observe({ type: 'longtask', buffered: true }); } catch (e) { /* */ } });
  const p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message)); const cdp = await c.newCDPSession(p);
  let ko = 0; const ok = (v, m) => { if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); }; const att = (ms) => p.waitForTimeout(ms);
  await p.goto(`http://localhost:${srv.address().port}/carte/index.html`); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(2000);
  const nF = await p.evaluate(() => window.__CARTE.atlas.feats().length); console.log(`· ${nF} repères chargés, ${W} × ${H}, processeur ÷${CPU}`);
  if (+CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +CPU });
  const mem = async () => { await cdp.send('HeapProfiler.collectGarbage'); await att(300); return p.evaluate(() => ({ tas: performance.memory.usedJSHeapSize / 1048576, noeuds: document.getElementsByTagName('*').length, marq: document.querySelectorAll('.at-dot, [class^="at-cl"]').length })); };
  // geste mesuré : images entre deux rafraîchissements pendant l'action
  const mesurer = (nom, fn) => p.evaluate(async ([nom, src]) => { const f = new Function('C', 'att', `return (async () => { ${src} })()`); const C = window.__CARTE, att = (ms) => new Promise((r) => setTimeout(r, ms));
    const dt = []; let run = true, t = performance.now(); const tick = (n) => { dt.push(n - t); t = n; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.__lt = [];
    const t0 = performance.now(); await f(C, att); const duree = performance.now() - t0; run = false; await att(50);
    const s = dt.slice(1).sort((a, b) => a - b); return { nom, fps: s.length / (duree / 1000), p95: s[Math.floor(s.length * 0.95)] || 0, pire: s[s.length - 1] || 0, longues: window.__lt.length, maxLongue: Math.max(0, ...window.__lt) }; }, [nom, fn]);
  const G = {
    'zooms rapides': `const a = C.atlas; for (let i = 0; i < 12; i++) { a.zoomAt(innerWidth / 2, innerHeight / 2, i % 2 ? 1 / 2.2 : 2.2); await att(140); } await att(600);`,
    'déplacements': `const a = C.atlas; for (let i = 0; i < 90; i++) { a.cam.x += Math.cos(i / 9) * 120 / a.cam.s * .05; a.cam.y += Math.sin(i / 9) * 120 / a.cam.s * .05; a.render(); await new Promise((r) => requestAnimationFrame(r)); } a.render(true); await att(400);`,
    'regroupements (zoom arrière/avant complet)': `const a = C.atlas; a.reset(); await att(700); for (const s of [.05, .1, .2, .4, .2, .08, .04]) { a.flyTo(a.cam.x, a.cam.y, s, .35); await att(420); }`,
    'changements de filtres': `const ids = Object.keys(C.cats); for (let i = 0; i < 10; i++) { C.solo(ids[i % ids.length]); await att(160); } C.unsolo(); await att(500);`,
  };
  const m0 = await mem(); const R = [];
  for (let cy = 0; cy < 10; cy++) for (const [n, src] of Object.entries(G)) { const r = await mesurer(n, src); if (cy === 0 || cy === 9) R.push({ cy, ...r }); }
  const m1 = await mem();
  for (const r of R.filter((x) => x.cy === 9)) console.log(`· ${r.nom} : ${r.fps.toFixed(0)} images/s, 95 % des images en ${r.p95.toFixed(0)} ms, pire ${r.pire.toFixed(0)} ms, ${r.longues} tâche(s) longue(s) (max ${r.maxLongue.toFixed(0)} ms)`);
  console.log(`· mémoire : tas ${m0.tas.toFixed(1)} → ${m1.tas.toFixed(1)} Mo, nœuds ${m0.noeuds} → ${m1.noeuds}, repères affichés ${m0.marq} → ${m1.marq} (après 10 cycles de 4 gestes)`);
  const m2 = await (async () => { for (let cy = 0; cy < 5; cy++) for (const src of Object.values(G)) await mesurer('x', src); return mem(); })();
  console.log(`· mémoire après 5 cycles de plus : tas ${m2.tas.toFixed(1)} Mo, nœuds ${m2.noeuds}`);
  ok(m2.tas - m1.tas < Math.max(4, (m1.tas - m0.tas)), `pas de fuite mémoire : le tas se stabilise (${m0.tas.toFixed(1)} → ${m1.tas.toFixed(1)} → ${m2.tas.toFixed(1)} Mo)`);
  ok(m2.noeuds < m0.noeuds * 1.5 + 500, `pas d'accumulation de nœuds (${m0.noeuds} → ${m2.noeuds})`);
  const fin = R.filter((x) => x.cy === 9); ok(fin.every((r) => r.pire < (+CPU > 1 ? 400 : 150)), `aucune image figée au-delà de ${+CPU > 1 ? 400 : 150} ms pendant les gestes (pire ${Math.max(...fin.map((r) => r.pire)).toFixed(0)} ms)`);
  ok(!err.length, `aucune erreur JavaScript (${err.length}${err.length ? ' : ' + err.slice(0, 2).join(' | ') : ''})`);
  console.log(ko ? `${ko} échec(s)` : 'tout est conforme'); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
