// Retour vers une version antérieure (lot 6.1, 31/12/2026) : l'état créé avec la nouvelle appli (repères trouvés, favoris,
// missions, objets faits, repères personnels, préférences, compte, et les nouveautés Mes vues, collecte, récents) est relu
// par l'ancienne (1.0.2) sans perte ni réécriture des données personnelles, puis retrouvé intact dans la nouvelle.
// Le nombre de repères trouvés affichés est compté de la même façon sur les deux versions (ensemble transmis à la carte).
// node app/scripts-ci/essai-migration-retour.cjs <www nouvelle> <www ancienne>
// Simulation Chromium (Playwright), pas un appareil physique.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [nouveau, ancien] = process.argv.slice(2); let racine = nouveau;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(racine, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'image/webp'); r.end(d); }); }).listen(0, async () => {
  const U = `http://localhost:${srv.address().port}`, R = []; const ok = (c, m) => R.push((c ? '✓ ' : '✗ ') + m);
  // repères présents dans les deux versions (un repère retiré depuis ne compte pas)
  const lire = (w) => JSON.parse(fs.readFileSync(path.join(w, fs.existsSync(path.join(w, 'data', 'carte.json')) ? 'data/carte.json' : 'assets/carte.json'))).features.map((f) => f.properties).filter((p) => !p.label && !p.hv && !p.dbl);
  const A = new Set(lire(ancien).map((p) => p.id)), N = lire(nouveau).filter((p) => A.has(p.id));
  const trouves = N.filter((_, i) => i % 37 === 0).slice(0, 200).map((p) => p.id).concat(['o-yellow-loot-box-007']);
  const cartes = N.filter((p) => p.cat === 'collection' && (p.sc || []).includes('cartes')).slice(0, 3);
  const uid = 'uid-essai';
  const ETAT = { 'lg:carte-trouves': JSON.stringify(trouves), 'lg:favs': JSON.stringify([{ id: 'o-safe-011', type: 'repere', t: 'Coffre', u: 'carte/?focus=o-safe-011' }]),
    'lg:missions': JSON.stringify(['m1', 'm2']), 'lg:done': JSON.stringify(['a1']), 'gf:reperes': JSON.stringify([{ id: 'rtest1', n: 'Ma planque', x: -3200, y: 700, ts: 1767000000000 }]),
    'lg:prefs': JSON.stringify({ son: false }), 'lg:sb-uid': uid,
    // nouveautés des lots 5 et 6 (inconnues de la 1.0.2)
    [`gf:carte-vues:${uid}`]: JSON.stringify({ v: 1, vues: [{ id: 'v1', nom: 'Cartes du secteur', cats: ['collection'], subs: { collection: ['cartes'] }, sect: '', atr: true, t: 1767100000000 }] }),
    [`gf:carte-collecte:${uid}`]: JSON.stringify({ v: 1, serie: 'cartes', et: cartes.map((p) => ({ id: p.id, k: 'cartes' })), cur: 1, pas: [cartes[0] && cartes[0].id], ici: [], lieu: '', ts: 1767100000000 }),
    [`gf:carte-recents:${uid}`]: JSON.stringify(trouves.slice(0, 3)) };
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // même mesure sur les deux versions : l'ensemble des repères trouvés que la page transmet à la carte (markFound)
  await ctx.addInitScript(() => { let V; Object.defineProperty(window, 'Atlas', { configurable: true, get: () => V, set: (f) => { V = function (...a) { const i = f.apply(this, a); const m = i.markFound; i.markFound = (s) => { window.__trouvesCarte = s; return m.call(i, s); }; return i; }; } }); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(`${racine === nouveau ? 'nouvelle' : 'ancienne'} : ${e.message}`));
  const lit = () => p.evaluate((K) => Object.fromEntries(K.map((k) => [k, localStorage.getItem(k)])), Object.keys(ETAT));
  const nbCarte = () => p.evaluate(() => (window.__trouvesCarte ? window.__trouvesCarte.size : -1));
  await p.goto(U + '/carte/'); await p.evaluate((E) => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); for (const [k, v] of Object.entries(E)) localStorage.setItem(k, v); }, ETAT);
  await p.reload(); await p.waitForTimeout(3000);
  const n1 = await lit(); ok(Object.keys(ETAT).every((k) => n1[k] === ETAT[k]), 'nouvelle appli : état complet relu sans modification');
  ok(await nbCarte() === trouves.length, `nouvelle appli : repères trouvés affichés ${await nbCarte()}/${trouves.length}`);
  racine = ancien; await p.reload(); await p.waitForTimeout(3000);
  const a1 = await lit(); const d1 = Object.keys(ETAT).filter((k) => a1[k] !== ETAT[k]);
  ok(!d1.length, `retour à la 1.0.2 : les ${Object.keys(ETAT).length} clés (dont Mes vues, collecte, récents) sont intactes ${d1.join(' ')}`);
  ok(await nbCarte() === trouves.length, `1.0.2 : repères trouvés affichés ${await nbCarte()}/${trouves.length}`);
  const rp = await p.evaluate(() => new Promise((r) => { const C = window.__CARTE; try { C.atlas.fit && C.atlas.fit([{ x: -3200, y: 700 }, { x: -3190, y: 710 }], 2, 4); } catch (e) { /* */ } setTimeout(() => r(document.querySelectorAll('[data-rp]').length), 900); }));
  ok(rp === 1, `1.0.2 : repère personnel affiché ${rp}/1`);
  racine = nouveau; await p.reload(); await p.waitForTimeout(3000);
  const n2 = await lit(); const d2 = Object.keys(ETAT).filter((k) => n2[k] !== ETAT[k]);
  ok(!d2.length, `de nouveau la nouvelle appli : état intact ${d2.join(' ')}`);
  ok(await nbCarte() === trouves.length, `nouvelle appli : repères trouvés affichés ${await nbCarte()}/${trouves.length}`);
  const vs = await p.evaluate(() => { const b = document.querySelector('[data-l4="filtres"], [data-l4-filtres], .l4-chip--f'); if (b) b.click(); return new Promise((r) => setTimeout(() => { const m = document.querySelector('[data-l6-vues]'); if (m) m.click(); setTimeout(() => r([...document.querySelectorAll('.l6-v')].map((e) => e.textContent).join('|')), 500); }, 500)); });
  ok(/Cartes du secteur/.test(vs), `Mes vues relue après l'aller-retour (${vs.slice(0, 60) || 'aucune'})`);
  ok(!err.length, `erreurs JavaScript : ${err.length} ${err.slice(0, 2).join(' | ')}`);
  console.log(`retour vers 1.0.2 : ${R.filter((x) => x[0] === '✓').length}/${R.length}\n` + R.join('\n')); await b.close(); srv.close(); process.exit(R.some((x) => x[0] === '✗') ? 1 : 0);
});
