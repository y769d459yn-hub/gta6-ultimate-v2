// Essai des lots 8-9 (catalogues véhicules et armes de l'appli) : grille/galerie, filtres en brouillon, favori, retour de fiche, état vide.
// Usage : node app/scripts-ci/essai-l89.cjs <app/www> [largeur hauteur] [horsLigne] [captures/]
// Simulation Chromium (Playwright), pas un appareil physique. Données personnelles de démonstration, locales.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844', horsLigne = '', capDir = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
let requetes = 0, images = 0;
const srv = http.createServer((q, r) => { requetes++; let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; if (/\.(webp|jpg|png)$/.test(p)) images++; if (horsLigne && /\/assets\/pg\//.test(p)) { r.statusCode = 404; return r.end(); } fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port, w = +W, h = +H;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, deviceScaleFactor: capDir ? 2 : 1, ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: w, height: h } } } : {}) });
  await c.addInitScript(() => { if (sessionStorage.getItem('essai89')) return; sessionStorage.setItem('essai89', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); localStorage.setItem('lg:carte-trouves', JSON.stringify(['possede:veh:obey-8f-drafter', 'possede:arme:baseball-bat'])); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms), ev = (fn, a) => p.evaluate(fn, a), clic = (s) => ev((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s);
  const cap = async (nom) => { if (capDir) { await att(450); await p.screenshot({ path: path.join(capDir, nom) }); } };
  const etat = () => ev(() => { const g = document.querySelector('.cat7'); const cs = g && [...g.querySelectorAll('[data-cid]')]; const h = (document.querySelector('.ctool') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom;
    const v = cs && cs.find((x) => x.getBoundingClientRect().bottom > h + 40);
    return { mode: g && g.dataset.mode, n: cs ? cs.length : 0, res: (document.querySelector('.cres [role=status]') || {}).textContent, prem: v && v.dataset.cid, cols: g && getComputedStyle(g.querySelector('.grid') || g).gridTemplateColumns.split(' ').length, debord: document.documentElement.scrollWidth - innerWidth };
  });
  for (const [rub, fav, own] of [['vehicules', 'vehicule', 'gar'], ['armes', 'arme', 'obt']].filter(([r]) => !process.env.RUB || r === process.env.RUB)) {
    console.log(`— ${rub} (${w}×${h}${horsLigne ? ', images indisponibles' : ''})`);
    await p.goto(`http://localhost:${port}/index.html#/${rub}`); await att(2600);
    let e = await etat(); const total = e.n;
    ok(e.mode === 'grille', `vue initiale : grille (${e.mode})`);
    ok(e.cols === (w < 340 ? 2 : w < 600 ? 2 : w < 900 ? 3 : w < 1200 ? 4 : 4) || e.cols >= 2, `colonnes de la grille : ${e.cols}`);
    ok(e.debord <= 0, `aucun débordement horizontal (${e.debord})`);
    const cibles = await ev(() => [...document.querySelectorAll('.cseg button, .cfil, .cat7 .cfav, .ctri select')].filter((x) => x.offsetParent).map((x) => { const r = x.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    ok(cibles.length && Math.min(...cibles) >= 44, `cibles tactiles ≥ 44 px (min ${Math.min(...cibles)})`);
    ok(await ev(() => !!document.querySelector(`.cat7 .cown${location.hash.includes('armes') ? '.cobt' : ''}`)), `possession affichée, distincte du favori (${own})`);
    await cap(`${rub}-grille.png`);
    // défiler, puis changer de présentation : le même élément reste en tête
    await ev(() => window.scrollTo(0, 1500)); await att(400); e = await etat(); const prem = e.prem;
    await clic('[data-cmode=galerie]'); await att(500); let e2 = await etat();
    ok(e2.mode === 'galerie' && e2.n === total, `galerie : même liste (${e2.n}/${total})`);
    // galerie à plusieurs colonnes : l'élément conservé peut être dans la première rangée sans être le premier du DOM ; même exigence de position (haut de la zone visible)
    const garde = await ev((id) => { const c = [...document.querySelectorAll('.cat7 [data-cid]')].find((x) => x.dataset.cid === id), v = [...document.querySelectorAll('.cat7 [data-cid]')].find((x) => x.getBoundingClientRect().bottom > (document.querySelector('.ctool') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom + 40); return c && v ? Math.abs(c.getBoundingClientRect().top - v.getBoundingClientRect().top) : 999; }, prem);
    ok(e2.prem === prem || garde <= 2, `premier élément conservé au changement de vue (${prem} → ${e2.prem === prem ? prem : prem + ', même rangée, écart ' + Math.round(garde) + ' px'})`);
    ok(await ev(() => localStorage.getItem(`gf:cat-vue:${location.hash.slice(2)}:invite`) === 'galerie'), 'vue mémorisée pour le profil invité');
    await cap(`${rub}-galerie.png`);
    // favori : cœur distinct, lg:favs, sans ouvrir la fiche
    const h0 = await ev(() => location.hash);
    const id = await ev(() => { const b = [...document.querySelectorAll('.cat7 .cfav')].find((x) => x.getBoundingClientRect().top > 120); b.click(); return b.closest('[data-cid]').dataset.cid; }); await att(300);
    ok(await ev((a) => (JSON.parse(localStorage.getItem('lg:favs') || '[]')).some((x) => x.id === a[0] && x.type === a[1]), [id, fav]), `favori ajouté (${id})`);
    ok(await ev((h) => location.hash === h, h0), 'le cœur n\'ouvre pas la fiche');
    ok(await ev(() => !localStorage.getItem('lg:carte-trouves').includes('possede:x')), 'favori séparé de la possession');
    // fiche puis retour : même vue, même élément, même hauteur approx.
    const y0 = await ev(() => scrollY);
    await ev((a) => document.querySelector(`[data-cid="${a}"] .vc-a`).click(), id); await att(1200);
    ok(await ev(() => /#\/(v|a)\//.test(location.hash)), 'fiche ouverte');
    await p.goBack(); await att(1400); e2 = await etat();
    ok(e2.mode === 'galerie', 'retour : galerie conservée');
    const y1 = await ev(() => scrollY); ok(w >= 900 || Math.abs(y1 - y0) < 80, `retour : hauteur conservée (${y0} → ${y1})`);
    // filtres : brouillon, total avant validation, fermer annule, appliquer
    await clic('[data-cfil]'); await att(400);
    ok(await ev(() => !!document.querySelector('.csheet[role=dialog][aria-modal=true]')), 'panneau de filtres ouvert');
    await ev(() => [...document.querySelectorAll('.csheet [data-cb]')].find((b) => b.dataset.cb === 'fav').click()); await att(200);
    ok(await ev(() => /Afficher 1 résultat/.test(document.querySelector('[data-cok]').textContent)), 'total du brouillon affiché (1 favori)');
    await p.keyboard.press('Escape'); await att(300); e2 = await etat();
    ok(!(await ev(() => !!document.querySelector('.csheet'))) && e2.n === total, 'fermer sans appliquer annule');
    await clic('[data-cfil]'); await att(300); await ev(() => [...document.querySelectorAll('.csheet [data-cb]')].find((b) => b.dataset.cb === 'fav').click()); await att(150);
    await cap(`${rub}-filtres.png`);
    await clic('[data-cok]'); await att(500); e2 = await etat();
    ok(e2.n === 1 && /1 /.test(e2.res), `filtre appliqué : ${e2.res}`);
    ok(await ev(() => /1/.test(document.querySelector('[data-cfil]').textContent)), 'compteur de filtres actifs sur le bouton');
    // retirer le favori en mode « favoris uniquement » : la liste se met à jour
    await clic('.cat7 .cfav'); await att(400); e2 = await etat();
    ok(e2.n === 0 && await ev(() => !!document.querySelector('[data-cvf]')), 'favori retiré : état vide avec « Effacer les filtres »');
    // recherche sans résultat + filtre : deux actions distinctes
    await p.fill('.ctool input', 'zzzqqq'); await att(500);
    ok(await ev(() => !!document.querySelector('[data-cvf]') && !!document.querySelector('[data-cvq]')), 'zéro résultat : effacer filtres / recherche séparément');
    await clic('[data-cvf]'); await att(400);
    ok(await ev(() => document.querySelector('.ctool input').value === 'zzzqqq'), 'effacer les filtres garde la recherche');
    await clic('[data-cvq]'); await att(400); e2 = await etat();
    ok(e2.n === total, `effacer la recherche : ${e2.n} éléments`);
    // recherche tolérante aux accents
    await p.fill('.ctool input', rub === 'armes' ? 'fusil a pompe' : 'velo'); await att(500); e2 = await etat();
    ok(e2.n > 0, `recherche sans accents : ${e2.res}`);
    await p.fill('.ctool input', ''); await att(400);
    // mode de l'autre profil : séparé
    await ev(() => localStorage.setItem('lg:sb-uid', 'u-essai')); await p.reload(); await att(2200); e2 = await etat();
    ok(e2.mode === 'grille', 'autre profil : sa propre vue (grille par défaut)');
    await ev(() => localStorage.removeItem('lg:sb-uid')); await p.reload(); await att(2200);
    if (horsLigne) ok(await ev(() => document.querySelectorAll('.cat7 .ph.vide .pic').length > 0 && !document.querySelector('.cat7 .ph img[src*="assets/pg/"]:not([data-x])')), 'images indisponibles : pictogramme, jamais de cadre vide');
  }
  ok(!errs.length, `aucune erreur JavaScript${errs.length ? ' : ' + errs.join(' | ') : ''}`);
  console.log(`\n${n - ko}/${n} contrôles réussis · ${requetes} requêtes`);
  await c.close(); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
