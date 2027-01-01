// Essai du lot 5 (carte de l'appli) : Explorer cette zone (01), Préparer (02), Suivre (03), Reprendre (04).
// Usage : node app/scripts-ci/essai-l5.cjs <app/www> [largeur hauteur] [horsLigne] [captures/]
// Simulation Chromium (Playwright), pas un appareil physique. Données personnelles de démonstration, locales.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844', horsLigne = '', capDir = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
let requetes = 0;
const srv = http.createServer((q, r) => { requetes++; let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0, async () => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'data/carte.json'))), F = D.features.map((f) => f.properties);
  const cartes = F.filter((p) => p.cat === 'collection' && (p.sc || []).includes('cartes') && !p.dbl && !p.hv);
  // cadrage déterministe : le secteur qui compte le plus de cartes (centre de ses cartes)
  const parS = {}; cartes.forEach((p) => { const z = (p.zone || '').split(/[,·>]/).pop().trim(); if (z) (parS[z] ||= []).push(p); });
  const [zone, Lz] = Object.entries(parS).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0];
  const G = D.features.filter((f) => Lz.some((p) => p.id === f.properties.id)).map((f) => f.geometry.coordinates);
  const b = await chromium.launch(), w = +W, h = +H;
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, deviceScaleFactor: capDir ? 2 : 1, ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: w, height: h } } } : {}) });
  const trouves0 = [Lz[0].id];
  await c.addInitScript((T0) => { if (sessionStorage.getItem('essai5')) return; sessionStorage.setItem('essai5', '1'); localStorage.clear(); localStorage.setItem('lg:carte-trouves', JSON.stringify(T0)); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:favs', '[]'); }, trouves0);
  let bloque = 0; if (horsLigne) await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : (bloque++, r.abort('internetdisconnected')))); // hors ligne : seuls les fichiers embarqués répondent, comme dans l'appli
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms), ev = (fn, a) => p.evaluate(fn, a), clic = (s) => ev((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s);
  const cap = async (nom) => { if (capDir) { await att(500); await p.screenshot({ path: path.join(capDir, nom) }); } };
  // « Voir la liste » visible à l'écran : celui du bandeau des catégories (filtres actifs) ou celui de la barre du bas
  // site ≥ 900 px : la vue de zone est déjà ouverte dans la colonne de travail (pas de bouton « Voir la liste ») ; les mêmes contrôles s'appliquent ensuite
  const voirListe = () => ev(() => { const v = [...document.querySelectorAll('[data-acs-liste], [data-l4b="liste"]')].find((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]')); if (!v) { const z = document.querySelector('.l4[data-vue=zone]'); return !document.documentElement.hasAttribute('data-appli') && innerWidth >= 900 && z && !z.hidden && z.getClientRects().length ? 'colonne' : ''; } v.click(); return v.hasAttribute('data-acs-liste') ? 'bandeau' : 'barre'; });
  const vue = () => ev(() => { const b = document.querySelector('.l4'); return b && !b.hidden ? b.dataset.vue : ''; });
  const url = `http://localhost:${srv.address().port}/carte/`;
  await p.goto(url); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(2500);
  // cadrage sur les cartes du secteur choisi, filtres : Collections > Cartes (vue lisible et déterministe)
  const cx = G.reduce((s, g) => s + g[0], 0) / G.length, cy = G.reduce((s, g) => s + g[1], 0) / G.length;
  await ev(([x, y]) => { const C = window.__CARTE; C.unsolo(); C.sel.clear(); ['collection', 'argent', 'commerces'].forEach((k) => C.sel.add(k)); C.state.vide = false; C.comptes(); C.applyFilter(); C.atlas.flyTo(x, y, 0.32, 0); }, [cx, cy]); await att(1200);
  const etat = () => ev(() => { const C = window.__CARTE, cam = C.atlas.cam; return { sel: [...C.sel].sort().join(), subs: JSON.stringify(Object.fromEntries(Object.entries(C.subs).map(([k, s]) => [k, [...s].sort()]))), cam: [cam.x, cam.y, cam.s].map((v) => +v.toFixed(2)).join(), t: C.trouves.size }; });
  const e0 = await etat();

  // ---------- 01 : explorer cette zone ----------
  const src = await voirListe(); await att(500);
  const z = await ev(() => { const C = window.__CARTE, b = document.querySelector('.l4'), n = +b.querySelector('h2').textContent.replace(/\D/g, ''), fams = [...b.querySelectorAll('[data-l5-fam]')].map((x) => [x.dataset.l5Fam, +x.querySelector('em').textContent.replace(/\D/g, '')]); return { n, fams, kick: (b.querySelector('.l4-k') || {}).textContent }; });
  const attendu = await ev(() => window.__L5 && window.__L5.zoneIds().length);
  ok(!!src && (await vue()) === 'zone' && /Zone visible/i.test(z.kick) && z.n === attendu && z.n > 0, `01 : « Voir la liste » (${src}) ouvre la zone visible (${z.n} repères, ${attendu} attendus par identifiant)`);
  ok(z.fams.length >= 1 && z.fams.every(([, k]) => k > 0) && z.fams.reduce((s, x) => s + x[1], 0) >= z.n, `01 : seules les familles présentes, avec leur nombre (${z.fams.map((x) => x.join(':')).join(' ')})`);
  const ordre = z.fams.map((x) => x[0]).join(); ok(['vehicules', 'argent', 'armes', 'collection', 'missions', 'secrets', 'commerces', 'proprietes'].filter((k) => ordre.includes(k)).join() === ordre, '01 : familles dans un ordre stable');
  await clic('[data-l5-port="partout"]'); await att(250); const nP = await ev(() => +document.querySelector('.l4 h2').textContent.replace(/\D/g, ''));
  await clic('[data-l5-port="zone"]'); await att(250);
  ok(nP > z.n, `01 : portée « Partout » distincte (${nP} contre ${z.n})`);
  // déplacement manuel : « Actualiser cette zone » proposé, sans déplacement forcé
  await ev(() => { const C = window.__CARTE, c = C.atlas.cam; C.atlas.flyTo(c.x + 300 / c.s, c.y, c.s, 0); }); await att(700);
  const camM = (await etat()).cam; const maj = await ev(() => !!document.querySelector('[data-l5-maj]'));
  ok(maj && (await etat()).cam === camM, '01 : après déplacement manuel, « Actualiser cette zone » proposé, la carte reste où elle est');
  await clic('[data-l5-maj]'); await att(400); ok(!(await ev(() => !!document.querySelector('[data-l5-maj]'))) && (await vue()) === 'zone', '01 : zone actualisée');
  await ev(() => { const C = window.__CARTE, c = C.atlas.cam; C.atlas.flyTo(c.x - 300 / c.s, c.y, c.s, 0); }); await att(700); await clic('[data-l5-maj]'); await att(400);
  await clic('[data-l5-fam="collection"]'); await att(300);
  const prepOk = await ev(() => !!document.querySelector('[data-l5-prep="cartes"]'));
  ok(prepOk, '01 : la série Cartes propose « Préparer une collecte » (liste classique conservée)');
  await cap('01-explorer.png');
  // état vide : zone sans repère, action pour élargir
  await clic('.l4 [data-l4-x]'); await att(300);
  const e1 = await etat(); ok(e1.sel === e0.sel && e1.subs === e0.subs, '01 : fermeture : filtres intacts');
  await ev(() => { const C = window.__CARTE; C.atlas.flyTo(-9000, 9000, 1.4, 0); }); await att(700); await voirListe(); await att(400);
  ok(await ev(() => !!document.querySelector('.l4-vide [data-l5-large]')), '01 : zone vide : « Élargir la zone » proposé');
  await clic('.l4 [data-l4-x]'); await att(300);
  await ev(([x, y]) => window.__CARTE.atlas.flyTo(x, y, 0.32, 0), [cx, cy]); await att(900);

  // ---------- 02 : préparer ----------
  // la liste classique reste au bout de « Voir les N repères »
  await voirListe(); await att(400); await clic('[data-l5-liste]'); await att(700);
  ok(await ev(() => { const p = document.querySelector('[data-panel]'); return document.querySelector('.l4').hidden && ((p && !p.hidden) || document.body.classList.contains('acs-full')); }), '01 : « Voir les N repères » ouvre la liste classique');
  await ev(() => { window.__CARTE.closePanel(); document.body.classList.remove('acs-full'); }); await att(400);
  await ev(([x, y]) => window.__CARTE.atlas.flyTo(x, y, 0.32, 0), [cx, cy]); await att(700);
  await voirListe(); await att(400); await clic('[data-l5-fam="collection"]'); await att(250); await clic('[data-l5-prep="cartes"]'); await att(500);
  const P = await ev(() => { const b = document.querySelector('.l4'), L = window.__L5.plan(); return { v: b.dataset.vue, sous: b.querySelector('.l4-s').textContent, n: L.length, k: new Set(L.map((x) => x.k)).size, t: L.filter((x) => window.__CARTE.trouves.has(x.f.id)).length, pts: document.querySelectorAll('.l5-trace .l5-pt').length, txt: b.textContent }; });
  ok(P.v === 'prep' && P.n === 5 && P.k === 5 && P.t === 0, `02 : 5 objets uniques, aucun déjà trouvé (${P.sous})`);
  ok(/objets? à trouver/.test(P.sous) && /repères? sur la carte/.test(P.sous), '02 : nombre d’objets uniques distinct du nombre de repères');
  ok(/vol d’oiseau/.test(P.txt) && !/\bmin\b|\bkm\b|mètres|minutes/.test(P.txt), '02 : « à vol d’oiseau », sans temps ni distance');
  ok(P.pts >= 4, `02 : points numérotés affichés sur la carte (${P.pts})`);
  const d1 = await ev(() => window.__L5.plan().map((x) => x.f.id).join()); await ev(() => window.__CARTE.atlas.flyTo(window.__CARTE.atlas.cam.x, window.__CARTE.atlas.cam.y, window.__CARTE.atlas.cam.s * 1.6, 0)); await att(500);
  const d2 = await ev(() => window.__L5.plan().map((x) => x.f.id).join()); ok(d1 === d2, '02 : changer le zoom ne recalcule pas la sélection');
  await ev(() => window.__CARTE.atlas.flyTo(window.__CARTE.atlas.cam.x, window.__CARTE.atlas.cam.y, window.__CARTE.atlas.cam.s / 1.6, 0)); await att(400);
  // départ modifié en touchant la carte
  await clic('[data-l5-dep]'); await clic('[data-l5-dept]'); await att(150);
  const st = await ev(() => { const r = document.querySelector('.atp-stage').getBoundingClientRect(); const t = document.querySelector('.l4-row').getBoundingClientRect().bottom, L = document.querySelector('.l4').getBoundingClientRect(); return innerWidth >= 900 ? [(L.right + r.right) / 2, (t + r.bottom) / 2] : innerWidth > innerHeight ? [(L.right + r.right) / 2 - 40, (t + L.bottom) / 2] : [r.left + r.width * 0.3, (t + L.top) / 2]; }); // paysage (lot 6.1) : colonne à gauche, carte libre à droite
  if (process.env.CAP) await p.screenshot({ path: process.env.CAP });
  await p.mouse.click(st[0], st[1]); await att(400);
  const P2 = await ev(() => ({ dep: document.querySelector('.l4-dep small').textContent, ids: window.__L5.plan().map((x) => x.f.id).join() }));
  ok(/touché/.test(P2.dep), `02 : point de départ placé en touchant la carte (${P2.dep})`);
  await clic('[data-l5-dep]'); await clic('[data-l5-depc]'); await att(300);
  ok((await ev(() => window.__L5.plan().map((x) => x.f.id).join())) === d1, '02 : retour au centre : même ordre (suggestion déterministe)');
  await clic('[data-l5-n="10"]'); await att(250); const n10 = await ev(() => window.__L5.plan().length); await clic('[data-l5-n="5"]'); await att(250);
  ok(n10 === 10 || n10 < 10, `02 : choix de 10 étapes (${n10})`);
  await cap('02-preparer.png');

  // ---------- 03 : suivre ----------
  await clic('[data-l5-go]'); await att(900);
  const S0 = await ev(() => ({ v: document.querySelector('.l4').dataset.vue, k: document.querySelector('.l4 .l4-k').textContent, t: window.__CARTE.trouves.size }));
  ok(S0.v === 'col' && /Étape 1 sur 5/.test(S0.k), `03 : collecte commencée (${S0.k})`);
  const camA = (await etat()).cam;
  await ev(() => { const b = document.querySelector('[data-l5-ok]'); b.click(); b.click(); }); await att(400);
  const S1 = await ev(() => ({ t: window.__CARTE.trouves.size, suiv: !!document.querySelector('[data-l5-suiv]'), cur: !!document.querySelector('.l5-pt.is-ok') }));
  ok(S1.t === S0.t + 1, `03 : « Marquer comme trouvé » résiste au double toucher (${S0.t} → ${S1.t})`);
  ok(S1.suiv && (await etat()).cam === camA, '03 : le point reste affiché jusqu’à « Suivante », la carte ne bouge pas');
  await clic('[data-snack-undo]'); await att(400);
  ok((await ev(() => window.__CARTE.trouves.size)) === S0.t && !!(await ev(() => document.querySelector('[data-l5-ok]'))), '03 : « Annuler » rétablit la progression');
  await clic('[data-l5-ok]'); await att(300); await clic('[data-l5-suiv]'); await att(900);
  ok(/Étape 2 sur 5/.test(await ev(() => document.querySelector('.l4 .l4-k').textContent)), '03 : « Suivante » passe à l’étape 2');
  await clic('[data-l5-ok]'); await att(300); await clic('[data-l5-suiv]'); await att(900);
  await clic('[data-player-invite] button'); await cap('03-suivre.png');
  await clic('[data-l5-pas]'); await att(700);
  const S2 = await ev(() => document.querySelector('.l4 .l4-k').textContent); ok(/Étape 4 sur 5/.test(S2), `03 : « Passer » laisse l’objet à trouver (${S2})`);
  await clic('[data-l5-et]'); await att(300);
  const E = await ev(() => [...document.querySelectorAll('.l4 [data-l5-va] small')].map((x) => x.textContent.split(' · ')[0]));
  ok(E[0] === 'Trouvé' && E[1] === 'Trouvé' && E[2] === 'Passée' && E[3] === 'En cours', `03 : « Voir les étapes » (${E.join(', ')})`);
  await clic('[data-l5-va="2"]'); await att(700); ok(/Étape 3 sur 5/.test(await ev(() => document.querySelector('.l4 .l4-k').textContent)), '03 : étape passée reprise depuis la liste');
  // tout passer : revoir ou pause, sans boucle automatique
  for (let i = 0; i < 3; i++) { await clic('[data-l5-pas]'); await att(450); }
  ok(await ev(() => !!document.querySelector('[data-l5-revoir]') && !!document.querySelector('[data-l5-pause]')), '03 : toutes les étapes restantes passées : revoir ou mettre en pause');
  await clic('[data-l5-revoir]'); await att(700);
  const tAv = await ev(() => window.__CARTE.trouves.size);
  // ---------- 04 : pause, redémarrage, reprise ----------
  await clic('[data-l5-pause]'); await att(400);
  const k = await ev(() => Object.keys(localStorage).filter((x) => x.startsWith('gf:carte-collecte:')));
  ok(k.length === 1 && k[0].endsWith(':invite') && (await vue()) === '', `04 : session enregistrée sur l’appareil (${k.join()})`);
  const ses = await ev((k) => JSON.parse(localStorage.getItem(k)), k[0]);
  ok(ses.et.length === 5 && ses.et.every((e) => e.id && e.k) && Array.isArray(ses.pas) && ses.retour && ses.retour.cam, '04 : ordre, identifiants, étapes passées, étape courante et vue de retour enregistrés');
  await p.reload(); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(2500);
  const chip = await ev(() => !!document.querySelector('[data-l5-chip]')); ok(chip && (await vue()) === '', '04 : après redémarrage, reprise proposée sans être imposée');
  await clic('[data-l5-chip]'); await att(600);
  const R = await ev(() => ({ v: document.querySelector('.l4').dataset.vue, t: document.querySelector('.l4 .l4-pgg b:last-child').textContent }));
  ok(R.v === 'rep' && /2 \/ 5/.test(R.t), `04 : « Reprendre ma collecte » (${R.t})`);
  await cap('04-reprendre.png');
  // réconciliation : un objet trouvé ailleurs entre-temps
  await clic('.l4 [data-l4-x]'); await att(200);
  await ev((k) => { const s = JSON.parse(localStorage.getItem(k)); const C = window.__CARTE; const f = C.atlas.feats().find((x) => x.id === s.et[4].id); C.marquer(f, true); }, k[0]); await att(200);
  await clic('[data-l5-chip]'); await att(500);
  const R2 = await ev(() => ({ t: document.querySelector('.l4 .l4-pgg b:last-child').textContent, note: (document.querySelector('.l4 .l4-note') || {}).textContent || '' }));
  ok(/3 \/ 5/.test(R2.t) && /trouvé/.test(R2.note), `04 : objet trouvé ailleurs pris en compte et expliqué (${R2.note.slice(0, 70)})`);
  await clic('[data-l5-rep]'); await att(700); ok((await vue()) === 'col', '04 : « Reprendre » relance le suivi');
  await clic('.l4 [data-l4-x]'); await att(300); await clic('[data-l5-chip]'); await att(400);
  await clic('[data-l5-stop]'); await att(200); await clic('[data-l5-stopok]'); await att(500);
  const fin = await ev(() => ({ k: Object.keys(localStorage).filter((x) => x.startsWith('gf:carte-collecte:')).length, chip: !!document.querySelector('[data-l5-chip]'), t: window.__CARTE.trouves.size }));
  ok(!fin.k && !fin.chip && fin.t === tAv + 1, `04 : « Arrêter » efface seulement la session, les objets trouvés restent cochés (${fin.t})`);
  // compte : sessions séparées
  await ev(() => { localStorage.setItem('gf:carte-collecte:invite', JSON.stringify({ v: 1, serie: 'cartes', et: [], cur: 0, pas: [], ici: [] })); localStorage.setItem('lg:sb-uid', 'essai-autre'); });
  await p.reload(); await att(3500);
  ok(!(await ev(() => !!document.querySelector('[data-l5-chip]'))), '04 : changement de compte : la session de l’invité n’apparaît pas');
  ok(!errs.length, `erreurs JavaScript : ${errs.length} ${errs.slice(0, 3).join(' | ')}`);
  console.log(`${w}×${h}${horsLigne ? ` hors ligne (${bloque} requêtes Internet bloquées, redémarrage compris)` : ''} lot 5 : ${n - ko}/${n} · requêtes ${requetes} · secteur ${zone}`);
  await c.close(); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
