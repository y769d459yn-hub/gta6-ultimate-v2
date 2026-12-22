// codes : PS5 et Xbox, séquences longues, plein écran ; aucune touche seule sur une ligne
const { chromium } = require('playwright'); const B = 'http://localhost:8765/';
(async () => { const br = await chromium.launch(); let ko = 0;
  for (const [w, h] of [[360, 800], [430, 932]]) for (const pf of ['ps5', 'xbox']) {
    const c = await br.newContext({ viewport: { width: w, height: h } }); await c.addInitScript((pf) => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:prefs', JSON.stringify({ pf })); }, pf);
    const p = await c.newPage(); await p.goto(B + 'index.html#/codes'); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const out = []; document.querySelectorAll('.dpad').forEach((d) => { const t = [...d.children].map((s) => Math.round(s.getBoundingClientRect().top)); const rows = {}; t.forEach((y) => rows[y] = (rows[y] || 0) + 1); const v = Object.values(rows); if (v.length > 1 && v[v.length - 1] === 1) out.push('seule:' + t.length); if (d.scrollWidth > d.clientWidth + 1 || d.getBoundingClientRect().right > innerWidth) out.push('déborde:' + t.length); }); return { n: document.querySelectorAll('.dpad').length, max: Math.max(...[...document.querySelectorAll('.dpad')].map((d) => d.children.length)), pb: out, kbd: [...document.querySelectorAll('.pads kbd')].map((k) => k.textContent).join('+') }; });
    if (r.pb.length) ko++; console.log(`${w}px ${pf}: ${r.n} séquences (max ${r.max} touches), ${r.pb.length ? 'PROBLÈME ' + r.pb.slice(0, 3) : 'lignes équilibrées'}`);
    // plein écran sur la séquence la plus longue
    const i = await p.evaluate(() => { const D = [...document.querySelectorAll('.dpad')]; let m = 0; D.forEach((d, k) => { if (d.children.length > D[m].children.length) m = k; }); D[m].scrollIntoView({ block: 'center' }); return m; });
    await p.waitForTimeout(300); const btn = await p.evaluateHandle((m) => document.querySelectorAll('.dpad')[m].closest('.card').querySelector('[data-kfs],button[class*=fs],button:has(.ic)'), i);
    const fsb = await p.evaluateHandle((m) => [...document.querySelectorAll('.dpad')[m].closest('.card, article, div').parentElement.querySelectorAll('button')].find((b) => /Plein écran/.test(b.textContent)), i);
    if (fsb && (await fsb.evaluate((b) => !!b))) { await fsb.click(); await p.waitForTimeout(500);
      const f = await p.evaluate(() => { const s = [...document.querySelectorAll('.kfs-s span')]; const t = s.map((x) => Math.round(x.getBoundingClientRect().top)); const rows = {}; t.forEach((y) => rows[y] = (rows[y] || 0) + 1); const v = Object.values(rows); const kb = [...document.querySelectorAll('.kfs-p kbd')].map((k) => k.textContent).join('+'); const lastB = Math.max(...s.map((x) => x.getBoundingClientRect().bottom)); return { n: s.length, rows: v.join('/'), kb, horsEcran: lastB > innerHeight }; });
      const bad = (f.rows.split('/').pop() === '1' && f.n > 1) || f.horsEcran; if (bad) ko++;
      console.log(`   plein écran : ${f.n} touches en lignes ${f.rows}, ${f.kb}${f.horsEcran ? ' HORS ÉCRAN' : ''}`);
      if (w === 360) await p.screenshot({ path: `${process.argv[2]}/kfs-${pf}.png` }); }
    await c.close(); }
  console.log(ko ? ko + ' problème(s)' : 'codes : tout est OK'); await br.close(); })();
