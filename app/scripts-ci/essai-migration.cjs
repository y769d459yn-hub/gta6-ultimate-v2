// conservation des données personnelles d'une version à l'autre (lot 3, 31/12/2026) : un état créé avec l'ancienne appli
// (repères trouvés, favoris, missions, objets faits, repères personnels, préférences, identifiant de compte) doit être relu
// tel quel par la nouvelle, sans perte ni réécriture, et chaque repère trouvé doit exister dans les nouvelles données.
// node app/scripts-ci/essai-migration.cjs <www ancienne> <www nouvelle>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [ancien, nouveau] = process.argv.slice(2); let racine = ancien;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(racine, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'image/webp'); r.end(d); }); }).listen(0, async () => {
  const U = `http://localhost:${srv.address().port}`, R = []; const ok = (c, m) => R.push((c ? '✓ ' : '✗ ') + m);
  const ids = JSON.parse(fs.readFileSync(path.join(ancien, 'data', 'carte.json'))).features.map((f) => f.properties).filter((p) => !p.label && !p.hv).map((p) => p.id);
  const trouves = ids.filter((_, i) => i % 37 === 0).slice(0, 200).concat(['o-yellow-loot-box-007', 'o-weapon-spawn-055']);
  const ETAT = { 'lg:carte-trouves': JSON.stringify(trouves), 'lg:favs': JSON.stringify([{ id: 'o-safe-011', type: 'repere', t: 'Coffre', u: 'carte/?focus=o-safe-011' }, { id: 'albany-alpha', type: 'vehicule', t: 'Albany Alpha', u: 'vehicules/albany-alpha/' }]),
    'lg:missions': JSON.stringify(['m1', 'm2']), 'lg:done': JSON.stringify(['a1']), 'gf:reperes': JSON.stringify([{ id: 'rtest1', n: 'Ma planque', x: -3200, y: 700, ts: 1767000000000 }, { id: 'rtest2', n: 'Voiture', x: 100, y: 600, ts: 1767000000001 }]),
    'lg:prefs': JSON.stringify({ son: false }), 'lg:sb-uid': 'uid-essai' };
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.goto(U + '/carte/'); await p.evaluate((E) => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); for (const [k, v] of Object.entries(E)) localStorage.setItem(k, v); }, ETAT);
  await p.reload(); await p.waitForTimeout(2500);
  const lit = () => p.evaluate((K) => Object.fromEntries(K.map((k) => [k, localStorage.getItem(k)])), Object.keys(ETAT));
  const a1 = await lit(); ok(Object.keys(ETAT).every((k) => a1[k] === ETAT[k]), 'ancienne appli : état relu sans modification');
  racine = nouveau; await p.reload(); await p.waitForTimeout(3000);
  const n1 = await lit(); const diff = Object.keys(ETAT).filter((k) => n1[k] !== ETAT[k]);
  ok(!diff.length, `nouvelle appli : les ${Object.keys(ETAT).length} clés personnelles sont intactes ${diff.join(' ')}`);
  const C = await p.evaluate((T) => { const C = window.__CARTE; const F = new Set(C.atlas.feats().map((f) => f.id)); return { n: C.trouves.size, absents: T.filter((id) => !F.has(id)).length }; }, trouves);
  ok(C.n === trouves.length, `repères trouvés relus : ${C.n}/${trouves.length}`); ok(C.absents === 0, `repères trouvés absents des nouvelles données : ${C.absents}`);
  const rp = await p.evaluate(() => { const C = window.__CARTE; C.atlas.fit && C.atlas.fit([{ x: -3200, y: 700 }, { x: 100, y: 600 }], 2, 4); return new Promise((r) => setTimeout(() => r(document.querySelectorAll('[data-rp]').length), 900)); });
  ok(rp === 2, `repères personnels affichés : ${rp}/2`);
  await p.click('[data-l4="atr"]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-l4="atr"]').catch(() => {}); await p.waitForTimeout(300);
  const n2 = await lit(); ok(n2['lg:carte-trouves'] === ETAT['lg:carte-trouves'], '« À trouver » activé puis désactivé : repères trouvés inchangés');
  racine = ancien; await p.reload(); await p.waitForTimeout(2500); const a2 = await lit(); ok(Object.keys(ETAT).every((k) => a2[k] === ETAT[k]), "retour à l'ancienne appli : état toujours lisible et intact");
  ok(!err.length, `erreurs JavaScript : ${err.length} ${err.slice(0, 2).join(' | ')}`);
  console.log(`migration : ${R.filter((x) => x[0] === '✓').length}/${R.length}\n` + R.join('\n')); await b.close(); srv.close(); process.exit(R.some((x) => x[0] === '✗') ? 1 : 0);
});
