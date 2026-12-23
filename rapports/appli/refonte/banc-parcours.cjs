// Parcours utilisateur réels (clics, retours, onglets, clavier, réouverture), installation neuve. Vérifie à chaque étape :
// pas de texte parasite, pas d'erreur JS, titre présent, données conservées. Usage : node parcours.cjs [WxH]
const { chromium } = require('playwright'); const B = 'http://localhost:8765/';
const [w, h] = (process.argv[2] || '440x956').split('x').map(Number); const ok = [], ko = []; const T = (n, v, d = '') => (v ? ok : ko).push(n + (d ? ' — ' + d : ''));
(async () => { let br; try { br = await chromium.launch(); const c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 700 });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  const sain = async (n) => { const r = await p.evaluate(() => [document.body.innerText, !!document.querySelector('h1,h2')]); T(n + ' : affichage sain', r[1] && !/\bundefined\b|\bnull\b|NaN|\[object/.test(r[0]), r[1] ? (r[0].match(/.{0,30}(undefined|null|NaN|\[object).{0,20}/) || [''])[0] : 'sans titre'); };
  // 23/12 : un onglet hors écran ou inaccessible est signalé (KO) au lieu d'interrompre le banc ; navigation de secours pour continuer
  const tab = async (nom) => { const sel = `:is(a[data-tab],.tabbar a):has-text("${nom}")`; const e = await p.$(sel); const bx = e && await e.boundingBox();
    const vis = !!bx && bx.y >= 0 && bx.y + bx.height <= h && bx.x >= 0 && bx.x + bx.width <= w; T(`onglet « ${nom} » visible dans l'écran`, vis, bx ? `${Math.round(bx.x)},${Math.round(bx.y)}` : 'absent');
    try { await p.click(sel, { timeout: 4000 }); } catch (x) { T(`onglet « ${nom} » cliquable`, false, x.message.split('\n')[0]); const href = e && await e.getAttribute('href'); if (href) await p.goto(new URL(href, p.url()).href); }
    await p.waitForTimeout(900); };
  await p.goto(B + 'index.html#/'); await p.waitForTimeout(1500); await sain('Accueil');
  // 1. véhicules : raccourci, filtre, défilement, fiche, favori, retour
  await p.click('a[href="#/vehicules"]'); await p.waitForTimeout(900); await sain('Véhicules');
  const nb0 = await p.$$eval('.vc', (L) => L.length); const chip = await p.$('.pill:not([aria-pressed="true"]), [data-vf]:not([aria-pressed="true"])'); if (chip) { await chip.click(); await p.waitForTimeout(600); }
  const nb1 = await p.$$eval('.vc', (L) => L.length); T('filtre véhicules : la liste change', !chip || nb1 !== nb0, nb0 + ' → ' + nb1);
  await p.mouse.wheel(0, 2500); await p.waitForTimeout(500); const y1 = await p.evaluate(() => scrollY);
  const carte = await p.evaluateHandle(() => [...document.querySelectorAll('a.vc')].find((e) => { const r = e.getBoundingClientRect(); return r.top > 120 && r.bottom < innerHeight - 120; })).then((x) => x.asElement()); let nomV = ''; if (carte) { await carte.click(); await p.waitForTimeout(900); nomV = (await p.$eval('h1', (e) => e.textContent.trim()).catch(() => '')).slice(0, 14); } await sain('Fiche véhicule');
  const fav = await p.$('[data-fav]'); if (fav) { await fav.click(); await p.waitForTimeout(400); }
  await p.goBack(); await p.waitForTimeout(900); const y2 = await p.evaluate(() => scrollY); T('retour : position de défilement conservée (±400 px)', Math.abs(y2 - y1) < 400, y1 + ' → ' + y2);
  await tab('Profil'); await sain('Profil'); await p.goto(B + 'index.html#/favoris'); await p.waitForTimeout(900); T('favori visible dans Favoris', !fav || (await p.evaluate(() => document.body.innerText)).includes(nomV), nomV);
  // 2. missions : cocher, Reprendre, réouverture
  await tab('Guides'); await sain('Guides'); await p.click('a[href="#/missions"]').catch(() => p.goto(B + 'index.html#/missions')); await p.waitForTimeout(900);
  const ck = await p.$('.ck[data-mf][aria-pressed="false"]'); const mid = ck && await ck.getAttribute('data-mf'); if (ck) { await ck.click(); await p.waitForTimeout(400); }
  await p.reload(); await p.waitForTimeout(1200); T('mission cochée conservée après réouverture', !!mid && await p.evaluate((id) => !!document.querySelector(`.ck[data-mf="${id}"][aria-pressed="true"]`), mid), mid);
  // 3. ouvertures répétées par les onglets : contenu identique, pas de doublon
  const comptes = []; for (let i = 0; i < 4; i++) { await tab('Accueil'); await tab('Guides'); comptes.push(await p.evaluate(() => document.querySelectorAll('main a, main button').length)); }
  T('ouvertures répétées : contenu stable (pas de doublon)', new Set(comptes).size === 1, comptes.join(','));
  // 4. recherche au clavier, résultat, retour
  await p.click('a.fab'); await p.waitForTimeout(700); const q = await p.$('input[type=search]'); await q.click(); await p.keyboard.type('cheetah', { delay: 40 }); await p.waitForTimeout(800); await sain('Recherche');
  const res = await p.$('.res2 a, .res a, main a[href*="#/v/"]'); T('recherche : un résultat', !!res); if (res) { await res.click(); await p.waitForTimeout(900); await sain('Résultat ouvert'); await p.goBack(); await p.waitForTimeout(800); T('retour : saisie conservée', (await p.$eval('input[type=search]', (e) => e.value).catch(() => '')) === 'cheetah'); }
  // 5. carte : onglet, catégories multiples, regroupement, aller-retour
  await tab('Carte'); await p.waitForTimeout(1200); await sain('Carte');
  await p.click('.atp-cats [data-cat=vehicules]'); await p.click('.atp-cats [data-cat=armes]'); await p.waitForTimeout(800);
  T('carte : 2 catégories sélectionnées', await p.evaluate(() => __CARTE.sel.size === 2 && !__CARTE.state.vide));
  const cl = await p.$('.at-cl'); if (cl) { await cl.click(); await p.waitForTimeout(1500); } const cam = await p.evaluate(() => [__CARTE.atlas.cam.x, __CARTE.atlas.cam.y].map(Math.round).join());
  await p.waitForTimeout(1500); await p.click(':is(a[data-tab],.tabbar a):has-text("Accueil")'); await p.waitForTimeout(1000); await p.click(':is(a[data-tab],.tabbar a):has-text("Carte")'); await p.waitForTimeout(1500);
  const cam2 = await p.evaluate(() => [__CARTE.atlas.cam.x, __CARTE.atlas.cam.y].map(Math.round).join()); T('carte : position volontaire retrouvée après aller-retour', cam === cam2, cam + ' / ' + cam2);
  const rb = await p.$('.atp-fbtn'); const bx = await rb.boundingBox(); T('Filtres visible et dans l’écran', bx && bx.x + bx.width <= w && bx.x > w / 2);
  await rb.click(); await p.waitForTimeout(700); await sain('Filtres ouverts');
  T('aucune erreur JS', !err.length, [...new Set(err)].slice(0, 3).join(' | '));
  } catch (x) { T('banc interrompu (étape impossible)', false, x.message.split('\n')[0]); }
  console.log(ok.map((x) => 'OK  ' + x).concat(ko.map((x) => 'KO  ' + x)).join('\n')); if (br) await br.close(); process.exit(ko.length ? 1 : 0); })();
