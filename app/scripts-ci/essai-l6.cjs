// Essai du lot 6 (site et appli, même moteur) : parcours 07→08→pause→rechargement→reprise, 02 Mes vues, 04→05 visionneuse,
// 06 partage → lien ouvert → 11 anti-spoiler, 10 progression (objets restants), colonne du site, plein écran (03).
// Usage : node app/scripts-ci/essai-l6.cjs <docs|app/www> [largeur hauteur] [captures/]
// Simulation Chromium (Playwright), pas un appareil physique. Données personnelles de démonstration, locales.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, W = '390', H = '844', capDir = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); r.end(d); }); }).listen(0, async () => {
  const D = JSON.parse(fs.readFileSync(path.join(root, fs.existsSync(path.join(root, 'data/carte.json')) ? 'data/carte.json' : 'assets/carte.json'))), F = D.features.map((f) => f.properties);
  const cartes = F.filter((p) => p.cat === 'collection' && (p.sc || []).includes('cartes') && !p.dbl && !p.hv);
  const parS = {}; cartes.forEach((p) => { const z = (p.zone || '').split(/[,·>]/).pop().trim(); if (z) (parS[z] ||= []).push(p); });
  const [, Lz] = Object.entries(parS).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0];
  const G = D.features.filter((f) => Lz.some((p) => p.id === f.properties.id)).map((f) => f.geometry.coordinates);
  const secret = F.find((p) => p.cat === 'secrets' && !p.dbl && !p.hv).id, garage = (F.find((p) => p.id === 'o-garage-001' && p.img) || F.find((p) => p.img && !p.dbl && p.cat !== 'secrets')).id;
  const w = +W, h = +H, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, deviceScaleFactor: capDir ? 2 : 1, permissions: ['clipboard-read', 'clipboard-write'], ...(process.env.VIDEO ? { recordVideo: { dir: process.env.VIDEO, size: { width: w, height: h } } } : {}) });
  await c.addInitScript(() => { if (sessionStorage.getItem('essai6')) return; sessionStorage.setItem('essai6', '1'); localStorage.clear(); localStorage.setItem('gf:bienvenue', '1'); sessionStorage.setItem('gf:ouv', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let n = 0, ko = 0; const ok = (v, m) => { n++; if (!v) ko++; console.log(`${v ? '✓' : '✗'} ${m}`); };
  const att = (ms) => p.waitForTimeout(ms), ev = (fn, a) => p.evaluate(fn, a), clic = (s) => ev((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length) || document.querySelector(s); if (!e) return false; e.click(); return true; }, s);
  const cap = async (nom) => { if (capDir) { await att(450); await p.screenshot({ path: path.join(capDir, nom) }); } };
  const vue = () => ev(() => { const b = document.querySelector('.l4'); return b && !b.hidden ? b.dataset.vue : ''; });
  const base = `http://localhost:${srv.address().port}/carte/`, appli = await (async () => fs.existsSync(path.join(root, 'index.html')) && /data-appli/.test(fs.readFileSync(path.join(root, 'carte/index.html'), 'utf8')))();
  const charger = async (u = base) => { await p.goto(u); await p.waitForFunction(() => window.__CARTE && window.__CARTE.atlas && window.__CARTE.atlas.feats().length > 1000, null, { timeout: 60000 }); await att(2200); };
  const colonne = !appli && w >= 900 && !(w > h && h < 520);
  const cadrer = async () => { const cx = G.reduce((s, g) => s + g[0], 0) / G.length, cy = G.reduce((s, g) => s + g[1], 0) / G.length;
    await ev(([x, y]) => { const C = window.__CARTE; C.unsolo(); C.sel.clear(); C.sel.add('collection'); C.state.vide = false; C.comptes(); C.applyFilter(); C.atlas.flyTo(x, y, 0.32, 0); }, [cx, cy]); await att(1400); };
  const toucher = async (id) => { await ev((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id); C.unsolo(); if (!C.sel.has(f.cat)) { C.sel.add(f.cat); C.state.vide = false; C.comptes(); C.applyFilter(); } C.atlas.flyTo(f.x, f.y, 0.9, 0); }, id); await att(900);
    await ev(() => { if (window.__CARTE.closePanel) window.__CARTE.closePanel(); }); await att(400);
    // repère amené au milieu de la partie libre (sous la barre de recherche, au-dessus de la feuille ou à droite de la colonne)
    await ev((id) => { const C = window.__CARTE, A = C.atlas, f = A.feats().find((x) => x.id === id), st = document.querySelector('.atp-stage').getBoundingClientRect();
      const vis = (q) => [...document.querySelectorAll(q)].filter((e) => !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => e.getBoundingClientRect());
      const haut = Math.max(st.top, ...vis('.atp-top, .l4-row').map((r) => r.bottom)); let bas = st.bottom, gauche = st.left, droite = st.right;
      vis('.acs, .l4, .l4-bas, .tabbar').forEach((r) => { if (r.left <= st.left + 10 && r.right < st.left + st.width * 0.6 && r.height > st.height * 0.4) gauche = Math.max(gauche, r.right); else if (r.left > st.left + st.width * 0.4 && r.height > st.height * 0.4) droite = Math.min(droite, r.left); else if (r.top > haut) bas = Math.min(bas, r.top); });
      const tx = (gauche + droite) / 2 - st.left, ty = (haut + bas) / 2 - st.top, [sx, sy] = A.toScreen(f.x, f.y), [cx, cy] = A.toWorld(st.width / 2 + (sx - tx), st.height / 2 + (sy - ty)); A.flyTo(cx, cy, A.cam.s, 0); }, id); await att(700);
    const xy = await ev((id) => { const d = document.querySelector(`.at-dot[data-id="${id}"]`); if (d) { const r = d.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id), st = document.querySelector('.atp-stage').getBoundingClientRect(), [x, y] = C.atlas.toScreen(f.x, f.y); return [x + st.left, y + st.top]; }, id);
    if (process.env.DBG) console.log('  tap', xy.map(Math.round), await ev(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('[class]') || e).className + ' / ' + ((e.closest('.at-dot') || {}).dataset || {}).id : ''; }, xy));
    const surRep = await ev(([x, y, id]) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest(`.at-dot[data-id="${id}"]`)); }, [...xy, id]);
    // repère couvert par une commande (cas rare des petits écrans en paysage) : on le choisit directement, même chemin que le toucher
    if (!surRep) await ev((id) => { const d = document.querySelector(`.at-dot[data-id="${id}"]`); if (d) d.click(); }, id);
    else if (w < 900) await p.touchscreen.tap(xy[0], xy[1]); else await p.mouse.click(xy[0], xy[1]); await att(1100); };
  await charger();
  console.log(`essai lot 6 : ${appli ? 'appli' : 'site'} ${w}×${h}${colonne ? ' (colonne de travail)' : ''}`);

  // ---------- 07 : colonne du site (zone visible permanente) ou « Voir la liste » de l'appli ----------
  await cadrer();
  if (colonne) { await att(800); const g = await ev(() => { const b = document.querySelector('.l4').getBoundingClientRect(), t = document.querySelector('.top'); return { v: document.querySelector('.l4').dataset.vue, l: b.left, w: b.width, top: !!t && t.getBoundingClientRect().height > 0 && getComputedStyle(t).display !== 'none', n: +document.querySelector('.l4 h2').textContent.replace(/\D/g, ''), att: window.__L5.zoneIds().length }; });
    ok(g.v === 'zone' && g.l === 0 && g.w >= 380 && g.w <= 421 && g.top, `07 : en-tête du site gardé, colonne de ${Math.round(g.w)} px avec la zone visible`);
    ok(g.n === g.att && g.n > 0, `07 : nombre de la colonne = repères uniques de la partie libre (${g.n} / ${g.att})`);
    await clic('[data-l5-port="partout"]'); await att(400); const np = await ev(() => +document.querySelector('.l4 h2').textContent.replace(/\D/g, '')); await clic('[data-l5-port="zone"]'); await att(300);
    ok(np >= g.n, `07 : Partout (${np}) ≥ zone visible (${g.n})`);
  } else { await ev(() => { const v = [...document.querySelectorAll('[data-acs-liste], [data-l4b="liste"]')].find((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); v && v.click(); }); await att(500); ok(await vue() === 'zone', '07 : « Voir la liste » ouvre la zone visible'); }
  if (colonne) { await clic('[data-l5-maj]'); await att(400); }
  await cap('l6-07.png');

  // ---------- 08 : préparer, suivre, pause, rechargement, reprise ----------
  await clic('[data-l5-fam="collection"]'); await att(300); await clic('[data-l5-prep="cartes"]'); await att(500); await clic('[data-l5-n="5"]'); await att(300); await clic('[data-l5-go]'); await att(900);
  ok(await vue() === 'col', '08 : collecte de 5 étapes démarrée');
  await cap('l6-08.png');
  const e1 = await ev(() => { const s = window.__L5.session; return { i: s.cur, id: s.et[s.cur].id, n: s.et.length }; });
  await clic('[data-l5-ok]'); await clic('[data-l5-ok]'); await att(700);
  const tr = await ev((id) => window.__CARTE.trouves.has(id), e1.id); const tr2 = await ev(() => JSON.parse(localStorage.getItem('lg:carte-trouves') || '[]').length);
  ok(tr && tr2 === 1, `08 : double toucher sur « Marquer » compte une seule fois (${tr2})`);
  await clic('[data-l5-suiv]'); await att(500); await clic('[data-l5-pause]'); await att(400);
  const ks = await ev(() => Object.keys(localStorage).find((k) => /^gf:carte-collecte:/.test(k)));
  ok(/:invite$/.test(ks || '') && (await vue()) !== 'col', `08 : pause, session locale par profil (${ks})`);
  await charger(); await att(600);
  const rep = await ev(() => !!document.querySelector('[data-l5-chip], [data-l5-chipz]'));
  ok(rep, '08 : après rechargement, la reprise est proposée');
  await clic('[data-l5-chipz]') || await clic('[data-l5-chip]'); await att(500); if ((await vue()) !== 'col') { await clic('[data-l5-rep]'); await att(600); }
  const e2 = await ev(() => { const s = window.__L5.session; return s ? { i: s.cur, n: s.et.length, a: s.actif } : null; });
  ok((await vue()) === 'col' && e2 && e2.n === e1.n && e2.i === e1.i + 1, `08 : reprise à l'étape suivante (${e2 && e2.i + 1}/${e2 && e2.n})`);
  await clic('[data-l5-et]'); await att(400); await cap('l6-08b.png'); await clic('[data-l5-stop]'); await att(300); await clic('[data-l5-stopok]'); await att(400);
  ok(!(await ev(() => window.__L5.session)) && (await ev(() => window.__CARTE.trouves.size)) === 1, '08 : Arrêter (avec confirmation) garde la progression');

  // ---------- 02 : Mes vues ----------
  await ev(() => window.__L4.ouvrirFiltres()); await att(300); await clic('[data-l6-vues]'); await att(300);
  ok(await vue() === 'vues' && await ev(() => !!document.querySelector('.l6-vide')), '02 : « Mes vues » depuis Filtres, état vide sans vue fictive');
  await clic('[data-l6-save]'); await att(300); await p.fill('#l6-n', 'Cartes du secteur'); await p.keyboard.press('Enter'); await att(400);
  const sv = await ev(() => JSON.parse(localStorage.getItem('gf:carte-vues:invite') || 'null'));
  ok(sv && sv.vues.length === 1 && Object.keys(sv.vues[0]).sort().join() === 'atr,cats,id,nom,sect,subs,t' && sv.vues[0].cats.join() === 'collection', `02 : vue enregistrée, seulement catégories, sous-types, secteur, options (${sv && Object.keys(sv.vues[0]).join(',')})`);
  await cap('l6-02.png');
  await ev(() => { const C = window.__CARTE; window.__L4.fermer(); C.sel.clear(); C.sel.add('armes'); C.comptes(); C.applyFilter(); }); await att(300);
  const cam0 = await ev(() => { const a = window.__CARTE.atlas.cam; return [a.x, a.y, a.s].map((v) => +v.toFixed(2)).join(); });
  await ev(() => window.__L4.ouvrirFiltres()); await att(200); await clic('[data-l6-vues]'); await att(200); await clic('[data-l6-app]'); await att(600);
  const ap = await ev(() => [...window.__CARTE.sel].join()), cam1 = await ev(() => { const a = window.__CARTE.atlas.cam; return [a.x, a.y, a.s].map((v) => +v.toFixed(2)).join(); });
  ok(ap === 'collection' && cam1 === cam0, `02 : appliquer la vue (${ap}), cadrage gardé`);
  await clic('[data-snack-undo]'); await att(500);
  ok(await ev(() => [...window.__CARTE.sel].join()) === 'armes', '02 : « Annuler » rend les filtres précédents');
  await ev(() => { const k = 'gf:carte-vues:invite', m = JSON.parse(localStorage.getItem(k)); m.vues.push({ id: 'vx', nom: 'Ancienne', cats: ['categorie-retiree', 'armes'], subs: { armes: ['sous-type-retire'] }, sect: 'Secteur disparu', atr: true, t: 1 }); localStorage.setItem(k, JSON.stringify(m)); window.__L4.ouvrirFiltres(); }); await att(200); await clic('[data-l6-vues]'); await att(300);
  ok(await ev(() => /retirés ignorés/.test(document.querySelector('.l4').textContent)), '02 : identifiants obsolètes signalés et ignorés');
  await clic('[data-l6-menu="vx"]'); await att(200); await clic('[data-l6-del="vx"]'); await att(300);
  const apresDel = await ev(() => JSON.parse(localStorage.getItem('gf:carte-vues:invite')).vues.length); await clic('[data-snack-undo]'); await att(300);
  ok(apresDel === 1 && await ev(() => JSON.parse(localStorage.getItem('gf:carte-vues:invite')).vues.length) === 2, '02 : supprimer puis annuler');
  await ev(() => localStorage.setItem('lg:sb-uid', 'compte-essai')); await ev(() => { window.__L4.fermer(); window.__L4.ouvrirFiltres(); }); await att(200); await clic('[data-l6-vues]'); await att(300);
  ok(await ev(() => !!document.querySelector('.l6-vide')), '02 : un autre compte ne voit pas les vues de l\'invité');
  await ev(() => { localStorage.removeItem('lg:sb-uid'); window.__L4.fermer(); }); await att(200);

  // ---------- 04 → 05 : photo et visionneuse ----------
  await toucher(garage);
  const ph = await ev(() => !!document.querySelector('.acs:not([hidden]) [data-acs-zoom]'));
  if (!ph) console.log('  debug 04', JSON.stringify(await ev(() => { const a = document.querySelector('.acs'); return { h: a.hidden, t: (a.querySelector('h2') || {}).textContent, l4: document.querySelector('.l4').dataset.vue || '', pn: document.querySelector('[data-panel]').hidden, cls: document.body.className }; })));
  ok(ph, '04 : la vignette du premier toucher s\'agrandit');
  await cap('l6-04.png');
  const camA = await ev(() => JSON.stringify(window.__CARTE.atlas.cam));
  await clic('.acs [data-acs-zoom]'); await att(500);
  ok(await ev(() => { const z = document.querySelector('.l6-z'); return !!z && z.contains(document.activeElement) && /^(Photo du lieu|Modèle standard|Variante exacte|Illustration|Photo)$/.test(z.querySelector('.l6-zk').textContent); }), '05 : visionneuse ouverte, focus piégé, nature de la photo affichée');
  await clic('[data-zv="+"]'); await att(300); const pc = await ev(() => document.querySelector('.l6-z output').textContent);
  const zs = await ev(() => { const r = document.querySelector('.l6-zs').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(zs[0], zs[1]); await p.mouse.wheel(0, -300); await att(300);
  const pc2 = await ev(() => document.querySelector('.l6-z output').textContent);
  ok(pc === '150 %' && parseInt(pc2) > 150 && await ev(() => JSON.stringify(window.__CARTE.atlas.cam)) === camA, `05 : + (${pc}), molette (${pc2}) sans toucher à la carte`);
  await clic('[data-zv="0"]'); await att(250); ok(await ev(() => document.querySelector('.l6-z output').textContent) === '100 %' && await ev(() => document.querySelector('[data-zv="-"]').disabled), '05 : réinitialiser, zoom minimal = photo entière');
  await cap('l6-05.png');
  await p.keyboard.press('Escape'); await att(300);
  ok(await ev(() => !document.querySelector('.l6-z') && !document.querySelector('.acs').hidden && !!document.activeElement.closest('.acs')), '05 : Échap ferme la seule visionneuse, la fiche reste, focus rendu');

  // ---------- 06 : partage ----------
  await clic('.acs [data-acs-part]'); await att(300);
  const lien = await ev(() => window.__L6.lienPublic(window.__CARTE.atlas.feats().find((f) => f.id === document.querySelector('.acs [data-acs-fid]').dataset.acsFid)));
  ok(/^https:\/\/[^/]+\/carte\/\?focus=[\w-]+$/.test(lien) && !/localhost|capacitor|#/.test(lien), `06 : lien public HTTPS canonique (${lien})`);
  await cap('l6-06.png');
  await clic('.l6-pt [data-p="c"]'); await att(400);
  const cb = await ev(() => navigator.clipboard.readText().catch(() => '')), sn = await ev(() => (document.querySelector('[data-snack-t]') || {}).textContent || '');
  ok(cb === lien && /Lien copié/.test(sn), '06 : « Copier le lien » copie l\'adresse, puis « Lien copié »');
  ok(await ev(() => window.__L6.lienPublic({ id: 'x', commu: true }) === '' && window.__L6.lienPublic({ id: 'inexistant-zz' }) === ''), '06 : aucun lien pour un repère non public ou inconnu');
  // lien reçu : filtres contraires (armes seules) chez le destinataire, protection anti-spoiler active, repère secret
  await ev(() => { localStorage.setItem('gf:carte-filtres', JSON.stringify({ v: 1, cats: ['armes'], subs: {}, opt: { spoil: true } })); });
  const kf0 = await ev(() => localStorage.getItem('gf:carte-filtres'));
  await charger(base + '?focus=' + secret); await att(800);
  const s11 = await ev(() => { const a = document.querySelector('.acs'); return { vis: !!a && !a.hidden, t: a ? a.querySelector('h2').textContent : '', img: !!(a && a.querySelector('img')), rev: !!(a && a.querySelector('[data-acs-ind]')), spoil: window.__CARTE.opt.spoil }; });
  ok(s11.vis && s11.t === 'Secret à découvrir' && !s11.img && s11.rev && s11.spoil, `11 : lien reçu sur un secret : titre masqué, aucune photo, « Révéler » (${s11.t})`);
  await cap('l6-11.png');
  await clic('.acs [data-acs-ind]'); await att(400);
  ok(await ev((id) => document.querySelector('.acs h2').textContent === window.__CARTE.atlas.feats().find((f) => f.id === id).nom && window.__CARTE.opt.spoil, secret), '11 : seul ce secret est révélé, réglage global inchangé');
  ok(await ev(() => localStorage.getItem('gf:carte-filtres')) === kf0, '06 : un lien reçu ne modifie pas les filtres mémorisés du destinataire');
  await charger(base + '?focus=zz-inexistant'); ok(!errs.length && await ev(() => document.querySelector('.acs').hidden), '06 : identifiant invalide : carte normale, aucune erreur');

  // ---------- 10 : progression d'une série ----------
  await ev(() => { localStorage.removeItem('gf:carte-filtres'); }); await charger(); await cadrer();
  await ev((id) => window.__L4.progression(window.__CARTE.atlas.feats().find((f) => f.id === id)), Lz[0].id); await att(500);
  const pg = await ev(() => { const b = document.querySelector('.l4'); return { v: b.dataset.vue, t: b.textContent.replace(/\s+/g, ' ').slice(0, 400), bt: (b.querySelector('.l4-pied .l4-p, [data-l5-prepg]') || {}).textContent || '' }; });
  ok(pg.v === 'pg' && /\d/.test(pg.t), `10 : progression de la série (${pg.t.slice(0, 90)}…)`);
  await cap('l6-10.png');
  await ev(() => window.__L4.fermer());

  // ---------- 03 : plein écran ----------
  await clic('[data-explore]'); await att(500);
  const ex = await ev(() => ({ on: document.documentElement.classList.contains('lg-explore'), q: (() => { const q = document.querySelector('[data-quit-explore]'); return !!q && q.getClientRects().length > 0; })() }));
  ok(ex.on && ex.q, '03 : plein écran avec « Quitter » visible (sans blocage si l\'API manque)');
  await cap('l6-03.png');
  await clic('[data-quit-explore]'); await att(500);
  ok(!(await ev(() => document.documentElement.classList.contains('lg-explore'))), '03 : « Quitter » rend la carte normale');

  // ---------- 09 : fiche (site, ordinateur) : repère centré dans la partie libre ----------
  await toucher(garage);
  const cen = await ev((id) => { const C = window.__CARTE, f = C.atlas.feats().find((x) => x.id === id), st = document.querySelector('.atp-stage').getBoundingClientRect(), [x, y] = C.atlas.toScreen(f.x, f.y);
    const cols = ['.acs', '.l4'].map((q) => document.querySelector(q)).filter((e) => e && !e.hidden && e.getClientRects().length).map((e) => e.getBoundingClientRect()); const sx = x + st.left, sy = y + st.top;
    return { cache: cols.some((r) => sx >= r.left && sx <= r.right && sy >= r.top && sy <= r.bottom), sx: Math.round(sx), sy: Math.round(sy) }; }, garage);
  ok(!cen.cache, `09 : repère choisi visible hors des panneaux (${cen.sx}, ${cen.sy})`);
  await cap('l6-09.png');
  ok(!errs.length, `aucune erreur de page${errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''}`);
  console.log(`lot 6 : ${n - ko}/${n}`); await b.close(); srv.close(); process.exit(ko ? 1 : 0);
});
