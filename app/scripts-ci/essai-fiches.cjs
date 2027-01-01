// Essais de la refonte des fiches de repère (31/12) : pictogramme sans photo, indice du premier toucher, secret et anti-spoiler,
// photo en échec, « Autour » en un geste, cibles tactiles, chevauchements, texte agrandi, échappement.
// Simulation Chromium : NODE_PATH=/opt/node-tools/node_modules node app/scripts-ci/essai-fiches.cjs <www> [largeur hauteur]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [www, w = '390', h = '844'] = process.argv.slice(2);
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
const R = []; let ko = 0; const ok = (c, m) => { R.push((c ? '✓ ' : '✗ ') + m); if (!c) ko++; };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const page = async (o = {}) => { const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 900, hasTouch: true });
    await c.addInitScript((sp) => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); if (sp) localStorage.setItem('gf:carte-filtres', JSON.stringify({ v: 1, cats: [], subs: {}, opt: { spoil: true } })); }, !!o.spoil);
    await c.route('**/*', (r) => { const u = r.request().url(); if (!u.startsWith(base)) return r.abort('internetdisconnected'); if (o.sansPhoto && /\.(webp|jpg|png)$/.test(u) && !/tiles\//.test(u)) return r.abort('failed'); return r.continue(); });
    const p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await p.waitForTimeout(800);
    if (o.spoil) await p.evaluate(() => { window.__CARTE.opt.spoil = true; });
    return { c, p, err }; };
  const choisir = async (p, id) => { await p.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); C.atlas.select(f, { fly: false, s: 0.6 }); C.atlas.flyTo(f.x, f.y, 0.6, 0); }, id); await p.waitForSelector('.acs:not([hidden]) h2'); await p.waitForTimeout(700); };
  const fiche = (p) => p.evaluate(() => { const s = document.querySelector('.acs'), q = (x) => s.querySelector(x);
    const nav = document.querySelector('.lg-tab, .tabbar, nav[class*="bar"], .app-bar, .lg-nav'), r = s.getBoundingClientRect();
    const cibles = [...s.querySelectorAll('button,a')].filter((e) => e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); return [e.textContent.trim().slice(0, 24) || e.getAttribute('aria-label'), Math.round(b.width), Math.round(b.height)]; });
    return { titre: q('h2') && q('h2').textContent, kick: q('.acs-k') && q('.acs-k').textContent, ind: q('.acs-ind') && q('.acs-ind').textContent, btInd: !!q('[data-acs-ind]'), picto: !!q('.acs-ph.acs-pi'), img: !!q('img.acs-ph'), pin: !!q('.acs-ph.acs-pi') && !q('.acs-ph .ic') && !!q('.acs-ph svg path[d^="M12 21s"]'),
      act: q('.acs-a .acs-b1') && q('.acs-a .acs-b1').textContent.trim(), actChev: !!q('.acs-a a.acs-b1 svg path[d="M9 6l6 6-6 6"]'), au: !!q('[data-acs-au]'), seg: !!q('.ac-seg'), h: Math.round(r.height), bas: Math.round(r.bottom), haut: Math.round(r.top), vh: innerHeight,
      nav: nav ? Math.round(nav.getBoundingClientRect().top) : null, petites: cibles.filter((c) => c[1] < 44 || c[2] < 44), debord: s.scrollWidth > s.clientWidth + 1 ? [...s.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > r.right - 1).map((e) => e.className || e.tagName).slice(0, 4).join(',') || true : false, bulle: !!document.querySelector('.at-dot.is-spot .at-dot-n') && getComputedStyle(document.querySelector('.at-dot.is-spot .at-dot-n')).display !== 'none' }; });
  // 1. caisse jaune : pictogramme, indice propre (pas « Contenu aléatoire »), « Marquer comme trouvé » avec coche
  { const { c, p, err } = await page(); await choisir(p, 'o-yellow-loot-box-007'); const F = await fiche(p);
    ok(F.picto && !F.img && !F.pin, 'caisse jaune : pictogramme du sous-type, jamais une épingle seule');
    ok(F.ind === 'Dans le garage de la maison.', `caisse jaune : indice propre au repère au premier toucher (« ${F.ind} »)`);
    ok(/trouvé/i.test(F.act || ''), `collection : action principale « ${F.act} »`);
    if (+w > +h) ok(F.h <= F.vh - 40, `paysage : fiche latérale contenue dans l'écran (${F.h} px sur ${F.vh})`); else ok(F.h <= F.vh * 0.45, `premier toucher : environ un tiers de l'écran (${F.h} px sur ${F.vh})`);
    if (+w <= +h) { // lot 5 : point visible, actions accessibles (jamais sous « Chercher »), défilement de la fiche agrandie
      const V = await p.evaluate(() => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === 'o-yellow-loot-box-007'), st = document.querySelector('.atp-stage').getBoundingClientRect(), [x, y] = C.atlas.toScreen(f.x, f.y), sh = document.querySelector('.acs').getBoundingClientRect();
        const row = document.querySelector('.l4-row') || document.querySelector('.atp-sbar'), haut = row ? row.getBoundingClientRect().bottom : 0, fab = document.querySelector('.tabbar--appli .tab--fab .ic'), fr = fab && fab.getBoundingClientRect();
        const ch = [...document.querySelectorAll('.acs button, .acs a')].filter((e) => e.getClientRects().length).filter((e) => { const r = e.getBoundingClientRect(); return fr && r.left < fr.right && fr.left < r.right && r.top < fr.bottom && fr.top < r.bottom; }).map((e) => e.textContent.trim().slice(0, 20));
        return { pt: y + st.top > haut && y + st.top < sh.top - 10, sous: ch }; });
      ok(V.pt, 'premier toucher : le repère reste visible entre la barre du haut et la fiche');
      ok(!V.sous.length, `premier toucher : aucune action sous le bouton Chercher (${V.sous.join(', ') || 'aucune'})`);
      const D = await p.evaluate(async () => { const s = document.querySelector('.acs'), g = s.querySelector('[data-acs-g], .acs-pr button, .acs-pr'); if (g) g.click(); await new Promise((r) => setTimeout(r, 500)); const avant = s.scrollTop; s.scrollTop = 9999; const deb = s.scrollHeight > s.clientHeight + 2; return { deb, bouge: s.scrollTop > avant || !deb }; });
      ok(D.bouge, `fiche agrandie : défilement ${D.deb ? 'possible' : 'inutile (tout est visible)'}`); }
    ok(!F.bulle, 'bulle flottante du repère choisi masquée (titre entier dans la fiche)');
    ok(!F.petites.length, `cibles tactiles ≥ 44 px ${F.petites.map((x) => x.join(':')).join(' ')}`);
    ok(!F.debord, 'aucun débordement horizontal');
    // « Autour » : un geste pour la catégorie, un geste pour revenir
    await p.click('[data-acs-au]'); await p.waitForTimeout(400); const n1 = await p.evaluate(() => window.__CARTE.atlas.inView().length);
    const segOn = await p.$eval('.ac-seg [aria-checked=true]', (e) => e.dataset.acm).catch(() => '');
    await p.click('[data-acs-au]'); await p.waitForTimeout(400); const n2 = await p.evaluate(() => window.__CARTE.atlas.inView().length);
    ok(segOn === 'cat' && n1 > 1 && n2 === 1, `« Autour » : catégorie en un geste (${n1} repères), retour immédiat à lui seul (${n2})`);
    // marquer puis annuler
    const t0 = await p.evaluate(() => window.__CARTE.trouves.has('o-yellow-loot-box-007'));
    await p.click('[data-acs-found]'); await p.waitForTimeout(300); const t1 = await p.evaluate(() => window.__CARTE.trouves.has('o-yellow-loot-box-007'));
    let annul = true; try { await p.click('[data-snack-undo]', { timeout: 3000 }); await p.waitForTimeout(300); } catch (e) { annul = false; }
    const t2 = await p.evaluate(() => window.__CARTE.trouves.has('o-yellow-loot-box-007')), b2 = await p.$eval('[data-acs-found]', (e) => e.getAttribute('aria-pressed'));
    ok(!t0 && t1 && annul && !t2 && b2 === 'false', `« Marquer comme trouvé » puis « Annuler » visible et touchable (${t0}→${t1}→${t2}, bouton ${b2})`);
    // fermeture : filtres et zoom d'avant
    await p.click('[data-acs-x]'); await p.waitForTimeout(700); const sel = await p.evaluate(() => [window.__CARTE.state.solo || '', document.querySelector('.acs:not([hidden]) h2') ? 1 : 0]);
    ok(!sel[0], 'fermeture : le repère seul est rendu à la carte (filtres d’avant)');
    ok(!err.length, `erreurs JavaScript : ${err.length} ${err.slice(0, 2).join(' | ')}`); await c.close(); }
  // 1 bis (lot 2) : symbole dessiné du sous-type, « Prochain à trouver » (même série, non trouvé), « À trouver » réversible sans perte de progression
  { const { c, p, err } = await page(); await choisir(p, 'o-yellow-loot-box-007');
    const sym = await p.$eval('.acs-ph', (e) => e.innerHTML.includes('M3 6.5h18v4H3z')); ok(sym, 'pictogramme dessiné du sous-type (caisse à couvercle)');
    const mk = await p.$eval('.at-dot.is-spot .at-dot-i', (e) => e.innerHTML.includes('M3 6.5h18v4H3z')).catch(() => false); ok(mk, 'même symbole sur le repère de la carte');
    // écran court : la suggestion n'est que dans la fiche dépliée (le premier toucher reste au tiers de l'écran)
    const court = await p.evaluate(() => innerHeight < 700); if (court) { await p.click('[data-acs-p]'); await p.waitForTimeout(500); }
    const SEL = court ? '.acs-l [data-acs-go]' : '[data-acs-go].acs-nx';
    const nx = await p.$eval(SEL, (e) => e.dataset.acsGo).catch(() => '');
    const ok1 = await p.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); return !!f && f.sous === 'Caisse jaune' && !C.trouves.has(id) && id !== 'o-yellow-loot-box-007'; }, nx);
    ok(ok1, `« Prochain à trouver » : même série, pas encore trouvé (${nx})`);
    await p.click(SEL); await p.waitForTimeout(800); const cur = await p.$eval('.acs h2', (e) => e.textContent);
    ok(/Caisse/.test(cur), `« Prochain à trouver » ouvre ce repère (${cur})`);
    await p.click('[data-acs-found]'); await p.waitForTimeout(300); await p.click('[data-acs-x]'); await p.waitForTimeout(500);
    const n0 = await p.evaluate(() => window.__CARTE.trouves.size);
    await p.click('[data-l4="atr"]'); await p.waitForTimeout(300); const cache1 = await p.evaluate((id) => { const C = window.__CARTE; let fn; const sf = C.atlas.setFilter; C.atlas.setFilter = (g) => { fn = g; sf(g); }; C.applyFilter(); C.atlas.setFilter = sf; const f = C.atlas.feats().find((x) => x.id === id); return [C.opt.cacheT, fn(f)]; }, nx);
    await p.click('[data-l4="atr"]'); await p.waitForTimeout(300); const n1 = await p.evaluate(() => [window.__CARTE.opt.cacheT, window.__CARTE.trouves.size]);
    ok(cache1[0] && !cache1[1] && !n1[0] && n1[1] === n0, `« À trouver » masque les trouvés puis les rend, progression intacte (${n0} → ${n1[1]})`);
    ok(!err.length, `erreurs JavaScript : ${err.length} ${err.slice(0, 2).join(' | ')}`); await c.close(); }
  // 2. secret : indice derrière « Voir l'indice », révélation volontaire ; symbole propre seulement après
  { const { c, p } = await page(); await choisir(p, 'o-easter-egg-283'); let F = await fiche(p);
    ok(F.btInd && !F.ind, 'secret : indice caché derrière « Voir l’indice »');
    const r0 = await p.$eval('.acs-ph', (e) => e.innerHTML.includes('M5.6 5.6l5 5')); await p.click('[data-acs-ind]'); await p.waitForTimeout(200); F = await fiche(p);
    const r1 = await p.$eval('.acs-ph', (e) => e.innerHTML.includes('M5.6 5.6l5 5'));
    ok(!!F.ind && !r0 && r1, 'secret : indice révélé au toucher ; roue du chariot seulement une fois révélé');
    await p.evaluate(() => { window.__CARTE.opt.verif = !window.__CARTE.opt.verif; window.__CARTE.applyFilter(); window.__CARTE.opt.verif = !window.__CARTE.opt.verif; window.__CARTE.applyFilter(); });
    await choisir(p, 'o-easter-egg-035'); F = await fiche(p); ok(F.btInd && !F.ind, 'autre secret (Saw) après un changement de filtre : rien de révélé');
    await c.close(); }
  // 3. anti-spoiler : titre générique et symbole neutre jusqu'à la révélation
  { const { c, p } = await page({ spoil: true }); await choisir(p, 'o-easter-egg-283'); const F = await fiche(p);
    const alt = await p.evaluate(() => [...document.querySelectorAll('.acs img')].map((i) => i.alt).join(''));
    ok(F.titre === 'Secret à découvrir' && !/Red Dead/.test(alt + F.kick), `anti-spoiler : titre générique (« ${F.titre} »), aucun nom dans les textes alternatifs`);
    await p.click('[data-acs-ind]'); await p.waitForTimeout(200); const F2 = await fiche(p); ok(/Red Dead/.test(F2.titre), 'anti-spoiler : nom et indice après révélation volontaire');
    await c.close(); }
  // 4. photos introuvables (hors ligne, fichier absent) : pictogramme aussitôt, même cadre, sans boucle
  { const { c, p } = await page({ sansPhoto: true }); let n = 0; p.on('request', (q) => { if (/variantes\/|photos-lieux\//.test(q.url())) n++; });
    await choisir(p, 'o-vehicle-mod-shop-015'); await p.waitForTimeout(500); const F = await fiche(p);
    const b0 = await p.$eval('.acs-ph', (e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]);
    ok(F.picto && !F.img, 'photo en échec : pictogramme du sous-type');
    // lot 5 : cadre compact de 44 px sur petit écran portrait (≤ 360 px de large ou < 600 px de haut), 56 px ailleurs ; même cadre que la photo
    const cadre = (+w <= +h && (+w <= 360 || +h <= 600)) ? 44 : 56;
    ok(b0[0] === cadre && b0[1] === cadre, `photo en échec : même cadre ${cadre} × ${cadre} que la photo (${b0.join(' × ')})`);
    await p.waitForTimeout(1500); ok(n <= 2, `photo en échec : aucune nouvelle tentative en boucle (${n} requêtes)`);
    await c.close(); }
  // 5. vraie photo : miniature au premier toucher, grande photo seulement dépliée, crédit et nature
  { const { c, p } = await page(); const req = []; p.on('request', (q) => req.push(q.url())); await choisir(p, 'o-vehicle-mod-shop-015'); let F = await fiche(p);
    const grand0 = req.filter((u) => /photos-lieux\/o-vehicle-mod-shop-015/.test(u)).length;
    ok(F.img, 'photo authentique : miniature au premier toucher');
    await p.click('[data-acs-p]'); await p.waitForTimeout(500); const cap = await p.$eval('.acs-hero figcaption', (e) => e.textContent).catch(() => '');
    ok(/Photo du lieu/.test(cap) && /Rockstar/.test(cap), `fiche dépliée : nature et crédit (« ${cap} »)`);
    await p.click('[data-acs-zoom]'); await p.waitForTimeout(300); const z = await p.$('.acs-z img, .l6-z img'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    ok(!!z && !(await p.$('.acs-z, .l6-z')), 'photo agrandie au toucher, fermée au clavier (Échap)');
    ok(grand0 <= 1, `aucune grande photo supplémentaire demandée avant le dépliage (${grand0})`);
    await c.close(); }
  // 6. titre long, texte agrandi (130 %), échappement du nom
  { const { c, p } = await page(); await p.addStyleTag({ content: 'html{font-size:130%!important}.acs,.acs *{font-size:1.3em}' });
    await p.evaluate(() => { const f = window.__CARTE.atlas.feats().find((x) => x.id === 'o-random-event-837'); f._nom0 = f.nom; f.nom = f.nom + ' <img src=x onerror=window.__XSS=1>'; });
    await choisir(p, 'o-random-event-837'); const F = await fiche(p); const xss = await p.evaluate(() => window.__XSS || 0);
    ok(!xss && /<img/.test(F.titre), 'nom échappé (aucun code exécuté)');
    ok(!F.debord && F.bas <= F.vh, `texte agrandi : fiche lisible, défilable, sans débordement (hauteur ${F.h} px, bas ${F.bas}/${F.vh}, débord ${F.debord})`);
    ok(!F.act || !/trouvé/.test(F.act), 'événement sans fiche de mission : aucune action factice, « Explorer autour » proposé');
    await c.close(); }
  console.log(`${w}×${h} fiches : ${R.length - ko}/${R.length}\n` + R.join('\n'));
  await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
