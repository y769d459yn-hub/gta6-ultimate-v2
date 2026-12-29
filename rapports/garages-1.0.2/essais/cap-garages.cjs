// Captures réelles de la rubrique Garages, de la carte et de la réinitialisation (app/www servi en local).
// node cap-garages.cjs <port> <dossier> <dsf>
const { chromium } = require('playwright');
const [PORT = 8790, OUT = 'cap-gar', DSF = '1'] = process.argv.slice(2), B = `http://127.0.0.1:${PORT}/`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEED = ['possede:o-garage-002', 'possede:o-garage-005', 'possede:o-garage-013', 'possede:o-garage-016', 'possede:o-garage-019', 'possede:gplus:o-garage-009',
  'possede:veh:pfister-growler', 'possede:veh:annis-venturas-blvd-elegy-90', 'possede:vinfo:pfister-growler|o-garage-016||1', 'possede:vinfo:annis-venturas-blvd-elegy-90|o-garage-013||2',
  'o-garage-002', 'o-garage-005'];
const APP = [['garages', '#/garages'], ['garages-bas', '#/garages', 900], ['fiche', '#/g/pegassi-residences-garage'], ['fiche-spoiler', '#/g/mcclane-garage'], ['comparer', '#/gcomp/mitchel-auto-center,pegassi-residences-garage'], ['vehicules', '#/vehicules'], ['mon-garage', '#/garage']];
const ECR = [['iphone-393', 393, 852], ['iphone-440', 440, 956], ['android-412', 412, 915], ['ipad-820', 820, 1180], ['ipad-1032', 1032, 1376], ['iphone-paysage', 852, 393], ['ipad-paysage', 1376, 1032]];
(async () => {
  const br = await chromium.launch(); const only = process.env.ECR ? process.env.ECR.split(',') : null;
  for (const [nom, w, h] of ECR) {
    if (only && !only.includes(nom)) continue;
    const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: Number(DSF), hasTouch: true, isMobile: w < 1000 });
    await ctx.addInitScript((seed) => { try { localStorage.setItem('gf:bienvenue', 'existant'); sessionStorage.setItem('gf:ouv', '1'); if (!localStorage.getItem('lg:carte-trouves')) { localStorage.setItem('lg:carte-trouves', JSON.stringify(seed)); localStorage.setItem('lg:prefs', JSON.stringify({ spoil: 'off' })); } } catch (e) { /* */ } }, SEED);
    const pg = await ctx.newPage();
    for (const [n, u, sc] of APP) {
      if (nom.includes('paysage') && !['garages', 'fiche'].includes(n)) continue;
      await pg.goto(B + 'index.html' + u); await sleep(1200); if (sc) { await pg.evaluate((y) => { const l = document.querySelector('.md .liste'); (l || document.scrollingElement).scrollTo(0, y); }, sc); await sleep(400); }
      await pg.screenshot({ path: `${OUT}/${nom}-${n}.png` });
    }
    // carte : garages (catégorie Garages), popup d'un garage, réinitialisation
    if (!nom.includes('paysage') || nom === 'iphone-paysage') {
      await pg.goto(B + 'carte/index.html?cat=proprietes&sc=proprietes:garages'); await sleep(3000); await pg.screenshot({ path: `${OUT}/${nom}-carte-garages.png` });
      await pg.goto(B + 'carte/index.html?focus=o-garage-013'); await sleep(3000);
      for (let i = 0; i < 2; i++) { await pg.evaluate(() => { const t = document.querySelector('[data-tg]'); if (t) t.click(); }); await sleep(500); }
      await pg.evaluate(() => { const g = document.querySelector('.pn-gar'); if (g) g.scrollIntoView({ block: 'start' }); }); await sleep(400);
      await pg.screenshot({ path: `${OUT}/${nom}-carte-popup.png` });
      if (!nom.includes('paysage')) {
        await pg.goto(B + 'carte/index.html'); await sleep(2500);
        await pg.evaluate(() => document.querySelector('[data-prog]').click()); await sleep(600);
        await pg.evaluate(() => { const b = document.querySelector('[data-raz]'); if (b) b.scrollIntoView({ block: 'center' }); }); await sleep(300);
        await pg.screenshot({ path: `${OUT}/${nom}-progression.png` });
        await pg.evaluate(() => document.querySelector('[data-raz]').click()); await sleep(500);
        await pg.evaluate(() => { const r = document.querySelector('input[name=raz][value=cat]'); r.click(); const s = document.querySelector('[data-raz-cat]'); s.value = 'proprietes'; s.dispatchEvent(new Event('change')); const c = document.querySelector('[data-raz-ok]'); c.click(); }); await sleep(300);
        await pg.screenshot({ path: `${OUT}/${nom}-reinitialiser.png` });
      }
    }
    await ctx.close(); console.log('captures', nom);
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
