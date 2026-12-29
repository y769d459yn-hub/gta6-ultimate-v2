// Parcours complet au toucher : filtres → Gérer mes repères trouvés → réinitialiser une catégorie → confirmer → restaurer ; accès depuis le profil
const { chromium } = require('playwright');
const [PORT, OUT, DEV = 'iphone'] = process.argv.slice(2), B = `http://127.0.0.1:${PORT}/`;
require('fs').mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VP = { iphone: { width: 393, height: 852 }, ipad: { width: 1032, height: 1376 }, petit: { width: 320, height: 640 }, paysage: { width: 852, height: 393 } }[DEV];
const INIT = ['o-garage-002', 'o-chest-001', 'o-chest-002', 'o-chest-003', 'possede:o-garage-005', 'possede:veh:grotti-cheetah-95'];
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: VP, deviceScaleFactor: DEV === 'ipad' ? 1 : 2, hasTouch: true, isMobile: DEV !== 'ipad' });
  await ctx.addInitScript((I) => { try { localStorage.setItem('gf:bienvenue', 'existant'); sessionStorage.setItem('gf:ouv', '1'); if (!localStorage.getItem('lg:carte-trouves')) localStorage.setItem('lg:carte-trouves', JSON.stringify(I)); } catch (e) { /* */ } }, INIT);
  const pg = await ctx.newPage(); const err = []; pg.on('pageerror', (e) => err.push(String(e)));
  const shot = (n) => pg.screenshot({ path: `${OUT}/${DEV}-${n}.png` });
  const tap = async (sel) => { const l = pg.locator(sel).first(); await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(250); const bb = await l.boundingBox(); if (!bb) throw new Error('invisible ' + sel); const hit = await pg.evaluate(([x, y, s]) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest(s)); }, [bb.x + bb.width / 2, bb.y + bb.height / 2, sel]); if (!hit) throw new Error('recouvert ' + sel + ' par ' + await pg.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.className + ' ' + e.textContent.slice(0, 40) : '-'; }, [bb.x + bb.width / 2, bb.y + bb.height / 2])); await pg.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await sleep(700); };
  const trouves = () => pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves') || '[]'));
  await pg.goto(B + 'carte/index.html'); await sleep(3500);
  await tap('[data-filtres]'); await shot('1-filtres');
  // chevauchements dans le panneau, en haut puis en défilant
  const chev = () => pg.evaluate(() => { const P = document.querySelector('.atp-panel'), c = P && P.querySelector('.pn-c'); if (!c) return 'pas de panneau'; const H = P.querySelector('.pn-h').getBoundingClientRect(), F = P.querySelector('.pn-act--f'), fr = F && F.getBoundingClientRect(), pr = P.getBoundingClientRect(), tb = document.querySelector('.tabbar,.tb,[data-tabbar]'); const r = { titre: [Math.round(H.top), Math.round(H.bottom)], panneau: [Math.round(pr.top), Math.round(pr.bottom)], pied: fr && [Math.round(fr.top), Math.round(fr.bottom)], fuite: fr ? Math.round(pr.bottom - fr.bottom) : null }; const rb = P.querySelector('[data-reset-in]').getBoundingClientRect(); r.reset = [Math.round(rb.top), Math.round(rb.bottom)]; r.resetDansTitre = rb.top >= H.top - 1 && rb.bottom <= H.bottom + 1; const h2 = P.querySelector('.pn-h h2, .pn-h b'); r.titreCoupe = h2 ? h2.scrollWidth > h2.clientWidth + 1 || h2.getBoundingClientRect().top < pr.top : null; return r; });
  console.log('filtres haut', JSON.stringify(await chev()));
  await pg.evaluate(() => { document.querySelector('.atp-panel .pn-c').scrollTop = 600; }); await sleep(300); console.log('filtres défilés', JSON.stringify(await chev())); await shot('2-filtres-defile');
  await pg.evaluate(() => { document.querySelector('.atp-panel .pn-c').scrollTop = 1e5; }); await sleep(300); await shot('2b-filtres-bas-sources');
  await tap('[data-gerer]'); await shot('3-gerer');
  console.log('gérer :', await pg.locator('.pn-ger-s').innerText().then((t) => t.replace(/\s+/g, ' ')));
  await tap('[data-raz]'); await tap('.pn-raz-o:has(input[value=cat])');
  await pg.locator('[data-raz-cat]').selectOption({ index: 0 }).catch(() => {}); await sleep(300);
  console.log('catégorie :', await pg.locator('[data-raz-n]').innerText());
  await tap('.pn-raz-c'); await shot('4-confirmer');
  const avant = await trouves(); await tap('[data-raz-oui]'); await shot('5-apres-raz');
  const apres = await trouves(); console.log('retirés', avant.filter((x) => !apres.includes(x)), 'conservés', apres);
  await tap('[data-raz-rest]'); await shot('6-restaure');
  const rest = await trouves(); console.log('après restauration identique', JSON.stringify([...avant].sort()) === JSON.stringify([...rest].sort()));
  await tap('[data-ger-ret]'); await shot('7-retour');
  console.log('retour vers :', await pg.locator('.atp-panel .pn-h').innerText().then((t) => t.replace(/\s+/g, ' ').slice(0, 60)));
  // accès depuis le profil de l'appli
  await pg.goto(B + 'index.html#/parametres'); await sleep(1500); await shot('8-parametres');
  await tap('a[href*="gerer=1"]'); await sleep(3000); await shot('9-gerer-depuis-profil');
  console.log('ouvert depuis le profil :', await pg.locator('.pn-ger').isVisible());
  console.log('erreurs JS', err);
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
