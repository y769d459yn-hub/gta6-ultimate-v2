/* GTA 6 Facile — carte dans l'appli uniquement (jamais sur le site) : un repère choisi s'affiche seul.
   Le panneau propose « Lui seul », sa catégorie ou « Tout » autour du repère ; fermer rend les filtres, le centre et le zoom d'avant.
   Voisins : repères de la zone affichée (pas de rayon en mètres tant que l'échelle n'est pas validée).
   S'appuie sur window.__CARTE, exposé par la copie de carte.js propre à l'appli (scripts/app-bundle.mjs). */
(() => {
  'use strict';
  const C = window.__CARTE; if (!C) return;
  const $ = (s, r = document) => r.querySelector(s);
  const panel = $('[data-panel]'); if (!panel) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let avant = null, cur = null, mode = 'seul', R = 0;
  // zone = partie de la carte visible au moment du choix (aucune échelle en mètres validée : aucune distance affichée)
  let zone = null;
  const figer = () => { const st = $('.atp-stage').getBoundingClientRect(), tp = $('.atp-top'), y0 = tp ? Math.max(0, tp.getBoundingClientRect().bottom - st.top) : 0, y1 = panel.hidden ? st.height : Math.min(st.height, panel.getBoundingClientRect().top - st.top);
    zone = { x0: 0, x1: st.width, y0, y1: Math.max(y0 + 40, y1) }; };
  const d2 = (f, g) => (f.x - g.x) ** 2 + (f.y - g.y) ** 2;
  const voisins = (f, m) => { if (!zone) figer(); const z = zone; return C.atlas.feats().filter((x) => { if (x.label || x.commu || x.id === f.id || (m !== 'tout' && x.cat !== f.cat)) return false; const [sx, sy] = C.atlas.toScreen(x.x, x.y); return sx >= z.x0 && sx <= z.x1 && sy >= z.y0 && sy <= z.y1; }); };
  let pastille = null;
  const compter = (n) => { if (!pastille) { pastille = document.createElement('div'); pastille.className = 'ac-n'; pastille.setAttribute('role', 'status'); $('.atp-stage').after(pastille); } pastille.hidden = n == null; if (n != null) pastille.textContent = n > 1 ? `${n} repères affichés` : '1 repère affiché'; };
  function photo() { const c = C.atlas.cam; return { sel: [...C.sel], subs: JSON.stringify(C.subs), opt: { ...C.opt }, pop: C.state.pop, lq: C.state.lq, cam: { x: c.x, y: c.y, s: c.s } }; }
  function rendre() {
    if (!avant) return; const a = avant; avant = null; cur = null; mode = 'seul'; compter(null);
    C.unsolo(); C.sel.clear(); a.sel.forEach((k) => C.sel.add(k)); Object.keys(C.subs).forEach((k) => delete C.subs[k]); Object.assign(C.subs, JSON.parse(a.subs));
    Object.assign(C.opt, a.opt); C.state.pop = a.pop; C.state.lq = a.lq; C.comptes(); C.applyFilter();
    C.atlas.flyTo(a.cam.x, a.cam.y, a.cam.s, 0.45);
  }
  function appliquer() {
    const f = cur; if (!f) return;
    if (mode === 'seul') { C.solo(f); compter(1); }
    else {
      const L = voisins(f, mode), ids = new Set(L.map((x) => x.id)); C.state.solo = ''; const b = $('[data-solo]'); if (b) b.hidden = true;
      C.atlas.setFilter((x) => x.id === f.id || ids.has(x.id)); compter(L.length + 1);
    }
    bloc();
  }
  function bloc() {
    const f = cur, z = $('.pn-c', panel); if (!f || !z) return;
    let b = $('.ac-b', z); if (!b) { b = document.createElement('section'); b.className = 'ac-b'; b.setAttribute('aria-label', 'Autour de ce repère'); z.prepend(b); }
    const nomCat = (C.cats[f.cat] || {}).nom || 'Catégorie', L = mode === 'seul' ? [] : voisins(f, mode).sort((p, q) => d2(p, f) - d2(q, f)).slice(0, 8);
    b.innerHTML = `<div class="ac-h"><b>Autour de ce repère</b><small>zone affichée</small></div>
      <div class="ac-seg" role="radiogroup" aria-label="Repères affichés">${[['seul', 'Lui seul'], ['cat', esc(nomCat)], ['tout', 'Tout']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${mode === v}" data-acm="${v}">${l}</button>`).join('')}</div>
      ${L.length ? `<ul class="ac-v">${L.map((x) => `<li><button type="button" data-acv="${esc(x.id)}">${esc(x.nom)}<small>${esc((C.cats[x.cat] || {}).nom || '')}</small></button></li>`).join('')}</ul>` : mode === 'seul' ? '' : '<p class="ac-0">Aucun autre repère dans la zone affichée. Dézoome puis choisis à nouveau.</p>'}
      <button type="button" class="ac-f" data-acf>Choisir les catégories</button>`;
    b.querySelectorAll('[data-acm]').forEach((x) => x.addEventListener('click', () => { if (mode === 'seul') figer(); mode = x.dataset.acm; appliquer(); }));
    b.querySelectorAll('[data-acv]').forEach((x) => x.addEventListener('click', () => { const g = C.atlas.feats().find((y) => y.id === x.dataset.acv); if (g) C.atlas.select(g, { fly: true, s: Math.max(C.atlas.cam.s, 0.45) }); }));
    $('[data-acf]', b).addEventListener('click', () => { const fb = $('[data-filtres]'); rendre(); C.closePanel(); if (fb) fb.click(); });
  }
  window.__CARTE_SEL = (f) => {
    if (!f || f.commu || f.label) return;
    if (!avant) avant = photo(); // vue d'avant le premier repère choisi : rendue à la fermeture
    cur = f; mode = 'seul'; zone = null; appliquer();
  };
  new MutationObserver(() => { if (panel.hidden) rendre(); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
})();
