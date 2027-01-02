/* GTA 6 Facile — moteur de carte (tuiles néon GTADB, repères, regroupement, gestes, inertie).
   Coordonnées monde GTADB : x vers l'est, y vers le nord. Aucune dépendance (GSAP utilisé s'il est présent). */
(() => {
  'use strict';
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  const escH = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function Atlas(stage, o) {
    const ROOT = o.root || './';
    const vig = (f) => (o.vignette && o.vignette(f)) || ''; // miniature photo d'un repère (sinon pictogramme)
    const T = o.tuiles; const C = o.carte;
    const g = window.gsap;
    const tilesEl = document.createElement('div'); tilesEl.className = 'at-tiles';
    const layer = document.createElement('div'); layer.className = 'at-layer';
    stage.append(tilesEl, layer);
    // sécurité pour les navigateurs sans overflow: clip : le calque des repères reste toujours calé sur la carte
    [tilesEl, layer].forEach((el) => el.addEventListener('scroll', () => { if (el.scrollLeft || el.scrollTop) { el.scrollLeft = 0; el.scrollTop = 0; } }));
    stage.style.background = T.fond;

    const B = C.bornes;
    const cam = { x: (B.ouest + B.est) / 2, y: (B.sud + B.nord) / 2, s: .04 };
    let W = 1, H = 1, sMin = .02, sMax = .75; // zoom maximum : au-delà, le niveau le plus détaillé deviendrait flou
    const pad = Object.assign({ top: 0, bottom: 0, left: 0, right: 0 }, o.pad || {});
    const st = { feats: (C.features || []).map((f) => ({ ...f.properties, x: f.geometry.coordinates[0], y: f.geometry.coordinates[1] })), commu: [], showCommu: !!o.communaute, filter: () => true, commuFilter: () => true, active: null };
    const cats = Object.fromEntries((C.categories || []).map((c) => [c.id, c]));

    // ---------- géométrie ----------
    // intégration 1-9 (02/01, blocage à la rotation, TestFlight 196) : marges effectives « pe » toujours compatibles avec la zone.
    // Des marges périmées (fiche latérale du paysage appliquée à l'écran portrait) donnaient une largeur utile nulle ou négative,
    // une échelle nulle, puis une boucle des tuiles sans fin. Les marges demandées sont réduites à 75 % de la zone au plus,
    // et l'échelle minimale reste toujours un nombre fini strictement positif.
    const pe = { top: 0, bottom: 0, left: 0, right: 0 };
    const num = (v) => (typeof v === 'number' && isFinite(v) ? Math.max(0, v) : 0);
    function marges() {
      const l = num(pad.left), r = num(pad.right), t = num(pad.top), b = num(pad.bottom);
      const kx = l + r > W * .75 ? (W * .75) / (l + r) : 1, ky = t + b > H * .75 ? (H * .75) / (t + b) : 1;
      pe.left = l * kx; pe.right = r * kx; pe.top = t * ky; pe.bottom = b * ky;
    }
    const ok = (v) => typeof v === 'number' && isFinite(v) && v > 0;
    function measure() {
      W = Math.max(1, stage.clientWidth || 1); H = Math.max(1, stage.clientHeight || 1); if (typeof sizeCanvas === 'function') sizeCanvas();
      marges();
      const aw = W - pe.left - pe.right, ah = H - pe.top - pe.bottom;
      const s = Math.min(aw / (B.est - B.ouest), ah / (B.nord - B.sud));
      if (ok(s)) sMin = s; // sinon l'échelle minimale précédente (toujours valide) est conservée
      sMax = .75;
    }
    // échelle bornée et toujours valide (une valeur infinie, nulle ou non numérique garde l'échelle courante valide)
    const borne = (s, repli = cam.s) => Math.min(Math.max(ok(s) ? s : (ok(repli) ? repli : sMin), sMin * .8), sMax);
    const fx = () => pe.left + (W - pe.left - pe.right) / 2;
    const fy = () => pe.top + (H - pe.top - pe.bottom) / 2;
    const toScreen = (x, y) => [(x - cam.x) * cam.s + fx(), (cam.y - y) * cam.s + fy()];
    const toWorld = (sx, sy) => [(sx - fx()) / cam.s + cam.x, cam.y - (sy - fy()) / cam.s];
    function clamp() {
      cam.s = borne(cam.s, sMin);
      if (!isFinite(cam.x)) cam.x = C.vueInitiale.centre[0];
      if (!isFinite(cam.y)) cam.y = C.vueInitiale.centre[1];
      const mx = 1200, my = 1200;
      cam.x = Math.min(Math.max(cam.x, B.ouest - mx), B.est + mx);
      cam.y = Math.min(Math.max(cam.y, B.sud - my), B.nord + my);
    }

    // ---------- tuiles ----------
    // Images du fond (1024 px, ≈ 4 Mo chacune une fois décodée) : on n'en garde qu'un nombre limité.
    // Sans cette limite, chaque déplacement en ajoutait sans jamais les libérer, jusqu'à saturer la mémoire de Safari sur iPhone.
    const imgs = new Map(); let tick = 0;
    const VIDE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    const levels = T.niveaux.map((n) => ({ z: n.z, set: new Set(n.tuiles) }));
    // Le fond est peint dans UN SEUL canvas (taille de l'écran) : avant, chaque morceau était une image séparée et agrandie,
    // et Safari sur iPhone réservait pour chacune une grande surface graphique, jusqu'à fermer la page.
    const cv = document.createElement('canvas'); cv.className = 'at-cv'; cv.setAttribute('aria-hidden', 'true'); tilesEl.appendChild(cv);
    const ctx = cv.getContext('2d', { alpha: false });
    const FONDU = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350;
    let cvR = 1, tr = 0;
    function sizeCanvas() { cvR = Math.min(devicePixelRatio || 1, 2); const w = Math.round(W * cvR), h = Math.round(H * cvR); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    const reqTiles = () => { if (!tr) tr = requestAnimationFrame(() => { tr = 0; drawTiles(anim > 0); }); };
    function drawTiles(enVol) {
      tick++;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const want = Math.max(0, Math.min(levels.length - 1, Math.ceil(Math.log2(cam.s * dpr * T.monde / T.tileSize / 1) - 0.25)));
      if (!ok(cam.s)) clamp(); // jamais de boucle des tuiles sur une échelle invalide
      const [wx0, wy1] = toWorld(0, 0), [wx1, wy0] = toWorld(W, H);
      const seen = new Set(), now = performance.now(); let fondu = false;
      // protection des boucles : étendue de tuiles finie et raisonnable (un écran en demande au plus quelques dizaines)
      const etendue = (span) => { const a = (wx1 - wx0) / span, c = (wy1 - wy0) / span; return isFinite(a) && isFinite(c) && a >= 0 && c >= 0 && (a + 2) * (c + 2) <= 4096; };
      ctx.setTransform(cvR, 0, 0, cvR, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = T.fond || '#5a85a3'; ctx.fillRect(0, 0, W, H);
      let plein = want > 0;
      if (plein && !etendue(T.tileSize / ((1024 * 2 ** want) / T.monde))) plein = false;
      if (plein) { const span = T.tileSize / ((1024 * 2 ** want) / T.monde), tx0 = Math.floor((wx0 + T.zero) / span), tx1 = Math.floor((wx1 + T.zero) / span), ty0 = Math.floor((T.zero - wy1) / span), ty1 = Math.floor((T.zero - wy0) / span);
        for (let ty = ty0; plein && ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const im = imgs.get(want + '/' + tx + '_' + ty); if (!levels[want].set.has(tx + '_' + ty) || !im || !im._ok || (FONDU && now - im._ok < FONDU)) { plein = false; break; } } }
      for (let L = Math.min(1, want); L <= want; L++) {
        if (L > 1 && L < want - 1) continue; // fond (niveau 1) + niveau courant et précédent
        const ppu = (1024 * 2 ** L) / T.monde, span = T.tileSize / ppu;
        if (L !== want && span * cam.s / T.tileSize > 2.2) continue; // niveau trop grossier à ce zoom : caché par le niveau détaillé
        if (!etendue(span)) continue;
        const tx0 = Math.floor((wx0 + T.zero) / span), tx1 = Math.floor((wx1 + T.zero) / span);
        const ty0 = Math.floor((T.zero - wy1) / span), ty1 = Math.floor((T.zero - wy0) / span);
        for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
          const key = `${tx}_${ty}`;
          if (!levels[L].set.has(key)) continue;
          const id = `${L}/${key}`;
          let im = imgs.get(id);
          // pendant un déplacement automatique, pas de nouvelle image détaillée : elles se chargent à l'arrivée
          if (!im && enVol && L > 1) continue;
          seen.add(id);
          if (!im) {
            im = new Image(); im.decoding = 'async';
            im.onload = () => { im._ok = performance.now(); reqTiles(); };
            im.src = (window.LG_TILES && window.LG_TILES[id]) || `${ROOT}tiles/${L}/${key}.webp`; // LG_TILES : adresses de remplacement (aperçu)
            imgs.set(id, im);
          }
          im._vu = tick;
          if (!im._ok) continue;
          const [sx, sy] = toScreen(tx * span - T.zero, T.zero - ty * span), size = span * cam.s;
          const a = FONDU ? Math.min(1, (now - im._ok) / FONDU) : 1; if (a < 1) fondu = true;
          if (plein && L !== want) continue; ctx.globalAlpha = a; ctx.drawImage(im, sx, sy, size + 1, size + 1);
        }
      }
      ctx.globalAlpha = 1;
      if (fondu) reqTiles();
      // au-delà de la limite, les images non affichées les plus anciennes sont libérées (elles restent dans le cache du navigateur, compressées)
      const max = Math.max(seen.size + 8, 28);
      if (imgs.size > max) {
        [...imgs].filter(([id]) => !seen.has(id)).sort((a, b) => a[1]._vu - b[1]._vu).slice(0, imgs.size - max)
          .forEach(([id, im]) => { im.onload = null; im.src = VIDE; imgs.delete(id); });
      }
    }

    // ---------- repères ----------
    let nodes = [], builtS = 0, builtKey = '', obs = [], obsT = 0;
    // zones d'écran couvertes par l'interface (boutons, encarts) : les noms de régions les évitent (relu au plus 2 fois par seconde)
    function lireObs() {
      const t = Date.now(); if (t - obsT < 500) return; obsT = t; obs = [];
      if (!o.obstacles) return;
      const sr = stage.getBoundingClientRect();
      for (const e of o.obstacles()) { if (!e || e.hidden || !e.offsetParent) continue; const b = e.getBoundingClientRect(); if (b.width && b.height) obs.push([b.left - sr.left, b.top - sr.top, b.right - sr.left, b.bottom - sr.top]); }
    }
    function build() {
      builtS = cam.s; layer.innerHTML = ''; nodes = [];
      const frag = document.createDocumentFragment();
      const add = (el, x, y) => { frag.appendChild(el); nodes.push({ el, x, y }); };
      // étiquettes de régions
      if (o.etiquettes !== false) (C.regions || []).forEach((r) => {
        if (!r.label) return;
        const el = document.createElement('button'); el.type = 'button'; el.className = 'at-lbl'; el.textContent = r.nom;
        el.style.setProperty('--c', r.couleur);
        el.addEventListener('click', (e) => { if (moved) return; e.stopPropagation(); o.onRegion && o.onRegion(r); });
        if (cam.s > .1) return;
        add(el, r.label[0], r.label[1]); nodes[nodes.length - 1].lbl = 1;
      });
      // couche communautaire (seulement à partir d'un certain zoom)
      if (st.showCommu && cam.s >= .07) {
        const [wx0, wy1] = toWorld(-40, -40), [wx1, wy0] = toWorld(W + 40, H + 40);
        const cell = cam.s >= .35 ? 0 : 26, grid = new Map();
        st.commu.forEach((p) => {
          if (p.x < wx0 || p.x > wx1 || p.y < wy0 || p.y > wy1 || !st.commuFilter(p)) return;
          const choisi = st.activeC === p.x + ':' + p.y;
          if (cell && !choisi) { const [sx, sy] = toScreen(p.x, p.y); const k = Math.floor(sx / cell) + ':' + Math.floor(sy / cell); if (grid.has(k)) return; grid.set(k, 1); }
          const el = document.createElement('button'); el.type = 'button'; el.className = 'at-c at-c--' + p.c + (p.d ? ' at-c--d' : '') + (choisi ? ' is-on' : '');
          el.setAttribute('aria-label', p.n);
          if (cam.s >= .45 || choisi) { el.classList.add('at-c--lbl'); el.innerHTML = `<span>${escH(p.n)}</span>`; }
          el.addEventListener('click', (e) => { if (moved) return; e.stopPropagation(); select({ ...p, commu: true }); });
          add(el, p.x, p.y);
        });
      }
      // repères du guide, regroupés en écran
      // 1) regroupement par proximité à l'écran ; 2) chaque groupe recentré sur ses membres ;
      // 3) deux groupes qui se toucheraient fusionnent (aucun repère n'est retiré, seulement regroupé)
      const R = W < 700 ? (cam.s < 0.06 ? 96 : cam.s < 0.15 ? 76 : cam.s < 0.3 ? 52 : 38) : 38, taille = (n) => (n === 1 ? 32 : Math.min(46, 32 + Math.sqrt(n) * 2));
      let cl = [];
      const vis = st.feats.filter((f) => !f.label && st.filter(f));
      const [vx0, vy1] = toWorld(-80, -80), [vx1, vy0] = toWorld(W + 80, H + 80); // hors écran : regroupé sans calcul fin
      // grille d'écran (cases de 3R) : chaque repère ne compare que les groupes des 9 cases voisines, au lieu de tous
      // les groupes (même résultat : le premier groupe créé à portée est retenu)
      const G = R * 3, grille = new Map();
      vis.forEach((f) => {
        const [sx, sy] = toScreen(f.x, f.y);
        if (f.id === st.active) { cl.push({ sx, sy, m: [f], p: [[sx, sy]], solo: 1 }); return; }
        const loin = f.x < vx0 || f.x > vx1 || f.y < vy0 || f.y > vy1, r = loin ? R * 3 : R;
        const gx = Math.floor(sx / G), gy = Math.floor(sy / G);
        let c = null;
        for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) {
          const b = grille.get(i * 1e5 + j); if (b) for (const k of b) if ((!c || k.n < c.n) && Math.hypot(k.sx - sx, k.sy - sy) < r) c = k;
        }
        if (c) { c.m.push(f); c.p.push([sx, sy]); } else { const k = { sx, sy, m: [f], p: [[sx, sy]], n: cl.length }; cl.push(k); const g = gx * 1e5 + gy; if (grille.has(g)) grille.get(g).push(k); else grille.set(g, [k]); }
      });
      const centre = (c) => { c.sx = c.p.reduce((t, q) => t + q[0], 0) / c.p.length; c.sy = c.p.reduce((t, q) => t + q[1], 0) / c.p.length; };
      cl.forEach(centre);
      // seuls les groupes à moins d'un écran du bord sont fusionnés et dessinés : les autres le seront au prochain arrêt
      // de la carte (aucun repère n'est perdu, il n'est simplement pas encore dessiné tant qu'il est loin de l'écran)
      cl = cl.filter((c) => c.solo || (c.sx > -W && c.sx < 2 * W && c.sy > -H && c.sy < 2 * H));
      for (let pass = 0, chg = true; chg && pass < 8; pass++) {
        chg = false;
        for (let i = 0; i < cl.length; i++) {
          const a = cl[i]; if (!a || a.solo) continue;
          for (let j = i + 1; j < cl.length; j++) {
            const b = cl[j]; if (!b || b.solo) continue;
            if (Math.hypot(a.sx - b.sx, a.sy - b.sy) < (taille(a.m.length) + taille(b.m.length)) / 2 + 4) { a.m.push(...b.m); a.p.push(...b.p); centre(a); cl[j] = null; chg = true; }
          }
        }
        cl = cl.filter(Boolean);
      }
      cl.forEach((c, i) => {
        const el = document.createElement('button'); el.type = 'button';
        const x = c.m.reduce((s, a) => s + a.x, 0) / c.m.length, y = c.m.reduce((s, a) => s + a.y, 0) / c.m.length;
        if (c.m.length === 1) {
          const f = c.m[0], col = (cats[f.cat] || {}).color || '#ff2bd6';
          const cachN = !!(window.__CARTE_CACHE && window.__CARTE_CACHE(f)); // lot 6 · 11 : secret protégé (nom, photo et symbole propres masqués)
          const th = cachN ? '' : vig(f); // miniature photo (armes, véhicules) : même repère, même regroupement que les autres
          el.className = 'at-dot' + (th ? ' at-dot--ph' : '') + (f.statut !== 'teste' ? ' at-dot--approx' : '') + (f.fi === 'approx' ? ' at-dot--zone' : '') + (f.ru ? ' at-dot--rare' : '') + (f.id === st.active ? ' is-on' : '') + (st.found && st.found.has(f.id) ? ' is-found' : '') + (f.id === st.active ? ' is-spot' : '') + (f.gar && st.found && st.found.has('possede:' + f.id) ? ' at-dot--own' : '');
          const icn = cachN ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' : (window.LG_PICTOS && window.LG_PICTOS.svg(f)) || (window.LG && window.LG.ic ? window.LG.ic(f.icon) : ''); // symbole du sous-type (carte-pictos.js), sinon l'icône du repère
          el.innerHTML = `${f.id === st.active ? '<span class="at-beam" aria-hidden="true"></span>' : ''}${th ? `<span class="at-dot-i at-dot-i--ph"><img src="${ROOT}${escH(th)}" alt="" width="60" height="34" decoding="async"></span>` : `<span class="at-dot-i">${icn}</span>`}${st.found && st.found.has(f.id) ? '<span class="at-dot-ok" aria-hidden="true"></span>' : ''}${st.badge && st.badge(f) ? `<span class="at-dot-b" aria-hidden="true">${escH(st.badge(f))}</span>` : ''}`;
          c.el = el; c.f = f;
          el.style.setProperty('--c', col); el.style.setProperty('--d', (i % 7) * .35 + 's');
          el.setAttribute('aria-label', `${cachN ? 'Secret à découvrir' : f.nom} (${(cats[f.cat] || {}).nom || ''})`);
          el.dataset.id = f.id;
          el.addEventListener('click', (e) => { if (moved) return; e.stopPropagation(); select(f); });
        } else {
          const by = {}; c.m.forEach((f) => { by[f.cat] = (by[f.cat] || 0) + 1; });
          const parts = Object.entries(by).sort((a, b) => b[1] - a[1]);
          let acc = 0; const stops = parts.map(([k, n]) => { const a0 = acc; acc += n / c.m.length * 360; return `${(cats[k] || {}).color || '#ff2bd6'} ${a0}deg ${acc}deg`; });
          el.className = 'at-cl' + (parts.length > 1 ? ' at-cl--mix' : ''); el.innerHTML = `<b>${c.m.length > 999 ? '999+' : c.m.length}</b>`;
          el.style.setProperty('--ring', `conic-gradient(${stops.join(',')})`);
          el.style.setProperty('--c', (cats[parts[0][0]] || {}).color || '#ff2bd6');
          el.style.setProperty('--sz', taille(c.m.length) + 'px');
          el.setAttribute('aria-label', `${c.m.length} repères ici (${parts.map(([k, n]) => `${n} ${((cats[k] || {}).nom || k).toLowerCase()}`).join(', ')}) : toucher pour zoomer`);
          // repères trop proches pour être séparés même au zoom maximum : la liste s'ouvre au lieu de zoomer
          const xs = c.m.map((f) => f.x), ys = c.m.map((f) => f.y);
          const serres = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * sMax < 30;
          el.addEventListener('click', (e) => { if (moved) return; e.stopPropagation(); if ((serres || cam.s >= sMax * .97) && o.onCluster) o.onCluster(c.m); else fit(c.m, 2.6, 4); });
          // repères superposés (même zoom maximal ne les sépare pas) : leurs symboles s'affichent sous le nombre, la liste s'ouvre au toucher
          if (serres && c.m.length <= 4 && window.LG_PICTOS) { const pile = document.createElement('span'); pile.className = 'at-pile'; pile.setAttribute('aria-hidden', 'true');
            pile.innerHTML = c.m.map((f) => `<i style="--c:${(cats[f.cat] || {}).color || '#ff2bd6'}">${window.LG_PICTOS.svg(f) || (window.LG && window.LG.ic ? window.LG.ic(f.icon) : '')}</i>`).join(''); el.append(pile); el.classList.add('at-cl--pile'); }
        }
        add(el, x, y);
      });
      // noms : celui du repère choisi toujours ; les autres seulement au zoom proche et s'ils ne chevauchent rien
      const boites = cl.map((c) => { const r = taille(c.m.length) / 2 + 2; return [c.sx - r, c.sy - r, c.sx + r, c.sy + r, c]; });
      const prises = [], coupe = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      const cand = cl.filter((c) => c.f && (c.f.id === st.active || (cam.s >= .26 && c.sx > 60 && c.sx < W - 70 && c.sy > pe.top && c.sy < H - 40)))
        .sort((a, b) => (b.f.id === st.active) - (a.f.id === st.active) || (a.f.src === 'ogm') - (b.f.src === 'ogm') || (!!b.f.rar) - (!!a.f.rar));
      for (const c of cand) {
        const actif = c.f.id === st.active; if (!actif && prises.length >= 28) break;
        const nomL = window.__CARTE_CACHE && window.__CARTE_CACHE(c.f) ? 'Secret à découvrir' : c.f.nom;
        const w = Math.min(actif ? 220 : 170, nomL.length * 6.8 + 18), h = actif ? 26 : 22, y0 = c.sy + (actif ? 25 : 17) - h / 2 + 11;
        const bx = [c.sx - w / 2, y0, c.sx + w / 2, y0 + h];
        if (!actif && (prises.some((q) => coupe(q, bx)) || boites.some((q) => q[4] !== c && coupe(q, bx)))) continue;
        prises.push(bx);
        const n = document.createElement('b'); n.className = 'at-dot-n'; n.textContent = nomL; c.el.appendChild(n); c.el.classList.add('at-dot--lbl');
      }
      layer.appendChild(frag);
      place();
    }
    // noms de régions : jamais l'un sur l'autre ni sous un bouton ; placés du haut vers le bas, chacun à la position libre
    // la plus proche (6 étiquettes : calcul négligeable). Sans place libre à proximité, le nom est masqué à ce niveau de zoom.
    let base = null;
    function glisser() {
      const pl = pad.left + ',' + pad.top + ',' + pad.right + ',' + pad.bottom;
      if (base && base.s === cam.s && base.W === W && base.H === H && base.pl === pl) { layer.style.transform = `translate3d(${(base.x - cam.x) * cam.s}px,${(cam.y - base.y) * cam.s}px,0)`; return; }
      place();
    }
    function place() {
      layer.style.transform = ''; base = { x: cam.x, y: cam.y, s: cam.s, W, H, pl: pad.left + ',' + pad.top + ',' + pad.right + ',' + pad.bottom };
      const lb = [], etq = [];
      for (const n of nodes) {
        const [sx, sy] = toScreen(n.x, n.y);
        if (n.lbl) { etq.push([n, sx, sy]); continue; }
        n.el.style.transform = `translate3d(${sx}px,${sy}px,0)`;
      }
      if (!etq.length) return;
      lireObs();
      etq.sort((a, b) => a[2] - b[2]);
      for (const [n, sx, sy0] of etq) {
        if (!n.w) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; }
        let sy = sy0, ok = !n.w;
        if (n.w) {
          const libre = (y) => { const x0 = sx - n.w / 2 - 2, x1 = sx + n.w / 2 + 2, y0 = y - 1.6 * n.h - 2, y1 = y - .6 * n.h + 2;
            if (y0 < 0 || y1 > H) return false;
            return !obs.some((r) => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]) && !lb.some((q) => x0 < q.x + q.w / 2 && x1 > q.x - q.w / 2 && y0 < q.y - .6 * q.h && y1 > q.y - 1.6 * q.h); };
          const pas = n.h / 2;
          for (let k = 0; k <= 8; k++) { const y = sy0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * pas; if (libre(y)) { sy = y; ok = true; break; } }
        }
        n.el.style.visibility = ok ? '' : 'hidden';
        if (ok && n.w) lb.push({ x: sx, y: sy, w: n.w, h: n.h });
        n.el.style.transform = `translate3d(${sx}px,${sy}px,0)`;
      }
    }
    let lastCenter = '', zReb = 0, zPas = 90;
    function render(force) {
      clamp(); drawTiles(anim > 0);
      const key = st.showCommu && cam.s >= .07 ? Math.round(cam.x / (W / cam.s / 3)) + ':' + Math.round(cam.y / (H / cam.s / 3)) : '';
      const busy = pts.size > 0 || wheeling || anim > 0;
      if (force || !builtS || (!busy && (Math.abs(Math.log(cam.s / builtS)) > .1 || key !== lastCenter))) { lastCenter = key; build(); } else if (Math.abs(Math.log(cam.s / builtS)) > .2 && performance.now() - zReb > zPas && [...pts.keys()].every((id) => stage.hasPointerCapture(id))) { const t0 = performance.now(); build(); zReb = performance.now(); zPas = Math.max(90, (zReb - t0) * 6); } else glisser();
      o.onView && o.onView(cam);
    }
    let raf = 0; const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };

    // ---------- caméra ----------
    let tw = null, anim = 0;
    function stop() { const k = !!tw; if (tw) tw.kill(); tw = null; anim = 0; return k; }
    function flyTo(x, y, s = cam.s, dur = .9) {
      s = borne(s); if (!isFinite(x) || !isFinite(y)) { x = cam.x; y = cam.y; }
      if (!g || reduce()) { Object.assign(cam, { x, y, s }); return render(true); }
      stop();
      const s0 = cam.s;
      const p = { t: 0 }, x0 = cam.x, y0 = cam.y;
      anim++;
      tw = g.to(p, { t: 1, duration: dur, ease: 'expo.out', onUpdate: () => { cam.x = x0 + (x - x0) * p.t; cam.y = y0 + (y - y0) * p.t; cam.s = s0 * Math.pow(s / s0, p.t); render(); }, onComplete: () => { anim = 0; tw = null; render(true); } });
    }
    function zoomAt(sx, sy, f) {
      const [mx, my] = toWorld(sx, sy); const ns = borne(cam.s * f);
      flyTo(mx - (sx - fx()) / ns, my + (sy - fy()) / ns, ns, .6);
    }
    function fit(list, extra = 1.4, maxF = 0) {
      const xs = list.map((f) => f.x), ys = list.map((f) => f.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (!list.length) return;
      const aw = W - pe.left - pe.right, ah = H - pe.top - pe.bottom;
      const s = Math.min(aw / Math.max((x1 - x0) * extra, 300), ah / Math.max((y1 - y0) * extra, 300));
      flyTo((x0 + x1) / 2, (y0 + y1) / 2, maxF ? Math.min(Math.max(s, cam.s * 1.5), cam.s * maxF) : Math.max(s, cam.s * 1.5), .7);
    }
    function reset() { flyTo(C.vueInitiale.centre[0], C.vueInitiale.centre[1], sMin); }
    function select(f, opts = {}) {
      st.active = f.commu ? null : f.id; st.activeC = f.commu ? f.x + ':' + f.y : null;
      if (opts.fly) flyTo(f.x, f.y, Math.max(cam.s, opts.s || .3)); else render(true);
      o.onSelect && o.onSelect(f, opts);
    }

    // ---------- gestes ----------
    let moved = false, armed = false, wheeling = false, stopped = false;
    const pts = new Map(); let start = null, pinch = null, vel = { x: 0, y: 0, t: 0, px: 0, py: 0 };
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return; stage._r = null; if (e.isPrimary && pts.size) oublier(false);
      if (stop()) stopped = true; armed = true; moved = false;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, id: e.pointerId }; vel = { x: 0, y: 0, t: performance.now(), px: e.clientX, py: e.clientY }; }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], r = stage.getBoundingClientRect();
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, m: toWorld((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top) }; moved = true; vel = { x: 0, y: 0, t: 0, px: 0, py: 0 }; for (const id of pts.keys()) try { stage.setPointerCapture(id); } catch (err) { /* */ }
      }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = stage._r || (stage._r = stage.getBoundingClientRect());
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()];
        cam.s = borne(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
        const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
        cam.x = pinch.m[0] - (mx - fx()) / cam.s; cam.y = pinch.m[1] + (my - fy()) / cam.s; req();
      } else if (start && e.pointerId === start.id) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) > (e.pointerType === 'mouse' ? 5 : 10)) { moved = true; stage.classList.add('is-drag'); try { stage.setPointerCapture(e.pointerId); } catch (err) { /* */ } }
        if (moved) {
          cam.x = start.cx - dx / cam.s; cam.y = start.cy + dy / cam.s; req();
          const now = performance.now(), dt = Math.max(now - vel.t, 1);
          vel = vel.t ? { x: (e.clientX - vel.px) / dt, y: (e.clientY - vel.py) / dt, t: now, px: e.clientX, py: e.clientY } : { x: 0, y: 0, t: now, px: e.clientX, py: e.clientY };
        }
      }
    });
    const up = (e) => {
      const pan = pts.size === 1 && moved && start;
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (!pts.size) {
        stage.classList.remove('is-drag');
        if (pan && g && !reduce() && performance.now() - vel.t < 80) {
          const p = { t: 0 }, x0 = cam.x, y0 = cam.y, tx = -vel.x * 280 / cam.s, ty = vel.y * 280 / cam.s;
          anim++;
          tw = g.to(p, { t: 1, duration: 1, ease: 'power3.out', onUpdate: () => { cam.x = x0 + tx * p.t; cam.y = y0 + ty * p.t; render(); }, onComplete: () => { anim = 0; tw = null; render(true); } });
        } else if (moved) render(true);
        else if (stopped) setTimeout(() => render(true), 0); // après le clic éventuel sur un repère
        stopped = false;
        start = null; setTimeout(() => { moved = false; }, 0);
      } else if (pts.size === 1) { const [id, p] = [...pts.entries()][0]; start = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, id }; vel = { x: 0, y: 0, t: 0, px: p.x, py: p.y }; if (stage.hasPointerCapture(id)) render(true); }
    };
    function oublier(redessiner) { if (!pts.size) return; pts.clear(); pinch = null; start = null; moved = false; stage.classList.remove('is-drag'); if (redessiner) render(true); }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') oublier(true); }); addEventListener('pagehide', () => oublier(true));
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('click', (e) => { if (!moved && !e.target.closest('.at-dot,.at-cl,.at-c,.at-lbl')) o.onBlank && o.onBlank(); });
    stage.addEventListener('pointerleave', () => { if (!pts.size && o.wheelNeedsArm) armed = false; });
    stage.addEventListener('wheel', (e) => {
      if (o.wheelNeedsArm && !(e.ctrlKey || e.metaKey || armed)) { o.onWheelHint && o.onWheelHint(); return; }
      e.preventDefault(); stop(); wheeling = true;
      const r = stage.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
      const [mx, my] = toWorld(sx, sy);
      cam.s = borne(cam.s * Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022)));
      cam.x = mx - (sx - fx()) / cam.s; cam.y = my + (sy - fy()) / cam.s; req();
      clearTimeout(stage._wt); stage._wt = setTimeout(() => { wheeling = false; render(true); }, 160);
    }, { passive: false });
    stage.addEventListener('dblclick', (e) => { const r = stage.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, 2.2); });
    stage.addEventListener('keydown', (e) => {
      const d = 90 / cam.s, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
      if (m[e.key]) { e.preventDefault(); flyTo(cam.x + m[e.key][0], cam.y + m[e.key][1], cam.s, .45); }
      if (e.key === '+' || e.key === '=') zoomAt(fx(), fy(), 1.8);
      if (e.key === '-') zoomAt(fx(), fy(), 1 / 1.8);
    });
    // redimensionnement : dimensions et marges recalculées ENSEMBLE, en une seule étape (resize). La carte de carte.js la pilote
    // elle-même (o.redim === 'externe'), au moment où ses marges sont à jour ; avant, deux minuteries (120 ms ici, 150 ms pour
    // les marges) appliquaient les marges du paysage à l'écran portrait. Le zoom relatif (cam.s / sMin) est conservé.
    // zoom relatif mesuré par rapport à la vue d'ensemble du dernier redimensionnement (sRef) : un changement de marges
    // (fiche, clavier) qui remesure l'écran entre la rotation et ce recalcul ne fausse plus le zoom conservé (intégration 1-9, 02/01)
    let sRef = 0;
    function resize(p) {
      const k = ok(cam.s / sRef) ? cam.s / sRef : ok(cam.s / sMin) ? cam.s / sMin : 1;
      if (p) Object.assign(pad, p);
      measure(); cam.s = borne(sMin * k, sMin); sRef = sMin; render(true);
    }
    let rt; if (o.redim !== 'externe') addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => resize(), 120); });

    measure();
    cam.x = C.vueInitiale.centre[0]; cam.y = C.vueInitiale.centre[1]; cam.s = sMin; sRef = sMin;
    render(true);

    return {
      cam, render, flyTo, fit, reset, select, zoomAt,
      zoomIn: () => zoomAt(fx(), fy(), 1.8), zoomOut: () => zoomAt(fx(), fy(), 1 / 1.8),
      resize, get sMin() { return sMin; }, get sMax() { return sMax; },
      setPad(p, o) { const ax = fx(), ay = fy(); Object.assign(pad, p); measure(); if (!anim && !(o && o.fixe)) { cam.x += (fx() - ax) / cam.s; cam.y -= (fy() - ay) / cam.s; } render(true); },
      setFilter(fn) { st.filter = fn; render(true); },
      setCommu(list) { st.commu = list; render(true); },
      showCommu(on) { st.showCommu = on; render(true); },
      setCommuFilter(fn) { st.commuFilter = fn; render(true); },
      clearActive() { st.active = null; st.activeC = null; render(true); },
      markFound(set) { st.found = set; render(true); },
      setBadge(fn) { st.badge = fn; render(true); },
      spot(on) { if (!!st.spot === !!on) return; st.spot = !!on; layer.classList.toggle('has-spot', !!on); render(true); },
      feats: () => st.feats, nodes: () => nodes, layer, stage, toScreen, toWorld,
      relabel() { obsT = 0; requestAnimationFrame(place); },
      inView() {
        const [x0, y1] = toWorld(pe.left, pe.top), [x1, y0] = toWorld(W - pe.right, H - pe.bottom);
        return st.feats.filter((f) => !f.label && st.filter(f) && f.x >= x0 && f.x <= x1 && f.y >= y0 && f.y <= y1);
      },
      active: () => st.active,
      vue: () => ({ x: cam.x, y: cam.y, s: cam.s }),
      setVue(v) { stop(); Object.assign(cam, v); measure(); render(true); },
      measure() { measure(); render(true); }
    };
  }
  window.Atlas = Atlas;
})();
