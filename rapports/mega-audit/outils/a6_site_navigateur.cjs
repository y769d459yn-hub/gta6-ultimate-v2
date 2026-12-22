// Méga-audit, lots 5-6 : chaque page du site construit (docs/) ouverte dans Chromium, en mobile (390×844) et ordinateur (1280×800).
// Défilement complet, puis : erreurs JS, requêtes échouées (fichiers manquants), images non chargées, texte parasite (undefined/null/NaN),
// débordement horizontal, décalage de mise en page cumulé (CLS), LCP. Usage : node a6_site_navigateur.cjs <url de base> <sortie> [max]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [BASE, OUT, MAX] = process.argv.slice(2); const A1 = JSON.parse(fs.readFileSync(path.join(OUT, 'a1-site-statique.json'), 'utf8')).pages;
const pages = process.argv[5] ? process.argv[5].split(",") : Object.keys(A1).filter((p) => !p.startsWith('admin') && !/^appli\//.test(p) && A1[p].h1.length).sort().slice(0, MAX ? +MAX : undefined);
(async () => { const br = await chromium.launch(); const res = {};
  for (const [nomF, vp, mob] of [['mobile', { width: 390, height: 844 }, true], ['ordinateur', { width: 1280, height: 800 }, false]]) {
    const c = await br.newContext({ viewport: vp, isMobile: mob, hasTouch: mob, deviceScaleFactor: 1 });
    await c.addInitScript(() => { window.__cls = 0; window.__lcp = 0; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {} });
    const p = await c.newPage(); let errs = [], fails = [];
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 120))); p.on('requestfailed', (r) => { const u = r.url(); if (u.startsWith(BASE)) fails.push(u.replace(BASE, '') + ' ' + (r.failure() || {}).errorText); });
    p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) fails.push(r.url().replace(BASE, '') + ' ' + r.status()); });
    for (const pg of pages) { errs = []; fails = [];
      try { await p.goto(BASE + pg, { waitUntil: 'load', timeout: 30000 }); } catch (e) { (res[pg] ||= {})[nomF] = { erreur: 'chargement : ' + e.message.slice(0, 60) }; continue; }
      await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const t = document.body.innerText; const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
        return { parasite: (t.match(/.{0,25}\b(undefined|NaN|\[object Object\])\b.{0,20}/) || [null])[0],
          debord: document.documentElement.scrollWidth > innerWidth + 2 ? document.documentElement.scrollWidth - innerWidth : 0,
          imgKo: [...document.images].filter((i) => vis(i) && i.complete && i.getAttribute('src') && !i.naturalWidth && !/^data:/.test(i.src)).map((i) => i.getAttribute('src').slice(-50)).slice(0, 4),
          cls: +window.__cls.toFixed(3), lcp: Math.round(window.__lcp) }; });
      const pbs = {}; if (errs.length) pbs.js = [...new Set(errs)].slice(0, 3); if (fails.length) pbs.reseau = [...new Set(fails)].slice(0, 4);
      if (r.parasite) pbs.parasite = r.parasite; if (r.debord) pbs.debordement_px = r.debord; if (r.imgKo.length) pbs.images_ko = r.imgKo; if (r.cls > 0.1) pbs.cls = r.cls; if (r.lcp > 2500) pbs.lcp_ms = r.lcp;
      (res[pg] ||= {})[nomF] = pbs;
    }
    await c.close();
  }
  fs.writeFileSync(path.join(OUT, 'a6-site-navigateur.json'), JSON.stringify(res, null, 1));
  const cpt = {}; for (const [pg, v] of Object.entries(res)) for (const [f, pbs] of Object.entries(v)) for (const k of Object.keys(pbs)) cpt[f + ':' + k] = (cpt[f + ':' + k] || 0) + 1;
  console.log(pages.length + ' pages × 2 formats', JSON.stringify(cpt)); await br.close(); })();
