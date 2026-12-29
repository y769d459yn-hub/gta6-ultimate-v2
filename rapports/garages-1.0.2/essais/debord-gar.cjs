const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); let ko = 0;
  for (const [w, h] of [[320, 640], [393, 852], [852, 393], [1032, 1376]]) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: true });
    await ctx.addInitScript(() => { localStorage.setItem('gf:bienvenue', 'existant'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:carte-trouves', '["possede:o-garage-002","possede:veh:pfister-growler"]'); });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
    for (const u of ['#/garages', '#/g/mitchel-auto-center', '#/g/mcclane-garage', '#/gcomp/mitchel-auto-center,atlantic-court', '#/gcomp', '#/vehicules', '#/garage', '#/profil', '#/guides', '#/favoris']) {
      await pg.goto('http://127.0.0.1:8790/index.html' + u); await pg.waitForTimeout(700);
      const r = await pg.evaluate(() => { const W = innerWidth, bad = [...document.querySelectorAll('#app *')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.right > W + 1 && !e.closest('.chips,.segc,.gr-cats,.hs,[style*="overflow"]') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 3).map((e) => e.className || e.tagName); return { sw: document.scrollingElement.scrollWidth, W, bad }; });
      if (r.sw > r.W || r.bad.length) { ko++; console.log(`✗ ${w}x${h} ${u}`, JSON.stringify(r)); }
    }
    if (errs.length) { ko++; console.log('✗ erreurs JS', w, errs.slice(0, 2)); }
    await ctx.close();
  }
  console.log(ko ? ko + ' problème(s)' : 'aucun débordement, aucune erreur'); await br.close(); })();
