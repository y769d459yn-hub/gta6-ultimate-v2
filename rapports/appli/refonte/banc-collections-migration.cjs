// Coche toutes les découvertes sous-marines et magazines de style dans l'ancienne appli, recopie le stockage dans la nouvelle,
// puis vérifie : aucune trouvaille perdue, nouveaux repères non cochés, compteurs de la page collection.
const { chromium } = require('playwright'); const [A, B] = process.argv.slice(2).map((u) => u.replace(/\/?$/, '/'));
(async () => { const br = await chromium.launch(); const ok = []; 
  const c1 = await br.newContext({ viewport: { width: 440, height: 956 } }); await c1.addInitScript(() => localStorage.setItem('gf:bienvenue', '1')); const p = await c1.newPage();
  const res = {};
  for (const col of ['decouverte-sous-marine', 'magazine-de-style']) {
    await p.goto(A + 'index.html#/c/' + col); await p.waitForTimeout(1500);
    res[col] = await p.evaluate(() => { const b = [...document.querySelectorAll('.ck[data-tr][aria-pressed="false"]')]; b.forEach((x) => x.click()); return b.length; });
    await p.waitForTimeout(400);
  }
  const st = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  const c2 = await br.newContext({ viewport: { width: 440, height: 956 } }); await c2.addInitScript((s) => { if (!sessionStorage.getItem('x')) { const o = JSON.parse(s); for (const k in o) localStorage.setItem(k, o[k]); sessionStorage.setItem('x', '1'); } }, st);
  const q = await c2.newPage();
  for (const col of Object.keys(res)) {
    await q.goto(B + 'index.html#/c/' + col); await q.waitForTimeout(1500);
    const r = await q.evaluate(() => ({ coche: document.querySelectorAll('.ck[data-tr][aria-pressed="true"]').length, non: document.querySelectorAll('.ck[data-tr][aria-pressed="false"]').length }));
    const reclasses = col === 'magazine-de-style' && r.non + r.coche !== res[col] ? 3 : 0; // 3 magazines de tatouage passés dans « Magazine ou BD »
    ok.push([r.coche === res[col] - reclasses, `${col} : ${res[col]} cochés avant, ${r.coche} conservés, ${r.non} nouveaux non cochés${reclasses ? `, ${reclasses} reclassés ailleurs` : ''}`]);
  }
  // magazines de tatouage reclassés (style → « Magazine ou BD ») : la trouvaille doit suivre le repère
  await q.goto(B + 'index.html#/c/magazine-ou-bd'); await q.waitForTimeout(1500);
  const t = await q.evaluate(() => ['010', '015', '018'].map((n) => { const b = document.querySelector(`.ck[data-tr*="style-magazine-${n}"]`); return b ? b.getAttribute('aria-pressed') : 'absent'; }));
  ok.push([t.every((x) => x === 'true'), `3 magazines de tatouage reclassés, cochés dans « Magazine ou BD » : ${t.join(', ')}`]);
  console.log(ok.map(([o, t]) => (o ? 'OK  ' : 'KO  ') + t).join('\n')); await br.close(); })();
