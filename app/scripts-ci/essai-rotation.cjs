// Essai de non-régression : rotations paysage ↔ portrait, carte ouverte (TestFlight 1.0.3 (196), iPhone 16 Pro Max, 02/01/2027).
// Défaut corrigé : au passage paysage → portrait, le moteur recalculait ses dimensions (120 ms) avec les marges du paysage,
// actualisées seulement après 150 ms : largeur utile nulle ou négative, échelle nulle, boucle des tuiles sans fin, appli figée.
// Vérifie : aucune page figée, dimensions et échelle valides, zoom, repère choisi et filtres conservés, fiche et recherche utilisables,
// sur 50 rotations (avec et sans fiche, recherche ouverte, clavier, filtres, collecte, visionneuse photo), dont le parcours SAW.
// Usage : node essai-rotation.cjs <app/www | docs> [largeur hauteur du portrait] [rotations]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [root, PW = '440', PH = '956', NR = '50'] = process.argv.slice(2);
const www = path.resolve(root), pw = +PW, ph = +PH;
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(www, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const journal = [], ok = (c, m) => { journal.push((c ? '✓ ' : '✗ ') + m); return c; };
  const c = await b.newContext({ viewport: { width: ph, height: pw }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(e.message));
  const att = (ms) => p.waitForTimeout(ms);
  // page figée : une évaluation qui ne répond pas en 6 s (le fil principal est bloqué)
  let figee = false;
  const ev = async (fn, arg) => { if (figee) return null; const r = await Promise.race([p.evaluate(fn, arg).then((v) => ({ v })).catch((e) => ({ e })), new Promise((ok2) => setTimeout(() => ok2({ fige: true }), 6000))]); if (r.fige) { figee = true; return null; } if (r.e) throw r.e; return r.v; };
  // état relevé une fois la vue immobile (animation de la fiche terminée) : deux relevés identiques à 80 ms d'intervalle
  const stable = async () => { let x = await etat(); for (let j = 0; j < 20; j++) { await new Promise((r) => setTimeout(r, 80)); const y = await etat(); if (x && y && y.s === x.s && y.x === x.x && y.y === x.y) return y; x = y; } return x; };
  const etat = () => ev(() => { const C = window.__CARTE, a = C.atlas, s = document.querySelector('.acs'), st = a.stage.getBoundingClientRect(), q = document.querySelector('#atp-q');
    const fin = (v) => typeof v === 'number' && isFinite(v);
    return { s: a.cam.s, k: a.sMin ? a.cam.s / a.sMin : null, borne: a.sMin ? (Math.abs(a.cam.s - a.sMax) < 1e-9 || Math.abs(a.cam.s - a.sMin * .8) < 1e-9) : false, x: a.cam.x, y: a.cam.y, sain: fin(a.cam.s) && a.cam.s > 0 && fin(a.cam.x) && fin(a.cam.y), w: st.width, h: st.height, iw: innerWidth, ih: innerHeight,
      fiche: !!s && !s.hidden, titre: s && !s.hidden ? ((s.querySelector('h2') || {}).textContent || '') : '', choisi: C.state.choisi ? C.state.choisi.id : null, sel: [...C.sel].sort().join(','), q: q ? q.value : '', focus: document.activeElement === q,
      marq: document.querySelectorAll('.at-dot, .at-cl, .at-clu, [class*="at-dot"]').length }; });
    // zoom conservé : même échelle absolue (comme les applications de cartes) ou même zoom relatif à la vue d'ensemble du nouvel écran,
  // à 1 % près ; ou zoom ramené à une limite valide
  const pres = (x, y) => x > 0 && y > 0 && Math.abs(Math.log(x / y)) < Math.log(1.01);
  const memeZoom = (a, b) => !!a && !!b && (b.borne || pres(a.s, b.s) || pres(a.k, b.k));
  const tourner = async (paysage, pause) => { await p.setViewportSize(paysage ? { width: ph, height: pw } : { width: pw, height: ph }); if (pause) await att(pause); };
  await p.goto(base + 'carte/index.html'); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(1500);

  // 1. parcours SAW (paysage) : recherche, fiche choisie, fiche réduite, recherche de nouveau active, puis portrait
  await p.click('#atp-q'); await p.fill('#atp-q', 'SAW'); await att(700);
  const go = await p.$('[data-l4-go], #atp-sugg [data-i]'); if (go) await go.click(); await att(1200);
  const niv = await p.$('.acs [data-acs-niv]'); if (niv && await niv.isVisible()) { await niv.click(); await att(600); }
  let e0 = await etat();
  ok(e0 && e0.fiche && /saw/i.test(e0.titre + ' ' + (e0.choisi || '')), `parcours SAW : fiche « ${e0 && e0.titre} » ouverte en paysage (${ph} × ${pw})`);
  await p.click('#atp-q').catch(() => {}); await p.fill('#atp-q', 'SAW').catch(() => {}); await att(300);
  const avant = await etat();
  await tourner(false, 0); await att(1200); let e = await etat();
  ok(!figee, 'parcours SAW, paysage → portrait : l\'appli répond (aucun blocage)');
  ok(e && e.sain && e.w > 0 && e.h > 0, `échelle et dimensions valides après rotation (échelle ${e && e.s}, zone ${e && Math.round(e.w)} × ${e && Math.round(e.h)})`);
  ok(e && avant && e.choisi === avant.choisi && e.sel === avant.sel, 'repère choisi et filtres conservés');
  ok(memeZoom(avant, e), `zoom conservé (relatif à la vue d'ensemble : ${avant && avant.k && avant.k.toFixed(2)} → ${e && e.k && e.k.toFixed(2)})`);
  ok(e && e.q === 'SAW', 'recherche conservée');

  // 2. 50 rotations : états successifs et délais variés (dont rotations pendant les temporisations de 120 et 150 ms)
  const pauses = [40, 130, 145, 400, 90, 1000, 10, 160, 250, 125];
  const etats = ['fiche', 'sans fiche', 'recherche', 'clavier', 'filtres', 'collecte', 'photo'];
  const preparer = async (k) => ev(async (k) => { const C = window.__CARTE, a = C.atlas, F = a.feats(), q = document.querySelector('#atp-q');
    const vis = (s) => { const el = document.querySelector(s); return el && el.getClientRects().length ? el : null; };
    const v = F.filter((f) => f.cat === 'vehicules' && f.img && !f.label);
    if (k === 'fiche') { const f = v[7]; a.select(f, { fly: false }); }
    else if (k === 'sans fiche') { if (C.closePanel) C.closePanel(); const x = vis('.acs [data-acs-x]'); if (x) x.click(); }
    else if (k === 'recherche') { q.value = 'caisse jaune'; q.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (k === 'clavier') { q.focus(); q.value = 'SAW'; q.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (k === 'filtres') { q.blur(); const cat = Object.keys(C.cats).find((id) => id !== 'vehicules') || 'armes'; if (C.solo) C.solo(cat); }
    else if (k === 'collecte') { if (C.unsolo) C.unsolo(); const f = F.find((x) => x.cat === 'collections' && !x.label) || F[20]; a.select(f, { fly: false }); await new Promise((r) => setTimeout(r, 300)); const bt = vis('.acs [data-acs-col], .acs [data-l5-prep], .acs [data-l5-suivre], [data-l5-go]'); if (bt) bt.click(); }
    else if (k === 'photo') { const f = v[3]; a.select(f, { fly: false }); await new Promise((r) => setTimeout(r, 400)); const z = vis('.acs [data-acs-zoom]'); if (z) z.click(); }
    return k; }, k);
  let ko = 0, pire = null, n = +NR, paysage = false;
  for (let i = 0; i < n && !figee; i++) {
    const k = etats[Math.floor(i / 2) % etats.length];
    if (i % 2 === 0) { await preparer(k); await att(250); }
    const a0 = await stable(); paysage = !paysage; await tourner(paysage, pauses[i % pauses.length]);
    if (i % 5 === 4) { await tourner(!paysage, 60); await tourner(paysage, 0); } // rotations rapides en rafale
    await att(350); const e1 = await etat();
    const bon = e1 && e1.sain && e1.w > 0 && e1.h > 0 && e1.choisi === a0.choisi && e1.sel === a0.sel && memeZoom(a0, e1);
    if (!bon) { ko++; if (!pire) pire = { i, k, a0, e1 }; }
  }
  ok(!figee, `${n} rotations : l'appli répond toujours${figee ? ' (FIGÉE)' : ''}`);
  ok(!figee && !ko, `${n} rotations (${etats.join(', ')}) : échelle valide, zoom, repère choisi et filtres conservés (${ko} écart(s)${pire ? ' ; premier : rotation ' + pire.i + ' « ' + pire.k + ' » ' + JSON.stringify({ avant: pire.a0 && { s: pire.a0.s, k: pire.a0.k, choisi: pire.a0.choisi, sel: pire.a0.sel }, apres: pire.e1 && { s: pire.e1.s, k: pire.e1.k, borne: pire.e1.borne, sain: pire.e1.sain, w: pire.e1.w, choisi: pire.e1.choisi, sel: pire.e1.sel } }) : ''})`);
  // 3. après les rotations : la carte, la fiche et la recherche restent utilisables (portrait)
  if (!figee) {
    await tourner(false, 800); await ev(() => { const z = document.querySelector('.l6-zv [data-zv="x"], [data-zv="x"]'); if (z) z.click(); if (window.__CARTE.unsolo) window.__CARTE.unsolo(); });
    await att(400); const f = await ev(() => { const a = window.__CARTE.atlas, f = a.feats().find((x) => x.cat === 'vehicules' && !x.label); a.select(f, { fly: false }); return f.id; }); await att(900);
    e = await etat(); ok(e && e.fiche && e.choisi === f && e.sain, 'portrait final : un repère touché ouvre sa fiche, carte valide');
    await p.fill('#atp-q', 'RPG').catch(() => {}); await att(900);
    const nres = await ev(() => document.querySelectorAll('[data-l4-go], #atp-sugg [data-i]').length);
    ok(nres > 0, `portrait final : la recherche répond (${nres} résultat(s) pour « RPG »)`);
    // zoom arrière puis avant (la carte peut déjà être au zoom maximal après l'ouverture d'une fiche)
    const z0 = await etat(); await ev(() => window.__CARTE.atlas.zoomOut()); await att(900); const z1 = await etat(); await ev(() => window.__CARTE.atlas.zoomIn()); await att(900); const z2 = await etat();
    ok(z1 && z2 && z1.sain && z2.sain && z1.s < z0.s && z2.s > z1.s, `portrait final : le zoom fonctionne (${z0 && z0.s.toFixed(3)} → ${z1 && z1.s.toFixed(3)} → ${z2 && z2.s.toFixed(3)})`);
  }
  ok(!err.length, `aucune erreur JavaScript (${err.length}${err.length ? ' : ' + [...new Set(err)].slice(0, 3).join(' | ') : ''})`);
  console.log(journal.join('\n')); const nko = journal.filter((l) => l.startsWith('✗')).length; console.log(nko ? `${nko} échec(s)` : 'tout est conforme');
  await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); srv.close(); process.exit(nko ? 1 : 0);
});
