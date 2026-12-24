// Banc de synchronisation des comptes (SIMULÉ : Supabase imité, navigateur Chromium) — site (docs) ou appli (app/www)
// node banc-synchro.cjs <url de la page compte> <site|appli>
const { chromium } = require('playwright'); const fs = require('fs');
const [URL, MODE, URL2] = process.argv.slice(2); let REP = true; const APP = MODE === 'appli';
const DB = { espace: {}, espace_appli: {} }; const R = []; const ok = (n, c, d = '') => R.push([n, !!c, d]); const errs = [];
(async () => {
  const br = await chromium.launch();
  const appareil = async (u = URL) => { const ctx = await br.newContext({ viewport: { width: 393, height: 852 } });
    await ctx.exposeBinding('__db', (_, op, a) => { if (op === 'lire') return JSON.parse(JSON.stringify(DB[a.t][a.id] || null)); if (op === 'ecrire') { DB[a.t][a.id] = JSON.parse(JSON.stringify(a.v)); return 1; } if (op === 'supprimer') { delete DB.espace[a.id]; delete DB.espace_appli[a.id]; return 1; } });
    await ctx.route('**/assets/supabase.min.js', (r) => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/mock-sb-partage.js', 'utf8') }));
    await ctx.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => (REP ? d.accept() : d.dismiss()));
    await p.goto(u); await p.waitForFunction(() => window.__mock, null, { timeout: 15000 }); return p; };
  const L = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), k);
  const S = (p, k, v) => p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]);
  const att = (p, t = 1400) => p.waitForTimeout(t);
  const recharger = async (p) => { await p.reload(); await p.waitForFunction(() => window.__mock); await att(p); };
  const favs = (p) => L(p, 'lg:favs').then((f) => (f || []).map((x) => x.id).sort().join(','));
  const sortir = (p) => p.evaluate(() => document.querySelector('[data-auth-out]').click());
  // 1. invité puis compte : rien de l'invité n'est perdu
  const d1 = await appareil();
  await S(d1, 'lg:favs', [{ type: 'vehicule', id: 'g1', ts: 1 }]); await S(d1, 'lg:missions', ['prologue']);
  if (APP) { await S(d1, 'gf:reperes', [{ id: 'r-invite', n: 'Invité', x: 1, y: 1, ts: 1 }]); await S(d1, 'gf:vedette', 'obey-8f-drafter'); }
  await recharger(d1); await d1.evaluate(() => window.__mock.login('A')); await att(d1, 2200);
  ok('Invité → compte A : favoris et missions de l\'invité envoyés', (DB.espace.A.favs || []).some((x) => x.id === 'g1') && DB.espace.A.missions.includes('prologue'));
  if (APP) ok('Invité → compte A : repère et véhicule en vedette envoyés', DB.espace_appli.A && DB.espace_appli.A.reperes.some((x) => x.id === 'r-invite') && DB.espace_appli.A.perso && DB.espace_appli.A.perso.vedette === 'obey-8f-drafter', JSON.stringify(DB.espace_appli.A && DB.espace_appli.A.perso));
  // 2. second appareil du même compte : reçoit tout
  const d2 = await appareil(); await d2.evaluate(() => window.__mock.login('A')); await att(d2, 2200);
  ok('Appareil 2 (compte A) : reçoit favoris et missions', (await favs(d2)) === 'g1' && (await L(d2, 'lg:missions')).includes('prologue'));
  if (APP) ok('Appareil 2 : reçoit repère et véhicule en vedette', (await L(d2, 'gf:reperes')).some((x) => x.id === 'r-invite') && (await L(d2, 'gf:vedette')) === 'obey-8f-drafter');
  // 3. conflit : appareil 1 en ligne ajoute F1 ; appareil 2 hors ligne retire g1 et ajoute F2 ; reconnexion
  await S(d1, 'lg:favs', [{ type: 'vehicule', id: 'g1', ts: 1 }, { type: 'vehicule', id: 'F1', ts: 5 }]); await att(d1, 1500);
  await d2.evaluate(() => localStorage.setItem('mock:hl', '1'));
  await S(d2, 'lg:favs', [{ type: 'vehicule', id: 'F2', ts: 6 }]); await att(d2, 1500);
  ok('Hors ligne : modification gardée en attente', (await d2.evaluate(() => localStorage.getItem('lg:sync-attente'))) === '1');
  if (APP) { await S(d1, 'gf:reperes', [...(await L(d1, 'gf:reperes')), { id: 'r-1', n: 'Appareil 1', x: 2, y: 2, ts: 7 }]); await S(d2, 'gf:reperes', [{ id: 'r-2', n: 'Appareil 2', x: 3, y: 3, ts: 8 }]); }
  if (APP) { await recharger(d1); await d1.evaluate(() => window.__mock.login('A')); await att(d1, 2200); } // envoi des repères de l'appareil 1
  await d2.evaluate(() => localStorage.removeItem('mock:hl')); await recharger(d2); await d2.evaluate(() => window.__mock.login('A')); await att(d2, 2500);
  ok('Conflit entre appareils : ajouts des deux côtés conservés, suppression respectée', (await favs(d2)) === 'F1,F2' && DB.espace.A.favs.map((x) => x.id).sort().join() === 'F1,F2', `${await favs(d2)} / compte ${DB.espace.A.favs.map((x) => x.id).sort().join()}`);
  if (APP) ok('Conflit repères : ajouts des deux appareils conservés, repère retiré non ressuscité', DB.espace_appli.A.reperes.map((x) => x.id).sort().join() === 'r-1,r-2', DB.espace_appli.A.reperes.map((x) => x.id).sort().join());
  // 4. changement de compte sur le même appareil : B ne reçoit rien de A ; A retrouve tout ensuite
  const avantA = JSON.stringify(DB.espace.A);
  await sortir(d2); await att(d2, 1500); await d2.evaluate(() => window.__mock.login('B')); await att(d2, 2200);
  ok('Compte B après A sur le même appareil : aucune donnée de A', !(DB.espace.B.favs || []).length && !(DB.espace.B.missions || []).length && !(await favs(d2)), JSON.stringify(DB.espace.B));
  if (APP) ok('Compte B : aucun repère ni profil de A', !(DB.espace_appli.B && DB.espace_appli.B.reperes.length));
  ok('Compte A inchangé sur le serveur', JSON.stringify(DB.espace.A) === avantA);
  await S(d2, 'lg:missions', ['mission-de-b']); await att(d2, 1500);
  await sortir(d2); await att(d2, 1500); await d2.evaluate(() => window.__mock.login('A')); await att(d2, 2200);
  ok('Retour de A sur l\'appareil : ses données reviennent, rien de B', (await favs(d2)) === 'F1,F2' && !(await L(d2, 'lg:missions')).includes('mission-de-b') && DB.espace.B.missions.includes('mission-de-b'));
  // 5. session expirée (sans déconnexion manuelle) puis autre compte : pas de mélange
  await d2.evaluate(() => window.__mock.expirer()); await att(d2, 800); await recharger(d2); await d2.evaluate(() => window.__mock.login('C')); await att(d2, 2200);
  ok('Session expirée puis compte C : aucune donnée de A', !(DB.espace.C.favs || []).length, JSON.stringify(DB.espace.C));
  // 6. suppression du compte C : données du serveur effacées, A et B intacts
  await d2.evaluate(() => document.querySelector('[data-auth-del]').click()); await att(d2, 1500);
  ok('Suppression du compte C : données serveur effacées, autres comptes intacts', !DB.espace.C && !!DB.espace.A && !!DB.espace.B);
  if (!APP) { // 7. navigateur où un compte s'est déconnecté AVANT le correctif (progression sans propriétaire connu)
    const d3 = await appareil(); await S(d3, 'lg:favs', [{ type: 'vehicule', id: 'ancien-compte', ts: 1 }]); await recharger(d3);
    REP = false; await d3.evaluate(() => window.__mock.login('D')); await att(d3, 2200); REP = true;
    ok('Progression sans propriétaire refusée : pas versée dans le compte D, gardée de côté', !(DB.espace.D.favs || []).length && (await L(d3, 'lg:sauve:sans-compte')).favs[0].id === 'ancien-compte');
  }
  if (URL2) { // 8. compatibilité : un appareil avec l'ancien build (URL2) et un avec le nouveau, même compte
    const v = await appareil(URL2); await S(v, 'gf:reperes', [{ id: 'r-ancien', n: 'Ancien build', x: 5, y: 5, ts: 20 }]); await v.evaluate(() => window.__mock.login('A')); await att(v, 2500);
    ok('Ancien build : envoie sans effacer la rubrique perso du nouveau', DB.espace_appli.A.perso && DB.espace_appli.A.perso.vedette === 'obey-8f-drafter' && DB.espace_appli.A.reperes.some((x) => x.id === 'r-ancien'), JSON.stringify(DB.espace_appli.A.perso));
    const n = await appareil(); await n.evaluate(() => window.__mock.login('A')); await att(n, 2500);
    ok('Nouveau build : reçoit le repère de l\'ancien build', (await L(n, 'gf:reperes')).some((x) => x.id === 'r-ancien'));
    ok('Ancien build : reçoit les données du nouveau', (await L(v, 'gf:reperes')).length >= 1);
  }
  ok('Aucune erreur JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log('== Synchronisation des comptes — ' + MODE); for (const [n, c, d] of R) console.log(`${c ? 'OK' : 'KO'}  ${n}${d ? ' — ' + d : ''}`);
  await br.close();
})().catch((e) => { console.log('KO  banc interrompu : ' + e.message); process.exit(1); });
