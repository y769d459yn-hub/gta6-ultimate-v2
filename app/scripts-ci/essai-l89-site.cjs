// Essai des lots 8-9 sur le site (docs/) : catalogues véhicules et armes — grille/galerie, panneau de filtres, favori, tri, état vide, retour de fiche.
// Usage : node app/scripts-ci/essai-l89-site.cjs <docs> [largeur hauteur] [captures/]
// Simulation Chromium (Playwright), pas un appareil physique. Données personnelles de démonstration, locales.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844', capDir = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port, w = +W, h = +H;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900, deviceScaleFactor: capDir ? 2 : 1, ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: w, height: h } } } : {}) });
  await c.addInitScript(() => { if (sessionStorage.getItem('essai89s')) return; sessionStorage.setItem('essai89s', '1'); localStorage.clear(); localStorage.setItem('lg:carte-trouves', JSON.stringify(['possede:veh:pegassi-tempesta', 'possede:arme:baseball-bat'])); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms), ev = (fn, a) => p.evaluate(fn, a), clic = (s) => ev((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s);
  const cap = async (nom) => { if (capDir) { await att(400); await p.screenshot({ path: path.join(capDir, nom) }); } };
  for (const rub of ['vehicules', 'armes'].filter((r) => !process.env.RUB || r === process.env.RUB)) {
    const carte = rub === 'armes' ? '[data-ar-list] [data-ar-item]' : '.card--veh', type = rub === 'armes' ? 'arme' : 'vehicule';
    console.log(`— site ${rub} (${w}×${h})`);
    await p.goto(`http://localhost:${port}/${rub}/`); await att(1500);
    const e0 = await ev(() => ({ h1: document.querySelector('h1').textContent, t: document.title, mode: document.querySelector('.gfcat').dataset.cmode, deb: document.documentElement.scrollWidth - innerWidth }));
    ok(e0.mode === 'grille', 'vue initiale : grille');
    ok(e0.h1 === (rub === 'armes' ? 'Armes de GTA 6' : 'Quel véhicule cherches-tu ?'), `H1 inchangé (${e0.h1})`);
    ok(e0.deb <= 0, `aucun débordement horizontal (${e0.deb})`);
    const cibles = await ev(() => [...document.querySelectorAll('.gfc-seg button, .gfc-fil, .gfc-fav, .gfc-tri select')].filter((x) => x.offsetParent && x.getBoundingClientRect().top < innerHeight * 3).map((x) => Math.round(Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height))));
    ok(cibles.length && Math.min(...cibles) >= 44, `cibles tactiles ≥ 44 px (min ${Math.min(...cibles)})`);
    ok(await ev((s) => document.querySelectorAll(`${s} .gfc-fav`).length === document.querySelectorAll(s).length, carte), 'un seul cœur par carte');
    ok(await ev(() => !!document.querySelector(location.pathname.includes('armes') ? '.ar-it.is-own' : '.card--veh.gfc-own')), 'possession affichée, distincte du favori');
    await cap(`site-${rub}-grille.png`);
    // changement de présentation : même liste, premier élément conservé
    await ev(() => { const x = document.querySelector('.gfc-outils'); scrollTo(0, x.getBoundingClientRect().top + scrollY + 900); }); await att(300);
    const avant = await ev((s) => { const L = [...document.querySelectorAll(s)].filter((x) => !x.hidden && x.offsetParent); const hb = (document.querySelector('.topbar, header.site, .hdr') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; const f = L.find((x) => x.getBoundingClientRect().bottom > hb + 40); const r = { n: L.length, id: f && (f.dataset.id || f.querySelector('a').getAttribute('href')) }; window.__av = r.id; document.querySelector('[data-gfc-mode=galerie]').click(); return r; }, carte); // relevé et toucher dans la même opération : un chargement de vignette entre les deux décalait la page
    // puis défilement stabilisé (recalage terminé ; machine chargée : plus de 500 ms), 3 s au plus
    { let y = -1; for (let j = 0; j < 30; j++) { await att(100); const z = await ev(() => scrollY); if (j >= 4 && z === y) break; y = z; } }
    const apres = await ev((s) => { const L = [...document.querySelectorAll(s)].filter((x) => !x.hidden && x.offsetParent); const hb = (document.querySelector('.topbar, header.site, .hdr') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; const f = L.find((x) => x.getBoundingClientRect().bottom > hb + 40); return { n: L.length, id: f && (f.dataset.id || f.querySelector('a').getAttribute('href')), mode: document.querySelector('.gfcat').dataset.cmode, rang: f ? Math.round(f.getBoundingClientRect().top) : 0, top: (L.find((x) => (x.dataset.id || x.querySelector('a').getAttribute('href')) === (window.__av || '')) || { getBoundingClientRect: () => ({ top: -999 }) }).getBoundingClientRect().top }; }, carte);
    ok(apres.mode === 'galerie' && apres.n === avant.n, `galerie : même liste (${apres.n}/${avant.n})`);
    ok(apres.id === avant.id || Math.abs(apres.top - apres.rang) < 8, `premier élément conservé, sur la première rangée visible (${avant.id} → ${apres.id})`);
    await cap(`site-${rub}-galerie.png`);
    // favori
    const fav = await ev(() => { const b = [...document.querySelectorAll('.gfc-fav')].find((x) => x.offsetParent && x.getBoundingClientRect().top > 60); b.scrollIntoView({ block: 'center' }); b.click(); return JSON.parse(b.dataset.fav).id; }); await att(300);
    ok(await ev((a) => JSON.parse(localStorage.getItem('lg:favs') || '[]').some((x) => x.id === a[0] && x.type === a[1]), [fav, type]), `favori enregistré (${fav})`);
    ok(await ev(() => location.pathname.endsWith(`/${location.pathname.split('/').filter(Boolean).pop()}/`) && !/\/(vehicules|armes)\/[^/]+\//.test(location.pathname)), 'le cœur n\'ouvre pas la fiche');
    // fiche puis retour : vue et position
    const y0 = await ev(() => scrollY);
    await ev((a) => { const b = [...document.querySelectorAll('.gfc-fav')].find((x) => JSON.parse(x.dataset.fav).id === a); b.closest('.card--veh, [data-ar-item]').querySelector('a[href*="/"]:not([tabindex])').click(); }, fav); await att(1200);
    ok(/\/(vehicules|armes)\/[^/]+\/$/.test(await ev(() => location.pathname)), 'fiche ouverte');
    await p.goBack(); await att(1500);
    const r = await ev(() => ({ mode: document.querySelector('.gfcat').dataset.cmode, y: scrollY }));
    ok(r.mode === 'galerie', 'retour : galerie conservée');
    ok(Math.abs(r.y - y0) < 120, `retour : hauteur conservée (${Math.round(y0)} → ${Math.round(r.y)})`);
    // filtres : brouillon, fermer annule, appliquer
    const total0 = await ev((s) => [...document.querySelectorAll(s)].filter((x) => !x.hidden).length, carte);
    await clic('[data-gfc-fil]'); await att(300);
    ok(await ev(() => !!document.querySelector('.gfc-panneau[role=dialog][aria-modal=true]')), 'panneau de filtres ouvert');
    if (rub === 'armes') await ev(() => { const x = document.querySelector('.gfc-panneau [data-ar-conf]'); x.click(); }); else await ev(() => document.querySelector('.gfc-panneau [data-vtoggle="photo"]').click());
    await att(250);
    const lib = await ev(() => document.querySelector('[data-gfc-ok]').textContent);
    ok(/^Afficher \d+ résultats?$/.test(lib), `total du brouillon : ${lib}`);
    await cap(`site-${rub}-filtres.png`);
    await p.keyboard.press('Escape'); await att(300);
    const annule = await ev((s) => ({ n: [...document.querySelectorAll(s)].filter((x) => !x.hidden).length, p: !!document.querySelector('.gfc-panneau'), b: document.querySelector('[data-gfc-fil]').textContent }), carte);
    ok(!annule.p && annule.n === total0 && !/\d/.test(annule.b), 'fermer sans appliquer annule');
    await clic('[data-gfc-fil]'); await att(300);
    if (rub === 'armes') await ev(() => document.querySelector('.gfc-panneau [data-ar-conf]').click()); else await ev(() => document.querySelector('.gfc-panneau [data-vtoggle="photo"]').click());
    await att(200); await clic('[data-gfc-ok]'); await att(400);
    ok(await ev(() => /1/.test(document.querySelector('[data-gfc-fil]').textContent)), 'compteur de filtres actifs');
    // Réinitialiser garde la recherche
    await p.fill(rub === 'armes' ? '[data-ar-q]' : '[data-search]', rub === 'armes' ? 'fusil' : 'pegassi'); await att(400);
    await clic('[data-gfc-fil]'); await att(300); await clic('[data-gfc-rz]'); await att(300); await clic('[data-gfc-ok]'); await att(300);
    ok(await ev((s) => document.querySelector(s).value, rub === 'armes' ? '[data-ar-q]' : '[data-search]') !== '' && !/\d/.test(await ev(() => document.querySelector('[data-gfc-fil]').textContent)), 'Réinitialiser garde la recherche');
    // zéro résultat : deux actions distinctes
    await clic('[data-gfc-fil]'); await att(300);
    if (rub === 'armes') await ev(() => document.querySelector('.gfc-panneau [data-ar-cent]').click()); else await ev(() => document.querySelector('.gfc-panneau [data-vtoggle="pol"]').click());
    await att(200); await clic('[data-gfc-ok]'); await att(200);
    await p.fill(rub === 'armes' ? '[data-ar-q]' : '[data-search]', 'zzzqqq'); await att(400);
    const vide = await ev(() => ({ f: [...document.querySelectorAll('[data-vq], [data-ar-vq]')].some((x) => !x.hidden && x.offsetParent), g: [...document.querySelectorAll('[data-vempty] [data-vclear], [data-ar-vf]')].some((x) => !x.hidden && x.offsetParent) }));
    ok(vide.f && vide.g, 'zéro résultat : effacer filtres / recherche séparément');
    await ev(() => (document.querySelector('[data-vempty] [data-vclear]') || document.querySelector('[data-ar-vf]')).click()); await att(300);
    ok(await ev((s) => document.querySelector(s).value === 'zzzqqq', rub === 'armes' ? '[data-ar-q]' : '[data-search]'), 'effacer les filtres garde la recherche');
    await ev(() => (document.querySelector('[data-vq]') || document.querySelector('[data-ar-vq]')).click()); await att(300);
    ok(await ev((s) => [...document.querySelectorAll(s)].filter((x) => !x.hidden).length > 0, carte), 'effacer la recherche rétablit la liste');
    if (rub === 'vehicules') {
      await ev(() => { const s = document.querySelector('[data-vtri]'); s.value = 'nom'; s.dispatchEvent(new Event('change')); }); await att(300);
      const t = await ev(() => [...document.querySelectorAll('.vflat .card--veh')].filter((x) => !x.hidden).slice(0, 6).map((x) => x.querySelector('.card-title').textContent));
      ok(t.length > 3 && t.every((x, i) => !i || t[i - 1].localeCompare(x, 'fr') <= 0), `tri A-Z : ${t.slice(0, 3).join(', ')}…`);
      await ev(() => { const s = document.querySelector('[data-vtri]'); s.value = 'defaut'; s.dispatchEvent(new Event('change')); }); await att(300);
      ok(await ev(() => !document.querySelector('.vflat .card--veh') && document.querySelectorAll('.vgrp .card--veh').length > 300), 'retour au tri par catégorie (cartes remises dans leurs groupes)');
    }
    ok(await ev(() => localStorage.getItem(`gf:cat-vue:${location.pathname.split('/').filter(Boolean).pop()}:invite`) === 'galerie'), 'vue mémorisée (profil invité)');
  }
  ok(!errs.length, `aucune erreur JavaScript${errs.length ? ' : ' + errs.join(' | ') : ''}`);
  console.log(`\n${n - ko}/${n} contrôles réussis`);
  await c.close(); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
