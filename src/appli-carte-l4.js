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
    l6vue: '<path d="M4 5h16v4H4zM4 12h10v7H4zM17 12h3v7h-3z"/>',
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
  const secteurTxt = (f) => { const s = C.secteur(f); if (s) return s; const m = /secteur estimé\s*:?\s*([^,.;]+)/i.exec(C.indice ? C.indice(f) : ''); if (m) return `Secteur estimé : ${m[1].trim()}`; const e = C.secteurEstime ? C.secteurEstime(f) : ''; return e ? `Secteur estimé : ${e}` : ''; };
  const cache = (f) => f.cat === 'secrets' && !!C.opt.spoil; // anti-spoiler : nom générique partout (suggestions, annonces, favoris)
  const titre = (f) => (cache(f) ? 'Secret à découvrir' : f.nom);
  const picto = (f) => `<span class="l4-pi" style="--c:${coulC(f.cat)}" aria-hidden="true">${(window.LG_PICTOS && !cache(f) && LG_PICTOS.svg(f)) || ic((cats()[f.cat] || {}).icon || 'pin')}</span>`;

  // ===== panneau commun =====
  // lot 6 : sur le site, à partir de 900 px (hors téléphone en paysage), le panneau devient la colonne de travail (carte-site.css) ;
  // la colonne n'est jamais vide : sans fiche ni autre vue, elle montre « Explorer cette zone »
  const COL = () => !document.documentElement.dataset.appli && innerWidth >= 900 && !(innerWidth > innerHeight && innerHeight < 520);
  const acsOuverte = () => { const a = $('.acs'); return !!a && !a.hidden && a.getClientRects().length > 0 && getComputedStyle(a).visibility !== 'hidden' && !document.body.classList.contains('acs-full') && document.body.classList.contains('acs-on'); };
  // la zone est relevée sur une vue stable (au démarrage, la carte prend d'abord sa vue initiale) : jamais d'actualisation en boucle
  let tCol = 0, camCol = '';
  const remplirCol = () => { clearTimeout(tCol); tCol = setTimeout(function essai() {
    if (!(COL() && box.hidden && panel.hidden && !acsOuverte() && typeof ouvrirZone === 'function' && C.atlas)) return;
    const c = C.atlas.cam, k = [c.x, c.y, c.s].map((v) => v.toFixed(2)).join(); if (k !== camCol) { camCol = k; tCol = setTimeout(essai, 200); return; }
    zn = null; ouvrirZone({ neuf: true, focus: false }); }, 120); };
  const box = document.createElement('section'); box.className = 'l4'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'l4-t');
  box.innerHTML = '<div class="l4-pr" aria-hidden="true"><i></i></div><div class="l4-c"></div>'; document.body.append(box);
  const corps = $('.l4-c', box);
  let vue = '', retour = null, d0 = null; // vue affichée, vue précédente (« retour vers les filtres »), élément qui avait le focus
  const ouvrir = (v, html, o = {}) => {
    if (box.hidden) d0 = document.activeElement;
    vue = v; box.dataset.vue = v; corps.innerHTML = html; box.hidden = false; document.body.classList.add('l4-on'); document.body.classList.toggle('l4-haut', !!o.haut);
    if (!o.garderDefil) corps.scrollTop = 0;
    if (o.focus !== false) { const h = $('#l4-t', box); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    box.classList.toggle('l4-col', COL()); majColH();
  };
  // hauteur de la tête de colonne (recherche + pastilles, qui peuvent passer sur deux lignes) : le panneau commence juste dessous
  function majColH() { if (!COL()) return; const st = $('.atp'), r = $('.l4-row'); if (!st || !r || !r.getClientRects().length) return; const h = Math.round(r.getBoundingClientRect().bottom - st.getBoundingClientRect().top + 12); if (h > 60 && h < 400) document.documentElement.style.setProperty('--colh', h + 'px'); }
  function fermer(annuler = true, o = {}) {
    if (box.hidden) return;
    const v0 = vue;
    if (annuler && ses && ['col', 'etapes'].includes(v0)) { ses.actif = false; ecrireSes(); } // fermer pendant une collecte : pause (reprise plus tard)
    if (annuler && ses && v0 === 'fin') { ses = null; ecrireSes(); } // collecte terminée : rien à reprendre
    if (v0 === 'prep') { choixDep = false; document.body.classList.remove('l5-choix'); }
    if (surFermer && (v0 === 'zone' || (v0 === 'prep' && annuler))) { const a = surFermer; surFermer = null; a(); }
    if (vue === 'filtres' && annuler) brouillon = null; // fermer sans appliquer : le brouillon est abandonné
    if (vue === 'rech') portee = 'partout'; // chaque nouvelle recherche porte d'abord sur toute la carte
    box.hidden = true; vue = ''; retour = null; document.body.classList.remove('l4-on', 'l4-haut'); box.removeAttribute('data-vue');
    // focus rendu à l'élément d'origine, sauf quand la fermeture ouvre une fiche (sélection d'un résultat : la fiche prend la main).
    // Intégration 1-9 (02/01) : rendu au champ de recherche, ce focus relançait la recherche (liste rouverte au-dessus de la fiche)
    // et masquait la fiche. Le retour de focus est désormais signalé (__GF_RENDU_FOCUS) : les écouteurs « focus » l'ignorent.
    if (o.focus !== false && d0 && d0.isConnected && d0 !== document.body) { window.__GF_RENDU_FOCUS = true; try { d0.focus({ preventScroll: true }); } finally { window.__GF_RENDU_FOCUS = false; } } d0 = null;
    document.body.classList.remove('acs-full'); if (window.__ACS_VOIR && panel.hidden) window.__ACS_VOIR();
    majBarre(); if (typeof relancerTrace === 'function') relancerTrace();
    remplirCol();
  }
  const tete = (t, sous, o = {}) => `<div class="l4-h">${o.retour ? `<button type="button" class="l4-i" data-l4-ret aria-label="Retour">${SV(I.back, 22)}</button>` : ''}<div class="l4-ht">${o.kick ? `<p class="l4-k" style="--c:${o.kc || '#12EBD0'}">${esc(o.kick)}</p>` : ''}<h2 id="l4-t">${esc(t)}</h2>${sous ? `<p class="l4-s">${sous}</p>` : ''}</div>${o.droite || ''}<button type="button" class="l4-i" data-l4-x aria-label="Fermer">${SV(I.x, 22)}</button></div>`;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden && !document.querySelector('.l6-z, .l6-pt')) { e.stopPropagation(); if (COL() && vue === 'zone') return; fermer(); } }, true); // la visionneuse et le partage, au-dessus, se ferment d'abord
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
  function majBarre() { setTimeout(majColH, 0);
    const actives = C.state.vide || C.state.solo ? [] : [...C.sel], toutes = actives.length === Object.keys(cats()).length;
    const n = (toutes ? 0 : actives.length) + Object.values(C.subs).filter((s) => s && s.size).length + (C.opt.sect ? 1 : 0);
    const chips = toutes ? '' : actives.map((k) => `<button type="button" class="l4-chip l4-chip--c" data-l4-cx="${k}" style="--c:${coulC(k)}" aria-label="Retirer le filtre ${esc((cats()[k] || {}).court || k)}">${ic((cats()[k] || {}).icon)}<span>${esc((cats()[k] || {}).court || k)}</span>${SV(I.x, 14)}</button>`).join('');
    const temp = tmp ? `<button type="button" class="l4-chip l4-chip--t" data-l4-fin style="--c:#ff2d87">${SV(I.heart, 16)}<span>Mes favoris · Terminer</span>${SV(I.x, 14)}</button>` : '';
    row.innerHTML = `<button type="button" class="l4-chip l4-chip--f" data-l4="filtres" aria-haspopup="dialog">${SV(I.sl, 18)}<span>Filtres${n ? ` (${n})` : ''}</span></button>${temp}${chips}
      <button type="button" class="l4-chip l4-chip--atr" data-l4="atr" aria-pressed="${!!C.opt.cacheT}" title="Masque les objets déjà trouvés ; les lieux sans suivi restent affichés"><i aria-hidden="true"></i><span>À trouver</span></button>
      <button type="button" class="l4-chip" data-l4="favs" aria-haspopup="dialog">${SV(I.heart, 17)}<span>Favoris</span></button>`;
    // collecte en pause : raccourci affiché seulement tant qu'une collecte est enregistrée (jamais de bouton permanent)
    let enP = false; try { enP = !!localStorage.getItem('gf:carte-collecte:' + (localStorage.getItem('lg:sb-uid') || 'invite')); } catch (e) { /* */ }
    if (enP && !(typeof ses !== 'undefined' && ses && ses.actif)) row.insertAdjacentHTML('afterbegin', `<button type="button" class="l4-chip l4-chip--col" data-l5-chip aria-haspopup="dialog">${SV('<path d="M9 5v14M15 5v14"/>', 16)}<span>Collecte en pause</span></button>`);
    row.scrollLeft = 0;
  }
  row.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l4 === 'filtres') return ouvrirFiltres();
    if (b.dataset.l4 === 'favs') return ouvrirReperes('favs');
    if (b.dataset.l4 === 'atr') { C.opt.cacheT = !C.opt.cacheT; C.comptes(); C.applyFilter(); majBarre(); dire(C.opt.cacheT ? 'À trouver activé : les objets déjà trouvés sont masqués' : 'À trouver désactivé : les objets trouvés sont de nouveau affichés'); return; }
    if (b.hasAttribute('data-l4-fin')) return finFavoris();
    if (b.hasAttribute('data-l5-chip')) { if (!ouvrirReprise()) majBarre(); return; }
    if (b.dataset.l4Cx) { const k = b.dataset.l4Cx; C.unsolo(); C.state.pop = ''; C.sel.delete(k); delete C.subs[k]; C.state.vide = !C.sel.size; C.applyFilter(); majBarre(); }
  });
  // bas de carte : « Voir la liste » (zone et filtres conservés) et « Mes repères »
  const bas = document.createElement('div'); bas.className = 'l4-bas'; bas.setAttribute('role', 'group'); bas.setAttribute('aria-label', 'Liste et repères');
  bas.innerHTML = `<button type="button" class="l4-bb" data-l4b="liste">${SV(I.list, 20)}<span>Voir la liste</span><small data-l4-nv></small></button><button type="button" class="l4-bb" data-l4b="reperes" aria-haspopup="dialog">${SV(I.mark, 20)}<span>Mes repères</span></button>`;
  page.append(bas);
  bas.addEventListener('click', (e) => { const b = e.target.closest('[data-l4b]'); if (!b) return; if (b.dataset.l4b === 'reperes') return ouvrirReperes('favs'); ouvrirZoneDepuisCarte(); });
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
      <button type="button" class="l6-mv" data-l6-vues>${SV(I.l6vue, 20)}<span><b>Mes vues</b><small>${(() => { const n = lireVues().length; return n ? pl(n, 'vue enregistrée', 'vues enregistrées') : 'Enregistre tes filtres pour les retrouver'; })()}</small></span>${SV(I.chev, 18)}</button>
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

  // ===== lot 6 · 02 : Mes vues =====
  // une vue = catégories, sous-types, secteur et option « À trouver » ; jamais de recherche libre, de secret révélé ni de
  // donnée d'un autre compte : stockage local séparé par profil (invité / compte), sur cet appareil seulement
  const uidV = () => { try { return localStorage.getItem('lg:sb-uid') || 'invite'; } catch (e) { return 'invite'; } };
  const KV = () => 'gf:carte-vues:' + uidV(), MAXV = 20;
  let vuesOk = true, vMenu = '', vNom = null;
  const lireVues = () => { try { const m = JSON.parse(localStorage.getItem(KV()) || 'null'); vuesOk = true; return m && m.v === 1 && Array.isArray(m.vues) ? m.vues.filter((v) => v && v.id && v.nom) : []; } catch (e) { vuesOk = false; return []; } };
  const ecrireVues = (L) => { try { localStorage.setItem(KV(), JSON.stringify({ v: 1, vues: L })); vuesOk = true; return true; } catch (e) { vuesOk = false; return false; } };
  const versVue = (b) => ({ cats: [...b.sel].filter((c) => cats()[c]).sort(), subs: Object.fromEntries(Object.entries(b.subs).filter(([k, x]) => x && x.size && b.sel.has(k)).map(([k, x]) => [k, [...x].map(String).sort()])), sect: b.sect || '', atr: !!b.cacheT });
  const cleV = (v) => JSON.stringify({ cats: v.cats || [], subs: v.subs || {}, sect: v.sect || '', atr: !!v.atr });
  // identifiants devenus obsolètes (catégorie, sous-type ou secteur retirés) : ignorés, et signalés dans le résumé
  const depuisVue = (v) => { const K = cats(), sel = new Set((v.cats || []).filter((c) => K[c])), subs = {};
    Object.entries(v.subs || {}).forEach(([k, L]) => { if (!sel.has(k)) return; const ok = new Set((K[k].sous || []).map((x) => String(x.id))), S2 = new Set((L || []).map(String).filter((x) => ok.has(x))); if (S2.size) subs[k] = S2; });
    const S0 = secteurs().map(([x]) => x), sect = S0.includes(v.sect) ? v.sect : '';
    return { sel, subs, sect, cacheT: !!v.atr, ouv: new Set(), perdu: (v.cats || []).some((c) => !K[c]) || (!!v.sect && !sect) }; };
  const resumeV = (v) => { const d = depuisVue(v), K = cats();
    const noms = [...d.sel].flatMap((c) => d.subs[c] ? [...d.subs[c]].map((x) => ((K[c].sous || []).find((y) => String(y.id) === x) || {}).nom).filter(Boolean) : [K[c].court || K[c].nom]);
    const t = !noms.length ? 'Aucune catégorie' : noms.length > 3 ? `${noms.slice(0, 3).join(', ')} +${noms.length - 3}` : noms.join(', ');
    return [t, d.sect || 'Toute la carte', d.cacheT ? 'À trouver' : '', d.perdu ? 'éléments retirés ignorés' : ''].filter(Boolean).join(' · '); };
  function ouvrirVues(o = {}) {
    const L = lireVues(), act = versVue(brouillon || copie()), dejaV = L.find((v) => cleV(v) === cleV(act));
    retour = () => ouvrirFiltres();
    const ligneV = (v) => `<li class="l6-vl${vMenu === v.id ? ' is-ouv' : ''}"><div class="l6-vr"><button type="button" class="l6-v" data-l6-app="${esc(v.id)}"><span class="l4-fi" style="--c:#16E6CD">${SV(I.l6vue, 20)}</span><span class="l4-rt"><b>${esc(v.nom)}</b><small>${esc(resumeV(v))}</small></span></button>
        <button type="button" class="l4-i" data-l6-menu="${esc(v.id)}" aria-expanded="${vMenu === v.id}" aria-label="Options de la vue ${esc(v.nom)}">${SV('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', 20)}</button></div>
        ${vMenu === v.id ? `<div class="l6-vm" role="group" aria-label="Options de ${esc(v.nom)}">${o.conf === v.id ? `<p>Remplacer « ${esc(v.nom)} » par les filtres actuels ?</p><button type="button" class="l4-b2" data-l6-rempl2="${esc(v.id)}">Remplacer</button><button type="button" class="l4-b2" data-l6-menu="${esc(v.id)}">Annuler</button>`
          : `<button type="button" class="l4-b2" data-l6-ren="${esc(v.id)}">Renommer</button><button type="button" class="l4-b2" data-l6-rempl="${esc(v.id)}"${cleV(v) === cleV(act) ? ' aria-disabled="true"' : ''}>Remplacer</button><button type="button" class="l4-b2 l6-del" data-l6-del="${esc(v.id)}">Supprimer</button>`}</div>` : ''}</li>`;
    ouvrir('vues', `${tete('Mes vues', 'Retrouve tes filtres en un geste.', { kick: 'Filtres', retour: true })}
      ${vuesOk ? '' : '<p class="l4-sx">Stockage indisponible sur cet appareil : les vues ne peuvent pas être enregistrées.</p>'}
      ${L.length ? `<ul class="l6-vues">${L.map(ligneV).join('')}</ul>` : '<div class="l6-vide"><b>Aucune vue enregistrée</b><p>Choisis tes filtres, puis enregistre-les ici pour les retrouver en un geste. Elles restent sur cet appareil.</p></div>'}
      <div class="l6-act"><p class="l4-k">Filtres actuels</p><p>${esc(resumeV(act))}</p></div>
      <div class="l4-pied"><button type="button" class="l4-p" data-l6-save${!vuesOk || !act.cats.length || dejaV || L.length >= MAXV ? ' aria-disabled="true"' : ''}>${dejaV ? `Déjà enregistrée : ${esc(dejaV.nom)}` : L.length >= MAXV ? `${MAXV} vues au maximum` : 'Enregistrer cette vue'}</button></div>`, { garderDefil: !!o.garder, focus: o.focus });
  }
  function ouvrirNomVue(id) {
    const v = id ? lireVues().find((x) => x.id === id) : null; vNom = { id: v ? v.id : '' };
    retour = () => ouvrirVues();
    ouvrir('vuenom', `${tete(v ? 'Renommer la vue' : 'Nouvelle vue', v ? '' : resumeV(versVue(brouillon || copie())), { kick: 'Mes vues', retour: true })}
      <form class="l6-nom" data-l6-form><label for="l6-n">Nom de la vue</label><input id="l6-n" maxlength="40" required autocomplete="off" enterkeyhint="done" value="${esc(v ? v.nom : '')}" placeholder="Ex. : cartes à trouver à Vice City"><div class="l4-pied"><button type="submit" class="l4-p">Enregistrer</button></div></form>`, { focus: false });
    setTimeout(() => { const i = $('#l6-n', box); if (i) i.focus(); }, 60);
  }
  function appliquerVue(v) {
    const d = depuisVue(v), avant = copie(); delete d.perdu;
    brouillon = d; const cam = camDe();
    // même appliquer que les filtres, sans recadrer : le cadrage est gardé quand la vue a des repères dans la zone visible
    const b = brouillon; brouillon = null;
    C.unsolo(); C.state.pop = ''; C.state.lq = ''; C.sel.clear(); b.sel.forEach((c) => cats()[c] && C.sel.add(c)); Object.keys(C.subs).forEach((k) => delete C.subs[k]);
    Object.entries(b.subs).forEach(([k, x]) => { if (x.size && C.sel.has(k)) C.subs[k] = new Set(x); });
    C.opt.sect = b.sect; C.opt.cacheT = b.cacheT; C.state.vide = !C.sel.size; C.comptes(); C.applyFilter(); fermer(false);
    const bx = cadreUtile(); if (C.sel.size && !reels().some((f) => C.passe(f) && dansB(f, bx))) C.fitResults();
    C.snack(`Vue « ${v.nom} » appliquée`, () => { brouillon = avant; appliquer(); if (!memeCam(camDe(), cam)) C.atlas.flyTo(cam.x, cam.y, cam.s, 0.35); });
    dire(`Vue ${v.nom} appliquée : ${pl(C.resultats().length, 'repère affiché', 'repères affichés')}`);
  }
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-l6-vues') && vue === 'filtres') { vMenu = ''; return ouvrirVues(); }
    if (!['vues', 'vuenom'].includes(vue) || t.getAttribute('aria-disabled') === 'true') return;
    const L = lireVues(), id = t.dataset.l6App || t.dataset.l6Menu || t.dataset.l6Ren || t.dataset.l6Rempl || t.dataset.l6Rempl2 || t.dataset.l6Del, v = L.find((x) => x.id === id);
    const garde = () => { const y = corps.scrollTop; ouvrirVues({ garder: true, focus: false }); corps.scrollTop = y; const n = id && $(`[data-l6-menu="${CSS.escape(id)}"]`, box); if (n) n.focus({ preventScroll: true }); };
    if (t.hasAttribute('data-l6-save')) return ouvrirNomVue('');
    if (t.dataset.l6App && v) return appliquerVue(v);
    if (t.dataset.l6Menu) { vMenu = vMenu === id ? '' : id; return garde(); }
    if (t.dataset.l6Ren && v) return ouvrirNomVue(id);
    if (t.dataset.l6Rempl && v) { const y = corps.scrollTop; ouvrirVues({ garder: true, conf: id, focus: false }); corps.scrollTop = y; const n = $(`[data-l6-rempl2="${CSS.escape(id)}"]`, box); if (n) n.focus(); return; }
    if (t.dataset.l6Rempl2 && v) { Object.assign(v, versVue(brouillon || copie()), { t: Date.now() }); vMenu = ''; ecrireVues(L); dire(`Vue ${v.nom} remplacée`); return garde(); }
    if (t.dataset.l6Del && v) { const i = L.indexOf(v); L.splice(i, 1); vMenu = ''; ecrireVues(L); garde();
      C.snack(`Vue « ${v.nom} » supprimée`, () => { const M = lireVues(); if (!M.some((x) => x.id === v.id)) { M.splice(Math.min(i, M.length), 0, v); ecrireVues(M); } if (vue === 'vues') ouvrirVues({ garder: true, focus: false }); }); }
  });
  box.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-l6-form]')) return; e.preventDefault();
    const nom = $('#l6-n', box).value.replace(/\s+/g, ' ').trim().slice(0, 40); if (!nom) return;
    const L = lireVues();
    if (vNom && vNom.id) { const v = L.find((x) => x.id === vNom.id); if (v) v.nom = nom; }
    else L.push({ id: 'v' + Date.now().toString(36), nom, ...versVue(brouillon || copie()), t: Date.now() });
    if (!ecrireVues(L)) { dire('Enregistrement impossible : stockage indisponible'); }
    vNom = null; vMenu = ''; ouvrirVues(); dire(`Vue ${nom} enregistrée`);
  });

  // ===== 03 : recherche transversale (la recherche de carte.js, présentée avec sa portée) =====
  const input = $('#atp-q'), sugg = $('#atp-sugg');
  // clavier : quitter une recherche vide (Tab) rend la barre du bas ou le bandeau des catégories, masqués pendant la saisie
  if (input) input.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (input.value.trim() || !panel.hidden || (a && a.closest('.atp-search, .l4')) || (!box.hidden && vue !== 'rech')) return; if (!box.hidden) { fermer(false); return; } document.body.classList.remove('acs-full'); if (window.__ACS_VOIR) window.__ACS_VOIR(); }, 120));
  let portee = 'partout', tq = 0, mesure = 0, lim = 60, qPrec = '';
  // complément 7-9 (4) : ligne reconnaissable — secteur vérifié, sinon indice de lieu, sinon « Position approximative » ;
  // référence stable courte (identifiant de l'objet, jamais son rang dans une collecte)
  const refDe = (f) => { const m = /(\d+)$/.exec(String(f.id || '')); return m ? `réf. ${m[1]}` : ''; };
  const lieuDe = (f) => { const s = secteurTxt(f); if (cache(f)) return s; const t0 = C.indice ? String(C.indice(f) || '').trim() : ''; if (s && t0 && !/secteur estimé/i.test(t0)) return `${s} · ${t0.length > 50 ? t0.slice(0, 48).replace(/\s+\S*$/, '') + '…' : t0}`; if (s) return s; const t = C.indice ? String(C.indice(f) || '').trim() : ''; if (t) return t.length > 70 ? t.slice(0, 68).replace(/\s+\S*$/, '') + '…' : t; return f.precision === 'exacte' ? '' : 'Position approximative'; };
  const admis = (f) => !f.dbl && !f.commu && !f.label && (C.opt.nonconf || C.statutDe(f) !== 'nonverif'); // jamais un repère écarté pour manque de fiabilité
  // classement : titre exact, puis début du titre, puis l'ordre de carte.js (alias, synonymes, lieux, fautes raisonnables)
  const classer = (q, L) => { const n = nrm(q); return L.map((r, i) => { const t = r.f ? nrm(r.f.nom) : ''; return [r, (t === n ? 100 : t.startsWith(n) ? 40 : 0) + (r.s || 0) - i * 1e-3]; }).sort((a, b) => b[1] - a[1]).map((x) => x[0]); };
  function chercher() {
    const q = input.value.trim(); if (!q) { if (vue === 'rech') fermer(); return; }
    // « kz59 », « h4t » : lettres et chiffres collés séparés si la saisie telle quelle ne donne aucun repère
    const t0 = performance.now(); let R = C.search(q, Infinity); if (!R.some((r) => r.f) && /[a-z]\d|\d[a-z]/i.test(q)) { const R2 = C.search(q.replace(/([a-z])(\d)/gi, '$1 $2').replace(/(\d)([a-z])/gi, '$1 $2'), Infinity); if (R2.some((r) => r.f)) R = R2; } mesure = performance.now() - t0;
    if (q !== qPrec) { lim = 60; qPrec = q; } const F = classer(q, R.filter((r) => r.f && admis(r.f) && !r.f.hv)).map((r) => r.f), K = R.filter((r) => (r.cat || (r.pop && cats()[r.pop.cat])) && !r.f).map((r) => (r.pop ? { cat: cats()[r.pop.cat], sub: (cats()[r.pop.cat].sous || []).find((x) => (r.pop.sc || []).length === 1 && x.id === r.pop.sc[0]), nom: r.pop.nom } : r)).filter((r, i, A) => A.findIndex((x) => x.cat.id === r.cat.id && (x.sub || {}).id === (r.sub || {}).id) === i).slice(0, 3);
    const actifs = !C.state.vide && !C.state.solo && C.sel.size < Object.keys(cats()).length;
    const dansF = (f) => C.passe(f), hors = F.filter((f) => !dansF(f)), dedans = F.filter(dansF);
    const L = portee === 'filtres' ? dedans : F;
    const nomF = actifs ? [...C.sel].map((k) => (cats()[k] || {}).court || k).join(', ') : '';
    const ligne = (f) => `<li><button type="button" class="l4-r" data-l4-go="${esc(f.id)}">${picto(f)}<span class="l4-rt"><b>${esc(titre(f))}</b><small>${esc([cache(f) ? (cats()[f.cat] || {}).court : C.sousNom(f), lieuDe(f), refDe(f)].filter(Boolean).join(' · '))}</small></span>${SV(I.chev, 18)}</button></li>`;
    let reste = lim; const grp = (titreG, A) => { if (!A.length) return ''; const n = Math.max(0, Math.min(A.length, reste)); reste -= n; return `${titreG ? `<p class="l4-gt">${esc(titreG)} <span class="l4-sx">(${fmt(A.length)})</span></p>` : ''}<ul class="l4-l">${A.slice(0, n).map(ligne).join('')}</ul>`; };
    const corpsR = L.length
      // groupes dans l'ordre de pertinence : le meilleur résultat d'abord, qu'il soit dans le filtre ou hors filtre
      ? (portee === 'partout' && actifs ? (F[0] && !dansF(F[0]) ? grp(`Hors du filtre ${nomF}`, hors) + grp('Dans tes filtres', dedans) : grp('', dedans) + grp(`Hors du filtre ${nomF}`, hors)) : grp('', L))
      : portee === 'filtres' && F.length ? `<div class="l4-vide"><p>Aucun résultat dans tes filtres (${esc(nomF)}).</p><button type="button" class="l4-p" data-l4-part>Chercher partout (${pl(F.length, 'résultat')})</button></div>`
        : `<div class="l4-vide"><p>Aucun repère ne correspond à « ${esc(q)} ».</p><p class="l4-s">Vérifie l’orthographe ou essaie un autre nom, un quartier ou un type d’objet.</p></div>`;
    const cat = K.length ? `<div class="l4-kc">${K.map((r) => `<button type="button" class="l4-chip" data-l4-kc="${r.cat.id}${r.sub ? ':' + r.sub.id : ''}" style="--c:${coulC(r.cat.id)}">${ic(r.cat.icon)}<span>${esc(r.nom || (r.sub ? r.sub.nom : r.cat.court || r.cat.nom))}</span></button>`).join('')}</div>` : '';
    ouvrir('rech', `${tete('Résultats', `Résultats pour « ${esc(q)} » · ${pl(L.length, 'repère')}`)}
      <div class="l4-seg" role="radiogroup" aria-label="Portée de la recherche"><button type="button" role="radio" aria-checked="${portee === 'partout'}" data-l4-port="partout">Partout</button><button type="button" role="radio" aria-checked="${portee === 'filtres'}" data-l4-port="filtres"${actifs ? '' : ' disabled'}>Mes filtres</button></div>
      ${cat}${corpsR}${L.length > lim ? `<div class="l4-plus"><p class="l4-s">${fmt(lim)} affichés sur ${fmt(L.length)}</p><button type="button" class="l4-b2" data-l4-plus>Afficher ${fmt(Math.min(60, L.length - lim))} de plus</button></div>` : ''}`, { haut: true, focus: false, garderDefil: !!chercher.plus });
    box.dataset.ms = mesure.toFixed(1);
    dire(L.length ? `${pl(L.length, 'résultat')}${portee === 'partout' && actifs && hors.length ? `, dont ${hors.length} hors de tes filtres` : ''}` : 'Aucun résultat');
  }
  if (input) {
    // une seule recherche : la liste déroulante du site (masquée dans l'appli) n'est plus calculée en double pendant la saisie
    input.addEventListener('input', (e) => { clearTimeout(tq); const v = input.value.trim(); if (v) { e.stopImmediatePropagation(); const x = $('[data-q-x]'); if (x) x.hidden = false; tq = setTimeout(chercher, 110); } else tq = setTimeout(chercher, 0); }, true);
    input.addEventListener('focus', () => { if (window.__GF_RENDU_FOCUS) return; if (input.value.trim()) chercher(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(tq); chercher(); const p = $('[data-l4-go]', box); if (p) p.focus(); } }, true);
    const qx = $('[data-q-x]'); if (qx) qx.addEventListener('click', () => { if (vue === 'rech') fermer(); });
  }
  if (sugg) new MutationObserver(() => { if (!sugg.hidden) sugg.hidden = true; }).observe(sugg, { attributes: true, attributeFilter: ['hidden'] }); // une seule présentation des résultats
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l4Port) { portee = t.dataset.l4Port; chercher(); return; }
    if (t.hasAttribute('data-l4-plus')) { const n0 = lim; lim += 60; chercher.plus = true; chercher(); chercher.plus = false; const L2 = box.querySelectorAll('[data-l4-go]'); if (L2[n0]) L2[n0].focus({ preventScroll: true }); dire(`${Math.min(60, L2.length - n0)} résultats de plus`); return; }
    if (t.hasAttribute('data-l4-part')) { portee = 'partout'; chercher(); return; }
    if (t.dataset.l4Kc) { const [c, s] = t.dataset.l4Kc.split(':'); brouillon = { ...defaut(), sel: new Set([c]), subs: s ? { [c]: new Set([s]) } : {}, sect: C.opt.sect, cacheT: C.opt.cacheT }; if (input) { input.value = ''; const qx = $('[data-q-x]'); if (qx) qx.hidden = true; } appliquer(); return; }
    if (t.dataset.l4Go) { const f = C.atlas.feats().find((x) => x.id === t.dataset.l4Go); if (f) ouvrirRepere(f); }
  });
  // ouvrir un repère : dans le filtre, il s'ouvre normalement ; hors filtre, il est isolé le temps de la fiche,
  // puis la fermeture rend exactement la vue, les filtres et le zoom d'avant (mécanisme de appli-carte.js)
  function ouvrirRepere(f) {
    fermer(false, { focus: false }); if (input && document.activeElement === input) input.blur();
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
      ${lireSes() ? `<button type="button" class="l4-b2 l4-b2--w" data-l5-reprise>${SV('<path d="M8 5v14l11-7z"/>', 18)}Reprendre ma collecte en pause</button>` : reste > 1 ? `<button type="button" class="l4-b2 l4-b2--w" data-l5-prepg>${SV(I.map, 18)}Préparer une collecte${pgZ ? ' dans ce secteur' : ' dans la zone affichée'}</button>` : ''}
      <div class="l4-pied">${reste > 0 ? `<button type="button" class="l4-p" data-l4-voir>${reste === 1 ? 'Voir l’objet restant' : `Voir les ${fmt(reste)} restants`}</button>` : ''}</div>`, { garderDefil: !!o.garder });
  }
  box.addEventListener('change', (e) => { if (vue !== 'pg') return; if (e.target.matches('[data-l4-pgs]')) { pgS = e.target.value; ouvrirProgression({ garder: true }); } if (e.target.matches('[data-l4-pgz]')) { pgZ = e.target.value; ouvrirProgression({ garder: true }); } });
  box.addEventListener('click', (e) => {
    if (vue !== 'pg') return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l4Z != null && t.dataset.l4Z !== '') { pgZ = t.dataset.l4Z; ouvrirProgression(); return; }
    if (t.hasAttribute('data-l5-reprise')) { retour = null; ouvrirReprise(); return; }
    if (t.hasAttribute('data-l5-prepg')) { const r = () => ouvrirProgression({ garder: true }); const b = pgZ ? null : cadreUtile(); retour = r; ouvrirPrep({ serie: pgS, b, sect: pgZ }); return; }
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

  // ===== lot 5 : explorer cette zone (01), préparer (02), suivre (03) et reprendre (04) une collecte =====
  // Calculs partagés avec carte.js : filtres (passe), collections (objetsCol, planCollecte), secteurs, indices, progression (trouves, marquer).
  // La session de collecte reste sur l'appareil (clé séparée par compte et invité) ; la progression habituelle reste la seule référence.
  const stage = () => $('.atp-stage');
  const dansB = (f, b) => !b || (f.x >= b[0] && f.x <= b[2] && f.y >= b[1] && f.y <= b[3]);
  // cadre utile : la carte entre la barre du haut et les boutons du bas (ou le haut du panneau ouvert), relevé avant d'ouvrir le panneau
  function cadreUtile() {
    const st = stage().getBoundingClientRect(), A = C.atlas;
    const haut = Math.max(st.top, ...['.atp-sbar', '.l4-row'].map((q) => { const e = $(q); return e && e.getClientRects().length ? e.getBoundingClientRect().bottom : 0; }));
    // limites basses : seulement ce qui couvre réellement le bas de la carte (une colonne ancrée à gauche n'en fait pas partie)
    const enBas = (e) => { if (!e || e.hidden || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return null; const r = e.getBoundingClientRect(); if (!r.height || (r.left <= st.left + 120 && r.right < st.left + st.width * 0.6 && r.height > st.height * 0.4)) return null; return r.top; };
    const lim = [st.bottom, enBas($('.l4-bas')), enBas(box), enBas($('.tabbar'))].filter((v) => v != null);
    const bas = Math.max(haut + 40, Math.min(...lim));
    // colonne ou panneau ancré à gauche (site sur ordinateur, appli sur tablette) : la partie couverte n'est pas « visible »
    let gauche = st.left; if (COL()) gauche = Math.max(gauche, Math.round(Math.min(420, Math.max(380, innerWidth * 0.28))));
    ['.l4', '.acs', '.atp-panel'].forEach((q) => { const e = $(q); if (!e || e.hidden || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return; const r = e.getBoundingClientRect(); if (r.left <= st.left + 120 && r.right < st.left + st.width * 0.6 && r.height > st.height * 0.4) gauche = Math.max(gauche, r.right); });
    const [x0, y1] = A.toWorld(gauche - st.left, haut - st.top), [x1, y0] = A.toWorld(st.width, bas - st.top);
    return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
  }
  const camDe = () => { const c = C.atlas.cam; return { x: c.x, y: c.y, s: c.s }; };
  const memeCam = (a, b) => a && b && Math.abs(a.s - b.s) / a.s < 0.02 && Math.hypot((a.x - b.x) * a.s, (a.y - b.y) * a.s) < 24;
  const NOM_S = (id) => ((((cats().collection || {}).sous) || []).find((s) => s.id === id) || {}).nom || 'Collection';
  const admisCol = (f) => admis(f) && !f.hv && !f.cx;
  let surFermer = null; // action à la fermeture du panneau (retour exact au cadrage)

  // collecte en pause : rappel discret dans la zone (reprise sans l'imposer)
  const pauseCarte = () => { const s0 = typeof lireSes === 'function' ? lireSes() : null; if (!s0 || (ses && ses.actif) || !s0.et || !s0.et.length) return '';
    const F = C.atlas.feats(), tr = (k) => F.some((f) => (f.cg || f.id) === k && C.trouves.has(f.id)), a = s0.et.filter((e) => tr(e.k)).length;
    return `<div class="l4-pause"><span class="l4-fi" style="--c:${coulC('collection')}">${SV('<path d="M9 5v14M15 5v14"/>', 18)}</span><span class="l4-rt"><b>Collecte en pause</b><small>${a} sur ${s0.et.length} trouvé${a > 1 ? 's' : ''}</small></span><button type="button" class="l4-b2 l4-b2--s" data-l5-chipz>Reprendre</button></div>`; };
  // ----- 01 : explorer cette zone -----
  let zn = null; // { cam, b, portee, ouv:Set, choisi, bouge }
  function ouvrirZone(o = {}) {
    if (!zn || o.neuf) { zn = { cam: camDe(), b: cadreUtile(), portee: (zn && zn.portee) || 'zone', ouv: new Set(), choisi: C.state.choisi || null, bouge: false };
      const cam0 = zn.cam; surFermer = () => { if (!memeCam(camDe(), cam0) && zn && zn.elargi) C.atlas.flyTo(cam0.x, cam0.y, cam0.s, 0.35); }; }
    const b = zn.portee === 'zone' ? zn.b : null, L = reels().filter((f) => C.passe(f) && dansB(f, b)), ids = new Set(L.map((f) => f.id)), n = ids.size;
    const famDe = (f) => FAM.find((F) => F.cats.includes(f.cat) || (f.tg || []).some((c) => F.cats.includes(c)));
    const parF = new Map(); L.forEach((f) => { const F = famDe(f); if (F) { if (!parF.has(F.id)) parF.set(F.id, []); parF.get(F.id).push(f); } });
    const fams = FAM.filter((F) => parF.has(F.id)); // ordre fixe des familles du lot 4 : tri stable
    const lignes = fams.map((F) => { const A = parF.get(F.id), c0 = cats()[F.cats[0]] || {}, ouv = zn.ouv.has(F.id);
      let sous = '';
      if (ouv) { const P = new Map(); A.forEach((f) => { (C.scDe(f, f.cat) || []).forEach((sc) => { const k = f.cat + ':' + sc; if (!P.has(k)) P.set(k, []); P.get(k).push(f); }); });
        const S = [...P.entries()].map(([k, B]) => { const [c, sc] = k.split(':'), so = ((cats()[c] || {}).sous || []).find((x) => x.id === sc) || { nom: sc }; const col = c === 'collection' ? C.planCollecte(B.filter(admisCol), 0, 0, 0) : null; return { c, sc, nom: so.nom, n: B.length, col }; })
          .sort((u, v) => v.n - u.n || u.nom.localeCompare(v.nom, 'fr'));
        sous = `<ul class="l4-zs">${S.map((s) => `<li><span>${esc(s.nom)}</span><em>${fmt(s.n)}</em>${s.col && s.col.objets ? `<button type="button" class="l4-b2 l4-b2--s" data-l5-prep="${esc(s.sc)}">${SV(I.map, 16)}Préparer une collecte</button>` : ''}</li>`).join('')}</ul>`; }
      return `<li class="l4-fl"><button type="button" class="l4-ft" data-l5-fam="${F.id}" aria-expanded="${ouv}" style="--c:${coulC(F.cats[0])}"><span class="l4-fi">${ic(c0.icon)}</span><b>${esc(F.nom)}</b><em>${fmt(A.length)}</em>${SV(ouv ? '<path d="M6 15l6-6 6 6"/>' : I.chev, 18)}</button>${sous}</li>`; }).join('');
    const seg = `<div class="l4-seg" role="radiogroup" aria-label="Portée"><button type="button" role="radio" aria-checked="${zn.portee === 'zone'}" data-l5-port="zone">Zone visible</button><button type="button" role="radio" aria-checked="${zn.portee === 'partout'}" data-l5-port="partout">Partout</button></div>`;
    const maj = zn.bouge && zn.portee === 'zone' ? `<button type="button" class="l4-b2 l4-maj" data-l5-maj>${SV('<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>', 18)}Actualiser cette zone</button>` : '';
    const vide = `<div class="l4-vide"><p>Aucun repère ${zn.portee === 'zone' ? 'dans cette zone' : 'sur la carte'} avec tes filtres actuels.</p>${zn.portee === 'zone' ? '<button type="button" class="l4-b2" data-l5-large>Élargir la zone</button><button type="button" class="l4-b2" data-l5-port="partout">Voir partout</button>' : '<button type="button" class="l4-b2" data-l4="filtres-z">Modifier les filtres</button>'}</div>`;
    ouvrir('zone', `${tete(pl(n, 'repère'), 'Selon tes filtres actuels', { kick: zn.portee === 'zone' ? 'Zone visible' : 'Toute la carte', kc: coulC('collection') })}${seg}${maj}
      ${n ? `<ul class="l4-fams">${lignes}</ul>` : vide}
      ${pauseCarte()}
      <div class="l4-pied">${n ? `<button type="button" class="l4-p" data-l5-liste>${n === 1 ? 'Voir le repère' : `Voir les ${fmt(n)} repères`}</button>` : ''}</div>`, { garderDefil: !!o.garder, focus: o.focus });
    dire(`${zn.portee === 'zone' ? 'Zone visible' : 'Toute la carte'} : ${pl(n, 'repère')}`);
  }
  box.addEventListener('click', (e) => {
    if (vue !== 'zone' || !zn) return; const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-l5-chipz')) { ouvrirReprise(); return; }
    if (t.dataset.l5Fam) { const k = t.dataset.l5Fam; zn.ouv.has(k) ? zn.ouv.delete(k) : zn.ouv.add(k); ouvrirZone({ garder: true }); return; }
    if (t.dataset.l5Port) { zn.portee = t.dataset.l5Port; ouvrirZone({ garder: true }); return; }
    if (t.hasAttribute('data-l5-maj')) { const p = zn.portee; zn = null; ouvrirZoneDepuisCarte(p); return; }
    if (t.hasAttribute('data-l5-large')) { const c = zn.cam, b = zn.b, s = c.s / 2, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = (b[2] - b[0]), h = (b[3] - b[1]);
      zn.b = [cx - w, cy - h, cx + w, cy + h]; zn.elargi = true; C.atlas.flyTo(c.x, c.y, s, 0.35); zn.bouge = false; setTimeout(() => { if (zn) { zn.cam = camDe(); zn.bouge = false; } ouvrirZone({ garder: true }); }, 420); return; }
    if (t.dataset.l4 === 'filtres-z') { fermer(); ouvrirFiltres(); return; }
    if (t.hasAttribute('data-l5-liste')) { const p = zn.portee; fermer(false); const a = $('[data-acs-liste]'); if (a && a.getClientRects().length) { versListe = true; a.click(); versListe = false; } else if (p === 'partout' && C.openResults) C.openResults(); else { const l = $('[data-list]'); if (l) l.click(); } return; }
    if (t.dataset.l5Prep) { const b = zn.portee === 'zone' ? zn.b : null; retour = () => ouvrirZone({ garder: true }); ouvrirPrep({ serie: t.dataset.l5Prep, b }); }
  });
  // « Voir la liste » du bandeau des catégories (filtres actifs) ouvre aussi la zone visible ; la liste classique reste au bout de « Voir les N repères »
  let versListe = false;
  document.addEventListener('click', (e) => { if (versListe || !e.target.closest('[data-acs-liste]')) return; e.preventDefault(); e.stopImmediatePropagation(); ouvrirZoneDepuisCarte(); }, true);
  function ouvrirZoneDepuisCarte(portee) { if (!box.hidden) fermer(false); zn = null; ouvrirZone({ neuf: true }); if (portee) { zn.portee = portee; ouvrirZone(); } }
  // déplacement manuel pendant que la zone est affichée : proposer « Actualiser cette zone », sans déplacer la carte
  let tz = 0; const surVue = () => { clearTimeout(tz); tz = setTimeout(() => { if (vue === 'zone' && zn && !zn.bouge && !memeCam(camDe(), zn.cam)) { zn.bouge = true; ouvrirZone({ garder: true }); } }, 260); };

  // ----- tracé de la collecte (points numérotés, pointillés discrets ; les repères restent visibles) -----
  const svgNS = 'http://www.w3.org/2000/svg'; let trace = null, traceCle = '', raf = 0;
  function dessiner() {
    raf = 0; const pts = traceEtapes(); if (!pts) { if (trace) trace.style.display = 'none'; return; }
    if (!trace) { trace = document.createElementNS(svgNS, 'svg'); trace.setAttribute('class', 'l5-trace'); trace.setAttribute('aria-hidden', 'true'); stage().append(trace); }
    const c = C.atlas.cam, cle = [c.x, c.y, c.s, pts.map((p) => p.f.id + p.etat).join()].join('|'); trace.style.display = '';
    if (cle !== traceCle) { traceCle = cle;
      const P = pts.map((p) => { const [x, y] = C.atlas.toScreen(p.f.x, p.f.y); return { ...p, x, y }; });
      // points superposés : un seul badge qui porte tous les numéros (« 3·4 »)
      const G = []; P.forEach((p) => { const g = G.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 14); if (g) g.l.push(p); else G.push({ x: p.x, y: p.y, l: [p] }); });
      const ligne = P.length > 1 ? `<polyline points="${P.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" class="l5-pl"/>` : '';
      trace.innerHTML = ligne + G.map((g) => { const cur = g.l.some((p) => p.etat === 'cur'), ok = g.l.every((p) => p.etat === 'ok'), txt = ok ? '' : g.l.map((p) => p.i + 1).join('·'), r = cur ? 15 : 12;
        return `<g class="l5-pt${cur ? ' is-cur' : ''}${ok ? ' is-ok' : ''}${g.l.every((p) => p.etat === 'pas') ? ' is-pas' : ''}" transform="translate(${g.x.toFixed(1)} ${g.y.toFixed(1)})"><circle r="${txt.length > 3 ? r + 6 : r}"/>${ok ? '<path d="M-5 0l3.5 3.5L5.5-4"/>' : `<text dy="4.5">${txt}</text>`}</g>`; }).join(''); }
    raf = requestAnimationFrame(dessiner);
  }
  const relancerTrace = () => { traceCle = ''; if (!raf) raf = requestAnimationFrame(dessiner); };

  function cadrerEtapes(L) {
    if (!L || !L.length) return; const st = stage().getBoundingClientRect(), h = box.hidden ? st.bottom : box.getBoundingClientRect().top;
    const haut = Math.max(st.top, ...['.atp-sbar', '.l4-row'].map((q) => { const e = $(q); return e && e.getClientRects().length ? e.getBoundingClientRect().bottom : 0; })) + 28;
    const gauche = innerWidth >= 900 && !box.hidden ? box.getBoundingClientRect().right + 16 : st.left + 28, droite = st.right - 28, bas = Math.min(h, st.bottom) - 28;
    const xs = L.map((f) => f.x), ys = L.map((f) => f.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const dejaVu = L.every((f) => { const [sx, sy] = C.atlas.toScreen(f.x, f.y); return sx + st.left >= gauche && sx + st.left <= droite && sy + st.top >= haut && sy + st.top <= bas; });
    if (dejaVu) return;
    const lw = Math.max(80, droite - gauche), lh = Math.max(80, bas - haut), s = Math.max(0.08, Math.min(1.1, lw / Math.max(1, x1 - x0), lh / Math.max(1, y1 - y0)));
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cxS = (gauche + droite) / 2 - st.left, cyS = (haut + bas) / 2 - st.top;
    C.atlas.flyTo(mx - (cxS - st.width / 2) / s, my + (cyS - st.height / 2) / s, s, 0.45);
  }
  // ----- 02 : préparer une collecte -----
  let prep = null; // { serie, b, sect, dep:{x,y,src,nom}, n }
  const KCOL = () => 'gf:carte-collecte:' + uid();
  const positionsDe = (serie, b, sect) => SERIE(serie).filter((f) => admisCol(f) && dansB(f, b) && (!sect || C.secteur(f) === sect));
  let choixDep = false;
  function ouvrirPrep(o = {}) {
    if (o.serie) { const b = 'b' in o ? o.b : null, cx = b ? (b[0] + b[2]) / 2 : C.atlas.cam.x, cy = b ? (b[1] + b[3]) / 2 : C.atlas.cam.y; prep = { serie: o.serie, b, sect: o.sect || '', dep: { x: cx, y: cy, src: 'centre' }, n: 5 }; }
    if (!prep) return; choixDep = false;
    if (o.serie && !surFermer) { const cam0 = camDe(); surFermer = () => { if (!memeCam(camDe(), cam0)) C.atlas.flyTo(cam0.x, cam0.y, cam0.s, 0.35); }; }
    const F = positionsDe(prep.serie, prep.b, prep.sect), tous = C.planCollecte(F, prep.dep.x, prep.dep.y, 0), nObj = tous.objets, reperesZ = SERIE(prep.serie).filter((f) => admisCol(f) && dansB(f, prep.b) && (!prep.sect || C.secteur(f) === prep.sect)).length;
    const choix = [5, 10, 20].filter((k) => k < nObj); if (nObj <= 20) choix.push(nObj); if (!choix.includes(prep.n)) prep.n = choix.find((k) => k >= Math.min(5, nObj)) || nObj;
    const plan = C.planCollecte(F, prep.dep.x, prep.dep.y, prep.n); prep.plan = plan.ordre;
    const nomS = NOM_S(prep.serie), ou = prep.b ? 'dans cette zone' : prep.sect ? `dans le secteur ${prep.sect}` : 'sur la carte';
    const depTxt = prep.dep.src === 'centre' ? (prep.b ? 'Centre de la zone affichée' : 'Centre de la carte') : prep.dep.src === 'carte' ? 'Point touché sur la carte' : `Depuis ${titre(prep.dep.f)}`;
    if (!nObj) { prep.plan = []; relancerTrace(); ouvrir('prep', `${tete('Rien à collecter ici', '', { kick: nomS, kc: coulC('collection'), retour: !!retour })}<div class="l4-vide"><p>Tous les objets de cette série ${esc(ou)} sont déjà trouvés, ou aucun n’y est situé.</p>${prep.b ? '<button type="button" class="l4-b2" data-l5-pz>Toute la carte</button>' : ''}</div>`); return; }
    if (nObj === 1) { const f = plan.ordre[0].f; prep.plan = []; relancerTrace(); ouvrir('prep', `${tete('Un seul objet à trouver', `${esc(nomS)} ${esc(ou)}`, { kick: nomS, kc: coulC('collection'), retour: !!retour })}<ul class="l4-l"><li><button type="button" class="l4-r" data-l4-go="${esc(f.id)}">${picto(f)}<span class="l4-rt"><b>${esc(titre(f))}</b><small>${esc(secteurTxt(f) || 'Secteur non précisé')}</small></span>${SV(I.chev, 18)}</button></li></ul><div class="l4-pied"><button type="button" class="l4-p" data-l4-go="${esc(f.id)}">Ouvrir la fiche</button></div>`); return; }
    ouvrir('prep', `${tete('Préparer ma collecte', `${pl(nObj, 'objet', 'objets')} à trouver ${esc(ou)}<br><span class="l4-sx">${pl(reperesZ, 'repère')} sur la carte${reperesZ > nObj ? ' : certains objets ont plusieurs emplacements possibles' : ''}</span>`, { kick: nomS, kc: coulC('collection'), retour: !!retour })}
      <p class="l4-gt">Nombre d’étapes</p><div class="l4-seg l4-seg--n" role="radiogroup" aria-label="Nombre d’objets">${choix.map((k) => `<button type="button" role="radio" aria-checked="${k === prep.n}" data-l5-n="${k}">${k === nObj && k !== 5 && k !== 10 && k !== 20 ? `Les ${k}` : k}</button>`).join('')}</div>
      <div class="l4-dep"><span class="l4-fi" style="--c:#12EBD0">${SV(I.target, 20)}</span><span class="l4-rt"><b>Point de départ</b><small>${esc(depTxt)}</small></span><button type="button" class="l4-b2 l4-b2--s" data-l5-dep aria-expanded="false">Modifier</button></div>
      <div class="l4-depc" hidden><button type="button" class="l4-b2" data-l5-dept>${SV(I.pin, 16)}Toucher la carte</button>${C.state.choisi && C.state.choisi.x != null ? `<button type="button" class="l4-b2" data-l5-depr>${SV(I.target, 16)}Depuis le repère choisi</button>` : ''}<button type="button" class="l4-b2" data-l5-depc>Centre de la zone</button></div>
      <div class="l4-note"><b>Ordre conseillé à vol d’oiseau.</b><span>Les pointillés relient les étapes en ligne droite : ils ne suivent pas les routes et n’indiquent ni temps ni distance.</span></div>
      <ol class="l4-l l4-et">${plan.ordre.map((p, i) => `<li><span class="l4-n">${i + 1}</span><span class="l4-rt"><b>${esc(titre(p.f))}</b><small>${esc(secteurTxt(p.f) || 'Secteur non précisé')}</small></span></li>`).join('')}</ol>
      <div class="l4-pied"><button type="button" class="l4-p" data-l5-go>Commencer la collecte</button></div>`, { garderDefil: !!o.garder });
    relancerTrace(); if (!o.garder || o.recadrer) requestAnimationFrame(() => cadrerEtapes(plan.ordre.map((p) => p.f)));
  }
  box.addEventListener('click', (e) => {
    if (vue !== 'prep' || !prep) return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l5N) { prep.n = +t.dataset.l5N; ouvrirPrep({ garder: true, recadrer: true }); return; }
    if (t.hasAttribute('data-l5-pz')) { prep.b = null; ouvrirPrep({ garder: true }); return; }
    if (t.hasAttribute('data-l5-dep')) { const d = $('.l4-depc', box); d.hidden = !d.hidden; t.setAttribute('aria-expanded', String(!d.hidden)); return; }
    if (t.hasAttribute('data-l5-depc')) { const b = prep.b; prep.dep = { x: b ? (b[0] + b[2]) / 2 : C.atlas.cam.x, y: b ? (b[1] + b[3]) / 2 : C.atlas.cam.y, src: 'centre' }; ouvrirPrep({ garder: true }); return; }
    if (t.hasAttribute('data-l5-depr')) { const f = C.state.choisi; prep.dep = { x: f.x, y: f.y, src: 'repere', f }; ouvrirPrep({ garder: true }); return; }
    if (t.hasAttribute('data-l5-dept')) { choixDep = true; document.body.classList.add('l5-choix'); dire('Touche la carte pour placer le point de départ'); return; }
    if (t.dataset.l4Go) { const f = reels().find((x) => x.id === t.dataset.l4Go); if (f) ouvrirRepere(f); return; }
    if (t.hasAttribute('data-l5-go')) demarrerSession();
  });
  // point de départ choisi en touchant la carte (aucune géolocalisation)
  stage() && stage().addEventListener('click', (e) => { if (!choixDep || vue !== 'prep') return; e.stopPropagation(); e.preventDefault();
    const st = stage().getBoundingClientRect(), [x, y] = C.atlas.toWorld(e.clientX - st.left, e.clientY - st.top); prep.dep = { x, y, src: 'carte' }; choixDep = false; document.body.classList.remove('l5-choix'); ouvrirPrep({ garder: true }); dire('Point de départ placé'); }, true);

  // ----- 03 : suivre / 04 : reprendre (session locale) -----
  let ses = null; // { v, serie, et:[{id,k,x,y}], cur, pas:[], ici:[], retour:{cam, sel, subs, sect, cacheT}, lieu, ts }
  // complément 7-9 (3) : chaque entrée est validée (objet, identifiant, clé logique, coordonnées finies) ; les champs optionnels sont
  // remis en forme ; une session illisible n'est jamais « réparée » au hasard : seule cette collecte est écartée, jamais la progression
  const okId = (x) => typeof x === 'string' && x.length > 0 && x.length < 200;
  const normSes = (s) => {
    if (!s || typeof s !== 'object' || s.v !== 1 || !Array.isArray(s.et)) return null;
    const et = s.et.filter((e) => e && typeof e === 'object' && okId(e.id)).map((e) => ({ id: e.id, k: okId(e.k) ? e.k : e.id, x: Number.isFinite(e.x) ? e.x : null, y: Number.isFinite(e.y) ? e.y : null }));
    const n0 = s.et.length;
    const o = { ...s, et, pas: Array.isArray(s.pas) ? s.pas.filter(okId) : [], ici: Array.isArray(s.ici) ? s.ici.filter(okId) : [], serie: typeof s.serie === 'string' ? s.serie : '', lieu: typeof s.lieu === 'string' ? s.lieu : '' };
    o.cur = Number.isInteger(s.cur) && s.cur >= 0 && s.cur < n0 ? s.cur : 0;
    // indice d'origine -> clé de l'étape active, pour la retrouver après le filtrage des entrées invalides
    const ea = s.et[o.cur]; o.curK = ea && okId(ea.id) ? (okId(ea.k) ? ea.k : ea.id) : (et[0] && et[0].k) || ''; o.curId = ea && okId(ea.id) ? ea.id : '';
    o.invalides = n0 - et.length;
    if (!o.retour || typeof o.retour !== 'object') o.retour = null;
    return o;
  };
  let sesIllisible = false;
  const lireSes = () => { sesIllisible = false; let s; try { const r = localStorage.getItem(KCOL()); if (!r) return null; s = JSON.parse(r); } catch (e) { sesIllisible = true; return null; }
    const o = normSes(s); if (!o) sesIllisible = true; return o; };
  let avisEcr = false;
  const ecrireSes = () => { try { if (ses) { const { curK, curId, invalides, ...x } = ses; localStorage.setItem(KCOL(), JSON.stringify({ ...x, ts: Date.now() })); } else localStorage.removeItem(KCOL()); avisEcr = false; }
    catch (e) { if (!avisEcr) { avisEcr = true; dire('Enregistrement impossible sur cet appareil : la reprise de cette collecte n’est pas garantie'); } } };
  const featDe = (id) => C.atlas.feats().find((f) => f.id === id);
  const trouveK = (k) => C.atlas.feats().some((f) => (f.cg || f.id) === k && C.trouves.has(f.id));
  const etatEt = (i) => { const e = ses.et[i]; return trouveK(e.k) ? 'ok' : ses.pas.includes(e.id) ? 'pas' : i === ses.cur ? 'cur' : 'todo'; };
  function traceEtapes() {
    if (vue === 'prep' && prep && prep.plan && prep.plan.length > 1) return prep.plan.map((p, i) => ({ f: p.f, i, etat: 'todo' }));
    if (ses && ses.actif && ['col', 'etapes', 'fin'].includes(vue)) return ses.et.map((e, i) => ({ f: featDe(e.id) || e, i, etat: etatEt(i) })).filter((p) => p.f && p.f.x != null);
    return null;
  }
  function demarrerSession() {
    const a = camDe(); ses = { v: 1, tok: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), serie: prep.serie, et: prep.plan.map((p) => ({ id: p.f.id, k: p.k, x: p.f.x, y: p.f.y })), cur: 0, pas: [], ici: [], lieu: prep.sect || (prep.plan[0] && C.secteur(prep.plan[0].f)) || '', retour: { cam: a, sel: [...C.sel], subs: Object.fromEntries(Object.entries(C.subs).map(([k, s]) => [k, [...s]])), sect: C.opt.sect || '', cacheT: !!C.opt.cacheT }, actif: true };
    retour = null; surFermer = null; prep = null; ecrireSes(); allerEtape(0, true);
  }
  const prochaine = (de) => { const n = ses.et.length; for (let j = 1; j <= n; j++) { const i = (de + j) % n; const s = etatEt(i); if (s === 'todo') return i; } return -1; };
  function allerEtape(i, voler) {
    ses.cur = i; ses.pas = ses.pas.filter((id) => id !== ses.et[i].id); ecrireSes(); ouvrirSuivi();
    const f = featDe(ses.et[i].id); if (f && voler) { const b = cadreUtile(); if (!dansB(f, b)) { const s = Math.max(C.atlas.cam.s, 0.45), st = stage().getBoundingClientRect(), h = box.getBoundingClientRect(); C.atlas.flyTo(f.x, f.y - Math.max(0, (st.bottom - h.top) / 2) / s, s, 0.5); } }
  }
  let occupe = false;
  function ouvrirSuivi() {
    if (!ses) return; ses.actif = true; const n = ses.et.length, faits = ses.et.filter((e) => trouveK(e.k)).length, nomS = NOM_S(ses.serie);
    const bar = (a, t) => `<span class="l4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${a}" aria-label="${a} sur ${t} trouvés dans cette collecte"><i style="width:${t ? (a / t) * 100 : 0}%"></i></span>`;
    if (faits === n) { const G = C.objetsCol(SERIE(ses.serie)), complet = G.n >= G.t;
      ouvrir('fin', `${tete(complet ? 'Série complète' : 'Collecte terminée', '', { kick: nomS, kc: coulC('collection') })}<div class="l4-pgg"><p><b>Trouvés dans cette collecte</b><b>${faits} / ${n}</b></p>${bar(faits, n)}<small>${complet ? `Tu as trouvé les ${fmt(G.t)} objets de la série. Bravo !` : `Série : ${fmt(G.n)} / ${fmt(G.t)} · il en reste ${fmt(G.t - G.n)} ailleurs.`}</small></div>
        <div class="l4-act">${complet ? '' : '<button type="button" class="l4-p l4-p--2" data-l5-nouv>Nouvelle collecte ici</button>'}<button type="button" class="l4-p" data-l5-stopok>Terminer</button></div><div class="l4-act l4-act--2"><button type="button" class="l4-b2" data-l5-pg>${SV(I.chart, 18)}Ma progression</button></div>`);
      dire(complet ? 'Série complète' : 'Collecte terminée'); relancerTrace(); return; }
    let i = ses.cur; if (etatEt(i) === 'ok' && !ses.vientDe) { const j = prochaine(i); if (j >= 0) { ses.cur = i = j; ecrireSes(); } }
    if (etatEt(i) === 'pas' || (etatEt(i) === 'ok' && !ses.vientDe)) {
      // toutes les étapes restantes ont été passées : les revoir ou mettre en pause (aucune boucle automatique)
      const P = ses.et.map((e, k) => k).filter((k) => etatEt(k) === 'pas');
      ouvrir('col', `${tete('Étapes passées', '', { kick: nomS, kc: coulC('collection') })}<div class="l4-pgg"><p><b>Trouvés dans cette collecte</b><b>${faits} / ${n}</b></p>${bar(faits, n)}<small>${pl(P.length, 'étape passée', 'étapes passées')} : elles restent à trouver.</small></div>
        <div class="l4-act"><button type="button" class="l4-p" data-l5-revoir="${P[0]}">Revoir les étapes passées</button><button type="button" class="l4-p l4-p--2" data-l5-pause>Mettre en pause</button></div>`); relancerTrace(); return; }
    const e = ses.et[i], f = featDe(e.id) || null, ok = trouveK(e.k), ind = f && !cache(f) && C.statutDe(f) !== 'nonverif' && C.indice ? C.indice(f) : '';
    ouvrir('col', `${tete(f ? titre(f) : 'Objet introuvable', esc(f ? (secteurTxt(f) || 'Secteur non précisé') : ''), { kick: `Étape ${i + 1} sur ${n}`, kc: coulC('collection') })}
      <div class="l4-pgg"><p><b>Trouvés dans cette collecte</b><b>${faits} / ${n}</b></p>${bar(faits, n)}</div>
      ${ind ? `<div class="l4-ind2"><small>Indice</small><p>${esc(ind)}</p></div>` : ''}
      <p class="l4-s">Ordre conseillé à vol d’oiseau</p>
      <div class="l4-act">${ok ? `<button type="button" class="l4-p" data-l5-suiv>Suivante${SV(I.next, 18)}</button>` : `<button type="button" class="l4-p" data-l5-ok>${SV(I.ok, 20)}Marquer comme trouvé</button><button type="button" class="l4-p l4-p--2" data-l5-pas>Passer</button>`}</div>
      <div class="l4-act l4-act--3"><button type="button" class="l4-b2" data-l5-et>${SV(I.list, 18)}Voir les étapes</button><button type="button" class="l4-b2" data-l5-fiche>${SV(I.target, 18)}Fiche</button><button type="button" class="l4-b2" data-l5-pause>${SV('<path d="M9 5v14M15 5v14"/>', 18)}Pause</button></div>`, { focus: !ses.vientDe, garderDefil: !!ses.vientDe });
    if (ses.vientDe) { const s2 = $('[data-l5-suiv]', box); if (s2) s2.focus({ preventScroll: true }); }
    ses.vientDe = false; occupe = false; relancerTrace();
  }
  function ouvrirEtapes() {
    const n = ses.et.length, nomS = NOM_S(ses.serie), lib = { ok: 'Trouvé', cur: 'En cours', pas: 'Passée', todo: 'À trouver' };
    ouvrir('etapes', `${tete('Étapes de la collecte', `${nomS} · ${pl(n, 'étape')}`, { retour: true })}<ol class="l4-l l4-et">${ses.et.map((e, i) => { const f = featDe(e.id), s = etatEt(i); return `<li><button type="button" class="l4-r" data-l5-va="${i}"${s === 'ok' ? ' aria-disabled="true"' : ''}><span class="l4-n l4-n--${s}">${s === 'ok' ? SV(I.ok, 14) : i + 1}</span><span class="l4-rt"><b>${esc(f ? titre(f) : 'Objet retiré des données')}</b><small>${lib[s]}${f ? ' · ' + esc(secteurTxt(f) || 'Secteur non précisé') : ''}</small></span></button></li>`; }).join('')}</ol>
      <p class="l4-sx">Ordre conseillé à vol d’oiseau, pas un itinéraire.</p>
      <div class="l4-act"><button type="button" class="l4-b2" data-l5-pause>${SV('<path d="M9 5v14M15 5v14"/>', 18)}Mettre en pause</button><button type="button" class="l4-b2" data-l5-stop>Arrêter</button></div>
      <div class="l4-conf" hidden><p>Arrêter la collecte ? Seule la collecte en cours est effacée, ta progression reste intacte.</p><div class="l4-act"><button type="button" class="l4-p l4-p--2" data-l5-stopok>Arrêter la collecte</button><button type="button" class="l4-b2" data-l5-stopnon>Annuler</button></div></div>`);
    retour = () => ouvrirSuivi(); relancerTrace();
  }
  function pause(msg = true) { if (!ses) return; ses.actif = false; ecrireSes(); fermer(false); relancerTrace(); majBarre(); if (msg) dire('Collecte en pause : tu peux la reprendre plus tard'); }
  function arreter() { const r = ses && ses.retour; ses = null; ecrireSes(); fermer(false); relancerTrace();
    if (r) { C.unsolo(); C.sel.clear(); r.sel.forEach((k) => C.sel.add(k)); Object.keys(C.subs).forEach((k) => delete C.subs[k]); Object.entries(r.subs || {}).forEach(([k, a]) => { C.subs[k] = new Set(a); }); C.opt.sect = r.sect || ''; C.opt.cacheT = !!r.cacheT; C.state.vide = !C.sel.size; C.comptes(); C.applyFilter(); }
    majBarre(); dire('Collecte arrêtée : les objets trouvés restent cochés'); }
  box.addEventListener('click', (e) => {
    if (!ses || !['col', 'etapes', 'fin', 'rep'].includes(vue)) return; const t = e.target.closest('button'); if (!t) return;
    const et = ses.et[ses.cur], f = et && featDe(et.id);
    if (t.hasAttribute('data-l5-ok') && f && !occupe) { occupe = true; t.setAttribute('aria-disabled', 'true');
      if (!trouveK(et.k)) { C.marquer(f, true); ses.ici = [...new Set([...ses.ici, f.id])]; C.comptes(); C.applyFilter(); majBarre(); ecrireSes();
        const tok = ses.tok, u0 = uid(), kk = et.k;
        // complément 7-9 (3) : l'annulation vise cette action, ce compte et cette collecte ; cible disparue : aucun indice invalide
        if (C.snack) C.snack('Marqué comme trouvé', () => { if (uid() !== u0) return; C.marquer(f, false);
          if (ses && ses.tok === tok) { ses.ici = ses.ici.filter((x) => x !== f.id); const j = ses.et.findIndex((x) => x.k === kk); if (j >= 0) ses.cur = j; ecrireSes(); }
          C.comptes(); C.applyFilter(); if (ses && ses.tok === tok && ['col', 'fin'].includes(vue)) ouvrirSuivi(); }); }
      dire(`${titre(f)} marqué comme trouvé`); ses.vientDe = true; ouvrirSuivi(); return; }
    if (t.hasAttribute('data-l5-suiv')) { const j = prochaine(ses.cur); if (j >= 0) allerEtape(j, true); else { ses.cur = ses.et.length - 1; ouvrirSuivi(); } return; }
    if (t.hasAttribute('data-l5-pas') && et) { ses.pas = [...new Set([...ses.pas, et.id])]; ecrireSes(); const j = prochaine(ses.cur); if (j >= 0) allerEtape(j, true); else ouvrirSuivi(); dire('Étape passée : elle reste à trouver'); return; }
    if (t.dataset.l5Revoir != null) { ses.pas = []; allerEtape(+t.dataset.l5Revoir, true); return; }
    if (t.hasAttribute('data-l5-et')) { ouvrirEtapes(); return; }
    if (t.dataset.l5Va != null && t.getAttribute('aria-disabled') !== 'true') { retour = null; allerEtape(+t.dataset.l5Va, true); return; }
    if (t.hasAttribute('data-l5-fiche') && f) { ses.actif = false; ses.fiche = true; ecrireSes(); ouvrirRepere(f); return; }
    if (t.hasAttribute('data-l5-pause')) { pause(); return; }
    if (t.hasAttribute('data-l5-pg')) { const s = ses.serie; retour = () => ouvrirSuivi(); ouvrirProgression({ serie: s }); return; }
    if (t.hasAttribute('data-l5-nouv')) { const s = ses.serie; ses = null; ecrireSes(); ouvrirPrep({ serie: s, b: cadreUtile() }); return; }
    if (t.hasAttribute('data-l5-stopok')) { arreter(); return; }
    if (t.hasAttribute('data-l5-rep')) { ses.actif = true; ecrireSes(); majBarre(); const r = ses.cur; allerEtape(etatEt(r) === 'ok' ? Math.max(0, prochaine(r)) : r, true); return; }
    if (t.hasAttribute('data-l5-stop')) { const z = $('.l4-conf', box); if (z) z.hidden = false; t.hidden = true; return; }
    if (t.hasAttribute('data-l5-stopnon')) { if (vue === 'etapes') { const z = $('.l4-conf', box), s0 = $('[data-l5-stop]', box); if (z) z.hidden = true; if (s0) { s0.hidden = false; s0.focus(); } return; } ouvrirReprise(); return; }
  });
  // reprise : réconciliation avec les données et la progression actuelles (objets trouvés ailleurs, retirés ou déplacés), expliquée
  function reconcilier(s) {
    // complément 7-9 (1) : la clé logique de l'étape active est mémorisée AVANT tout retrait ; on la retrouve ensuite par clé
    // (cg ou id), puis par emplacement ; identifiants changés : « pas » et « ici » suivent ; aucun saut silencieux
    const notes = [], F = C.atlas.feats(); let ret = 0, dep = 0, ail = 0;
    const curK = s.curK || ((s.et[s.cur] || {}).k) || '', curId = s.curId || ((s.et[s.cur] || {}).id) || '', ordre0 = s.et.map((e) => e.k), renomme = new Map();
    if (s.invalides) notes.push(`${pl(s.invalides, 'étape illisible ignorée', 'étapes illisibles ignorées')}.`);
    const vus = new Set();
    s.et = s.et.map((e) => { if (vus.has(e.k)) return null; vus.add(e.k); // un objet compte une fois, même s'il a plusieurs positions
      const f = F.find((x) => x.id === e.id);
      if (!f || !admisCol(f) || (f.cg || f.id) !== e.k) { // retiré, masqué (hv, dbl, cx, non confirmé caché) ou réattribué : autre emplacement admissible du même objet
        const alt = F.filter((x) => (x.cg || x.id) === e.k && admisCol(x)); const ref = Number.isFinite(e.x) ? e : (f || null);
        const g = alt.sort((p, q) => (ref ? Math.hypot(p.x - ref.x, p.y - ref.y) - Math.hypot(q.x - ref.x, q.y - ref.y) : 0) || (p.id < q.id ? -1 : 1))[0];
        if (g) { dep++; if (g.id !== e.id) renomme.set(e.id, g.id); return { id: g.id, k: e.k, x: g.x, y: g.y }; }
        ret++; return null; }
      if (e.x == null || e.y == null || Math.hypot(f.x - e.x, f.y - e.y) > 1) { dep++; return { ...e, x: f.x, y: f.y }; }
      return e; }).filter(Boolean);
    if (renomme.size) { s.pas = [...new Set((s.pas || []).map((id) => renomme.get(id) || id))]; s.ici = [...new Set((s.ici || []).map((id) => renomme.get(id) || id))]; }
    const ids = new Set(s.et.map((e) => e.id)); s.pas = (s.pas || []).filter((id) => ids.has(id));
    s.et.forEach((e) => { if (trouveK(e.k) && !(s.ici || []).some((id) => (featDe(id) || {}).cg === e.k || id === e.id)) ail++; });
    // étape active : par clé, sinon par identifiant, sinon la suivante encore à faire selon l'ordre initial (puis retour au début)
    let c = s.et.findIndex((e) => e.k === curK); if (c < 0 && curId) c = s.et.findIndex((e) => e.id === (renomme.get(curId) || curId));
    if (c < 0) { const p0 = Math.max(0, ordre0.indexOf(curK)), rang = new Map(ordre0.map((k, i) => [k, i])), L = s.et.map((e, i) => [i, rang.get(e.k) ?? 0]);
      const apres = L.filter(([, r]) => r > p0).sort((a, b) => a[1] - b[1]), avant = L.filter(([, r]) => r <= p0).sort((a, b) => a[1] - b[1]);
      const libre = ([i]) => !trouveK(s.et[i].k) && !s.pas.includes(s.et[i].id);
      const x = apres.find(libre) || avant.find(libre) || apres[0] || avant[0]; c = x ? x[0] : 0;
      if (curK && s.et.length) notes.push('L’étape en cours n’est plus disponible : la collecte reprend à la suivante encore à faire.'); }
    s.cur = Math.max(0, Math.min(c, s.et.length - 1));
    if (ail) notes.push(`${pl(ail, 'objet déjà trouvé', 'objets déjà trouvés')} entre-temps : compté${ail > 1 ? 's' : ''} comme trouvé${ail > 1 ? 's' : ''}.`);
    if (dep) notes.push(`${pl(dep, 'position mise à jour', 'positions mises à jour')} depuis la dernière mise à jour des données.`);
    if (ret) notes.push(`${pl(ret, 'objet retiré', 'objets retirés')} de la carte : ${ret > 1 ? 'ils ne font' : 'il ne fait'} plus partie de la collecte.`);
    delete s.curK; delete s.curId; delete s.invalides; return notes;
  }
  function ouvrirReprise() {
    const s = lireSes(); if (!s) { if (sesIllisible) { try { localStorage.removeItem(KCOL()); } catch (e) { /* */ } dire('La collecte enregistrée était illisible : elle a été retirée. Ta progression et tes favoris sont intacts.'); } majBarre(); return false; }
    ses = s; const notes = reconcilier(ses); ses.actif = false; ecrireSes();
    if (!ses.et.length) { ses = null; ecrireSes(); majBarre(); dire('La collecte enregistrée ne contient plus aucun objet'); return false; }
    const n = ses.et.length, faits = ses.et.filter((e) => trouveK(e.k)).length, nomS = NOM_S(ses.serie), pro = etatEt(ses.cur) === 'ok' ? prochaine(ses.cur) : ses.cur;
    ouvrir('rep', `${tete('Reprendre ma collecte', `${esc(ses.lieu || 'Zone choisie')} · Sur cet appareil`, { kick: nomS, kc: coulC('collection') })}
      <div class="l4-pgg"><p><b>Trouvés dans cette collecte</b><b>${faits} / ${n}</b></p><span class="l4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${faits}" aria-label="${faits} sur ${n}"><i style="width:${(faits / n) * 100}%"></i></span></div>
      ${pro >= 0 && faits < n ? `<div class="l4-dep"><span class="l4-fi" style="--c:${coulC('collection')}">${picto(featDe(ses.et[pro].id) || { cat: 'collection' })}</span><span class="l4-rt"><b>Prochaine étape</b><small>${esc(titre(featDe(ses.et[pro].id) || { nom: '' }))}</small></span><em class="l4-pn">${pro + 1} / ${n}</em></div>` : ''}
      ${notes.length ? `<div class="l4-note"><b>Mis à jour</b>${notes.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <p class="l4-s">Si tu arrêtes cette collecte, les objets déjà trouvés resteront cochés.</p>
      <div class="l4-act"><button type="button" class="l4-p" data-l5-rep>Reprendre</button><button type="button" class="l4-p l4-p--2" data-l5-stop>Arrêter</button></div>
      <div class="l4-conf" hidden><p>Arrêter la collecte ? Seule la collecte en cours est effacée, ta progression reste intacte.</p><div class="l4-act"><button type="button" class="l4-p l4-p--2" data-l5-stopok>Arrêter la collecte</button><button type="button" class="l4-b2" data-l5-stopnon>Annuler</button></div></div>`);
    relancerTrace(); return true;
  }

  // contrôle (essais) : identifiants de la zone affichée et étapes préparées, sans rien modifier
  // essais : reprise réelle (réconciliation + écran), sans autre effet ; ferme l'écran ensuite au besoin
  window.__L5R = { reprendre: () => ouvrirReprise(), reconcilier: (x) => { const o = normSes(x); if (!o) return null; const n = reconcilier(o); return { s: o, notes: n }; }, lire: () => lireSes(), get illisible() { return sesIllisible; } };
  window.__L5 = { zoneIds: () => (zn ? reels().filter((f) => C.passe(f) && dansB(f, zn.portee === 'zone' ? zn.b : null)).map((f) => f.id) : []), plan: () => (prep && prep.plan) || (ses ? ses.et.map((e) => ({ k: e.k, f: featDe(e.id) || e })) : []), get session() { return ses; } };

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
      majBarre(); majColH(); remplirCol();
    }, 30);
  };
  // colonne du site : dès qu'aucune fiche ni vue n'occupe la colonne, la zone visible y revient (sans prendre le focus)
  // intégration 1-9 : colonne de l'ordinateur : une fiche ouverte par l'utilisateur (toucher d'un repère ou d'un regroupement sur la carte,
  // résultat de recherche, liste) remplace la vue « Zone visible » ; celle-ci masquait la fiche (visibility hidden sous l4-on) et le repère
  // choisi restait sans fiche. La feuille de résultats que la carte met à jour seule (déplacement) ne ferme pas la zone.
  let tapCarte = 0, pdx = 0, pdy = 0;
  addEventListener('pointerdown', (e) => { pdx = e.clientX; pdy = e.clientY; }, true);
  let tapZone = 0; // action commencée dans la vue elle-même (collecte, étape suivante…) : la vue reste ouverte
  addEventListener('pointerup', (e) => { if (!e.target.closest) return; if (e.target.closest('.l4')) { tapZone = Date.now(); return; } if (e.target.closest('.atp-stage') && Math.hypot(e.clientX - pdx, e.clientY - pdy) < 10) tapCarte = Date.now(); }, true);
  addEventListener('keydown', (e) => { if (e.target.closest && e.target.closest('.l4')) tapZone = Date.now(); }, true);
  const zoneVersFiche = () => { if (COL() && !box.hidden && vue === 'zone' && Date.now() - tapZone > 1500) fermer(false); };
  { const s1 = window.__CARTE_SEL; window.__CARTE_SEL = (f, o) => { const r = s1 ? s1(f, o) : undefined; zoneVersFiche(); return r; }; }
  new MutationObserver(() => { if (document.body.classList.contains('acs-on') && Date.now() - tapCarte < 900) zoneVersFiche(); if (COL() && box.hidden) remplirCol(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => { box.classList.toggle('l4-col', COL()); majColH(); if (COL()) remplirCol(); }, { passive: true });
  new MutationObserver(() => { if (panel.hidden) remplirCol(); if (panel.hidden && ses && ses.fiche) { ses.fiche = false; setTimeout(() => { if (ses && box.hidden) { ses.actif = true; ouvrirSuivi(); } }, 380); } }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  { const v0 = window.__CARTE_VUE; window.__CARTE_VUE = () => { if (v0) v0(); surVue(); }; }
  { const i0 = window.__CARTE_INIT; window.__CARTE_INIT = (a) => { if (i0) i0(a); demarrer(a); }; }
  if (C.atlas) demarrer(C.atlas); else majBarre();
  // un seul écran de filtres dans l'appli : tout accès « Filtres » (fiche, liste, lien) ouvre le panneau commun
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-filtres], [data-open-f]')) return; e.preventDefault(); e.stopPropagation(); if (C.closePanel && !panel.hidden) C.closePanel(); ouvrirFiltres(); }, true);
  // un repère ouvert (fiche) ou la liste du site referme le panneau commun
  document.addEventListener('click', (e) => { if (!box.hidden && vue !== 'rech' && !(choixDep && vue === 'prep') && e.target.closest('[data-list], .at-dot, .at-cl')) fermer(); }, true);
  // clavier ouvert (iPhone) : la liste des résultats reste au-dessus du clavier et défile
  if (window.visualViewport) { const vv = window.visualViewport; const maj = () => document.body.style.setProperty('--l4-vv', Math.round(vv.height) + 'px'); vv.addEventListener('resize', maj); maj(); }
})();
