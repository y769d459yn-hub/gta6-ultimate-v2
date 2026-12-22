// carte de l'appli : bandeau compact, voisins, agrandissement, détails, catégorie, mémoire de position
const { chromium } = require('playwright'); const B = 'http://localhost:8765/carte/index.html';
(async () => { const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true }); let ko = 0;
  await ctx.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  const ok = (c, m) => { console.log((c ? 'OK  ' : 'KO  ') + m); if (!c) ko++; };
  await p.goto(B + '?focus=v-pegassi-infernus'); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !document.querySelector('.acs').hidden && document.querySelector('.acs h2').textContent === 'Pegassi Infernus' && !!document.querySelector('.acs .acs-ph')), 'repère : photo et nom dans le bandeau');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('[data-panel]')).visibility === 'hidden'), 'panneau du site masqué derrière le bandeau');
  ok(await p.evaluate(() => document.querySelectorAll('.acs [data-acm]').length === 3 && !!document.querySelector('.acs [data-acf]')), 'Lui seul / catégorie / Tout + Choisir les catégories visibles');
  const h = await p.evaluate(() => document.querySelector('.acs').getBoundingClientRect().height); ok(h < 852 * 0.45, 'bandeau repère compact (' + (h | 0) + ' px)');
  await p.click('.acs [data-acm=cat]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.querySelector('.at-dot.is-on') && /\d/.test(document.querySelector('.ac-n').textContent)), 'voisins affichés, repère choisi conservé : ' + await p.evaluate(() => document.querySelector('.ac-n').textContent));
  const bx = await p.evaluate(() => { const r = document.querySelector('.acs-p').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 8]; });
  await p.dispatchEvent('.acs', 'pointerdown', { clientX: bx[0], clientY: bx[1] + 100 }); await p.dispatchEvent('.acs', 'pointerup', { clientX: bx[0], clientY: bx[1] + 20 }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('.acs').classList.contains('acs-g') && !!document.querySelector('.acs [data-acs-det]')), 'glisser vers le haut : bandeau agrandi');
  await p.click('.acs [data-acs-det]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.body.classList.contains('acs-full') && getComputedStyle(document.querySelector('[data-panel]')).visibility === 'visible'), 'Tous les détails : panneau complet');
  await p.click('[data-panel] [data-x]'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !document.querySelector('.ac-n:not([hidden])') && !window.__CARTE.state.solo && (document.querySelector('.acs').hidden || !document.querySelector('.acs .acs-f'))), 'fermeture : vue d’avant rendue (filtres d’avant)');
  if (await p.getAttribute('[data-cat=vehicules]', 'aria-pressed') !== 'true') await p.click('[data-cat=vehicules]'); else { await p.click('[data-cat=vehicules]'); await p.waitForTimeout(500); await p.click('[data-cat=vehicules]'); } await p.waitForTimeout(900);
  const c = await p.evaluate(() => { const s = document.querySelector('.acs'); return [s.hidden, s.querySelector('h2') && s.querySelector('h2').textContent, s.querySelectorAll('.acs-l li').length, s.getBoundingClientRect().height | 0]; });
  ok(!c[0] && c[1] === 'Véhicules' && c[2] === 1 && c[3] < 852 * 0.22, 'catégorie : aperçu compact (' + c[3] + ' px = ' + Math.round(c[3] / 8.52) + ' %)');
  await p.click('.acs [data-acs-liste]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.body.classList.contains('acs-full') && !!document.querySelector('[data-panel] [data-pick]')), 'Voir la liste : liste complète');
  await p.click('[data-panel] [data-x]'); await p.waitForTimeout(1200); // la fermeture rend d'abord la vue d'avant (vol de 0,45 s)
  await p.dispatchEvent('.atp-stage', 'wheel', { deltaY: 0 }); await p.evaluate(() => window.__CARTE.atlas.flyTo(-500, 900, 0.2, 0.01)); await p.waitForTimeout(2200); // geste volontaire (molette) puis déplacement
  await p.goto(B); await p.waitForTimeout(2200);
  const cam = await p.evaluate(() => window.__CARTE.atlas.cam); ok(Math.abs(cam.x + 500) < 30 && Math.abs(cam.s - 0.2) < 0.02, 'position et zoom mémorisés');
  await p.goto(B + '?focus=v-pegassi-infernus'); await p.waitForTimeout(2200);
  const c2 = await p.evaluate(() => window.__CARTE.atlas.cam); ok(Math.abs(c2.x + 500) > 30 || Math.abs(c2.s - 0.2) > 0.02, 'lien vers un repère : position mémorisée ignorée');
  ok(!err.length, 'aucune erreur JS ' + err.slice(0, 2).join(' / '));
  console.log(ko ? ko + ' échec(s)' : 'carte : tout est OK'); await br.close(); })();
