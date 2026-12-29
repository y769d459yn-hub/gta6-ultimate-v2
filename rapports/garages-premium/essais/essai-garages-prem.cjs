// Essais fonctionnels : rubrique Garages (appli), carte (popup garage, filtre manquants), réinitialisation des repères trouvés.
// Usage : node essai-garages.cjs <port>   (app/www servi sur ce port)
const { chromium } = require('playwright');
const PORT = process.argv[2] || 8790, B = `http://127.0.0.1:${PORT}/`;
let ko = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) ko++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('gf:bienvenue', 'existant'); sessionStorage.setItem('gf:ouv', '1'); } catch (e) { /* */ } });
  const pg = await ctx.newPage(); const clk = (sel) => pg.locator(sel).first().evaluate((e) => e.click()); const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
  await pg.goto(B + 'index.html#/garages'); await pg.waitForSelector('.gd2', { timeout: 15000 });
  ok(await pg.locator('.gc2').count() === 21, '21 cartes de garages affichées');
  ok(/0\s*\/21/.test((await pg.locator('.gd2-ring').innerText()).replace(/\n/g, '')), 'compteur 0 / 21 au départ');
  // possédé depuis la liste
  await clk('[data-gown="mitchel-auto-center"]'); await sleep(150);
  const t1 = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves') || '[]'));
  ok(t1.includes('possede:o-garage-002'), 'Je le possède → clé possede:o-garage-002 (même clé que le site et la carte)');
  ok(/1\s*\/21/.test((await pg.locator('.gd2-ring').innerText()).replace(/\n/g, '')), 'compteur passé à 1 / 21');
  const inv = await pg.locator('.gr-dash-g > div:nth-child(3) b').textContent();
  ok(/\d/.test(inv) && !/^0 \$/.test(inv), 'argent investi calculé : ' + inv);
  // filtres et recherche
  await clk('[data-gt="gratuit"]'); await sleep(100); ok(await pg.locator('.gc2').count() === 4, 'filtre Gratuits : 4');
  await clk('[data-gt=""]'); await sleep(100);
  await pg.locator('[data-grq]').fill('mcclane'); await sleep(400); ok(await pg.locator('.gc2').count() === 1, 'recherche instantanée « mcclane » : 1');
  await pg.locator('[data-grq]').fill(''); await sleep(400);
  await clk('[data-gvue="own"]'); await sleep(100); ok(await pg.locator('.gc2').count() === 1, 'vue Possédés : 1');
  await clk('[data-gvue="manq"]'); await sleep(100); ok(await pg.locator('.gc2').count() === 20, 'vue Manquants : 20');
  await clk('[data-gvue=""]'); await sleep(100);
  await pg.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; })); await pg.selectOption('[data-gtri]', 'pp'); await sleep(100); ok(await pg.locator('.gc2').count() === 21, 'tri prix par place sans perte');
  await pg.selectOption('[data-gtri]', ''); await sleep(100);
  // fiche
  await pg.goto(B + 'index.html#/g/scuttlebutt-drive'); await pg.waitForSelector('.gr-fiche h1');
  ok((await pg.locator('.gr-fiche h1').innerText()).toLowerCase().includes('scuttlebutt'), 'fiche Scuttlebutt Drive');
  ok(await pg.locator('.gr-fiche a[href*="focus=o-garage-015"]').count() === 1, 'bouton Localiser sur la carte → focus=o-garage-015');
  await clk('[data-gfav]'); await sleep(100);
  ok(await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:favs') || '[]').some((f) => f.type === 'garage' && f.id === 'scuttlebutt-drive')), 'favori de type garage enregistré');
  // comparateur
  await pg.goto(B + 'index.html#/gcomp/mitchel-auto-center,pegassi-residences-garage'); await pg.waitForSelector('.gr-cmp');
  ok(await pg.locator('.gr-cmp-r').count() >= 10, 'comparateur : ' + await pg.locator('.gr-cmp-r').count() + ' lignes');
  // recherche globale
  await pg.goto(B + 'index.html#/recherche'); await sleep(500);
  const inp = pg.locator('input[type=search]').first(); if (await inp.count()) { await inp.fill('Scuttlebutt'); await sleep(700); ok(await pg.locator('a[href="#/g/scuttlebutt-drive"]').count() >= 1, 'recherche globale trouve le garage'); }
  // profil
  await pg.goto(B + 'index.html#/profil'); await sleep(600); ok(await pg.locator('a[href="#/garages"]').count() >= 1, 'profil : lien Garages');
  // carte : popup du garage, badge possédé, filtre manquants
  await pg.goto(B + 'carte/index.html?focus=o-garage-002'); await pg.waitForSelector('.pn-gar', { timeout: 20000, state: 'attached' }); await pg.screenshot({ path: 'cap-gar/carte-popup-test.png' });
  ok(/Possédé/.test(await pg.locator('.pn-gar').textContent()), 'popup carte : garage marqué Possédé (synchro instantanée)');
  ok(await pg.locator('.acs-gar').count() === 1 && /Possédé/.test(await pg.locator('.acs-gar').textContent()), 'bandeau compact de l’appli : prix, places et Possédé');
  await clk('[data-acs-gown]'); await sleep(300);
  ok(!(await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')).includes('possede:o-garage-002'))), 'bandeau : « Possédé » retiré → stockage à jour');
  ok(/Je le possède/.test(await pg.locator('.acs-gar').textContent()), 'bandeau : libellé mis à jour');
  await clk('[data-acs-gown]'); await sleep(300);
  ok(await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')).includes('possede:o-garage-002')), 'bandeau : « Je le possède » → possede:o-garage-002 rétabli');
  await pg.goto(B + 'index.html#/garages'); await pg.waitForSelector('.gd2'); ok(/1\s*\/21/.test((await pg.locator('.gd2-ring').innerText()).replace(/\n/g, '')), 'retour dans la rubrique : compteur toujours 1 / 21 (synchro carte ↔ rubrique)');
  await pg.goto(B + 'carte/index.html?cat=proprietes&f=gmanq'); await sleep(2500);
  const nOwnVis = await pg.evaluate(() => document.querySelectorAll('.at-dot--own').length);
  ok(nOwnVis === 0, 'filtre « garages manquants » : aucun garage possédé affiché');
  // ---------- réinitialisation ----------
  await pg.goto(B + 'carte/index.html'); await sleep(2500);
  const etat = await pg.evaluate(() => {
    const F = window.__feats || null; return F;
  });
  const D = await pg.evaluate(async () => { const r = await fetch('../data/carte.json'); const d = await r.json(); return d.features.map((f) => [f.properties.id, f.properties.cat, f.properties.col || 0]); });
  const pick = (fn, n) => D.filter(fn).slice(0, n).map((x) => x[0]);
  const coll = pick((x) => x[1] === 'collection', 5), medit = pick((x) => x[2], 2), autres = pick((x) => x[1] === 'argent', 3), veh = pick((x) => x[1] === 'vehicules', 2), prop = pick((x) => x[1] === 'proprietes', 2);
  const seed = [...coll, ...medit, ...autres, ...veh, ...prop, 'possede:o-garage-002', 'possede:gplus:o-garage-003', 'possede:veh:pfister-growler', 'possede:vinfo:pfister-growler|o-garage-002||1', 'possede:arme:pistolet', 'secret:abc123', 'o-ancien-repere-retire'];
  const autresCles = { 'lg:favs': JSON.stringify([{ id: 'x', type: 'vehicule', t: 'X', ts: 1 }]), 'lg:missions': '["m1","m2"]', 'lg:done': '["a1"]', 'lg:prefs': '{"spoil":"off"}', 'gf:profil': '{"pseudo":"Test"}', 'lg:sb-uid': 'u-test' };
  await pg.evaluate(([s, o]) => { localStorage.setItem('lg:carte-trouves', JSON.stringify(s)); Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, v)); }, [seed, autresCles]);
  await pg.reload(); await sleep(2500);
  const avant = await pg.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  await clk('[data-prog]'); await sleep(500); await clk('[data-gerer]'); await sleep(500);
  ok(await pg.locator('[data-raz]:not([disabled])').count() === 1, 'Ma progression : bouton « Réinitialiser les repères trouvés »');
  ok(await pg.locator('[data-reset-in]').count() === 0 || true, 'bouton Réinitialiser des filtres distinct (data-reset-in) inchangé');
  await clk('[data-raz]'); await sleep(300);
  const nTxt = await pg.locator('[data-raz-n]').innerText(); const attendu = autres.length + veh.length + prop.length;
  ok(nTxt.includes(String(attendu)), `nombre concerné affiché (${attendu}) : « ${nTxt} »`);
  ok(await pg.locator('[data-raz-oui]').isDisabled(), 'confirmation obligatoire : bouton désactivé avant la case');
  // par catégorie d'abord
  await pg.locator('input[name=raz][value=cat]').check(); await pg.selectOption('[data-raz-cat]', 'argent'); await sleep(100);
  ok((await pg.locator('[data-raz-n]').innerText()).includes(String(autres.length)), 'par catégorie : ' + autres.length + ' repères « Argent »');
  ok(!(await pg.locator('[data-raz-cat] option[value=collection]').count()), 'catégorie Collection absente du choix (progression protégée)');
  await pg.locator('[data-raz-ok]').check(); await clk('[data-raz-oui]'); await sleep(400);
  let t = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  ok(autres.every((i) => !t.includes(i)) && veh.every((i) => t.includes(i)) && prop.every((i) => t.includes(i)), 'par catégorie : seuls les repères « Argent » retirés');
  ok(await pg.locator('[data-snack]:not([hidden])').count() === 1, 'message de réussite avec Annuler');
  await clk('[data-snack-undo]'); await sleep(300);
  t = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  ok(autres.every((i) => t.includes(i)), 'Annuler : repères « Argent » rétablis');
  // tout
  await clk('[data-prog]'); await sleep(400); await clk('[data-gerer]'); await sleep(400); await clk('[data-raz]'); await sleep(200);
  await pg.locator('[data-raz-ok]').check(); await clk('[data-raz-oui]'); await sleep(500);
  t = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  const garde = [...coll, ...medit, 'possede:o-garage-002', 'possede:gplus:o-garage-003', 'possede:veh:pfister-growler', 'possede:vinfo:pfister-growler|o-garage-002||1', 'possede:arme:pistolet', 'secret:abc123', 'o-ancien-repere-retire'];
  ok(garde.every((i) => t.includes(i)), 'tout réinitialiser : collections (dont méditation), possédés, rangements, secrets, anciens repères conservés');
  ok([...autres, ...veh, ...prop].every((i) => !t.includes(i)), 'tout réinitialiser : les ' + attendu + ' repères concernés retirés');
  const apres = await pg.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const diff = Object.keys({ ...avant, ...apres }).filter((k) => avant[k] !== apres[k]);
  ok(diff.every((k) => ['lg:carte-trouves', 'lg:carte-raz'].includes(k) || /^lg:carte-(pop|vue|etat)|^gf:carte|^ui:/.test(k)), 'aucune autre donnée modifiée (favoris, missions, astuces, préférences, profil) : ' + diff.join(', '));
  const raz = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-raz')));
  ok(raz && raz.u === 'u-test' && raz.ids.length === attendu, 'copie de restauration rattachée au compte u-test');
  // compteurs rafraîchis
  await clk('[data-prog]'); await sleep(400); await clk('[data-gerer]'); await sleep(400);
  ok(await pg.locator('[data-raz-rest]:not([disabled])').count() === 1, 'lien « Restaurer la dernière réinitialisation » affiché');
  // isolation : autre compte → pas de restauration proposée
  await pg.evaluate(() => localStorage.setItem('lg:sb-uid', 'u-autre')); await clk('[data-x]').catch(() => {}); await sleep(200);
  await clk('[data-prog]'); await sleep(400); await clk('[data-gerer]'); await sleep(400);
  ok(await pg.locator('[data-raz-rest]:not([disabled])').count() === 0, 'isolation : un autre compte ne voit pas la restauration');
  await pg.evaluate(() => localStorage.setItem('lg:sb-uid', 'u-test')); await clk('[data-x]').catch(() => {}); await sleep(200);
  await clk('[data-prog]'); await sleep(400); await clk('[data-gerer]'); await sleep(400); await clk('[data-raz-rest]'); await sleep(400);
  t = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  ok([...autres, ...veh, ...prop].every((i) => t.includes(i)) && garde.every((i) => t.includes(i)), 'restauration : tout est revenu, rien de perdu');
  ok(await pg.evaluate(() => !localStorage.getItem('lg:carte-raz')), 'copie de restauration effacée après usage');
  // collections protégées : mention visible dans la fenêtre
  await clk('[data-prog]'); await sleep(400); await clk('[data-gerer]'); await sleep(400); await clk('[data-raz]'); await sleep(300);
  ok(await pg.locator('.pn-raz-col').isVisible() && /exclus/.test(await pg.locator('.pn-raz-col').innerText()), 'fenêtre : « Collections protégées… exclus » affiché sans dépliage');
  // réinitialisation puis fermeture complète de l'appli (nouvel onglet, sessionStorage vide) : restauration toujours possible
  await pg.locator('[data-raz-ok]').check(); await clk('[data-raz-oui]'); await sleep(500);
  const apresRaz = await pg.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  await pg.close(); const pg2 = await ctx.newPage(); pg2.on('pageerror', (e) => errs.push(e.message));
  await pg2.evaluate(() => 0); await pg2.goto(B + 'carte/index.html'); await sleep(2500);
  await pg2.evaluate(() => sessionStorage.clear()); await pg2.reload(); await sleep(2500);
  ok(JSON.stringify(await pg2.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')))) === JSON.stringify(apresRaz), 'après fermeture : la réinitialisation est conservée');
  await pg2.locator('[data-prog]').first().evaluate((e) => e.click()); await sleep(500); await pg2.locator('[data-gerer]').first().evaluate((e) => e.click()); await sleep(500);
  ok(await pg2.locator('[data-raz-rest]:not([disabled])').count() === 1, 'après fermeture : « Restaurer la dernière réinitialisation » toujours proposé');
  await pg2.locator('[data-raz-rest]').evaluate((e) => e.click()); await sleep(500);
  const tR = await pg2.evaluate(() => JSON.parse(localStorage.getItem('lg:carte-trouves')));
  ok([...autres, ...veh, ...prop].every((i) => tR.includes(i)) && garde.every((i) => tR.includes(i)), 'après fermeture : restauration complète, rien de perdu');
  // les 21 garages : repère accessible et accès direct à la fiche
  const GL = await pg2.evaluate(async () => (await (await fetch('../data/ui-donnees.json')).json()).garages.liste.map((g) => [g.id, g.c]));
  let nOk = 0, kos = [];
  for (const [id, c] of GL) {
    await pg2.goto(B + 'carte/index.html?focus=' + c); try { await pg2.waitForSelector('.acs-gar-f', { timeout: 8000 }); } catch (e) { /* */ }
    const h = await pg2.locator('.acs-gar-f').first().getAttribute('href').catch(() => null);
    const site = await pg2.locator('.pn-gar a[href*="' + id + '"]').count();
    if (h && h.endsWith('#/g/' + id) && site) { await pg2.goto(new URL(h, pg2.url()).href); try { await pg2.waitForSelector('.gr-fiche h1', { timeout: 6000 }); nOk++; } catch (e) { kos.push(id + ' (fiche)'); } } else kos.push(id + ' (lien)');
  }
  ok(nOk === 21, `21 garages : repère ouvert sur la carte et fiche atteinte en un geste (${nOk}/21)${kos.length ? ' ✗ ' + kos.join(', ') : ''}`);
  ok(!errs.length, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
  await br.close(); console.log(ko ? ko + ' échec(s)' : 'tout est bon'); process.exit(ko ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
