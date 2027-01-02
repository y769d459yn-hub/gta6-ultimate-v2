// Complément lots 7-9 (points 5-6) : anti-spoiler de bout en bout (SAW), Autour (portée, repère visible), secteur estimé,
// fiche sans photo (pas de cadre vide), signalement local (brouillon conservé, aperçu modifiable, rien d'envoyé), cibles tactiles.
// Usage : node app/scripts-ci/essai-l7-fiche.cjs <racine (docs ou app/www)> [largeur hauteur]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844'] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), w = +W, h = +H, base = `http://localhost:${srv.address().port}/carte/`;
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const nouvelle = async (spoil) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 });
    await c.addInitScript((sp) => { if (sessionStorage.getItem('e7f')) return; sessionStorage.setItem('e7f', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); if (sp) localStorage.setItem('gf:carte-opts', JSON.stringify({ spoil: true })); }, spoil);
    const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); return [c, p]; };
  const att = (p, ms) => p.waitForTimeout(ms);
  // ouvrir un repère comme un utilisateur : centrer la carte dessus puis le toucher
  const ouvrir = async (p, id) => { await p.evaluate((id) => { const C = window.__CARTE; const f = C.atlas.feats().find((x) => x.id === id); const st = document.querySelector('.atp-stage').getBoundingClientRect(), tp = document.querySelector('.atp-top'), sh = document.querySelector('.acs');
      // zone de carte réellement visible : sous la barre du haut, hors de la feuille (bas sur mobile, colonne sur ordinateur)
      let x0 = st.left, x1 = st.right, y0 = tp ? Math.max(st.top, tp.getBoundingClientRect().bottom) : st.top, y1 = st.bottom;
      if (sh && !sh.hidden) { const r = sh.getBoundingClientRect(); if (r.width < st.width * 0.7) x0 = Math.max(x0, r.right); else y1 = Math.min(y1, r.top); }
      // point réellement libre (aucun bouton, barre ni feuille par-dessus) le plus proche du centre de cette zone
      const libre = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && !e.closest('button, a, input, .acs, .atp-panel, .atp-top, nav, header, [role=dialog]') && !!e.closest('.atp-stage'); };
      let best = null, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      for (let yy = y0 + 30; yy <= y1 - 30; yy += 12) for (let xx = x0 + 30; xx <= x1 - 30; xx += 12) if (libre(xx, yy) && libre(xx - 24, yy) && libre(xx + 24, yy) && libre(xx, yy - 24) && libre(xx, yy + 24)) { const d = (xx - mx) ** 2 + (yy - my) ** 2; if (!best || d < best[2]) best = [xx, yy, d]; }
      if (best) { mx = best[0]; my = best[1]; }
      const s = Math.max(C.atlas.cam.s, 2), cx = mx - st.left, cy = my - st.top;
      C.atlas.flyTo(f.x + (st.width / 2 - cx) / s, f.y - (st.height / 2 - cy) / s, s, 0.01); }, id); await att(p, 700);
    const [x, y] = await p.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id), st = document.querySelector('.atp-stage').getBoundingClientRect(), [sx, sy] = C.atlas.toScreen(f.x, f.y); return [sx + st.left, sy + st.top]; }, id);
    if (w < 900) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await att(p, 1200);
    // repères superposés : la liste « Au même endroit » s'ouvre ; on y choisit le repère, comme un utilisateur
    const l = p.locator(`.atp-panel [data-rl] [data-pick="${id}"]`); if (await l.count()) { await l.first().click(); await att(p, 1200); } };
  const dev = (p) => p.evaluate(() => { const b = document.querySelector('[data-acs-p]'); if (b && !document.querySelector('.acs-g')) b.click(); });
  // ---------- 1. SAW, anti-spoiler actif : nom, description, photo absents partout (fiche, libellés, récents, partage, signalement) ----------
  { const [c, p] = await nouvelle(true); await p.goto(base); await att(p, 3000);
    await p.evaluate(() => { const C = window.__CARTE; C.opt.spoil = true; C.applyFilter && C.applyFilter(); }); await ouvrir(p, 'o-easter-egg-035'); await dev(p); await att(p, 500);
    const fuite = await p.evaluate(() => { const re = /saw|mystérieuse|cinématique/i; const out = [];
      document.querySelectorAll('.acs, .atp-panel:not([hidden]) .pn-title, .at-dot, .at-cl, [aria-label]').forEach((e) => { if (e.closest('.atp-panel') && getComputedStyle(e.closest('.atp-panel')).visibility === 'hidden') return; const t = (e.matches('.acs') ? e.innerText : '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || ''); if (re.test(t)) out.push((e.className || e.tagName) + ': ' + t.trim().slice(0, 60)); });
      Object.keys(localStorage).forEach((k) => { if (re.test(localStorage.getItem(k) || '')) out.push('stockage ' + k); }); document.querySelectorAll('.acs img').forEach((i) => out.push('photo ' + i.src)); return out; });
    ok(await p.evaluate(() => { const e = document.querySelector('.acs'); return !!e && !e.hidden && e.innerText.trim().length > 20; }), 'SAW : fiche réellement ouverte au toucher (contrôles anti-fuite valables)');
    ok(!fuite.length, `SAW (anti-spoiler) : rien de révélé dans la fiche, les libellés, le stockage ni les photos ${fuite.join(' | ')}`);
    const ac = await p.evaluate(() => ({ rev: !!document.querySelector('[data-acs-ind]'), acces: !!document.querySelector('.acs-acces') }));
    ok(ac.rev && !ac.acces, 'SAW : « Révéler ce secret » séparé ; aucune rubrique d’accès inventée (aucun accès vérifié dans les données)');
    const sig = await p.evaluate(() => { const bt = document.querySelector('[data-acs-sig]'); if (!bt) return 'absent'; bt.click(); const a = document.querySelector('.l7-sg [data-sig-a]'); const v = a ? a.value : ''; const x = document.querySelector('.l7-sg [data-sig-x]'); x && x.click(); return v; });
    ok(sig === 'absent' || (!/saw/i.test(sig) && /masqué/.test(sig)), `signalement d’un secret masqué : nom absent du texte (${sig === 'absent' ? 'bouton non proposé' : 'nom remplacé'})`);
    // révélation : ce secret seulement
    await p.click('[data-acs-ind]'); await att(p, 300); ok(await p.evaluate(() => /Saw Easter Egg/.test(document.querySelector('.acs').innerText)), 'révéler : le nom apparaît pour ce secret');
    ok(!p.errs.length, `aucune erreur JS ${p.errs.join(' | ')}`); await c.close(); }
  // ---------- 2. secteur estimé (« Dans le garage de la maison ») et fiche sans photo ----------
  { const [c, p] = await nouvelle(false); await p.goto(base + '?focus=o-yellow-loot-box-007'); await att(p, 3500); await dev(p); await att(p, 600);
    const r = await p.evaluate(() => { const s = document.querySelector('.acs'); return { t: s.innerText, ext: !!s.querySelector('.acs-ext'), cadreVide: [...s.querySelectorAll('figure, .acs-hero')].some((x) => !x.querySelector('img') && x.getBoundingClientRect().height > 20) }; });
    ok(/Secteur estimé : Key Lento, d’après les repères voisins/.test(r.t), 'caisse « Dans le garage de la maison » : secteur estimé Key Lento, présenté comme estimé');
    ok(r.ext && !r.cadreVide, 'fiche sans photo : extrait de carte, aucun cadre photo vide');
    await c.setOffline(true); await p.evaluate(() => { window.__CARTE.closePanel(); }); await att(p, 300);
    await ouvrir(p, 'o-yellow-loot-box-008'); await att(p, 400); await dev(p); await att(p, 1500);
    ok(await p.evaluate(() => { const e = document.querySelector('.acs-ext'); return !e || e.classList.contains('pn-ext--off') || [...e.querySelectorAll('image')].some((i) => i.getAttribute('href')); }), 'hors ligne : extrait avec tuiles en cache ou pictogramme de repli, jamais de cadre vide');
    await c.setOffline(false);
    // ---------- 3. signalement : brouillon conservé, aperçu modifiable, motif changé sans rien effacer ----------
    await p.evaluate(() => document.querySelector('[data-acs-sig]').click()); await att(p, 200);
    await p.fill('.l7-sg [data-sig-m]', 'Vu au sous-sol'); const a0 = await p.inputValue('.l7-sg [data-sig-a]');
    ok(/Précision : Vu au sous-sol/.test(a0), 'précision reportée dans l’aperçu');
    const geo = await p.evaluate(() => { const z = document.querySelector('.l7-sg'), r = z.getBoundingClientRect(); return { r: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], def: z.scrollHeight <= z.clientHeight + 1 || getComputedStyle(z).overflowY === 'auto' }; });
    ok(geo.r[0] >= 0 && geo.r[1] >= 0 && geo.r[2] <= w && geo.r[3] <= h + 1 && geo.def, `signalement : fenêtre entière dans l’écran et défilable (${geo.r.join(',')})`);

    await p.fill('.l7-sg [data-sig-a]', a0 + '\nMerci !'); await p.check('.l7-sg input[name="pn-sig-c"][value="1"]'); await att(p, 100);
    const a1 = await p.inputValue('.l7-sg [data-sig-a]'), m1 = await p.inputValue('.l7-sg [data-sig-m]');
    ok(/Merci !/.test(a1) && /Problème : La photo ne correspond pas/.test(a1) && m1 === 'Vu au sous-sol', 'changer de motif : texte retouché et précision conservés, motif mis à jour');
    await p.click('.l7-sg [data-sig-x]'); await att(p, 100); ok(await p.evaluate(() => !document.querySelector('.l7-sg')), 'Fermer : le panneau disparaît');
    await p.evaluate(() => document.querySelector('[data-acs-sig]').click()); await att(p, 200);
    const a2 = await p.inputValue('.l7-sg [data-sig-a]'); ok(a2 === a1 && await p.isChecked('.l7-sg input[name="pn-sig-c"][value="1"]'), 'réouverture : brouillon retrouvé (motif, précision, texte)');
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }); }); await p.click('.l7-sg [data-sig-copier]'); await att(p, 100);
    const okTxt = await p.textContent('.l7-sg [data-sig-ok]'), sel = await p.evaluate(() => { const a = document.activeElement; return a && a.matches('[data-sig-a]') && a.selectionEnd - a.selectionStart === a.value.length; });
    ok(/impossible/.test(okTxt) && sel && !/envoy[ée] ?!?$/.test(okTxt) && !/a été envoyé/.test(okTxt), 'copie refusée : texte sélectionné, message honnête (jamais « envoyé »)');
    await p.keyboard.press('Escape'); await att(p, 100); ok(await p.evaluate(() => !document.querySelector('.l7-sg')), 'Échap ferme le signalement');
    ok(!/@|\b\d{2}[ .]?\d{2}[ .]?\d{2}[ .]?\d{2}\b/.test(a2.replace(/https?:\S+/, '')), 'aucune donnée personnelle dans le texte');
    // ---------- 4. Autour : portée affichée, repère visible au-dessus de la fiche, vue rendue à la fermeture ----------
    await p.evaluate(() => window.__CARTE.closePanel()); await att(p, 400);
    const cam0 = await p.evaluate(() => ({ ...window.__CARTE.atlas.cam }));
    await ouvrir(p, 'o-yellow-loot-box-007');
    await p.evaluate(() => document.querySelector('[data-acs-au]').click()); await att(p, 900);
    const au = await p.evaluate(() => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === 'o-yellow-loot-box-007'); const st = document.querySelector('.atp-stage').getBoundingClientRect(), sh = document.querySelector('.acs').getBoundingClientRect(); const [sx, sy] = C.atlas.toScreen(f.x, f.y);
      const seg = [...document.querySelectorAll('.acs [data-acm]')].map((x) => x.textContent + ':' + x.getAttribute('aria-checked')); const X = sx + st.left, Y = sy + st.top, tp = document.querySelector('.atp-top'), y0 = tp ? tp.getBoundingClientRect().bottom : st.top; const dedans = X >= sh.left && X <= sh.right && Y >= sh.top && Y <= sh.bottom; return { x: X, y: Y, libre: !dedans && X >= st.left + 20 && X <= st.right - 20 && Y >= y0 + 20 && Y <= Math.min(st.bottom, (() => { const tb = document.querySelector('.tabbar'); const rb = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect() : null; return rb && rb.width > rb.height ? rb.top : 1e9; })()) - 20, sh: [sh.left, sh.top, sh.right, sh.bottom].map(Math.round), seg, portee: !!document.querySelector('.acs .acs-portee'), vis: C.atlas.inView().filter((x) => x.cat !== 'collection' && C.passe(x)).length }; });
    ok(au.libre, `Autour : repère visible hors de la fiche et de la barre du haut (${Math.round(au.x)},${Math.round(au.y)} ; fiche ${au.sh.join(',')})`);
    ok(au.seg.some((x) => /:true$/.test(x)) && au.portee, `Autour : portée active affichée (${au.seg.join(', ')})`);
    ok(au.vis === 0, `Autour « ${au.seg.find((x) => /:true/.test(x))} » : seules les collections restent affichées (${au.vis} autre(s))`);
    await p.evaluate(() => { const b = document.querySelector('.acs [data-acm="tout"]'); b && b.click(); }); await att(p, 500);
    await p.evaluate(() => window.__CARTE.closePanel()); await att(p, 900);
    const fin = await p.evaluate(() => ({ cam: { ...window.__CARTE.atlas.cam }, tout: window.__CARTE.atlas.inView().filter((x) => x.cat !== 'collection' && window.__CARTE.passe(x)).length }));
    ok(fin.tout > 0, 'fermeture : les filtres mémorisés reviennent (portée Autour temporaire)');
    // ---------- 5. cibles tactiles des repères ----------
    const cib = await p.evaluate(() => [...document.querySelectorAll('.at-dot')].slice(0, 30).map((d) => d.getBoundingClientRect()).filter((r) => r.width).every((r) => r.width >= 44 && r.height >= 44));
    ok(cib, 'repères : zone de toucher effective ≥ 44 × 44 px');
    ok(!p.errs.length, `aucune erreur JS ${p.errs.join(' | ')}`); await c.close(); }
  console.log(`\n${n - ko}/${n} contrôles réussis`); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
