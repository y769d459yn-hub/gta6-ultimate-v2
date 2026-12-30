const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const err = [];
  for (const [w, h, m] of [[1440, 900, false], [393, 852, true]]) { const pg = await br.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }); pg.on('pageerror', (e) => err.push(String(e)));
    await pg.addInitScript(() => localStorage.setItem('lg:carte-trouves', JSON.stringify(['o-garage-002', 'possede:o-garage-005'])));
    await pg.goto('http://127.0.0.1:8803/carte/?gerer=1'); await pg.waitForTimeout(3500);
    const r = { gererDirect: await pg.locator('.pn-ger').isVisible(), sourcesFlottant: await pg.locator('.at-attrib--page').isVisible() };
    await pg.screenshot({ path: `apres-raz/site-${w}-gerer.png` });
    await pg.goto('http://127.0.0.1:8803/carte/'); await pg.waitForTimeout(3500);
    r.progVisible = await pg.locator('[data-prog]').first().isVisible();
    await pg.locator('[data-filtres]').first().click(); await pg.waitForTimeout(700);
    r.filtresGerer = await pg.locator('[data-gerer]').count(); r.sources = await pg.locator('.pn-src').count(); r.resetLabel = (await pg.locator('[data-reset-in]').innerText()).trim();
    await pg.locator('[data-gerer]').first().click(); await pg.waitForTimeout(500); r.gererDepuisFiltres = await pg.locator('.pn-ger').isVisible();
    await pg.goto('http://127.0.0.1:8803/compte/'); await pg.waitForTimeout(1500); r.lienCompte = await pg.locator('a.acc-raz').count();
    console.log(w + 'x' + h, JSON.stringify(r)); await pg.close(); }
  console.log('erreurs', err); await br.close(); })();
