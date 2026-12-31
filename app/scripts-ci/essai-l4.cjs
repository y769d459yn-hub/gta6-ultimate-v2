// Essai du lot 4 (carte de l'appli) : parcours 01→02→05→06, 01→03→fiche hors filtre→retour, 01→04→favori→retour,
// recherches réelles, données personnelles intactes, mise en page (cibles, chevauchements) au format demandé.
// Usage : node app/scripts-ci/essai-l4.cjs <app/www> [largeur hauteur] [horsLigne] [connecte]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844', horsLigne = '', connecte = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
let requetes = 0;
const srv = http.createServer((q, r) => { requetes++; let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0, async () => {
  const D = JSON.parse(fs.readFileSync(path.join(root, 'data/carte.json'))), F = D.features.map((f) => f.properties);
  const cartes = F.filter((p) => p.cat === 'collection' && (p.sc || []).includes('cartes') && !p.dbl).map((p) => p.id);
  const coffre = F.find((p) => p.sous === 'Coffre-fort' && !p.dbl), arme = F.find((p) => /KZ-59/.test(p.nom));
  const PERSO = { 'lg:carte-trouves': JSON.stringify(cartes.slice(0, 14)), 'lg:favs': JSON.stringify([{ id: coffre.id, type: 'lieu', t: coffre.nom }, { id: arme.id, type: 'lieu', t: arme.nom }]),
    'gf:reperes': JSON.stringify([{ id: 'r1', n: 'Planque du port', x: 100, y: -300, ts: 1 }]), 'lg:missions': '["m1"]', 'lg:done': '["a1"]', 'lg:prefs': '{"x":1}' };
  if (connecte) PERSO['lg:sb-uid'] = 'essai-uid-1';
  const b = await chromium.launch(), w = +W, h = +H;
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
  await c.addInitScript((P) => { if (sessionStorage.getItem('essai')) return; sessionStorage.setItem('essai', '1'); localStorage.clear(); Object.entries(P).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); }, PERSO);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms);
  await p.goto(`http://localhost:${srv.address().port}/carte/`); await att(3200);
  if (horsLigne) await c.setOffline(true);
  const ev = (fn, a) => p.evaluate(fn, a);
  const etat = () => ev(() => { const C = window.__CARTE, cam = C.atlas.cam; return { sel: [...C.sel].sort().join(), subs: JSON.stringify(Object.fromEntries(Object.entries(C.subs).map(([k, s]) => [k, [...s].sort()]))), sect: C.opt.sect, cacheT: C.opt.cacheT, solo: C.state.solo, cam: [cam.x, cam.y, cam.s].map((v) => +v.toFixed(3)).join() }; });
  const perso = () => ev((K) => Object.fromEntries(K.map((k) => [k, localStorage.getItem(k)])), Object.keys(PERSO));
  const P0 = await perso();
  const vue = () => ev(() => { const b = document.querySelector('.l4'); return b && !b.hidden ? b.dataset.vue : ''; });
  const clic = (s) => ev((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s);

  // ---------- 01 : vue lisible dès l'ouverture ----------
  const e0 = await etat();
  ok(e0.sel.split(',').length === Object.keys(await ev(() => window.__CARTE.cats)).length, `01 : toutes les catégories affichées à l'ouverture (${e0.sel.split(',').length})`);
  const bar = await ev(() => [...document.querySelectorAll('.l4-row [data-l4]')].map((x) => x.dataset.l4).join());
  ok(bar === 'filtres,atr,favs', `01 : barre Filtres · À trouver · Favoris (${bar})`);
  ok(await ev(() => !!document.querySelector('[data-l4b="liste"]') && !!document.querySelector('[data-l4b="reperes"]')), '01 : « Voir la liste » et « Mes repères » présents');
  // À trouver : réversible, état visible, progression intacte
  await clic('[data-l4="atr"]'); await att(250);
  const a1 = await ev(() => [window.__CARTE.opt.cacheT, document.querySelector('[data-l4="atr"]').getAttribute('aria-pressed'), getComputedStyle(document.querySelector('[data-l4="atr"] span'), '::after').content]);
  await clic('[data-l4="atr"]'); await att(250);
  ok(a1[0] === true && a1[1] === 'true' && /actif/.test(a1[2]) && !(await ev(() => window.__CARTE.opt.cacheT)), '01 : « À trouver » actif annoncé, puis désactivé');
  ok(JSON.stringify(await perso()) === JSON.stringify(P0), '01 : « À trouver » ne modifie aucune donnée personnelle');

  // ---------- 02 : filtres (familles, compteurs, brouillon) ----------
  await clic('[data-l4="filtres"]'); await att(400);
  const fam = await ev(() => [...document.querySelectorAll('.l4 [data-l4-fam]')].map((x) => [x.dataset.l4Fam, +x.querySelector('em').textContent.replace(/\D/g, '')]));
  ok(fam.length === 8 && fam.every(([, k]) => k > 0), `02 : 8 familles avec compteurs (${fam.map((x) => x.join(':')).join(' ')})`);
  const tot = await ev(() => +document.querySelector('[data-l4-app]').textContent.replace(/\D/g, ''));
  const uniq = await ev(() => window.__CARTE.atlas.feats().filter((f) => !f.label && !f.dbl && !f.commu && window.__CARTE.passeOpt(f)).length);
  ok(tot === uniq, `02 : total annoncé = repères uniques (${tot} / ${uniq})`);
  // désélectionner une famille : son compteur reste, le total baisse
  await clic('[data-l4-fam="vehicules"]'); await att(250);
  const f2 = await ev(() => [+document.querySelector('[data-l4-fam="vehicules"] em').textContent.replace(/\D/g, ''), +document.querySelector('[data-l4-app]').textContent.replace(/\D/g, '')]);
  ok(f2[0] === fam[0][1] && f2[1] < tot, `02 : famille décochée garde son compteur (${f2[0]}), total ${f2[1]}`);
  // secteur : les compteurs suivent
  const z = await ev(() => { const s = document.querySelector('[data-l4-sect]'); const o = [...s.options].find((x) => /Vice Beach/.test(x.value)); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return o.value; }); await att(300);
  const f3 = await ev(() => +document.querySelector('[data-l4-fam="argent"] em').textContent.replace(/\D/g, ''));
  ok(f3 > 0 && f3 < fam[1][1], `02 : secteur « ${z} » : compteur Argent ${f3} (au lieu de ${fam[1][1]})`);
  // fermer sans appliquer : rien ne change
  await clic('.l4 [data-l4-x]'); await att(300); const e1 = await etat();
  ok(e1.sel === e0.sel && e1.sect === '' && (await vue()) === '', '02 : fermer sans appliquer annule le brouillon');
  // sous-types en cases multiples, appliqués en une fois
  await clic('[data-l4="filtres"]'); await att(300); await clic('[data-l4-raz]'); await att(150);
  for (const k of ['vehicules', 'argent', 'armes', 'missions', 'secrets', 'commerces', 'proprietes']) await clic(`[data-l4-fam="${k}"]`);
  await clic('[data-l4-ouv="collection"]'); await att(150); await clic('[data-l4-sub="collection:cartes"]'); await clic('[data-l4-sub="collection:flamants"]'); await att(150);
  const tB = await ev(() => +document.querySelector('[data-l4-app]').textContent.replace(/\D/g, ''));
  await clic('[data-l4-app]'); await att(600); const e2 = await etat(); const nR = await ev(() => window.__CARTE.resultats().length);
  ok(e2.sel === 'collection' && e2.subs === '{"collection":["cartes","flamants"]}' && nR === tB, `02 : appliqué en une fois (Cartes + Flamants : ${nR} repères, annoncé ${tB})`);
  ok(JSON.stringify(await perso()) === JSON.stringify(P0), '02 : filtres sans effet sur favoris, repères personnels et progression');
  // Collections > Ma progression → 05, retour vers les filtres
  await clic('[data-l4="filtres"]'); await att(300); await clic('[data-l4-ouv="collection"]'); await att(150); await clic('[data-l4-colpg]'); await att(300);
  ok((await vue()) === 'pg', '02 → 05 : « Ma progression » depuis Collections');
  // ---------- 05 ----------
  await ev(() => { const s = document.querySelector('[data-l4-pgs]'); s.value = 'cartes'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await att(250);
  const g5 = await ev(() => { const t = document.querySelector('.l4-pgg b').textContent.split('/').map((x) => +x.replace(/\D/g, '')); const C = window.__CARTE; const L = C.atlas.feats().filter((f) => !f.label && !f.dbl && !f.commu && C.dans(f, 'collection') && C.scDe(f, 'collection').includes('cartes')); const o = C.objetsCol(L); return { aff: t, o: [o.n, o.t], lignes: [...document.querySelectorAll('.l4-rz small')].map((x) => x.textContent.split('/').map((y) => +y.replace(/\D/g, ''))) }; });
  const somme = g5.lignes.reduce((s, x) => s + x[1], 0);
  ok(g5.aff[0] === g5.o[0] && g5.aff[1] === g5.o[1], `05 : ${g5.aff.join(' / ')} = logique des collections (${g5.o.join(' / ')})`);
  ok(g5.lignes.length > 1 && somme >= g5.o[1], `05 : répartition par secteur (${g5.lignes.length} secteurs ; somme ${somme} ≥ total ${g5.o[1]}, jamais additionnée pour le total)`);
  await clic('[data-l4-ret]'); await att(300); ok((await vue()) === 'filtres', '05 : retour vers les filtres précédents');
  await clic('[data-l4-ouv="collection"]'); await att(100); await clic('[data-l4-colpg]'); await att(300);
  await ev(() => { const s = document.querySelector('[data-l4-pgs]'); s.value = 'cartes'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await att(200);
  const reste = await ev(() => +document.querySelector('[data-l4-voir]').textContent.replace(/\D/g, ''));
  await clic('[data-l4-voir]'); await att(700); const e3 = await etat();
  ok(e3.sel === 'collection' && e3.subs === '{"collection":["cartes"]}' && e3.cacheT === true, `05 : « Voir les ${reste} restants » applique la série et « À trouver »`);
  // ---------- 06 ----------
  const ref = cartes[0];
  await ev((id) => window.__L4.prochain(window.__CARTE.atlas.feats().find((x) => x.id === id)), ref); await att(1100);
  const nx1 = await ev(() => document.querySelector('.l4-nx b').textContent); const t0 = await ev(() => window.__CARTE.trouves.size);
  ok((await vue()) === 'nx' && !!nx1, `06 : prochain à trouver proposé (${nx1})`);
  const cam0 = (await etat()).cam; await clic('[data-l4-nxok]'); await att(400); await clic('[data-l4-nxok]'); await att(300);
  const t1 = await ev(() => window.__CARTE.trouves.size), cam1 = (await etat()).cam;
  ok(t1 === t0 + 1, `06 : « Marquer comme trouvé » valide une seule fois (${t0} → ${t1})`);
  ok(cam0 === cam1, '06 : la carte ne bouge pas pendant la validation');
  const pg06 = await ev(() => document.querySelector('.l4-pgg b:last-child').textContent);
  await clic('[data-snack-undo]'); await att(400); const t2 = await ev(() => window.__CARTE.trouves.size);
  ok(t2 === t0, `06 : « Annuler » rétablit la progression (${t2}) ; compteur de série affiché : ${pg06}`);
  await clic('[data-l4-nxsuiv]'); await att(900); const nx2 = await ev(() => document.querySelector('.l4-nx b').textContent); const t3 = await ev(() => window.__CARTE.trouves.size);
  ok(nx2 !== nx1 && t3 === t0, `06 : « Suivant » change la suggestion sans rien valider (${nx2})`);
  await clic('.l4 [data-l4-x]'); await att(300);

  // ---------- 03 : recherche transversale ----------
  await clic('[data-l4="filtres"]'); await att(300); await clic('[data-l4-raz]'); for (const k of ['argent', 'armes', 'collection', 'missions', 'secrets', 'commerces', 'proprietes']) await clic(`[data-l4-fam="${k}"]`); await clic('[data-l4-app]'); await att(700);
  const e4 = await etat();
  await p.fill('#atp-q', 'cofre'); await att(500);
  const r3 = await ev(() => ({ v: document.querySelector('.l4') && document.querySelector('.l4').dataset.vue, hors: [...document.querySelectorAll('.l4-gt')].map((x) => x.textContent).join(), noms: [...document.querySelectorAll('.l4 [data-l4-go] b')].slice(0, 3).map((x) => x.textContent), ms: +document.querySelector('.l4').dataset.ms }));
  const e5 = await etat();
  ok(r3.v === 'rech' && /coffre/i.test(r3.noms.join()) && /Hors du filtre V/.test(r3.hors), `03 : filtre Véhicules + « cofre » : coffres trouvés, signalés hors filtre (${r3.noms[0]})`);
  ok(e5.sel === e4.sel && e5.cam === e4.cam, '03 : saisie sans effacer le filtre ni déplacer la carte');
  await p.fill('#atp-q', 'coffre-fort'); await att(500); await clic('[data-l4-port="filtres"]'); await att(300);
  const r4 = await ev(() => { const b = document.querySelector('[data-l4-part]'); return b ? b.textContent : ''; });
  ok(/Chercher partout \(\d+/.test(r4), `03 : « Mes filtres » vide → ${r4}`);
  await clic('[data-l4-part]'); await att(300); await p.fill('#atp-q', 'cofre'); await att(500);
  const go = await ev(() => document.querySelector('.l4 [data-l4-go]').dataset.l4Go);
  await clic('.l4 [data-l4-go]'); await att(1400);
  const e6 = await etat(); const fr = await ev(() => { const s = document.querySelector('.acs'); return s && !s.hidden ? s.querySelector('h2').textContent : ''; });
  ok(e6.solo === go && /offre/i.test(fr), `03 : résultat hors filtre ouvert en isolation (${fr})`);
  await ev(() => window.__CARTE.closePanel()); await att(1200); const e7 = await etat();
  ok(e7.sel === e4.sel && e7.subs === e4.subs && !e7.solo, '03 : fermeture : filtres d’avant rétablis');
  ok(e7.cam.split(',').map(Number).every((v, i) => Math.abs(v - e4.cam.split(',').map(Number)[i]) < 0.5), `03 : fermeture : vue d'avant rétablie (${e7.cam} / ${e4.cam})`);
  await ev(() => { const i = document.querySelector('#atp-q'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); }); await att(400);
  // recherches réelles : nom, faute, accents, anglais, alias, lieu ; aucun repère douteux ou masqué
  const Q = [['coffre', /coffre/i], ['cofre', /coffre/i], ['COFFRE-FORT', /coffre/i], ['safe', /coffre/i], ['kz59', /KZ-59/], ['ak47', /KZ-59/], ['kalachnikov', /KZ-59/], ['fusil de precision', /précision|sniper/i], ['rpg', /roquette|RPG/i],
    ['helicoptere', /hélico|helicop/i], ['hélico', /hélico|helicop/i], ['infernus', /Infernus/i], ['flamingo', /flamant/i], ['flamant rose', /flamant/i], ['caisse jaune', /Caisses? jaunes?/i], ['yellow loot box', /Caisses? jaunes?/i], ['carte a collectionner', /carte|card/i],
    ['saw', /Saw|Secret/i], ['ovni', /ovni|ufo/i], ['mission', /mission/i], ['hank s waffles', /Hank/i], ['vice beach', /Vice Beach/i], ['port gellhorn', /Gellhorn/i], ['key lento', /Key Lento/i], ['banque', /banque|bank/i], ['distributeur', /distributeur/i]];
  const mesures = [];
  for (const [q, re] of Q) { await p.fill('#atp-q', q); await att(320);
    const r = await ev(() => ({ t: [...document.querySelectorAll('.l4 [data-l4-go], .l4 [data-l4-kc]')].slice(0, 6).map((x) => x.textContent.replace(/\s+/g, ' ')).join(' | '), ms: +((document.querySelector('.l4') || {}).dataset || {}).ms || 0 }));
    mesures.push(r.ms); ok(re.test(r.t), `03 : « ${q} » → ${r.t.slice(0, 90) || '(rien)'}`); }
  mesures.sort((a, b) => a - b); console.log(`  délai de recherche : médiane ${mesures[mesures.length >> 1].toFixed(1)} ms, max ${mesures[mesures.length - 1].toFixed(1)} ms`);
  const douteux = await ev(() => { const C = window.__CARTE; return [...document.querySelectorAll('.l4 [data-l4-go]')].map((b) => C.atlas.feats().find((f) => f.id === b.dataset.l4Go)).filter((f) => !f || f.dbl || f.commu || (!C.opt.nonconf && C.statutDe(f) === 'nonverif')).length; });
  ok(douteux === 0, '03 : aucun repère en double, communautaire ou non vérifié dans les résultats');
  // anti-spoiler : le secret reste masqué dans les résultats
  await ev(() => { window.__CARTE.opt.spoil = true; }); await p.fill('#atp-q', 'saw easter'); await att(400);
  const sp = await ev(() => [...document.querySelectorAll('.l4 [data-l4-go] b')].map((x) => x.textContent).join('|'));
  ok(sp.length > 0 && !/saw/i.test(sp), `03 : secrets masqués en mode sans spoiler (${sp.slice(0, 60)})`);
  await ev(() => { window.__CARTE.opt.spoil = false; const i = document.querySelector('#atp-q'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); }); await att(400);

  // ---------- 04 : mes repères ----------
  await clic('[data-l4="favs"]'); await att(400);
  const fv = await ev(() => [document.querySelector('[data-l4-tab][aria-selected="true"]').dataset.l4Tab, document.querySelectorAll('.l4 [data-l4-fav]').length]);
  ok(fv[0] === 'favs' && fv[1] === 2, `04 : « Favoris » ouvre l'onglet Favoris (${fv[1]} favoris)`);
  await clic('.l4 [data-l4-fav]'); await att(300);
  const f4 = await ev(() => [JSON.parse(localStorage.getItem('lg:favs')).length, document.querySelectorAll('.l4 [data-l4-fav]').length]);
  await clic('[data-snack-undo]'); await att(300);
  const f5 = await ev(() => JSON.parse(localStorage.getItem('lg:favs')).length);
  ok(f4[0] === 1 && f4[1] === 2 && f5 === 2, `04 : cœur retire le favori (ligne gardée pour annuler), « Annuler » le rétablit (${f4[0]} → ${f5})`);
  await clic('.l4 [data-l4-go]'); await att(1300);
  ok(await ev(() => { const s = document.querySelector('.acs'); return !!s && !s.hidden; }), '04 : toucher la ligne ouvre la fiche');
  await ev(() => window.__CARTE.closePanel()); await att(800);
  for (const id of [cartes[3], cartes[4], cartes[3]]) { await ev((id) => window.__CARTE.atlas.select(window.__CARTE.atlas.feats().find((x) => x.id === id), { fly: false }), id); await att(500); await ev(() => window.__CARTE.closePanel()); await att(500); }
  const kr = connecte ? 'gf:carte-recents:essai-uid-1' : 'gf:carte-recents:invite';
  const rec = await ev((k) => JSON.parse(localStorage.getItem(k) || '[]'), kr);
  ok(rec[0] === cartes[3] && rec[1] === cartes[4] && new Set(rec).size === rec.length && rec.length <= 20, `04 : récents dédoublonnés, plus récent d'abord (${rec.length}, clé ${kr})`);
  await ev(() => { for (let i = 0; i < 25; i++) { const f = window.__CARTE.atlas.feats().filter((x) => !x.label)[i * 7]; window.__CARTE.atlas.select(f, { fly: false }); } }); await att(300); await ev(() => window.__CARTE.closePanel()); await att(500);
  ok((await ev((k) => JSON.parse(localStorage.getItem(k) || '[]').length, kr)) === 20, '04 : récents limités à 20');
  await clic('[data-l4b="reperes"]'); await att(300); await clic('[data-l4-tab="recents"]'); await att(200); await clic('[data-l4-recraz]'); await att(200);
  ok(!(await ev((k) => localStorage.getItem(k), kr)) && (await ev(() => JSON.parse(localStorage.getItem('lg:favs')).length)) === 2, '04 : « Effacer les récents » n’efface que les récents');
  await clic('[data-l4-tab="perso"]'); await att(200);
  ok(/Planque du port/.test(await ev(() => document.querySelector('.l4 [role=tabpanel]').textContent)), '04 : repères personnels listés');
  await clic('[data-l4-tab="favs"]'); await att(200); await clic('[data-l4-favmap]'); await att(900);
  const fm = await ev(() => [window.__CARTE.atlas.feats().filter((f) => !f.label && window.__CARTE.estFav(f)).length, !!document.querySelector('[data-l4-fin]')]);
  await clic('[data-l4-fin]'); await att(700); const e8 = await etat();
  ok(fm[1] && e8.sel === e4.sel, `04 : « Afficher mes favoris » temporaire, « Terminer » rend les filtres (${fm[0]} favoris)`);
  // ---------- mise en page ----------
  const lay = await ev(() => { const R = (s) => { const e = document.querySelector(s); return e && getComputedStyle(e).visibility !== 'hidden' ? e.getBoundingClientRect() : null; };
    const fab = R('.tabbar--appli .tab--fab .ic') || R('.tabbar--appli .tab--fab'), bas = [...document.querySelectorAll('.l4-bb')].map((e) => e.getBoundingClientRect());
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const petits = [...document.querySelectorAll('.l4-row button, .l4-bb')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 44; }).length;
    return { chev: bas.some((b) => inter(b, fab)), petits, deb: document.documentElement.scrollWidth > innerWidth + 1, dbg: JSON.stringify({ fab: fab && [fab.left, fab.top, fab.right, fab.bottom].map(Math.round), bas: bas.map((b) => [b.left, b.top, b.right, b.bottom].map(Math.round)), sw: document.documentElement.scrollWidth }) }; });
  ok(!lay.chev && !lay.petits && !lay.deb, `mise en page : Chercher ne chevauche aucune action, cibles ≥ 44 px (${lay.petits} trop petites), pas de débordement${lay.chev || lay.petits || lay.deb ? ' ' + lay.dbg : ''}`);
  await clic('[data-l4="filtres"]'); await att(300);
  const lay2 = await ev(() => { const r = document.querySelector('.l4').getBoundingClientRect(); const pet = [...document.querySelectorAll('.l4 button')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && q.height && q.height < 44 && !e.closest('.l4-pr'); }).map((e) => e.className || e.textContent).slice(0, 4); return { dedans: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, pet }; });
  ok(lay2.dedans && !lay2.pet.length, `mise en page : panneau dans l'écran, boutons ≥ 44 px (${lay2.pet.join(', ') || 'aucun trop petit'})`);
  await clic('.l4 [data-l4-x]'); await att(200);
  // données personnelles intactes après tout le parcours (hors favoris rétablis et récents, voulus)
  const P1 = await perso(); const diff = Object.keys(PERSO).filter((k) => k !== 'lg:favs' && P1[k] !== P0[k]);
  ok(!diff.length && JSON.parse(P1['lg:favs']).length === 2, `données personnelles intactes (${diff.join(', ') || 'aucune différence'})`);
  ok(!errs.length, `erreurs JavaScript : ${errs.length} ${errs.slice(0, 2).join(' | ')}`);
  console.log(`${w}×${h}${horsLigne ? ' hors ligne' : ''}${connecte ? ' connecté' : ' invité'} lot 4 : ${n - ko}/${n} · requêtes ${requetes}`);
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
