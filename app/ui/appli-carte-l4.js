/* GTA 6 Facile — carte de l'appli, lot 4 : un seul panneau commun pour Filtres (02), Recherche (03), Mes repères (04),
   Ma progression (05) et Prochain à trouver (06), plus la barre « Filtres · À trouver · Favoris » (01).
   Aucune donnée ni logique en double : la recherche, les filtres (sel, subs, opt), la progression (trouves, objetsCol) et les
   favoris sont ceux de carte.js (window.__CARTE, exposé par scripts/app-bundle.mjs) ; ce fichier ne fait que les présenter.
   Données personnelles : rien n'est envoyé au serveur ; les « Récents » restent sur l'appareil, séparés par compte et invité. */
(() => {
  'use strict';
  const C = window.__CARTE; if (!C || !C.search) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LG = window.LG || {}, ic = (n) => (LG.ic ? LG.ic(n) : ''), nrm = (x) => (LG.norm ? LG.norm(x) : String(x).toLowerCase());
  const fmt = (n) => Number(n).toLocaleString('fr-FR'), pl = (n, s, p) => `${fmt(n)} ${n > 1 ? (p || s + 's') : s}`;
  const page = $('[data-atlas-page]'), panel = $('[data-panel]'); if (!page || !panel) return;
  const SV = (p, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>', chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    sl: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>', map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', dot: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
  };
  const ANNONCE = document.createElement('p'); ANNONCE.className = 'sr-only'; ANNONCE.setAttribute('aria-live', 'polite'); page.append(ANNONCE);
  const dire = (t) => { ANNONCE.textContent = ''; setTimeout(() => { ANNONCE.textContent = t; }, 30); };

  // ===== familles de présentation (02) : regroupent les catégories du dépôt, sans renommer aucun identifiant =====
  // couleur de la famille = celle de sa première catégorie (une catégorie garde la même couleur sur tous les écrans)
  const FAM = [
    { id: 'vehicules', nom: 'Véhicules', cats: ['vehicules'] },
    { id: 'argent', nom: 'Argent et braquages', cats: ['argent'] },
    { id: 'armes', nom: 'Armes', cats: ['armes'] },
    { id: 'collection', nom: 'Collections', cats: ['collection'] },
    { id: 'missions', nom: 'Missions et activités', cats: ['missions', 'activites'] },
    { id: 'secrets', nom: 'Secrets', cats: ['secrets'] },
    { id: 'commerces', nom: 'Commerces et services', cats: ['commerces', 'services'] },
    { id: 'proprietes', nom: 'Propriétés et garages', cats: ['proprietes'] },
  ];
  const cats = () => C.cats || {};
  const coulC = (k) => (cats()[k] || {}).color || '#12EBD0';
  // repères comptables : jamais les étiquettes de région, ni les doublons masqués, ni les lieux de la communauté
  const reels = () => C.atlas.feats().filter((f) => !f.label && !f.dbl && !f.commu);
  // options (sauf le secteur et « À trouver ») appliquées comme sur la carte ; le brouillon fournit secteur et « À trouver »
  const avecOpt = (sect, cacheT, fn) => { const o = { sect: C.opt.sect, cacheT: C.opt.cacheT }; C.opt.sect = sect; C.opt.cacheT = cacheT; try { return fn(); } finally { Object.assign(C.opt, o); } };
  const secteurs = () => { const m = {}; reels().forEach((f) => { const s = C.secteur(f); if (s) m[s] = (m[s] || 0) + 1; }); return Object.keys(m).filter((s) => m[s] >= 3).sort((a, b) => a.localeCompare(b, 'fr')).map((s) => [s, m[s]]); };
  // secteur affiché : vérifié (zone de la donnée) ; sinon le secteur estimé des indices (lot 3), toujours annoncé comme tel
  const secteurTxt = (f) => { const s = C.secteur(f); if (s) return s; const m = /secteur estimé\s*:?\s*([^,.;]+)/i.exec(C.indice ? C.indice(f) : ''); return m ? `Secteur estimé : ${m[1].trim()}` : ''; };
  const cache = (f) => f.cat === 'secrets' && !!C.opt.spoil; // anti-spoiler : nom générique partout (suggestions, annonces, favoris)
  const titre = (f) => (cache(f) ? 'Secret à découvrir' : f.nom);
  const picto = (f) => `<span class="l4-pi" style="--c:${coulC(f.cat)}" aria-hidden="true">${(window.LG_PICTOS && !cache(f) && LG_PICTOS.svg(f)) || ic((cats()[f.cat] || {}).icon || 'pin')}</span>`;

  // ===== panneau commun =====
  const box = document.createElement('section'); box.className = 'l4'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'l4-t');
  box.innerHTML = '<div class="l4-pr" aria-hidden="true"><i></i></div><div class="l4-c"></div>'; document.body.append(box);
  const corps = $('.l4-c', box);
  let vue = '', retour = null, d0 = null; // vue affichée, vue précédente (« retour vers les filtres »), élément qui avait le focus
  const ouvrir = (v, html, o = {}) => {
    if (box.hidden) d0 = document.activeElement;
    vue = v; box.dataset.vue = v; corps.innerHTML = html; box.hidden = false; document.body.classList.add('l4-on'); document.body.classList.toggle('l4-haut', !!o.haut);
    if (!o.garderDefil) corps.scrollTop = 0;
    if (o.focus !== false) { const h = $('#l4-t', box); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  };
  function fermer(annuler = true) {
    if (box.hidden) return;
    if (vue === 'filtres' && annuler) brouillon = null; // fermer sans appliquer : le brouillon est abandonné
    if (vue === 'rech') portee = 'partout'; // chaque nouvelle recherche porte d'abord sur toute la carte
    box.hidden = true; vue = ''; retour = null; document.body.classList.remove('l4-on', 'l4-haut'); box.removeAttribute('data-vue');
    if (d0 && d0.isConnected && d0 !== document.body) d0.focus({ preventScroll: true }); d0 = null;
    document.body.classList.remove('acs-full'); if (window.__ACS_VOIR && panel.hidden) window.__ACS_VOIR();
    majBarre();
  }
  const tete = (t, sous, o = {}) => `<div class="l4-h">${o.retour ? `<button type="button" class="l4-i" data-l4-ret aria-label="Retour">${SV(I.back, 22)}</button>` : ''}<div class="l4-ht">${o.kick ? `<p class="l4-k" style="--c:${o.kc || '#12EBD0'}">${esc(o.kick)}</p>` : ''}<h2 id="l4-t">${esc(t)}</h2>${sous ? `<p class="l4-s">${sous}</p>` : ''}</div>${o.droite || ''}<button type="button" class="l4-i" data-l4-x aria-label="Fermer">${SV(I.x, 22)}</button></div>`;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); fermer(); } }, true);
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-l4-x]')) { fermer(); return; }
    if (e.target.closest('[data-l4-ret]') && retour) { const r = retour; retour = null; r(); }
  });
  // glisser la poignée vers le bas : fermer (même geste que la fiche)
  { let y0 = null; box.addEventListener('pointerdown', (e) => { y0 = e.target.closest('.l4-pr, .l4-h') ? e.clientY : null; });
    box.addEventListener('pointerup', (e) => { if (y0 != null && e.clientY - y0 > 60) fermer(); y0 = null; });
    ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => box.addEventListener(ev, (e) => e.stopPropagation(), { passive: true })); }
  // geste ou bouton « retour » d'Android : ferme d'abord le panneau
  addEventListener('popstate', () => { if (!box.hidden) fermer(); });

  // ===== 01 : barre « Filtres · À trouver · Favoris », puis les catégories actives (retirables) =====
  const top = $('.atp-top'), row = document.createElement('div'); row.className = 'l4-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Filtres et raccourcis');
  if (top) { const r0 = $('.atp-row', top); (r0 || top).before(row); }
  function majBarre() {
    const actives = C.state.vide || C.state.solo ? [] : [...C.sel], toutes = actives.length === Object.keys(cats()).length;
    const n = (toutes ? 0 : actives.length) + Object.values(C.subs).filter((s) => s && s.size).length + (C.opt.sect ? 1 : 0);
    const chips = toutes ? '' : actives.map((k) => `<button type="button" class="l4-chip l4-chip--c" data-l4-cx="${k}" style="--c:${coulC(k)}" aria-label="Retirer le filtre ${esc((cats()[k] || {}).court || k)}">${ic((cats()[k] || {}).icon)}<span>${esc((cats()[k] || {}).court || k)}</span>${SV(I.x, 14)}</button>`).join('');
    const temp = tmp ? `<button type="button" class="l4-chip l4-chip--t" data-l4-fin style="--c:#ff2d87">${SV(I.heart, 16)}<span>Mes favoris · Terminer</span>${SV(I.x, 14)}</button>` : '';
    row.innerHTML = `<button type="button" class="l4-chip l4-chip--f" data-l4="filtres" aria-haspopup="dialog">${SV(I.sl, 18)}<span>Filtres${n ? ` (${n})` : ''}</span></button>${temp}${chips}
      <button type="button" class="l4-chip l4-chip--atr" data-l4="atr" aria-pressed="${!!C.opt.cacheT}" title="Masque les objets déjà trouvés ; les lieux sans suivi restent affichés"><i aria-hidden="true"></i><span>À trouver</span></button>
      <button type="button" class="l4-chip" data-l4="favs" aria-haspopup="dialog">${SV(I.heart, 17)}<span>Favoris</span></button>`;
    row.scrollLeft = 0;
  }
  row.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l4 === 'filtres') return ouvrirFiltres();
    if (b.dataset.l4 === 'favs') return ouvrirReperes('favs');
    if (b.dataset.l4 === 'atr') { C.opt.cacheT = !C.opt.cacheT; C.comptes(); C.applyFilter(); majBarre(); dire(C.opt.cacheT ? 'À trouver activé : les objets déjà trouvés sont masqués' : 'À trouver désactivé : les objets trouvés sont de nouveau affichés'); return; }
    if (b.hasAttribute('data-l4-fin')) return finFavoris();
    if (b.dataset.l4Cx) { const k = b.dataset.l4Cx; C.unsolo(); C.state.pop = ''; C.sel.delete(k); delete C.subs[k]; C.state.vide = !C.sel.size; C.applyFilter(); majBarre(); }
  });
  // bas de carte : « Voir la liste » (zone et filtres conservés) et « Mes repères »
  const bas = document.createElement('div'); bas.className = 'l4-bas'; bas.setAttribute('role', 'group'); bas.setAttribute('aria-label', 'Liste et repères');
  bas.innerHTML = `<button type="button" class="l4-bb" data-l4b="liste">${SV(I.list, 20)}<span>Voir la liste</span><small data-l4-nv></small></button><button type="button" class="l4-bb" data-l4b="reperes" aria-haspopup="dialog">${SV(I.mark, 20)}<span>Mes repères</span></button>`;
  page.append(bas);
  bas.addEventListener('click', (e) => { const b = e.target.closest('[data-l4b]'); if (!b) return; if (b.dataset.l4b === 'reperes') return ouvrirReperes('favs'); const l = $('[data-list]'); if (l) l.click(); });
  // nombre de repères de la zone visible (celui du bouton « Liste » du site, tenu à jour par carte.js)
  const nv = $('[data-n="vue"]'); if (nv) new MutationObserver(() => { const t = $('[data-l4-nv]', bas); if (t) t.textContent = nv.textContent; }).observe(nv, { childList: true, characterData: true, subtree: true });

  // ===== 02 : filtres en brouillon, appliqués en une fois =====
  let brouillon = null;
  const copie = () => ({ sel: new Set(C.state.vide ? [] : C.sel), subs: Object.fromEntries(Object.entries(C.subs).filter(([, s]) => s && s.size).map(([k, s]) => [k, new Set(s)])), sect: C.opt.sect || '', cacheT: !!C.opt.cacheT, ouv: new Set() });
  const defaut = () => ({ sel: new Set(Object.keys(cats())), subs: {}, sect: '', cacheT: false, ouv: new Set() });
  const passeB = (f, b) => { if (!(b.sel.has(f.cat) || (f.tg || []).some((c) => b.sel.has(c)))) return false;
    const cs = [f.cat, ...(f.tg || [])].filter((c) => b.sel.has(c)); return cs.some((c) => { const s = b.subs[c]; return !s || !s.size || C.scDe(f, c).some((x) => s.has(x)); }); };
  function ouvrirFiltres(garderDefil) {
    if (!brouillon) brouillon = copie();
    const b = brouillon;
    // compteurs : région et options appliquées, indépendamment de la sélection (une famille non cochée garde son nombre)
    const base = avecOpt(b.sect, b.cacheT, () => reels().filter((f) => C.passeOpt(f)));
    const parCat = {}; base.forEach((f) => { [f.cat, ...(f.tg || [])].forEach((c) => { (parCat[c] ||= new Set()).add(f.id); }); });
    const nSub = (c, s) => base.filter((f) => C.dans(f, c) && C.scDe(f, c).includes(s)).length;
    const nFam = (F) => { const u = new Set(); F.cats.forEach((c) => (parCat[c] || new Set()).forEach((id) => u.add(id))); return u.size; };
    const total = base.filter((f) => passeB(f, b)).length; // repères uniques : un repère présent dans plusieurs catégories compte une fois
    const etat = (F) => { const on = F.cats.filter((c) => cats()[c] && b.sel.has(c)).length; return on === 0 ? 'false' : on === F.cats.filter((c) => cats()[c]).length ? 'true' : 'mixed'; };
    const lignes = FAM.filter((F) => F.cats.some((c) => cats()[c])).map((F) => {
      const c0 = cats()[F.cats[0]], ouv = b.ouv.has(F.id), e = etat(F), n = nFam(F);
      const sous = F.cats.filter((c) => cats()[c]).map((c) => { const K = cats()[c], s = b.subs[c];
        const L = (K.sous || []).map((x) => [x, nSub(c, x.id)]).filter(([, k]) => k);
        return `<div class="l4-sc" style="--c:${coulC(c)}">${F.cats.length > 1 ? `<button type="button" class="l4-cb l4-cb--cat" role="checkbox" aria-checked="${b.sel.has(c) && !(s && s.size)}" data-l4-cat="${c}"><i aria-hidden="true">${SV(I.ok, 14)}</i><span>${esc(K.court || K.nom)}</span><em>${fmt((parCat[c] || new Set()).size)}</em></button>` : ''}
          ${L.map(([x, k]) => `<button type="button" class="l4-cb" role="checkbox" aria-checked="${!!(b.sel.has(c) && s && s.has(x.id))}" data-l4-sub="${c}:${x.id}"><i aria-hidden="true">${SV(I.ok, 14)}</i><span>${esc(x.nom)}</span><em>${fmt(k)}</em></button>`).join('')}
          ${c === 'collection' ? `<div class="l4-col"><button type="button" class="l4-b2" data-l4-colmap>${SV(I.map, 18)}Afficher sur la carte</button><button type="button" class="l4-b2" data-l4-colpg>${SV(I.chart, 18)}Ma progression</button></div>` : ''}</div>`; }).join('');
      return `<li class="l4-fam${ouv ? ' is-ouv' : ''}" style="--c:${coulC(F.cats[0])}">
        <div class="l4-fl"><button type="button" class="l4-ft" role="checkbox" aria-checked="${e}" data-l4-fam="${F.id}"><span class="l4-fi">${ic(c0.icon)}</span><b>${esc(F.nom)}</b><em>${fmt(n)}</em></button>
        <button type="button" class="l4-fx" data-l4-ouv="${F.id}" aria-expanded="${ouv}" aria-label="Sous-types : ${esc(F.nom)}">${SV(I.chev, 20)}</button></div>
        <div class="l4-fs"${ouv ? '' : ' hidden'}>${sous}</div></li>`;
    }).join('');
    const S = secteurs();
    ouvrir('filtres', `${tete('Filtres', '', { retour: !!retour, droite: '<button type="button" class="l4-lnk" data-l4-raz>Réinitialiser</button>' })}
      <label class="l4-sel">${SV(I.pin, 20)}<span class="sr-only">Région ou secteur</span><select data-l4-sect><option value="">Toutes les régions</option>${S.map(([s, n]) => `<option value="${esc(s)}"${s === b.sect ? ' selected' : ''}>${esc(s)} (${fmt(n)})</option>`).join('')}</select>${SV('<path d="M6 9l6 6 6-6"/>', 20)}</label>
      <button type="button" class="l4-cb l4-cb--atr" role="checkbox" aria-checked="${b.cacheT}" data-l4-batr><i aria-hidden="true">${SV(I.ok, 14)}</i><span>À trouver : masquer les objets déjà trouvés</span></button>
      <ul class="l4-fams">${lignes}</ul>
      <div class="l4-pied"><button type="button" class="l4-p" data-l4-app ${total ? '' : 'aria-disabled="true"'}>${total ? `Afficher ${pl(total, 'repère')}` : 'Aucun repère avec ces filtres'}</button></div>`, { garderDefil, focus: !garderDefil });
  }
  box.addEventListener('click', (e) => {
    if (vue !== 'filtres' || !brouillon) return; const b = brouillon, t = e.target.closest('button'); if (!t) return;
    const redess = () => { const y = corps.scrollTop; ouvrirFiltres(true); corps.scrollTop = y; };
    if (t.dataset.l4Ouv) { const k = t.dataset.l4Ouv; b.ouv.has(k) ? b.ouv.delete(k) : b.ouv.add(k); return redess(); }
    if (t.dataset.l4Fam) { const F = FAM.find((x) => x.id === t.dataset.l4Fam), L = F.cats.filter((c) => cats()[c]), tout = L.every((c) => b.sel.has(c) && !(b.subs[c] && b.subs[c].size));
      L.forEach((c) => { delete b.subs[c]; tout ? b.sel.delete(c) : b.sel.add(c); }); return redess(); }
    if (t.dataset.l4Cat) { const c = t.dataset.l4Cat, on = b.sel.has(c) && !(b.subs[c] && b.subs[c].size); delete b.subs[c]; on ? b.sel.delete(c) : b.sel.add(c); return redess(); }
    if (t.dataset.l4Sub) { const [c, s] = t.dataset.l4Sub.split(':'); if (!b.sel.has(c)) { b.sel.add(c); b.subs[c] = new Set(); } const S = (b.subs[c] ||= new Set()); S.has(s) ? S.delete(s) : S.add(s); if (!S.size) delete b.subs[c]; return redess(); }
    if (t.hasAttribute('data-l4-batr')) { b.cacheT = !b.cacheT; return redess(); }
    if (t.hasAttribute('data-l4-raz')) { const o = b.ouv; brouillon = defaut(); brouillon.ouv = o; dire('Filtres par défaut rétablis : touche Afficher pour les appliquer'); return redess(); }
    if (t.hasAttribute('data-l4-colmap')) { brouillon = { ...defaut(), sel: new Set(['collection']), sect: b.sect, cacheT: b.cacheT }; return appliquer(); }
    if (t.hasAttribute('data-l4-colpg')) { const keep = b; retour = () => { brouillon = keep; ouvrirFiltres(); }; return ouvrirProgression({ sect: b.sect }); }
    if (t.hasAttribute('data-l4-app') && t.getAttribute('aria-disabled') !== 'true') appliquer();
  });
  box.addEventListener('change', (e) => { if (e.target.matches('[data-l4-sect]') && brouillon) { brouillon.sect = e.target.value; ouvrirFiltres(true); } });
  // appliquer en une fois : seuls les filtres changent (favoris, repères personnels et progression ne sont jamais touchés)
  function appliquer() {
    const b = brouillon; brouillon = null; if (!b) return;
    C.unsolo(); C.state.pop = ''; C.state.lq = '';
    C.sel.clear(); b.sel.forEach((c) => cats()[c] && C.sel.add(c)); Object.keys(C.subs).forEach((k) => delete C.subs[k]);
    Object.entries(b.subs).forEach(([k, s]) => { if (s.size && C.sel.has(k)) C.subs[k] = new Set(s); });
    C.opt.sect = b.sect; C.opt.cacheT = b.cacheT; C.state.vide = !C.sel.size;
    C.comptes(); C.applyFilter(); fermer(false); if (C.sel.size) C.fitResults();
    dire(`${pl(C.resultats().length, 'repère affiché', 'repères affichés')}`);
  }

  // ===== 03 : recherche transversale (la recherche de carte.js, présentée avec sa portée) =====
  const input = $('#atp-q'), sugg = $('#atp-sugg');
  let portee = 'partout', tq = 0, mesure = 0;
  const admis = (f) => !f.dbl && !f.commu && !f.label && (C.opt.nonconf || C.statutDe(f) !== 'nonverif'); // jamais un repère écarté pour manque de fiabilité
  // classement : titre exact, puis début du titre, puis l'ordre de carte.js (alias, synonymes, lieux, fautes raisonnables)
  const classer = (q, L) => { const n = nrm(q); return L.map((r, i) => { const t = r.f ? nrm(r.f.nom) : ''; return [r, (t === n ? 100 : t.startsWith(n) ? 40 : 0) + (r.s || 0) - i * 1e-3]; }).sort((a, b) => b[1] - a[1]).map((x) => x[0]); };
  function chercher() {
    const q = input.value.trim(); if (!q) { if (vue === 'rech') fermer(); return; }
    // « kz59 », « h4t » : lettres et chiffres collés séparés si la saisie telle quelle ne donne aucun repère
    const t0 = performance.now(); let R = C.search(q, 1500); if (!R.some((r) => r.f) && /[a-z]\d|\d[a-z]/i.test(q)) { const R2 = C.search(q.replace(/([a-z])(\d)/gi, '$1 $2').replace(/(\d)([a-z])/gi, '$1 $2'), 1500); if (R2.some((r) => r.f)) R = R2; } mesure = performance.now() - t0;
    const F = classer(q, R.filter((r) => r.f && admis(r.f))).map((r) => r.f), K = R.filter((r) => (r.cat || (r.pop && cats()[r.pop.cat])) && !r.f).map((r) => (r.pop ? { cat: cats()[r.pop.cat], sub: (cats()[r.pop.cat].sous || []).find((x) => (r.pop.sc || []).length === 1 && x.id === r.pop.sc[0]), nom: r.pop.nom } : r)).filter((r, i, A) => A.findIndex((x) => x.cat.id === r.cat.id && (x.sub || {}).id === (r.sub || {}).id) === i).slice(0, 3);
    const actifs = !C.state.vide && !C.state.solo && C.sel.size < Object.keys(cats()).length;
    const dansF = (f) => C.passe(f), hors = F.filter((f) => !dansF(f)), dedans = F.filter(dansF);
    const L = portee === 'filtres' ? dedans : F;
    const nomF = actifs ? [...C.sel].map((k) => (cats()[k] || {}).court || k).join(', ') : '';
    const ligne = (f) => `<li><button type="button" class="l4-r" data-l4-go="${esc(f.id)}">${picto(f)}<span class="l4-rt"><b>${esc(titre(f))}</b><small>${esc([cache(f) ? (cats()[f.cat] || {}).court : C.sousNom(f), secteurTxt(f)].filter(Boolean).join(' · '))}</small></span>${SV(I.chev, 18)}</button></li>`;
    const grp = (titreG, A) => (A.length ? `${titreG ? `<p class="l4-gt">${esc(titreG)}</p>` : ''}<ul class="l4-l">${A.slice(0, 60).map(ligne).join('')}</ul>` : '');
    const corpsR = L.length
      // groupes dans l'ordre de pertinence : le meilleur résultat d'abord, qu'il soit dans le filtre ou hors filtre
      ? (portee === 'partout' && actifs ? (F[0] && !dansF(F[0]) ? grp(`Hors du filtre ${nomF}`, hors) + grp('Dans tes filtres', dedans) : grp('', dedans) + grp(`Hors du filtre ${nomF}`, hors)) : grp('', L))
      : portee === 'filtres' && F.length ? `<div class="l4-vide"><p>Aucun résultat dans tes filtres (${esc(nomF)}).</p><button type="button" class="l4-p" data-l4-part>Chercher partout (${pl(F.length, 'résultat')})</button></div>`
        : `<div class="l4-vide"><p>Aucun repère ne correspond à « ${esc(q)} ».</p><p class="l4-s">Vérifie l’orthographe ou essaie un autre nom, un quartier ou un type d’objet.</p></div>`;
    const cat = K.length ? `<div class="l4-kc">${K.map((r) => `<button type="button" class="l4-chip" data-l4-kc="${r.cat.id}${r.sub ? ':' + r.sub.id : ''}" style="--c:${coulC(r.cat.id)}">${ic(r.cat.icon)}<span>${esc(r.nom || (r.sub ? r.sub.nom : r.cat.court || r.cat.nom))}</span></button>`).join('')}</div>` : '';
    ouvrir('rech', `${tete('Résultats', `Résultats pour « ${esc(q)} » · ${pl(L.length, 'repère')}`)}
      <div class="l4-seg" role="radiogroup" aria-label="Portée de la recherche"><button type="button" role="radio" aria-checked="${portee === 'partout'}" data-l4-port="partout">Partout</button><button type="button" role="radio" aria-checked="${portee === 'filtres'}" data-l4-port="filtres"${actifs ? '' : ' disabled'}>Mes filtres</button></div>
      ${cat}${corpsR}`, { haut: true, focus: false });
    box.dataset.ms = mesure.toFixed(1);
    dire(L.length ? `${pl(L.length, 'résultat')}${portee === 'partout' && actifs && hors.length ? `, dont ${hors.length} hors de tes filtres` : ''}` : 'Aucun résultat');
  }
  if (input) {
    // une seule recherche : la liste déroulante du site (masquée dans l'appli) n'est plus calculée en double pendant la saisie
    input.addEventListener('input', (e) => { clearTimeout(tq); const v = input.value.trim(); if (v) { e.stopImmediatePropagation(); const x = $('[data-q-x]'); if (x) x.hidden = false; tq = setTimeout(chercher, 110); } else tq = setTimeout(chercher, 0); }, true);
    input.addEventListener('focus', () => { if (input.value.trim()) chercher(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(tq); chercher(); const p = $('[data-l4-go]', box); if (p) p.focus(); } }, true);
    const qx = $('[data-q-x]'); if (qx) qx.addEventListener('click', () => { if (vue === 'rech') fermer(); });
  }
  if (sugg) new MutationObserver(() => { if (!sugg.hidden) sugg.hidden = true; }).observe(sugg, { attributes: true, attributeFilter: ['hidden'] }); // une seule présentation des résultats
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l4Port) { portee = t.dataset.l4Port; chercher(); return; }
    if (t.hasAttribute('data-l4-part')) { portee = 'partout'; chercher(); return; }
    if (t.dataset.l4Kc) { const [c, s] = t.dataset.l4Kc.split(':'); brouillon = { ...defaut(), sel: new Set([c]), subs: s ? { [c]: new Set([s]) } : {}, sect: C.opt.sect, cacheT: C.opt.cacheT }; if (input) { input.value = ''; const qx = $('[data-q-x]'); if (qx) qx.hidden = true; } appliquer(); return; }
    if (t.dataset.l4Go) { const f = C.atlas.feats().find((x) => x.id === t.dataset.l4Go); if (f) ouvrirRepere(f); }
  });
  // ouvrir un repère : dans le filtre, il s'ouvre normalement ; hors filtre, il est isolé le temps de la fiche,
  // puis la fermeture rend exactement la vue, les filtres et le zoom d'avant (mécanisme de appli-carte.js)
  function ouvrirRepere(f) {
    fermer(false); if (input) input.blur();
    if (window.__ACS_AVANT) window.__ACS_AVANT();
    if (!C.passe(f)) { C.solo(f); }
    C.atlas.select(f, { fly: true, s: Math.max(C.atlas.cam.s, 0.45) });
  }

  // ===== 04 : mes repères (Favoris, Récents, Personnels) =====
  const uid = () => { try { return localStorage.getItem('lg:sb-uid') || 'invite'; } catch (e) { return 'invite'; } };
  const KREC = () => 'gf:carte-recents:' + uid();
  const lireRec = () => { try { const L = JSON.parse(localStorage.getItem(KREC()) || '[]'); return Array.isArray(L) ? L.filter((x) => typeof x === 'string') : []; } catch (e) { return []; } };
  const noterRec = (f) => { if (!f || !f.id || f.label || f.commu) return; try { localStorage.setItem(KREC(), JSON.stringify([f.id, ...lireRec().filter((x) => x !== f.id)].slice(0, 20))); } catch (e) { /* stockage plein : sans effet sur la carte */ } };
  { const s0 = window.__CARTE_SEL; window.__CARTE_SEL = (f, o) => { noterRec(f); if (s0) return s0(f, o); }; } // seulement les fiches ouvertes
  const lirePerso = () => { try { const L = JSON.parse(localStorage.getItem('gf:reperes') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  const favObj = (f) => { const c = coulC(f.cat); return f.vs ? { id: f.vs, type: 'vehicule', t: f.vn || f.nom, u: f.url, i: f.icon, c } : { id: f.cat === 'vehicules' ? f.id.replace(/^v-/, '') : f.id, type: f.cat === 'vehicules' ? 'vehicule' : 'lieu', t: f.nom, u: f.cat === 'vehicules' && f.url ? f.url : `carte/?focus=${f.id}`, i: f.icon, c }; };
  let onglet = 'favs', retires = new Set();
  function ouvrirReperes(o) {
    if (o && o !== onglet) retires = new Set(); if (o) onglet = o;
    C.lireFavs && C.lireFavs();
    const parId = new Map(reels().map((f) => [f.id, f]));
    const favs = onglet === 'favs' ? reels().filter((f) => C.estFav(f) || retires.has(f.id)) : [];
    const rec = onglet === 'recents' ? lireRec().map((id) => parId.get(id)).filter(Boolean) : [];
    const per = onglet === 'perso' ? lirePerso() : [];
    const ligne = (f, coeur) => `<li class="l4-li"><button type="button" class="l4-r" data-l4-go="${esc(f.id)}">${picto(f)}<span class="l4-rt"><b>${esc(titre(f))}</b><small>${esc([(cats()[f.cat] || {}).court, secteurTxt(f)].filter(Boolean).join(' · '))}</small></span></button>${coeur ? `<button type="button" class="l4-i l4-coeur" data-l4-fav="${esc(f.id)}" aria-pressed="${C.estFav(f)}" aria-label="${C.estFav(f) ? 'Retirer des favoris' : 'Remettre dans les favoris'} : ${esc(titre(f))}">${SV(I.heart, 24)}</button>` : ''}</li>`;
    const vide = (t) => `<div class="l4-vide"><p>${t}</p><button type="button" class="l4-p l4-p--2" data-l4-x>${SV(I.map, 18)}Retour à la carte</button></div>`;
    let c = '';
    if (onglet === 'favs') c = favs.length ? `<ul class="l4-l">${favs.map((f) => ligne(f, true)).join('')}</ul><div class="l4-pied"><button type="button" class="l4-p" data-l4-favmap>Afficher mes favoris</button></div>` : vide('Aucun favori sur la carte pour l’instant. Touche le cœur d’une fiche pour l’ajouter ici.');
    if (onglet === 'recents') c = rec.length ? `<ul class="l4-l">${rec.map((f) => ligne(f, false)).join('')}</ul><div class="l4-pied"><button type="button" class="l4-p l4-p--2" data-l4-recraz>Effacer les récents</button></div>` : vide('Aucune fiche ouverte récemment. Les 20 dernières fiches ouvertes apparaîtront ici, sur cet appareil seulement.');
    if (onglet === 'perso') c = per.length ? `<ul class="l4-l">${per.map((r) => `<li class="l4-li"><button type="button" class="l4-r" data-l4-rp="${esc(r.id)}"><span class="l4-pi" style="--c:#12EBD0" aria-hidden="true">${SV(I.pin, 20)}</span><span class="l4-rt"><b>${esc(r.n)}</b><small>Repère personnel</small></span></button></li>`).join('')}</ul>` : vide('Aucun repère personnel. Touche « Mon repère » sur la carte, puis l’endroit voulu, pour en créer un.');
    ouvrir('reperes', `${tete('Mes repères', '')}
      <div class="l4-tabs" role="tablist" aria-label="Mes repères">${[['favs', 'Favoris'], ['recents', 'Récents'], ['perso', 'Personnels']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${onglet === k}" data-l4-tab="${k}">${l}</button>`).join('')}</div>
      <div role="tabpanel">${c}</div>`, { garderDefil: !o, focus: !!o });
  }
  box.addEventListener('click', (e) => {
    if (vue !== 'reperes') return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l4Tab) { retires = new Set(); onglet = t.dataset.l4Tab; ouvrirReperes(); const b = $(`[data-l4-tab="${onglet}"]`, box); if (b) b.focus(); return; }
    if (t.dataset.l4Fav) { const f = reels().find((x) => x.id === t.dataset.l4Fav); if (!f || !LG.toggleFav) return; const o = favObj(f), avant = C.estFav(f);
      LG.toggleFav(o); C.lireFavs(); retires.add(f.id); ouvrirReperes(); const b = $(`[data-l4-fav="${CSS.escape(f.id)}"]`, box); if (b) b.focus();
      if (C.snack) C.snack(avant ? 'Retiré des favoris' : 'Remis dans les favoris', () => { LG.toggleFav(o); C.lireFavs(); if (vue === 'reperes') ouvrirReperes(); }); return; }
    if (t.dataset.l4Rp) { const r = lirePerso().find((x) => x.id === t.dataset.l4Rp); if (r) { fermer(false); C.atlas.flyTo(r.x, r.y, Math.max(C.atlas.cam.s, 0.6), 0.6); } return; }
    if (t.hasAttribute('data-l4-recraz')) { try { localStorage.removeItem(KREC()); } catch (err) { /* */ } ouvrirReperes(); dire('Récents effacés. Tes favoris et ta progression sont intacts.'); return; }
    if (t.hasAttribute('data-l4-favmap')) montrerFavoris();
  });
  // « Afficher mes favoris » : groupe temporaire, sans changer les filtres ; « Terminer » rend la vue d'avant
  let tmp = null;
  function montrerFavoris() {
    const L = reels().filter((f) => C.estFav(f)); if (!L.length) return;
    fermer(false); const c = C.atlas.cam; tmp = { cam: { x: c.x, y: c.y, s: c.s } };
    C.atlas.setFilter((f) => !f.label && C.estFav(f)); C.atlas.fit(L, 1.2); majBarre(); dire(`${pl(L.length, 'favori')} affiché${L.length > 1 ? 's' : ''}`);
  }
  function finFavoris() { if (!tmp) return; const a = tmp; tmp = null; C.applyFilter(); C.atlas.flyTo(a.cam.x, a.cam.y, a.cam.s, 0.45); majBarre(); }

  // ===== 05 : ma progression (série × secteur) avec la logique de comptage des collections de carte.js =====
  const SERIE = (s) => reels().filter((f) => C.dans(f, 'collection') && C.scDe(f, 'collection').includes(s));
  const series = () => ((cats().collection || {}).sous || []).map((s) => [s, C.objetsCol(SERIE(s.id))]).filter(([, o]) => o.t > 0);
  let pgS = '', pgZ = '';
  function ouvrirProgression(o = {}) {
    const S = series(); if (!S.length) return;
    if (o.serie) pgS = o.serie; if (!S.some(([s]) => s.id === pgS)) pgS = S[0][0].id; if ('sect' in o) pgZ = o.sect || '';
    const nomS = S.find(([s]) => s.id === pgS)[0].nom, L = SERIE(pgS), Lz = pgZ ? L.filter((f) => C.secteur(f) === pgZ) : L, G = C.objetsCol(Lz);
    const p = G.t ? Math.round((G.n / G.t) * 1000) / 10 : 0, reste = G.t - G.n;
    // répartition : chaque secteur calculé sur ses propres repères ; le total global est calculé une seule fois sur l'ensemble
    const parZ = {}; L.forEach((f) => { const z = C.secteur(f) || ''; (parZ[z] ||= []).push(f); });
    const Z = Object.entries(parZ).map(([z, A]) => [z, C.objetsCol(A)]).filter(([, g]) => g.t).sort((a, b) => b[1].t - a[1].t || a[0].localeCompare(b[0], 'fr'));
    const zones = [...new Set(L.map((f) => C.secteur(f)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
    const bar = (n, t) => `<span class="l4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}" aria-label="${n} sur ${t}"><i style="width:${t ? (n / t) * 100 : 0}%"></i></span>`;
    const etat = !G.t ? 'Aucun objet de cette série n’est situé dans ce secteur.' : !reste ? 'Série complète dans cette sélection. Bravo !' : `${pl(reste, 'objet restant', 'objets restants')}`;
    ouvrir('pg', `${tete('Ma progression', esc(nomS), { retour: !!retour })}
      <div class="l4-2s"><label class="l4-sel">${SV(I.list, 20)}<span class="sr-only">Série</span><select data-l4-pgs>${S.map(([s, g]) => `<option value="${esc(s.id)}"${s.id === pgS ? ' selected' : ''}>${esc(s.nom)} (${g.n}/${g.t})</option>`).join('')}</select>${SV('<path d="M6 9l6 6 6-6"/>', 20)}</label>
      <label class="l4-sel">${SV(I.map, 20)}<span class="sr-only">Région ou secteur</span><select data-l4-pgz><option value="">Toutes les régions</option>${zones.map((z) => `<option value="${esc(z)}"${z === pgZ ? ' selected' : ''}>${esc(z)}</option>`).join('')}</select>${SV('<path d="M6 9l6 6 6-6"/>', 20)}</label></div>
      <div class="l4-pgg"><p><b>${fmt(G.n)} / ${fmt(G.t)}</b><b>${String(p).replace('.', ',')} %</b></p>${bar(G.n, G.t)}<small>${etat}${G.e !== G.t ? ` · ${pl(G.e, 'emplacement')} sur la carte (un objet à plusieurs emplacements possibles compte une fois)` : ''}</small></div>
      ${!pgZ && Z.length > 1 ? `<p class="l4-gt">Par région</p><ul class="l4-l">${Z.map(([z, g]) => `<li><button type="button" class="l4-r l4-rz" data-l4-z="${esc(z)}"><span class="l4-rt"><b>${esc(z || 'Sans secteur connu')}</b><small>${g.n} / ${g.t}${g.n === g.t ? ' · complet' : ''}</small>${bar(g.n, g.t)}</span>${SV(I.chev, 18)}</button></li>`).join('')}</ul>` : ''}
      <div class="l4-pied">${reste > 0 ? `<button type="button" class="l4-p" data-l4-voir>${reste === 1 ? 'Voir l’objet restant' : `Voir les ${fmt(reste)} restants`}</button>` : ''}</div>`, { garderDefil: !!o.garder });
  }
  box.addEventListener('change', (e) => { if (vue !== 'pg') return; if (e.target.matches('[data-l4-pgs]')) { pgS = e.target.value; ouvrirProgression({ garder: true }); } if (e.target.matches('[data-l4-pgz]')) { pgZ = e.target.value; ouvrirProgression({ garder: true }); } });
  box.addEventListener('click', (e) => {
    if (vue !== 'pg') return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l4Z != null && t.dataset.l4Z !== '') { pgZ = t.dataset.l4Z; ouvrirProgression(); return; }
    if (t.hasAttribute('data-l4-voir')) { brouillon = { ...defaut(), sel: new Set(['collection']), subs: { collection: new Set([pgS]) }, sect: pgZ, cacheT: true }; appliquer(); }
  });

  // ===== 06 : prochain à trouver (même série, à vol d'oiseau, secteur choisi respecté) =====
  let px = null; // { serie, ref, vus:Set, cur }
  const serieDe = (f) => (C.scDe(f, 'collection') || [])[0] || '';
  function candidats() {
    const T = C.trouves, L = SERIE(px.serie).filter((f) => !f.hv && !f.cx && (!C.opt.sect || C.secteur(f) === C.opt.sect));
    const pris = new Set(L.filter((f) => f.cg && T.has(f.id)).map((f) => f.cg)), r = px.ref;
    return L.filter((f) => !T.has(f.id) && !(f.cg && pris.has(f.cg)) && !px.vus.has(f.id)).sort((a, b) => ((a.x - r.x) ** 2 + (a.y - r.y) ** 2) - ((b.x - r.x) ** 2 + (b.y - r.y) ** 2));
  }
  function ouvrirProchain(f, o = {}) {
    if (f) px = { serie: serieDe(f), ref: f, vus: new Set([f.id]), cur: null, fait: null };
    if (!px || !px.serie) return;
    const S = ((cats().collection || {}).sous || []).find((s) => s.id === px.serie) || { nom: 'Collection' }, G = C.objetsCol(SERIE(px.serie)), L = candidats();
    if (!o.garder || !px.cur) px.cur = L[0] || null;
    const g = px.cur, bar = `<span class="l4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${G.t}" aria-valuenow="${G.n}" aria-label="Progression de la série"><i style="width:${G.t ? (G.n / G.t) * 100 : 0}%"></i></span>`;
    if (!g) { ouvrir('nx', `${tete(G.n >= G.t ? 'Série terminée' : 'Plus de suggestion', '', { kick: S.nom, kc: coulC('collection') })}<div class="l4-pgg"><p><b>Dans la série</b><b>${G.n} / ${G.t}</b></p>${bar}<small>${G.n >= G.t ? 'Tu as trouvé tous les objets de cette série.' : C.opt.sect ? `Aucun autre objet à trouver dans le secteur ${esc(C.opt.sect)}.` : 'Aucun autre emplacement connu pour le moment.'}</small></div><div class="l4-pied"><button type="button" class="l4-p" data-l4-nxpg>Ma progression</button></div>`); return; }
    const ind = cache(g) ? '' : (C.indice ? C.indice(g) : ''), sect = secteurTxt(g), fait = px.fait === g.id;
    ouvrir('nx', `${tete('Prochain à trouver', '', { kick: S.nom, kc: coulC('collection'), droite: `<button type="button" class="l4-i l4-coeur" data-l4-nxfav aria-pressed="${C.estFav(g)}" aria-label="Favori : ${esc(titre(g))}">${SV(I.heart, 24)}</button>` })}
      <div class="l4-nx">${picto(g)}<div><b>${esc(titre(g))}</b><p>${SV(I.pin, 16)}<span>${esc(sect || 'Secteur non précisé')}</span></p><small>À vol d’oiseau depuis ${esc(titre(px.ref))} · sans itinéraire</small></div></div>
      ${ind ? `<p class="l4-ind">${esc(ind)}</p>` : ''}
      <div class="l4-pgg"><p><b>Dans la série</b><b>${G.n} / ${G.t}</b></p>${bar}</div>
      <div class="l4-act"><button type="button" class="l4-p${fait ? ' is-on' : ''}" data-l4-nxok ${fait ? 'aria-disabled="true"' : ''}>${SV(I.ok, 20)}${fait ? 'Trouvé' : 'Marquer comme trouvé'}</button><button type="button" class="l4-p l4-p--2" data-l4-nxsuiv${L.length > 1 || fait ? '' : ' disabled'}>Suivant${SV(I.next, 18)}</button></div>
      <div class="l4-act l4-act--2"><button type="button" class="l4-b2" data-l4-nxfiche>${SV(I.target, 18)}Fiche et autour</button><button type="button" class="l4-b2" data-l4-nxpg>${SV(I.chart, 18)}Ma progression</button></div>`, { focus: !o.garder });
    if (!o.garder) { const st = $('.atp-stage').getBoundingClientRect(), h = box.getBoundingClientRect(), s = Math.max(C.atlas.cam.s, 0.45); C.atlas.flyTo(g.x, g.y - Math.max(0, (st.bottom - h.top) / 2) / s, s, 0.5); }
  }
  box.addEventListener('click', (e) => {
    if (vue !== 'nx' || !px) return; const t = e.target.closest('button'); if (!t) return; const g = px.cur;
    if (t.hasAttribute('data-l4-nxok') && g && t.getAttribute('aria-disabled') !== 'true') {
      // une seule validation ; la carte ne bouge pas ; tous les compteurs suivent ; « Annuler » rétablit l'état d'avant
      C.marquer(g, true); px.fait = g.id; C.comptes(); C.applyFilter(); majBarre(); ouvrirProchain(null, { garder: true });
      if (C.snack) C.snack('Marqué comme trouvé', () => { C.marquer(g, false); px.fait = null; C.comptes(); C.applyFilter(); if (vue === 'nx') ouvrirProchain(null, { garder: true }); });
      dire(`${titre(g)} marqué comme trouvé`); return; }
    if (t.hasAttribute('data-l4-nxsuiv') && g) { px.vus.add(g.id); px.fait = null; ouvrirProchain(); return; }
    if (t.hasAttribute('data-l4-nxpg')) { const s = px.serie; retour = () => ouvrirProchain(null, { garder: true }); ouvrirProgression({ serie: s, sect: C.opt.sect }); return; }
    if (t.hasAttribute('data-l4-nxfiche') && g) { ouvrirRepere(g); return; }
    if (t.hasAttribute('data-l4-nxfav') && g && LG.toggleFav) { LG.toggleFav(favObj(g)); C.lireFavs(); t.setAttribute('aria-pressed', String(C.estFav(g))); }
  });
  // accès depuis la fiche d'un objet de collection (appli-carte.js) : « Prochain à trouver » (06) et « Ma progression » (05)
  window.__L4 = { prochain: (f) => { if (C.closePanel) C.closePanel(); setTimeout(() => ouvrirProchain(f), 30); }, progression: (f) => { if (C.closePanel) C.closePanel(); setTimeout(() => ouvrirProgression({ serie: f ? serieDe(f) : '', sect: C.opt.sect }), 30); }, fermer, ouvrirFiltres, ouvrirReperes, get vue() { return vue; }, get mesure() { return mesure; } };

  // ===== état initial et cohérence =====
  // première ouverture sans filtres mémorisés : toutes les catégories, en groupes adaptés au zoom (vue lisible dès l'ouverture)
  // (après la création de la carte et la restauration des filtres mémorisés par appli-carte.js)
  let pret = false;
  const demarrer = (a) => {
    if (pret || !a) return; pret = true;
    const sf = a.setFilter; a.setFilter = (fn) => { sf(fn); if (!tmp) queueMicrotask(majBarre); }; // filtres changés ailleurs : barre à jour
    setTimeout(() => {
      let m = null; try { m = JSON.parse(localStorage.getItem('gf:carte-filtres') || 'null'); } catch (e) { /* */ }
      const lien = ['cat', 'f', 'focus', 'gerer', 'glitch', 'mission', 'pop', 'region', 'sc', 'sect', 'perso', 'q'].some((k) => new URLSearchParams(location.search).has(k));
      if (!lien && (!m || !(m.cats || []).length) && C.state.vide) { C.unsolo(); Object.keys(cats()).forEach((k) => C.sel.add(k)); C.state.vide = false; C.comptes(); C.applyFilter(); }
      majBarre();
    }, 30);
  };
  { const i0 = window.__CARTE_INIT; window.__CARTE_INIT = (a) => { if (i0) i0(a); demarrer(a); }; }
  if (C.atlas) demarrer(C.atlas); else majBarre();
  // un seul écran de filtres dans l'appli : tout accès « Filtres » (fiche, liste, lien) ouvre le panneau commun
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-filtres], [data-open-f]')) return; e.preventDefault(); e.stopPropagation(); if (C.closePanel && !panel.hidden) C.closePanel(); ouvrirFiltres(); }, true);
  // un repère ouvert (fiche) ou la liste du site referme le panneau commun
  document.addEventListener('click', (e) => { if (!box.hidden && vue !== 'rech' && e.target.closest('[data-list], .at-dot, .at-cl')) fermer(); }, true);
  // clavier ouvert (iPhone) : la liste des résultats reste au-dessus du clavier et défile
  if (window.visualViewport) { const vv = window.visualViewport; const maj = () => document.body.style.setProperty('--l4-vv', Math.round(vv.height) + 'px'); vv.addEventListener('resize', maj); maj(); }
})();
