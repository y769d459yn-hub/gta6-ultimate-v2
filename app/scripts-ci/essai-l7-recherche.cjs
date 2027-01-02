// Complément lots 7-9 (point 4) : recherche de la carte — classement avant limite, total réel / portion affichée,
// chargement progressif, lignes reconnaissables, repères masqués exclus, requêtes rapides, aucun résultat.
// Usage : node app/scripts-ci/essai-l7-recherche.cjs <racine (docs ou app/www)> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), w = +W, h = +H;
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
  await c.addInitScript(() => { if (sessionStorage.getItem('e7q')) return; sessionStorage.setItem('e7q', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms);
  await p.goto(`http://localhost:${srv.address().port}/carte/`); await att(3500);
  const lire = () => p.evaluate(() => { const bx = document.querySelector('.l4'); const R = [...bx.querySelectorAll('[data-l4-go]')].map((x) => ({ id: x.dataset.l4Go, t: x.querySelector('b').textContent, s: (x.querySelector('small') || {}).textContent || '' }));
    const sous = (bx.querySelector('.l4-h small, .l4-st, .l4-hd small, header small') || {}).textContent || bx.textContent.match(/Résultats pour « [^»]+ » · [^\n]*?repères?/)?.[0] || '';
    return { vue: bx.dataset.vue, R, sous, plus: !!bx.querySelector('[data-l4-plus]'), portion: (bx.querySelector('.l4-plus .l4-s') || {}).textContent || '', ms: +bx.dataset.ms, vide: (bx.querySelector('.l4-vide') || {}).textContent || '' }; });
  const chercher = async (q) => { await p.fill('#atp-q', q); await att(450); return lire(); };
  // vérité de référence calculée sur les données (admis : ni doublon, ni masqué, ni communauté)
  const ref = await p.evaluate(() => { const C = window.__CARTE; const F = C.atlas.feats(); return { exactCJ: F.filter((f) => f.nom === 'Caisse jaune' && !f.dbl && !f.hv).length, hv: F.filter((f) => f.hv).map((f) => f.id) }; });
  // 1. « caisse jaun » : l'exacte « Caisse jaune » est en tête ; total réel ≠ portion affichée
  let r = await chercher('caisse jaun');
  const tot = +((r.sous.match(/·\s*([\d\s ]+)\s*repère/) || [])[1] || '').replace(/\D/g, '');
  ok(r.vue === 'rech' && r.R.length === 60 && tot > 60, `« caisse jaun » : ${tot} résultats réels, 60 affichés d’abord`);
  ok(/60 affichés sur/.test(r.portion) && r.plus, `portion affichée indiquée (« ${r.portion} ») avec « Afficher … de plus »`);
  ok(r.R[0].t === 'Caisse jaune', `la « Caisse jaune » exacte arrive en tête (${r.R[0].t})`);
  const cles = r.R.map((x) => x.t + '|' + x.s); ok(new Set(cles).size === cles.length, `60 lignes toutes distinctes (${new Set(cles).size}/60)`);
  ok(r.R.every((x) => /réf\. \d+/.test(x.s)), 'chaque ligne porte une référence stable courte');
  ok(r.R.filter((x) => /Position approximative|Secteur|·/.test(x.s)).length === r.R.length, 'chaque ligne porte un lieu, un indice ou « Position approximative »');
  ok(!r.R.some((x) => ref.hv.includes(x.id)), 'aucun repère masqué (hv) dans les résultats');
  // chargement progressif
  await p.click('[data-l4-plus]'); await att(300); const r2 = await lire();
  ok(r2.R.length === 120 && r2.R.slice(0, 60).every((x, i) => x.id === r.R[i].id), `« Afficher 60 de plus » : ${r2.R.length} lignes, ordre conservé`);
  ok(await p.evaluate(() => { const a = document.activeElement; return a && a.matches('[data-l4-go]') && [...document.querySelectorAll('.l4 [data-l4-go]')].indexOf(a) === 60; }), 'focus sur le premier nouveau résultat');
  // 2. « caisse jaune » : toutes les exactes sont comptées (aucune coupée avant le classement)
  r = await chercher('caisse jaune'); const tot2 = +((r.sous.match(/·\s*([\d\s ]+)\s*repère/) || [])[1] || '').replace(/\D/g, '');
  ok(r.R[0].t === 'Caisse jaune' && tot2 >= ref.exactCJ, `« caisse jaune » : ${tot2} résultats (≥ ${ref.exactCJ} exactes), tête exacte, portion remise à 60 (${r.R.length})`);
  // 3. SAW / saw / cofre / accents / rien
  for (const q of ['SAW', 'saw']) { r = await chercher(q); ok(r.R.length > 0 && r.R.length <= 60, `« ${q} » : ${r.R.length} résultat(s), tête « ${r.R[0] && r.R[0].t} »`); }
  r = await chercher('cofre'); ok(r.R.some((x) => /coffre/i.test(x.t + x.s)), `« cofre » : coffres trouvés (${r.R.length})`);
  const e1 = await chercher('épave'), e2 = await chercher('epave'); ok(e1.R.length > 0 && e1.R.map((x) => x.id).join() === e2.R.map((x) => x.id).join(), `accents : « épave » = « epave » (${e1.R.length})`);
  r = await chercher('zzqxw'); ok(r.R.length === 0 && /Aucun repère/.test(r.vide), 'aucun résultat : message explicite');
  // 4. saisie rapide : seul le dernier texte compte
  await p.type('#atp-q', '', {}); await p.fill('#atp-q', ''); for (const q of ['c', 'ca', 'cai', 'caiss', 'caisse j']) await p.fill('#atp-q', q); await att(500); r = await lire();
  ok(/caisse j/.test(r.sous) && r.R[0] && /caisse jaune/i.test(r.R[0].t), 'saisie rapide : résultats de la dernière saisie');
  // 5. performance (recherche complète, sans troncature)
  const M = []; for (const q of ['caisse jaune', 'coffre', 'voiture', 'a']) { r = await chercher(q); M.push(r.ms); }
  const mx = Math.max(...M); ok(mx < 150, `latence de recherche : max ${mx.toFixed(1)} ms (${M.map((x) => x.toFixed(1)).join(' / ')})`);
  ok(!errs.length, `aucune erreur JavaScript${errs.length ? ' : ' + errs.join(' | ') : ''}`);
  console.log(`\n${n - ko}/${n} contrôles réussis`);
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
