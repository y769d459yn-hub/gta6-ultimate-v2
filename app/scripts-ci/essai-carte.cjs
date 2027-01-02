// Essais de non-régression de la carte de l'appli (vidéo du testeur du 27/12) : regroupements, repères superposés,
// gestes tactiles, panneau inférieur, panneau périmé, barres masquées, recherche, filtres, plein écran, retour de fiche.
// Utilisable dans Chromium (essai simulé : node app/scripts-ci/essai-carte.cjs app/www) et dans la WebView de
// l'émulateur Android (essai natif, appelé par essai-android.cjs). Les gestes passent par des événements tactiles CDP.
async function essaiCarte(page, base, journal = console.log, opts = {}) {
  const R = []; let ko = 0;
  const ok = (v, m) => { if (!v) ko++; R.push(`${v ? '✓' : '✗'} ${m}`); journal(`${v ? '✓' : '✗'} ${m}`); return v; };
  const att = (ms) => page.waitForTimeout(ms);
  let cdp = null; try { cdp = await page.context().newCDPSession(page); } catch (e) { journal('(CDP indisponible : appuis par page.touchscreen, sans glissement)'); }
  const touche = (type, pts) => !cdp ? (type === 'touchStart' ? page.touchscreen.tap(pts[0][0], pts[0][1]) : Promise.resolve()) : cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id], i) => ({ x, y, id: id == null ? i : id })) }); // doigt absent d'un touchMove = doigt levé
  // appui du doigt : léger glissement (les doigts bougent toujours un peu sur un vrai écran)
  const appui = async (x, y, bouge = 0, ms = 70) => {
    await touche('touchStart', [[x, y]]);
    if (bouge) { await att(20); await touche('touchMove', [[x + bouge * 0.6, y + bouge * 0.8]]); }
    await att(ms); await touche('touchEnd', []); await att(500);
  };
  const ouvrir = async () => {
    await page.goto(base + 'carte/index.html'); await page.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 30000 });
    await att(1500);
    await page.evaluate(() => { const C = window.__CARTE; if (C.state && C.closePanel) C.closePanel(); });
    await att(300);
  };
  // barre de navigation : barre du bas (appli, site < 900 px) ou menu de l'en-tête (site ≥ 900 px, la barre du bas n'y existe pas par conception)
  let NAV = '.tabbar'; const nav = () => NAV;
  const vu = (s) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || r.height === 0 || r.bottom <= 0 || r.top >= innerHeight) return false; for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return true; }, s);
  const panneau = () => page.evaluate(() => { const p = document.querySelector('[data-panel]'); if (!p || p.hidden) return null; const cs = getComputedStyle(p); return { txt: (p.querySelector('h2') || {}).textContent || '', visible: cs.visibility !== 'hidden', ids: [...p.querySelectorAll('[data-pick]')].map((e) => e.dataset.pick) }; });
  const feuille = () => page.evaluate(() => { const s = document.querySelector('.acs'); if (!s || s.hidden) return null; return { titre: (s.querySelector('h2') || {}).textContent || '', noms: [...s.querySelectorAll('.acs-l b')].map((b) => b.textContent) }; });
  // place le point (x, y) au centre de la partie de carte libre (hors barre du haut, feuille, barre de navigation, boutons)
  await page.addInitScript(() => { window.__zoneLibre = () => {
    const r = (q) => { const e = document.querySelector(q); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.height ? b : null; };
    const top = r('.atp-top'), sh = r('.acs'), tb = r('.tabbar'), ct = r('.atp-ctrl');
    let x0 = 0, x1 = innerWidth, y0 = top ? top.bottom : 0, y1 = tb && tb.top > innerHeight / 2 ? tb.top : innerHeight;
    if (tb && tb.right < innerWidth / 3) x0 = tb.right;
    if (sh) { if (sh.width < innerWidth * 0.6) x0 = Math.max(x0, sh.right); else y1 = Math.min(y1, sh.top); }
    if (ct) x1 = Math.min(x1, ct.left);
    return { x0, x1, y0, y1 };
  }; });
  const vue = (x, y, s) => page.evaluate(([x, y, s]) => {
    const A = window.__CARTE.atlas; A.setVue({ x, y, s });
    const st = document.querySelector('.atp-stage').getBoundingClientRect(), { x0, x1, y0, y1 } = window.__zoneLibre();
    const [sx, sy] = A.toScreen(x, y), dx = (x0 + x1) / 2 - (sx + st.left), dy = (y0 + y1) / 2 - (sy + st.top);
    A.setVue({ x: A.cam.x - dx / A.cam.s, y: A.cam.y + dy / A.cam.s, s: A.cam.s });
  }, [x, y, s]);
  const groupes = () => page.evaluate(() => [...document.querySelectorAll('.at-cl')].map((e) => { const r = e.getBoundingClientRect(); return { n: +e.textContent || 0, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).filter((g) => { const z = window.__zoneLibre(); return g.x > z.x0 + 20 && g.x < z.x1 - 20 && g.y > z.y0 + 20 && g.y < z.y1 - 20; }));
  const choisirVehicules = async () => {
    await page.evaluate(() => { const C = window.__CARTE; if (!(C.sel.size === 1 && C.sel.has('vehicules'))) { const b = document.querySelector('.atp-cats [data-cat="vehicules"]'); C.sel.clear(); C.comptes(); C.applyFilter(); if (b) b.click(); } });
    await att(700);
  };
  const cam = () => page.evaluate(() => { const c = window.__CARTE.atlas.cam; return { x: c.x, y: c.y, s: c.s }; });
  const centreDe = (id) => page.evaluate((id) => { const f = window.__CARTE.atlas.feats().find((x) => x.id === id); const [sx, sy] = window.__CARTE.atlas.toScreen(f.x, f.y); const r = document.querySelector('.atp-stage').getBoundingClientRect(); return { x: sx + r.left, y: sy + r.top }; }, id);
  const PAIRE = ['o-standout-vehicle-280', 'o-vehicle-spawn-333']; // Osprey DriveShaft Journey + Benefactor Spritz, même endroit (vidéo)
  const erreurs = []; page.on('pageerror', (e) => erreurs.push(e.message));

  await ouvrir(); NAV = await page.evaluate(() => (!document.documentElement.hasAttribute('data-appli') && innerWidth >= 900 ? '.top .nav-desktop' : '.tabbar')); await choisirVehicules();
  ok(!!(await feuille()), 'feuille « Véhicules » affichée après le choix de la catégorie');
  // 1. appui sur un regroupement de 2 repères superposés alors que la feuille est affichée (vidéo 7 s à 35 s)
  await vue(-4570, -3126, 0.75); await att(700);
  let p0 = await centreDe(PAIRE[0]);
  await appui(p0.x, p0.y, 0);
  let pn = await panneau();
  await att(500); const vis = await page.evaluate((ids) => window.__CARTE.atlas.inView().some((f) => ids.includes(f.id)), PAIRE);
  ok(vis, 'regroupement ouvert : il reste visible à côté de sa liste (hors du panneau)');
  ok(!!pn && pn.visible && PAIRE.every((i) => pn.ids.includes(i)), `appui net sur le regroupement « 2 » : liste « Au même endroit » visible (${pn ? (pn.visible ? 'visible' : 'ouverte mais masquée sous la feuille') : 'non ouverte'})`);
  ok(!(await feuille()), 'feuille de catégorie masquée tant que la liste du regroupement est ouverte');
  // 2. chaque repère superposé se choisit individuellement
  for (const id of PAIRE) {
    pn = await panneau();
    if (!pn || !pn.visible) { await page.evaluate(() => window.__CARTE.closePanel()); await att(400); await vue(-4570, -3126, 0.75); await att(600); p0 = await centreDe(PAIRE[0]); await appui(p0.x, p0.y); }
    await page.evaluate((id) => { const b = document.querySelector(`[data-panel] [data-pick="${id}"]`); if (b) b.click(); }, id); await att(900);
    const nom = await page.evaluate((id) => window.__CARTE.atlas.feats().find((x) => x.id === id).nom, id), fe = await feuille();
    ok(!!fe && fe.titre === nom, `repère superposé choisi individuellement : ${nom} (${fe ? fe.titre : 'aucune fiche'})`);
    await page.evaluate(() => window.__CARTE.closePanel()); await att(600);
  }
  // 3. appui avec un léger glissement du doigt (8 px), comme sur un vrai téléphone
  await vue(-4570, -3126, 0.75); await att(700); p0 = await centreDe(PAIRE[0]);
  await appui(p0.x, p0.y, 8);
  pn = await panneau(); const p1 = await centreDe(PAIRE[0]);
  ok(!!pn && pn.visible && pn.ids.length === 2, `appui avec 8 px de glissement : regroupement ouvert (${pn ? pn.txt : 'rien'})`);
  const dep = Math.hypot(p1.x - p0.x, p1.y - p0.y), vis1 = await page.evaluate((ids) => window.__CARTE.atlas.inView().some((f) => ids.includes(f.id)), PAIRE);
  // seul déplacement admis : le glissement voulu qui sort le regroupement de sous le panneau (paysage)
  ok(dep < 2 || (vis1 && pn && pn.visible), `appui sans déplacement involontaire de la carte (${dep < 2 ? 'regroupement immobile sous le doigt' : `recentré de ${dep.toFixed(0)} px pour rester visible à côté du panneau`})`);
  // 4. panneau périmé : la liste du regroupement disparaît quand ses repères sortent de l'écran
  await vue(-1000, 2000, 0.3); await att(1200);
  pn = await panneau();
  ok(!pn, `changement de zone : l'ancienne liste « Au même endroit » est refermée (${pn ? 'toujours ouverte : ' + pn.txt : 'fermée'})`);
  // 5. feuille cohérente avec la zone visible (vidéo : « Bravado Gauntlet Hellfire » puis « Osprey » hors écran)
  for (const [x, y, s] of [[-1000, 2000, 0.3], [-3570, -1789, 0.6], [587, 3952, 0.5]]) {
    await page.evaluate(() => window.__CARTE.closePanel()); await vue(x, y, s); await att(1000);
    const fe = await feuille(); const dedans = fe && await page.evaluate((n) => window.__CARTE.atlas.inView().some((f) => n.includes(f.nom)), fe.noms);
    ok(!!fe && (fe.noms.length ? dedans : true), `feuille « Véhicules » cohérente avec la zone (${x}, ${y}) : ${fe ? fe.noms.join(', ') || 'aucun repère' : 'absente'}`);
  }
  // 6. regroupements de 3 et de 2 repères proches : chaque appui zoome ou ouvre la liste, jamais rien
  // cadrage déterministe (lot 5) : le cadrage historique d'abord, puis des groupes isolés de 2 ou 3 repères calculés depuis les données,
  // pour que l'essai trouve toujours un vrai regroupement, quelle que soit la largeur de l'écran
  const cands = await page.evaluate(() => { const C = window.__CARTE, L = C.atlas.feats().filter((f) => !f.label && C.passe(f)), out = [], R = 220;
    for (const f of L) { const pres = L.filter((g) => Math.hypot(g.x - f.x, g.y - f.y) < R); if (pres.length < 2 || pres.length > 3) continue;
      if (L.filter((g) => Math.hypot(g.x - f.x, g.y - f.y) < R * 4).length !== pres.length) continue; out.push([f.x, f.y]); if (out.length >= 16) break; }
    return out; });
  let gs = [], g3 = null, inertes = 0, etapes = 0, cadre = null;
  for (const [x, y] of [[-4300, -2900], ...cands]) { await vue(x, y, 0.2); await att(700); gs = await groupes(); g3 = gs.find((g) => g.n === 3) || gs.find((g) => g.n === 2); if (g3) { cadre = [x, y]; break; } }
  const n0 = g3 ? g3.n : 0;
  for (let k = 0; g3 && k < 6; k++) {
    const a = await cam(); await appui(g3.x, g3.y, 6); await att(500); etapes++;
    const b = await cam(); pn = await panneau();
    if (pn && pn.visible) break;
    if (b.s <= a.s * 1.05) inertes++;
    gs = await groupes(); if (!gs.length) break;
    g3 = gs.sort((u, v) => Math.hypot(u.x - g3.x, u.y - g3.y) - Math.hypot(v.x - g3.x, v.y - g3.y))[0];
  }
  ok(!!cadre && etapes > 0, `regroupement de ${n0 || '3 ou 2'} repères trouvé (cadrage ${cadre ? cadre.map(Math.round).join(', ') : 'aucun'})`);
  // sélection individuelle : chaque repère du regroupement s'ouvre seul (par la liste « Au même endroit » ou par un appui sur son point)
  { const ids = pn && pn.visible ? pn.ids : (cadre ? await page.evaluate(([x, y]) => { const C = window.__CARTE; return C.atlas.feats().filter((f) => !f.label && C.passe(f) && Math.hypot(f.x - x, f.y - y) < 220).map((f) => f.id); }, cadre) : []); let bons = 0;
    for (const id of ids) {
      if (pn && pn.visible) await page.evaluate((id) => { const b = document.querySelector(`[data-panel] [data-pick="${id}"]`); if (b) b.click(); }, id);
      else { await page.evaluate(() => window.__CARTE.closePanel()); await att(300); let P = null; for (let z = 0; z < 4; z++) { P = await page.evaluate(([id, z]) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); const st = document.querySelector('.atp-stage').getBoundingClientRect(), s = Math.min(C.atlas.cam.s * (z ? 1.8 : 1), 2.5);
          // geste réaliste : amener le repère dans la partie libre de la carte (ni colonne latérale, ni feuille, ni barres), la plus proche du centre
          const libre = (x, y) => { const e = document.elementFromPoint(st.left + x, st.top + y); return !!e && !!e.closest('.atp-stage') && !e.closest('.acs, .l4, [data-panel], .atp-sbar, .l4-row, .atp-row, .atp-ctrl, .tabbar'); };
          let tx = st.width / 2, ty = st.height / 2, bd = Infinity;
          for (let y = 30; y < st.height - 30; y += 20) for (let x = 30; x < st.width - 30; x += 20) { const d = (x - st.width / 2) ** 2 + (y - st.height / 2) ** 2; if (d < bd && [[0, 0], [36, 0], [-36, 0], [0, 36], [0, -36]].every(([u, v]) => libre(x + u, y + v))) { bd = d; tx = x; ty = y; } }
          C.atlas.flyTo(f.x - (tx - st.width / 2) / s, f.y + (ty - st.height / 2) / s, s, 0); return id; }, [id, z]).then(() => att(400)).then(() => page.evaluate((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id), st = document.querySelector('.atp-stage').getBoundingClientRect(), [sx, sy] = C.atlas.toScreen(f.x, f.y); return [sx + st.left, sy + st.top, (document.elementFromPoint(sx + st.left, sy + st.top) || {}).className]; }, id)); if (!/at-cl/.test(P[2] || '') && P[2]) break; } // encore regroupé à ce zoom : zoomer comme le ferait un joueur
      if (process.env.DBG) console.log('  appui', id, P.map((v) => (typeof v === 'number' ? Math.round(v) : v)).join(' ')); await appui(P[0], P[1], 0); await att(500); await page.evaluate((id) => { const C = window.__CARTE; if ((C.state.choisi || {}).id === id) return; const b = [...document.querySelectorAll(`[data-pick="${id}"]`)].find((e) => e.getClientRects().length); if (b) b.click(); }, id); /* repères superposés : la liste « Au même endroit » s'ouvre, on y choisit le repère */ if (process.env.DBG) console.log('  choisi', await page.evaluate(() => (window.__CARTE.state.choisi || {}).id)); }
      await att(800); const fe = await feuille(), nom = await page.evaluate((id) => (window.__CARTE.atlas.feats().find((f) => f.id === id) || {}).nom, id);
      if (fe && nom && fe.titre.includes(nom.slice(0, 12))) bons++; else console.log('  sélection', id, nom, '→', fe && fe.titre);
      if (pn && pn.visible) { await page.evaluate(() => window.__CARTE.closePanel()); await att(500); await appui(g3.x, g3.y, 0); await att(700); pn = await panneau(); } }
    ok(ids.length >= 2 && bons === ids.length, `regroupement : sélection individuelle de chaque repère (${bons}/${ids.length})`); }
  ok(inertes === 0, `regroupements 3/2 : ${etapes} appui(s), ${inertes} sans effet`);
  await page.evaluate(() => window.__CARTE.closePanel()); await att(500);
  // 7. appuis rapides successifs sur le même regroupement : une seule liste, aucune erreur, pas de plein écran
  await vue(-4570, -3126, 0.75); await att(700); p0 = await centreDe(PAIRE[0]);
  // 4 appuis en 0,5 s, déclenchés dans la page (rythme exact même sur un émulateur lent) ; chaque appui vise ce qui est
  // réellement sous le doigt à cet instant (regroupement, panneau apparu, carte)
  const trace = await page.evaluate(async ([x, y]) => {
    const w = (ms) => new Promise((q) => setTimeout(q, ms)), t = [];
    for (let k = 0; k < 4; k++) {
      const el = document.elementFromPoint(x, y), o = { pointerId: 9, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true };
      t.push(String(el && (el.closest('.at-cl,.at-dot,[data-panel],.acs') || el).className).split(' ')[0]);
      el.dispatchEvent(new PointerEvent('pointerdown', o)); await w(40); el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); await w(85);
    }
    return t.join(' > ');
  }, [p0.x, p0.y]);
  await att(900); pn = await panneau();   ok(!!pn && pn.visible && !(await page.evaluate(() => document.documentElement.classList.contains('lg-explore'))), `4 appuis rapides : liste visible, pas de mode plein écran déclenché (${pn ? pn.txt + (pn.visible ? '' : ' masqué') : 'aucun panneau'} ; cibles : ${trace})`);
  await page.evaluate(() => window.__CARTE.closePanel()); await att(600);
  ok((await vu('.l4-row')) && (await vu(nav())), 'fermeture de la liste : catégories et barre de navigation visibles');
  // 8. pincement puis lever des doigts l'un après l'autre : aucun saut de position (vidéo 0 à 6 s)
  //    (événements de pointeur envoyés dans la page : enchaînement exact, sans délai du pilote entre les deux derniers)
  const saut = await page.evaluate(async () => {
    const A = window.__CARTE.atlas, st = document.querySelector('.atp-stage'), r = st.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    A.setVue({ x: -3800, y: -2600, s: 0.35 }); await new Promise((q) => setTimeout(q, 300));
    const E = (t, id, x, y) => st.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x0 + x, clientY: y0 + y, bubbles: true, isPrimary: id === 1 }));
    const w = (ms) => new Promise((q) => setTimeout(q, ms));
    E('pointerdown', 1, -26, 0); for (let k = 1; k <= 5; k++) { E('pointermove', 1, -26 - k * 12, -k * 4); await w(16); }
    E('pointerdown', 2, 44, 20); for (let k = 1; k <= 8; k++) { E('pointermove', 1, -86 - k * 8, -20 - k * 3); E('pointermove', 2, 44 + k * 8, 20 + k * 3); await w(16); }
    E('pointerup', 1, -150, -44); await w(20); E('pointermove', 2, 110, 45);
    const a = { ...A.cam }; E('pointerup', 2, 110, 45); await w(1300); const b = A.cam;
    return Math.hypot(b.x - a.x, b.y - a.y) * b.s;
  });
  ok(saut < 12, `pincement puis lever des doigts l'un après l'autre : pas de saut (${saut.toFixed(0)} px après le geste)`);
  // 9. mode plein écran (exploration) : barres masquées pendant, restaurées à la sortie
  await vue(-4570, -3126, 0.75); await att(600);
  await page.evaluate(() => document.querySelector('[data-explore]').click()); await att(700);
  ok(!(await vu(nav())), 'plein écran : barre de navigation masquée (voulu)');
  p0 = await centreDe(PAIRE[0]); await appui(p0.x, p0.y);
  pn = await panneau(); ok(!!pn && pn.visible, 'plein écran : regroupement ouvert');
  await page.evaluate(() => window.__CARTE.closePanel()); await att(500);
  await page.evaluate(() => document.querySelector('[data-explore]').click()); await att(900);
  ok((await vu('.l4-row')) && (await vu(nav())) && !!(await feuille()), 'sortie du plein écran : catégories, barre de navigation et feuille restaurées');
  // 10. recherche : un résultat ouvre son repère ; la fermeture rend les barres et la feuille
  await page.fill('#atp-q', 'Benefactor Spritz'); await att(700);
  const sug = await page.evaluate(() => { const b = document.querySelector('.l4 [data-l4-go], #atp-sugg [data-i], #atp-sugg button, #atp-sugg li'); if (b) { b.click(); return true; } return false; });
  await att(1200); const fr = await feuille();
  ok(sug && !!fr && /Spritz/.test(fr.titre), `recherche « Benefactor Spritz » : repère ouvert (${fr ? fr.titre : 'rien'})`);
  await page.evaluate(() => window.__CARTE.closePanel()); await page.evaluate(() => { const i = document.querySelector('#atp-q'); i.value = ''; i.blur(); }); await att(900);
  ok((await vu('.l4-row')) && (await vu(nav())), 'après la recherche : catégories et barre de navigation visibles');
  // 11. filtres : ouverture puis fermeture
  await page.evaluate(() => document.querySelector('[data-filtres]').click()); await att(700);
  // lot 4 : « Filtres » ouvre le panneau commun (familles, brouillon appliqué en une fois)
  pn = await page.evaluate(() => { const b = document.querySelector('.l4'); return !!b && !b.hidden && b.dataset.vue === 'filtres' && b.getBoundingClientRect().height > 100; });
  ok(pn && !(await feuille()), 'filtres : panneau des filtres visible, feuille masquée');
  await page.evaluate(() => document.querySelector('.l4 [data-l4-x]').click()); await att(800);
  ok((await vu('.l4-row')) && (await vu(nav())) && !!(await feuille()), 'fermeture des filtres : catégories, barre et feuille restaurées');
  // 12. retour depuis une fiche : la carte revient sans panneau périmé
  await vue(-4570, -3126, 0.9); await att(600); p0 = await centreDe(PAIRE[0]); await appui(p0.x, p0.y);
  await page.evaluate((id) => { const b = document.querySelector(`[data-panel] [data-pick="${id}"]`); if (b) b.click(); }, PAIRE[0]); await att(900);
  const url = await page.evaluate(() => { const a = document.querySelector('.acs a[href*="index.html"]') || document.querySelector('[data-panel] a.pn-btn[href], [data-panel] a[href*="/vehicules/"]'); return a ? a.href : ''; });
  if (url) { await page.goto(url); await att(1200); await page.goBack(); await page.waitForFunction(() => window.__CARTE && window.__CARTE.atlas, null, { timeout: 30000 }); await att(1800); }
  pn = await panneau();
  ok(!!url && (!pn || pn.visible) && (await vu('.l4-row') || !!(await feuille())), `retour depuis la fiche : carte utilisable, aucun panneau masqué (${url ? url.split('/').slice(-3, -1).join('/') : 'lien de fiche introuvable'})`);
  // 13. tous les repères superposés du jeu de données : chacun est dans la liste de son regroupement
  const sup = await page.evaluate(async () => {
    const C = window.__CARTE, A = C.atlas; C.sel.clear(); Object.keys(C.cats).forEach((k) => C.sel.add(k)); C.state.vide = false; C.comptes(); C.applyFilter(); C.closePanel();
    const F = A.feats().filter((f) => !f.label && !f.commu), m = new Map();
    F.forEach((f) => { const k = Math.round(f.x) + ':' + Math.round(f.y); m.set(k, (m.get(k) || []).concat(f)); });
    const G = [...m.values()].filter((v) => v.length > 1), P = []; let bons = 0, masques = 0; const mauvais = [];
    for (const v0 of G) {
      A.setVue({ x: v0[0].x, y: v0[0].y, s: 4 }); await new Promise((r) => setTimeout(r, 60));
      const V = new Set(A.inView()), v = v0.filter((f) => V.has(f)); // repères retirés ou masqués par les options : jamais affichés
      if (v.length < 2) { masques++; continue; } P.push(v);
      const st = document.querySelector('.atp-stage').getBoundingClientRect(), [sx, sy] = A.toScreen(v[0].x, v[0].y);
      // regroupement ou repère le plus proche du point (au zoom maximal, des repères voisins peuvent rester groupés autour)
      const b = [...document.querySelectorAll('.at-cl,.at-dot')].map((e) => { const q = e.getBoundingClientRect(); return [e, Math.hypot(q.x + q.width / 2 - sx - st.left, q.y + q.height / 2 - sy - st.top)]; }).sort((a, c) => a[1] - c[1]).map((a) => a[0])[0];
      if (b) b.click(); await new Promise((r) => setTimeout(r, 120));
      const ids = [...document.querySelectorAll('[data-panel]:not([hidden]) [data-pick]')].map((e) => e.dataset.pick);
      if (v.every((f) => ids.includes(f.id) || (C.state.choisi && C.state.choisi.id === f.id && v.length === 1))) bons++; else mauvais.push(v.map((f) => f.id).join('+'));
      C.closePanel();
    }
    return { n: P.length, bons, masques, mauvais: mauvais.slice(0, 5) };
  });
  ok(sup.n > 0 && sup.bons === sup.n, `repères superposés (mêmes coordonnées) : ${sup.bons}/${sup.n} groupes affichés listent tous leurs repères (${sup.masques} groupe(s) masqué(s) par les données : retirés ou en double) ${sup.mauvais.join(' ')}`);
  // 13 bis. précision pendant un glissement : chaque repère dessiné reste exactement à sa position calculée (écart < 1 px)
  const prec = await page.evaluate(async () => {
    const A = window.__CARTE.atlas, st = document.querySelector('.atp-stage'), R = st.getBoundingClientRect(); A.setVue({ x: -2500, y: 300, s: 0.3 }); await new Promise((q) => setTimeout(q, 600));
    const E = (t, x, y) => st.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true }));
    const x0 = R.left + R.width / 2, y0 = R.top + R.height / 2; E('pointerdown', x0, y0);
    for (let k = 1; k <= 12; k++) { E('pointermove', x0 - k * 9, y0 - k * 5); await new Promise((q) => requestAnimationFrame(q)); }
    await new Promise((q) => requestAnimationFrame(q));
    const F = new Map(A.feats().map((f) => [f.id, f])); let n = 0, max = 0;
    document.querySelectorAll('.at-dot[data-id]').forEach((e) => { const f = F.get(e.dataset.id); if (!f) return; const r = e.getBoundingClientRect(), [sx, sy] = A.toScreen(f.x, f.y); max = Math.max(max, Math.hypot(r.left + r.width / 2 - R.left - sx, r.top + r.height / 2 - R.top - sy)); n++; });
    E('pointerup', x0 - 108, y0 - 60); await new Promise((q) => setTimeout(q, 400));
    return { n, max };
  });
  ok(prec.n > 0 && prec.max < 1, `précision pendant un glissement : ${prec.n} repères, écart maximal ${prec.max.toFixed(2)} px`);
  // 14. fluidité : déplacement continu avec toutes les catégories (repères chargés : tous)
  await vue(-2000, 0, 0.12); await att(600);
  const perf = await page.evaluate(async () => {
    const A = window.__CARTE.atlas, n = A.feats().filter((f) => !f.label).length, t = []; let p = performance.now();
    for (let k = 0; k < 60; k++) { A.setVue({ x: -2000 + k * 40, y: k * 25, s: 0.12 + k * 0.004 }); await new Promise((r) => requestAnimationFrame(r)); const q = performance.now(); t.push(q - p); p = q; }
    t.sort((a, b) => a - b); return { n, med: t[30], p95: t[57] };
  });
  // seuil proportionnel à la surface de l'écran (grand écran de tablette : plus de pixels à dessiner à chaque image)
  const lim = Math.min(250, 120 * Math.max(1, await page.evaluate(() => innerWidth * innerHeight / (412 * 915))));
  if (opts.perfInfo) R.push(`ℹ fluidité avec ${perf.n} repères (émulateur sans accélération graphique, mesure indicative) : image médiane ${perf.med.toFixed(0)} ms, 95e centile ${perf.p95.toFixed(0)} ms`); else ok(perf.p95 < lim, `fluidité avec ${perf.n} repères : image médiane ${perf.med.toFixed(0)} ms, 95e centile ${perf.p95.toFixed(0)} ms (seuil ${lim.toFixed(0)} ms)`);
  ok(!erreurs.length, `erreurs JavaScript : ${erreurs.length} ${erreurs.slice(0, 3).join(' | ')}`);
  return { ko, R };
}
module.exports = { essaiCarte };

// essai simulé dans Chromium : node app/scripts-ci/essai-carte.cjs <dossier www> [largeur hauteur] [hors-ligne] [connecte]
if (require.main === module) {
  const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
  const [www, w = '412', h = '915', horsLigne = '', connecte = ''] = process.argv.slice(2);
  const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg' };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' });
    await c.addInitScript(([cx]) => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); if (cx && !localStorage.getItem('lg:sb-uid')) { localStorage.setItem('lg:sb-uid', 'essai-local'); localStorage.setItem('lg:carte-trouves', JSON.stringify(['o-standout-vehicle-280', 'o-vehicle-spawn-566'])); localStorage.setItem('lg:favs', JSON.stringify(['o-vehicle-spawn-333'])); } }, [connecte]);
    const p = await c.newPage(); const base = `http://localhost:${srv.address().port}/`;
    let bloque = 0; if (horsLigne) await c.route('**/*', (r) => (/^http:\/\/localhost:/.test(r.request().url()) ? r.continue() : (bloque++, r.abort('internetdisconnected')))); // fichiers embarqués seulement (comme dans l'appli sans réseau)
    const { ko: k0, R } = await essaiCarte(p, base, () => {}); let ko = k0;
    if (connecte) { const v = await p.evaluate(() => [localStorage.getItem('lg:carte-trouves'), localStorage.getItem('lg:favs')]); const bon = v[0] === JSON.stringify(['o-standout-vehicle-280', 'o-vehicle-spawn-566']) && v[1] === JSON.stringify(['o-vehicle-spawn-333']); if (!bon) ko++; R.push(`${bon ? '✓' : '✗'} progression et favoris intacts après les essais (${v.join(' ; ')})`); }
    console.log(`${w}×${h}${horsLigne ? ' hors ligne' : ''}${connecte ? ' connecté' : ' invité'} : ${R.length - ko}/${R.length}\n` + R.join('\n') + (horsLigne ? `\nrequêtes Internet bloquées : ${bloque}` : ''));
    await b.close(); srv.close(); process.exit(ko ? 1 : 0);
  });
}
