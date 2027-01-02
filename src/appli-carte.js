/* GTA 6 Facile — carte dans l'appli uniquement (jamais sur le site) : un repère choisi s'affiche seul.
   Le panneau propose « Lui seul », sa catégorie ou « Tout » autour du repère ; fermer rend les filtres, le centre et le zoom d'avant.
   Voisins : repères de la zone affichée (pas de rayon en mètres tant que l'échelle n'est pas validée).
   S'appuie sur window.__CARTE, exposé par la copie de carte.js propre à l'appli (scripts/app-bundle.mjs). */
(() => {
  'use strict';
  const C = window.__CARTE; if (!C) return;
  // carte épurée (maquettes 11-13) : commandes secondaires regroupées derrière le bouton « Calques »
  setTimeout(() => {
    const ctl = $('.atp-ctrl'); if (!ctl) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hm-btn ac-plus-b'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Plus de commandes : zoom, régions, progression, légende, mon repère');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>';
    b.addEventListener('click', () => { const on = document.body.classList.toggle('ac-plus'); b.setAttribute('aria-expanded', String(on)); });
    ctl.prepend(b);
    const q = $('.atp-search input'); if (q) q.placeholder = 'Rechercher sur la carte';
  }, 0);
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
    rendu();
  }
  function blocAncien() {
    const f = cur, z = $('.pn-c', panel); if (!f || !z) return;
    let b = $('.ac-b', z); if (!b) { b = document.createElement('section'); b.className = 'ac-b'; b.setAttribute('aria-label', 'Autour de ce repère'); }
    const ref = $('.pn-hero', z) || $('.pn-vmini', z) || $('.pn-h', z); if (ref) { if (ref.nextElementSibling !== b) ref.after(b); } else if (z.firstElementChild !== b) z.prepend(b); // photo et nom d'abord, proximité ensuite
    const nomCat = (C.cats[f.cat] || {}).nom || 'Catégorie', L = mode === 'seul' ? [] : voisins(f, mode).sort((p, q) => d2(p, f) - d2(q, f)).slice(0, 8);
    b.innerHTML = `<div class="ac-h"><b>Autour de ce repère</b><small>zone affichée</small></div>
      <div class="ac-seg" role="radiogroup" aria-label="Repères affichés">${[['seul', 'Lui seul'], ['cat', esc(nomCat)], ['tout', 'Tout']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${mode === v}" data-acm="${v}">${l}</button>`).join('')}</div>
      ${L.length ? `<ul class="ac-v">${L.map((x) => `<li><button type="button" data-acv="${esc(x.id)}">${esc(x.nom)}<small>${esc((C.cats[x.cat] || {}).nom || '')}</small></button></li>`).join('')}</ul>` : mode === 'seul' ? '' : '<p class="ac-0">Aucun autre repère dans la zone affichée. Dézoome puis choisis à nouveau.</p>'}
      <button type="button" class="ac-f" data-acf>Choisir les catégories</button>`;
    b.querySelectorAll('[data-acm]').forEach((x) => x.addEventListener('click', () => { if (mode === 'seul') figer(); mode = x.dataset.acm; appliquer(); }));
    b.querySelectorAll('[data-acv]').forEach((x) => x.addEventListener('click', () => { const g = C.atlas.feats().find((y) => y.id === x.dataset.acv); if (g) C.atlas.select(g, { fly: true, s: Math.max(C.atlas.cam.s, 0.45) }); }));
    $('[data-acf]', b).addEventListener('click', () => { const fb = $('[data-filtres]'); rendre(); C.closePanel(); if (fb) fb.click(); });
  }
  // lot 4 : un résultat de recherche hors filtre est isolé ; la vue d'avant est mémorisée avant toute modification des filtres
  window.__ACS_AVANT = () => { if (!avant) avant = photo(); };
  window.__CARTE_SEL = (f) => {
    if (!f || f.commu || f.label) return;
    if (!avant) avant = photo(); // vue d'avant le premier repère choisi : rendue à la fermeture
    reduit = !sh.hidden && vue === 'rep' && reduit; // fiche réduite par l'utilisateur : le repère suivant reste réduit tant qu'il explore la carte
    if (!cur || cur.id !== f.id) vus.clear();
    cur = f; mode = 'seul'; zone = null; vue = 'rep'; grand = false; document.body.classList.remove('acs-full'); montrer(true); appliquer();
    if (window.__CARTE_OUVERT) window.__CARTE_OUVERT();
  };

  // ===== bandeau compact extensible (maquettes 11 à 13) : remplace à l'écran le panneau du site, qui reste accessible en « Détails » / « Voir la liste »
  const ROOT = '../', SV = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', chev: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', heart: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/>', list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>', sl: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>' };
  const sh = document.createElement('section'); sh.className = 'acs'; sh.hidden = true; sh.setAttribute('aria-label', 'Repères affichés'); document.body.append(sh);
  // colonne du site sur ordinateur (hors plein écran) : la fiche est à côté de la carte, jamais dessus ; pas de niveau « réduit »
  const colonneSite = () => !document.documentElement.dataset.appli && !document.documentElement.classList.contains('lg-explore') && matchMedia('(min-width:900px)').matches;
  let vue = '', grand = false, reduit = false; // trois niveaux : réduit, intermédiaire, développé (grand)
  const urlP = (u) => ROOT + (document.documentElement.dataset.appli ? String(u || '').replace(/\/$/, '/index.html') : String(u || '')); // site : adresses propres (canoniques)
  const regNom = (f) => { const r = C.atlas.feats().find((x) => x.label && x.id === f.region); return r ? r.nom : ''; };
  const vus = new Set(); // indices de secrets révélés volontairement, pour la fiche ouverte seulement
  // ===== composant commun des fiches (refonte du 31/12) : premier toucher, fiche dépliée, « Autour » et liste de catégorie =====
  // mêmes règles que le site : indice (carte.js → indice), fiabilité (statutDe), secteur et sous-catégorie, exposés par __CARTE
  const coul = (f) => (C.cats[f.cat] || {}).color || '#10E3CC';
  const nomC = (f) => (C.cats[f.cat] || {}).court || (C.cats[f.cat] || {}).nom || '';
  const spoil = (f) => !!C.opt.spoil && (f.cat === 'secrets' || f.cat === 'missions'); // mode sans spoiler : ni photo ni indice d'un secret ou d'une mission
  // pictogramme du sous-type (le même symbole que le repère sur la carte) dans un carré teinté de la couleur de la catégorie
  // symbole propre à un objet (dessiné) : seulement quand le secret est révélé (sinon le symbole de la catégorie, neutre)
  const PROPRE = { 'o-easter-egg-283': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>' };
  const masque = (f) => f.cat === 'secrets' && !!C.opt.spoil && !vus.has(f.id);
  window.__CARTE_CACHE = (f) => masque(f); // lot 6 · 11 : la carte (libellé, symbole, miniature, nom vocal) suit la même règle // anti-spoiler : titre générique et symbole neutre jusqu'à la révélation volontaire
  const titre = (f) => (masque(f) ? 'Secret à découvrir' : f.nom);
  const picto = (f, cls) => `<span class="${cls} acs-pi" style="--c:${coul(f)}" aria-hidden="true">${masque(f) ? SV('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.8M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/>', 26) : PROPRE[f.id] && f.cat === 'secrets' && vus.has(f.id) ? SV(PROPRE[f.id], 26) : (window.LG_PICTOS && LG_PICTOS.svg(f)) || (window.LG && LG.ic ? LG.ic(f.icon || 'pin') : SV(IC.pin, 24))}</span>`;
  // photo authentique : miniature légère (carte-mini) ; absente, refusée au contrôle visuel ou en échec (hors ligne) : pictogramme, même cadre
  const vign = (f, cls) => { const s = f.th || f.img; return s && !spoil(f) ? `<img class="${cls}" src="${ROOT}${esc(s)}" alt="" loading="lazy" decoding="async" data-acs-fid="${esc(f.id)}">` : picto(f, cls); };
  const kick = (f) => { const a = [nomC(f)], s = C.sousNom ? C.sousNom(f) : f.sous, z = (C.secteur ? C.secteur(f) : '') || regNom(f); if (s && s !== a[0]) a.push(s); if (z && z !== s) a.push(z); return a.filter(Boolean); };
  const sousT = (f) => kick(f).join(' · ');
  const nature = (f) => (f.imgT === 'lieu' ? 'Photo du lieu' : f.imgT === 'illustration' ? 'Illustration, pas une capture du jeu' : f.cat === 'vehicules' || f.cat === 'armes' ? (f.imgT === 'exacte' ? 'Photo du modèle exact, pas du lieu' : 'Photo du modèle, pas du lieu') : 'Photo');
  const legende = (f) => [f.imgNote && f.imgT !== 'lieu' ? f.imgNote : nature(f), f.imgCredit].filter(Boolean).map(esc).join(' · ');
  const nrm = (x) => (window.LG && LG.norm ? LG.norm(x) : String(x).toLowerCase());
  const cache = (f) => (f.cat === 'secrets' || spoil(f)) && !vus.has(f.id);
  const CHEV = SV(IC.chev, 18), COCHE = SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 18); // chevron : ouvrir une fiche ; coche : progression seulement
  const indiceDe = (f) => (C.indice ? C.indice(f) : '');
  const blocInd = (f) => { const t = indiceDe(f); if (!t) return ''; return cache(f) ? `<button type="button" class="acs-ib" data-acs-ind>${SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 18)}${C.opt.spoil ? 'Révéler l’indice' : 'Voir l’indice'}</button>` : `<p class="acs-ind">${esc(t)}</p>`; };
  // action principale : seulement si elle fonctionne (mission existante, case « trouvé », fiche) ; sinon rien, « Autour » et le favori restent
  function action(f) {
    if (f.gar) return '';
    const bt = $('[data-found]', panel), m = f.missions && f.missions[0];
    if (f.cat === 'missions' && !spoil(f)) { const u = f.url && /^missions\//.test(f.url) ? f.url : m ? `missions/${m.id}/` : ''; if (u) return `<a class="acs-b acs-b1" href="${esc(urlP(u))}">Voir la mission${CHEV}</a>`; }
    if ((f.cat === 'collection' || f.cat === 'vehicules') && bt) { const on = bt.getAttribute('aria-pressed') === 'true', t = ($('span', bt) || bt).textContent; return `<button type="button" class="acs-b acs-b1${on ? ' on' : ''}" data-acs-found aria-pressed="${on}">${COCHE}${esc(t)}</button>`; }
    if (f.url) return `<a class="acs-b acs-b1" href="${esc(urlP(f.url))}">${f.cat === 'vehicules' ? 'Fiche du véhicule' : 'Voir la fiche'}${CHEV}</a>`;
    return '';
  }
  // progression réelle de la série (collections) : un objet à plusieurs emplacements possibles compte une fois (cg), les doublons masqués jamais
  function prog(f) {
    if (f.cat !== 'collection' || !C.trouves) return '';
    const z = C.secteur ? C.secteur(f) : ''; if (!z) return ''; // compteur seulement quand le secteur est connu
    const L = C.atlas.feats().filter((x) => !x.label && !x.dbl && !x.cx && x.cat === f.cat && x.sous === f.sous && C.secteur(x) === z), tot = new Set(L.map((x) => x.cg || x.id)), ok = new Set(L.filter((x) => C.trouves.has(x.id)).map((x) => x.cg || x.id));
    if (tot.size < 2) return ''; const p = Math.round((ok.size / tot.size) * 100);
    return `<div class="acs-pg"><p><b>${ok.size} sur ${tot.size}</b> ${esc(f.sous)} trouvés · ${esc(z)}</p><span role="progressbar" aria-valuemin="0" aria-valuemax="${tot.size}" aria-valuenow="${ok.size}" aria-label="Progression dans le secteur"><i style="width:${p}%"></i></span></div>`;
  }
  // prochains à trouver (lot 2) : même série, pas encore trouvés (un objet à plusieurs emplacements compte une fois), triés par
  // distance sur la carte à vol d'oiseau ; jamais le GPS du téléphone, jamais de mètres (aucune échelle validée)
  function prochains(f, n) {
    if (f.cat !== 'collection' || !C.trouves) return [];
    const T = C.trouves, pris = new Set(C.atlas.feats().filter((x) => x.cg && T.has(x.id)).map((x) => x.cg));
    return C.atlas.feats().filter((x) => !x.label && !x.dbl && !x.hv && x.id !== f.id && x.cat === f.cat && x.sous === f.sous && !T.has(x.id) && !(x.cg && (pris.has(x.cg) || x.cg === f.cg)))
      .sort((p, q) => d2(p, f) - d2(q, f)).slice(0, n);
  }
  const fiab = (f) => { const s = C.statuts && C.statutDe && C.statuts[C.statutDe(f)]; const p = C.precisionTxt ? C.precisionTxt(f) : ''; return s || p ? `<p class="acs-fi"${s ? ` style="--c:${esc(s.c)}"` : ''}>${s ? `<b>${esc(s.n)}</b>` : ''}<span>${esc([s && s.t, p].filter(Boolean).map((x) => String(x).replace(/[.\s]+$/, '')).join('. ') + '.')}</span></p>` : ''; };
  // ligne de liste ; « ind » (même série) : l'indice et le secteur distinguent les homonymes, au lieu de répéter la catégorie
  const ligne = (x, ind) => { const t = ind && !cache(x) ? indiceDe(x) : '', z = ind ? (C.secteur ? C.secteur(x) : '') : '', d = ind ? [t && t.length <= 110 ? t : '', z].filter(Boolean).join(' · ') || sousT(x) : sousT(x);
    return `<li><button type="button" data-acs-go="${esc(x.id)}">${vign(x, 'acs-th')}<span><b>${esc(titre(x))}</b><small>${esc(d)}</small></span>${SV(IC.chev, 18)}</button></li>`; };
  // vignette du premier toucher : agrandissable seulement si une vraie photo est disponible (sinon pictogramme, sans bouton inutile)
  const vignZ = (f) => (f.img && !spoil(f) && !KO.has(f.id) ? `<button type="button" class="acs-phb" data-acs-zoom aria-label="Agrandir la photo">${vign(f, 'acs-ph')}<i aria-hidden="true">${SV('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', 14)}</i></button>` : vign(f, 'acs-ph'));
  const tete = (f, fv) => `<div class="acs-f">${vignZ(f)}<div class="acs-t"><p class="acs-k" style="--c:${coul(f)}"><i aria-hidden="true"></i>${esc(sousT(f))}</p><h2>${esc(titre(f))}</h2>${f.lieuNom && !masque(f) ? `<small>${SV(IC.pin, 14)}${esc(f.lieuNom)}</small>` : ''}</div>
        <div class="acs-bt">${fv ? `<button type="button" class="acs-i" data-acs-fav aria-pressed="${fv.getAttribute('aria-pressed') === 'true'}" aria-label="Favori">${SV(IC.heart, 22)}</button>` : ''}<button type="button" class="acs-i" data-acs-x aria-label="Fermer la fiche">${SV(IC.x, 20)}</button></div></div>`;
  // ===== lot 6 · 04/05 : visionneuse photo (même photo que la vignette du premier toucher, aucun chargement au démarrage) =====
  // pincer centré sur les doigts, double toucher, + / −, déplacement borné, réinitialiser ; molette et clavier dans la seule
  // visionneuse ; aucun geste transmis à la carte ; focus piégé puis rendu ; échec de chargement : retour au pictogramme
  const kickPh = (f) => (f.imgT === 'lieu' ? 'Photo du lieu' : f.imgT === 'illustration' ? 'Illustration' : f.imgT === 'exacte' ? 'Variante exacte' : f.cat === 'armes' ? 'Modèle de référence' : f.cat === 'vehicules' ? 'Modèle standard' : 'Photo'); // complément 7-9 (9)
  function zoomPhoto(f, d0) {
    if (!f || !f.img || spoil(f) || $('.l6-z')) return;
    const SMAX = 5, z = document.createElement('div'); z.className = 'l6-z'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-labelledby', 'l6-zt');
    z.innerHTML = `<div class="l6-zh"><div><p class="l6-zk">${esc(kickPh(f))}</p><h2 id="l6-zt">${esc(titre(f))}</h2></div><button type="button" class="l6-zb" data-zv="x" aria-label="Fermer la photo">${SV(IC.x, 22)}</button></div>
      <div class="l6-zs" tabindex="0" aria-label="Photo : ${esc(f.nom)}. Plus et moins pour zoomer, flèches pour se déplacer, zéro pour revenir à la photo entière."><img src="${ROOT}${esc(f.img)}" alt="Photo : ${esc(f.nom)}" draggable="false"></div>
      <p class="l6-zc">${legende(f)}</p><p class="l6-zi" aria-hidden="true">${matchMedia('(pointer: coarse)').matches ? 'Pince ou touche deux fois pour zoomer' : 'Molette, double clic ou + / − pour zoomer'}</p>
      <div class="l6-zt" role="group" aria-label="Zoom"><button type="button" class="l6-zb" data-zv="-" aria-label="Dézoomer">${SV('<path d="M5 12h14"/>', 22)}</button><button type="button" class="l6-zp" data-zv="0" aria-label="Revenir à la photo entière"><output aria-live="polite">100 %</output></button><button type="button" class="l6-zb" data-zv="+" aria-label="Zoomer">${SV('<path d="M12 5v14M5 12h14"/>', 22)}</button></div>`;
    const st = $('.l6-zs', z), im = $('img', st), out = $('output', z);
    let s = 1, tx = 0, ty = 0; const P = new Map(); let g = null, tap = 0, tapXY = [0, 0];
    const borne = () => { const r = st.getBoundingClientRect(), w = im.offsetWidth * s, h = im.offsetHeight * s, mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2); tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
    const peindre = (anim) => { if (s <= 1.001) { s = 1; tx = 0; ty = 0; } borne(); im.style.transition = anim && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'transform .18s ease-out' : 'none'; im.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; out.textContent = `${Math.round(s * 100)} %`; $('[data-zv="-"]', z).disabled = s <= 1; $('[data-zv="+"]', z).disabled = s >= SMAX; };
    // zoom autour d'un point de l'écran (doigts, curseur ou centre) : ce point reste sous le doigt
    const zoomA = (s1, cx, cy, anim) => { const r = st.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2); s1 = Math.max(1, Math.min(SMAX, s1)); tx = px - (px - tx) * (s1 / s); ty = py - (py - ty) * (s1 / s); s = s1; peindre(anim); };
    const centre = () => { const r = st.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    st.addEventListener('pointerdown', (e) => { e.stopPropagation(); st.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()]; g = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s0: s, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tx0: tx, ty0: ty }; }
      else if (P.size === 1) g = { pan: [e.clientX, e.clientY, tx, ty], mv: 0 }; });
    st.addEventListener('pointermove', (e) => { if (!P.has(e.pointerId)) return; e.stopPropagation(); P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size >= 2 && g && g.d) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const r = st.getBoundingClientRect(), c0 = [g.m[0] - (r.left + r.width / 2), g.m[1] - (r.top + r.height / 2)], s1 = Math.max(1, Math.min(SMAX, g.s0 * d / g.d));
        tx = (m[0] - (r.left + r.width / 2)) - (c0[0] - g.tx0) * (s1 / g.s0); ty = (m[1] - (r.top + r.height / 2)) - (c0[1] - g.ty0) * (s1 / g.s0); s = s1; peindre(false); }
      else if (g && g.pan) { const dx = e.clientX - g.pan[0], dy = e.clientY - g.pan[1]; g.mv = Math.max(g.mv, Math.hypot(dx, dy)); if (s > 1) { tx = g.pan[2] + dx; ty = g.pan[3] + dy; peindre(false); } } });
    const fini = (e) => { if (!P.has(e.pointerId)) return; e.stopPropagation(); P.delete(e.pointerId);
      if (!P.size && g && g.pan && g.mv < 8 && e.type === 'pointerup') { const t = performance.now(); if (t - tap < 320 && Math.hypot(e.clientX - tapXY[0], e.clientY - tapXY[1]) < 30) { tap = 0; zoomA(s > 1.4 ? 1 : 2.5, e.clientX, e.clientY, true); } else { tap = t; tapXY = [e.clientX, e.clientY]; } }
      if (P.size === 1) { const [p] = [...P.values()]; g = { pan: [p[0], p[1], tx, ty], mv: 99 }; } else if (!P.size) g = null; };
    st.addEventListener('pointerup', fini); st.addEventListener('pointercancel', fini);
    st.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); zoomA(s * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY, false); }, { passive: false });
    ['touchstart', 'touchmove', 'gesturestart', 'gesturechange'].forEach((t) => z.addEventListener(t, (e) => { e.stopPropagation(); if (t !== 'touchstart') e.preventDefault(); }, { passive: false }));
    const fin = () => { z.remove(); removeEventListener('keydown', k, true); removeEventListener('resize', rs); document.body.classList.remove('l6-zon'); if (d0 && d0.isConnected) d0.focus({ preventScroll: true }); };
    const rs = () => peindre(false);
    const k = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(); return; }
      if (e.key === 'Tab') { const L = [...z.querySelectorAll('button:not([disabled]),[tabindex="0"]')]; const i = L.indexOf(document.activeElement); e.preventDefault(); (L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length] || L[0]).focus(); return; }
      const [cx, cy] = centre();
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomA(s * 1.5, cx, cy, true); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomA(s / 1.5, cx, cy, true); }
      else if (e.key === '0') { e.preventDefault(); s = 1; peindre(true); }
      else if (/^Arrow/.test(e.key) && document.activeElement === st && s > 1) { e.preventDefault(); const d = 60; if (e.key === 'ArrowLeft') tx += d; if (e.key === 'ArrowRight') tx -= d; if (e.key === 'ArrowUp') ty += d; if (e.key === 'ArrowDown') ty -= d; peindre(true); }
    };
    z.addEventListener('click', (e) => { const b = e.target.closest('[data-zv]'); if (!b) return; const [cx, cy] = centre(); const a = b.dataset.zv;
      if (a === 'x') fin(); else if (a === '+') zoomA(s * 1.5, cx, cy, true); else if (a === '-') zoomA(s / 1.5, cx, cy, true); else { s = 1; peindre(true); } });
    // photo indisponible (hors ligne, média retiré) : la visionneuse se ferme, la fiche garde son pictogramme
    im.addEventListener('error', () => { fin(); vignKo(f); C.snack('Photo indisponible pour le moment'); }, { once: true });
    im.addEventListener('load', () => peindre(false), { once: true });
    addEventListener('keydown', k, true); addEventListener('resize', rs); document.body.classList.add('l6-zon'); document.body.append(z); peindre(false); $('[data-zv="x"]', z).focus();
  }
  // vignette en échec (hors ligne sans photo, média retiré) : pictogramme, plus de bouton d'agrandissement inutile
  const KO = new Set();
  // un seul gestionnaire pour toutes les vignettes marquées data-acs-fid (fiche, liste « Autour », résultats) : il remplace d'un coup
  // chaque exemplaire encore affiché ; une image déjà retirée (autre échec simultané, nouveau rendu de la fiche) est ignorée
  const vignKo = (f) => { KO.add(f.id); document.querySelectorAll(`[data-acs-fid="${CSS.escape(f.id)}"]`).forEach((im) => { const b = im.closest('.acs-phb'), cible = b || im; if (!cible.isConnected || !cible.parentNode) return; const p = document.createElement('span'); p.innerHTML = picto(f, im.className); cible.replaceWith(p.firstElementChild); }); };
  document.addEventListener('error', (e) => { const im = e.target; if (im && im.tagName === 'IMG' && im.isConnected && im.dataset && im.dataset.acsFid) { const f = C.atlas && C.atlas.feats().find((x) => x.id === im.dataset.acsFid); if (f) vignKo(f); } }, true);

  // ===== lot 7 · 12 : signaler une erreur, en local — motif, précision facultative, aperçu modifiable, Copier ; rien n'est envoyé =====
  // le brouillon (précision, aperçu retouché) survit au changement de motif ; Échap et Retour Android ferment ; focus piégé puis rendu
  function signaler(f, d0) {
    if ($('.l7-sg')) return;
    const z = document.createElement('div'); z.className = 'l7-sg atp-panel'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-labelledby', 'pn-sig-t');
    z.innerHTML = C.signalerHtml(f).replace(' hidden aria-labelledby', ' aria-labelledby');
    const fin = () => { z.remove(); removeEventListener('keydown', k, true); if (d0 && d0.isConnected) d0.focus({ preventScroll: true }); };
    const k = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(); } else if (e.key === 'Tab') { const L = [...z.querySelectorAll('input:checked, textarea, button')]; const i = L.indexOf(document.activeElement); e.preventDefault(); (L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length] || L[0]).focus(); } };
    document.body.append(z); C.brancherSignal(f, $('[data-sig]', z), fin); addEventListener('keydown', k, true);
    $('input[name="pn-sig-c"]:checked', z).focus();
  }
  // ===== lot 6 · 06 : partage d'un lien précis (?focus=ID sur l'adresse publique HTTPS de la carte) =====
  // jamais localhost, capacitor, aperçu, paramètre privé, fragment ni donnée de compte ; titre neutre pour un secret protégé
  const lienPublic = (f) => {
    if (!f || f.commu || f.label || f.perso || !/^[A-Za-z0-9_-]{1,80}$/.test(String(f.id)) || !C.atlas || !C.atlas.feats().some((x) => x.id === f.id && !x.commu)) return '';
    let u; try { u = new URL((document.querySelector('link[rel="canonical"]') || {}).href || ''); } catch (e) { return ''; }
    if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|\[)/.test(u.hostname) || /netlify|preview|capacitor|deploy-preview|vercel/.test(u.hostname) || !/\/carte\/$/.test(u.pathname)) return '';
    return `${u.origin}${u.pathname}?focus=${encodeURIComponent(f.id)}`;
  };
  const titrePart = (f) => (f.cat === 'secrets' && C.opt.spoil ? 'Un repère de la carte GTA 6 Facile' : `${f.nom} · carte GTA 6 Facile`);
  function partager(f, d0) {
    const url = lienPublic(f); if (!url) { C.snack('Ce repère ne peut pas être partagé'); return; }
    const Sh = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share, natif = !!(Sh || navigator.share), copie = !!(navigator.clipboard && navigator.clipboard.writeText);
    const z = document.createElement('div'); z.className = 'l6-pt'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-labelledby', 'l6-pt');
    z.innerHTML = `<div class="l6-ptb"><div class="l6-zh"><div><p class="l6-zk">Partage</p><h2 id="l6-pt">Partager ce repère</h2></div><button type="button" class="l6-zb" data-p="x" aria-label="Fermer">${SV(IC.x, 22)}</button></div>
      <div class="l6-po">${picto(f, 'l6-pi')}<span><b>${esc(titre(f))}</b><small>${esc(sousT(f))}</small></span></div>
      <p class="l6-pn">Le lien ouvre la fiche publique sur le site. Ta progression reste privée.</p>
      <div class="l6-pm" hidden><label for="l6-pu">Lien à copier</label><input id="l6-pu" readonly value="${esc(url)}"></div>
      <div class="l6-pa">${natif ? '<button type="button" class="acs-b acs-b1" data-p="s">Partager le lien</button>' : ''}${copie ? `<button type="button" class="acs-b${natif ? '' : ' acs-b1'}" data-p="c">Copier le lien</button>` : ''}</div></div>`;
    const fin = () => { z.remove(); removeEventListener('keydown', k, true); if (d0 && d0.isConnected) d0.focus({ preventScroll: true }); };
    const manuel = () => { const m = $('.l6-pm', z); m.hidden = false; const i = $('input', m); i.focus(); i.select(); };
    const k = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(); } else if (e.key === 'Tab') { const L = [...z.querySelectorAll('button,input:not([hidden])')].filter((x) => x.offsetParent); const i = L.indexOf(document.activeElement); e.preventDefault(); (L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length] || L[0]).focus(); } };
    z.addEventListener('click', async (e) => { if (e.target === z) return fin(); const b = e.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p;
      if (a === 'x') return fin();
      if (a === 's') { try { if (Sh) await Sh.share({ title: titrePart(f), url, dialogTitle: 'Partager ce repère' }); else await navigator.share({ title: titrePart(f), url }); fin(); }
        catch (err) { const n = String((err && (err.name || err.message)) || ''); if (/Abort|cancel/i.test(n)) return; if (copie) b.nextElementSibling && b.nextElementSibling.focus(); else manuel(); } return; } // annulé : silencieux
      if (a === 'c') { try { await navigator.clipboard.writeText(url); fin(); C.snack('Lien copié'); } catch (err) { manuel(); } }
    });
    addEventListener('keydown', k, true); document.body.append(z); if (!natif && !copie) manuel(); else $('[data-p="s"], [data-p="c"]', z).focus();
  }
  window.__L6 = Object.assign(window.__L6 || {}, { partager, zoomPhoto, lienPublic });
  // bouton Retour d'Android (lot 6.1) : ferme d'abord ce qui est ouvert sur la carte, du plus haut au plus bas (visionneuse ou
  // partage, vue Zone/Étapes/Mes vues, fiche, liste, plein écran) ; renvoie false quand il n'y a plus rien à fermer
  const vu = (e) => !!e && !e.hidden && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  window.__retourCarte = () => {
    for (const [q, b] of [['.l6-z', '[data-zv=x]'], ['.l6-pt', '[data-p=x]'], ['.l4', '[data-l4-x], [data-l5-stopnon]'], ['.acs', '[data-acs-x]'], ['.atp-panel', '[data-x]']]) {
      const e = document.querySelector(q); if (!vu(e)) continue;
      const x = [...e.querySelectorAll(b)].find(vu); if (x) { x.click(); return true; }
    }
    if (document.documentElement.classList.contains('lg-explore')) { const x = document.querySelector('[data-quit-explore]'); if (x) { x.click(); return true; } }
    return false;
  };
  // garage (rubrique Garages et propriétés) : l'état « possédé » est celui de la fiche du site (bouton [data-gar-own] du panneau),
  // seule source de vérité : le bouton du bandeau le déclenche, donc carte, fiche, compteurs et compte restent synchronisés
  const GTY = { payant: ['Payant', '#3ddc84'], gratuit: ['Gratuit', '#ff5c8a'], deblocable: ['À débloquer', '#b388ff'], exclusif: ['Exclusif', '#ffc53d'] };
  const dolA = (n) => `${Math.round(n).toLocaleString('fr-FR')} $`;
  function garS(f) {
    const G = f.gar; if (!G) return '';
    const T = GTY[G.t] || GTY.payant, bo = $('[data-gar-own]', panel), on = !!bo && bo.getAttribute('aria-pressed') === 'true';
    return `<div class="acs-gar" style="--gc:${T[1]}"><div class="acs-gar-l"><span class="acs-gar-ty">${T[0]}</span><b>${G.px ? dolA(G.px) : G.t === 'exclusif' ? esc(G.ed || 'Contenu exclusif') : 'Gratuit'}</b><span>${G.pl ? `${G.pl} place${G.pl > 1 ? 's' : ''}` : ''}</span>${G.px && G.pxr ? `<small>${dolA(G.pxr)} avec −20 %</small>` : ''}</div>
      <div class="acs-gar-a">${bo ? `<button type="button" class="acs-gar-b${on ? ' on' : ''}" data-acs-gown aria-pressed="${on}">${SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 18)}${on ? 'Possédé' : 'Je le possède'}</button>` : ''}<a class="acs-gar-f" href="${document.documentElement.dataset.appli ? `${ROOT}index.html#/g/${esc(G.id)}` : `${ROOT}encyclopedie/garages/${esc(G.id)}/`}">Fiche du garage${SV(IC.chev, 16)}</a></div></div>`;
  }
  function montrer(on) { sh.hidden = !on; document.body.classList.toggle('acs-on', on); if (!on) { grand = false; reduit = false; sh.classList.remove('acs-g', 'acs-r'); } }
  function proches(n) {
    const st = $('.atp-stage').getBoundingClientRect(), tp = $('.atp-top'), y0 = tp ? Math.max(0, tp.getBoundingClientRect().bottom - st.top) : 0;
    const y1 = sh.hidden ? st.height : Math.max(y0 + 40, sh.getBoundingClientRect().top - st.top), cx = st.width / 2, cy = (y0 + y1) / 2;
    return C.atlas.inView().filter((x) => !x.commu).map((x) => { const [sx, sy] = C.atlas.toScreen(x.x, x.y); return [x, sx, sy]; })
      .filter(([, , sy]) => sy >= y0 && sy <= y1).sort((a, b) => Math.hypot(a[1] - cx, a[2] - cy) - Math.hypot(b[1] - cx, b[2] - cy)).slice(0, n).map((a) => a[0]);
  }
  // complément 7-9 (5) : le repère choisi reste dans l'espace utile (hors fiche, hors barre du haut) après ouverture,
  // changement de hauteur, « Autour » ou rotation ; la carte ne bouge que si le repère est réellement masqué
  let tVis = 0;
  function garderVisible() {
    // intégration 1-9 : mesure après l'animation de hauteur de la fiche (0,26 s), jamais à mi-course ; fiche développée :
    // la carte n'a plus d'espace utile, elle ne bouge pas (sinon le repère glissait sous la fiche, sans raison)
    cancelAnimationFrame(tVis); clearTimeout(garderVisible.t); garderVisible.t = setTimeout(() => { tVis = requestAnimationFrame(() => {
      if (!cur || vue !== 'rep' || sh.hidden || !C.atlas || grand) return; const f = cur, stg = $('.atp-stage'); if (!stg || f.x == null) return;
      const st = stg.getBoundingClientRect(), r = sh.getBoundingClientRect(), tp = $('.atp-top'), y0 = tp ? Math.max(0, tp.getBoundingClientRect().bottom - st.top) : 0;
      const cote = r.width < st.width * 0.7; // fiche latérale (ordinateur) ou feuille du bas (mobile)
      const zx0 = cote ? r.right - st.left : 0, zx1 = st.width, zy0 = y0; let zy1 = cote ? st.height : r.top - st.top;
      // barre de navigation du bas du site (tabbar), visible sur mobile : le repère ne doit pas rester dessous
      const tb = $('.tabbar'), rb = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect() : null;
      if (rb && rb.height && rb.width > rb.height && rb.top < st.bottom) zy1 = Math.min(zy1, rb.top - st.top); // barre horizontale du bas seulement (sur grand écran, c'est une colonne à gauche)
      if (zy1 - zy0 < 36 || zx1 - zx0 < 60) return; // très petit paysage : on recentre tout de même dès 36 px de carte libre
      const [sx, sy] = C.atlas.toScreen(f.x, f.y), m = Math.min(28, (zy1 - zy0) / 2 - 2);
      if (sx >= zx0 + m && sx <= zx1 - m && sy >= zy0 + m && sy <= zy1 - m) return;
      const s = C.atlas.cam.s, wx = (zx0 + zx1) / 2, wy = (zy0 + zy1) / 2;
      const cam = C.atlas.cam; C.atlas.flyTo(cam.x - (wx - sx) / s, cam.y + (wy - sy) / s, s, 0.3); // d'après la position réelle à l'écran (la carte a une marge intérieure)
    }); }, 280);
  }
  addEventListener('resize', () => garderVisible(), { passive: true });
  function rendu() {
    if (reduit && colonneSite()) reduit = false;
    if (reduit) grand = false;
    sh.classList.toggle('acs-g', grand); sh.classList.toggle('acs-r', reduit);
    const niv = reduit ? 'réduite' : grand ? 'développée' : 'intermédiaire';
    // poignée (glisser ou toucher : niveau suivant) + commande explicite réduire / développer, accessibles au lecteur d'écran
    const poignee = `<div class="acs-pr"><button type="button" class="acs-p" data-acs-p aria-label="Fiche ${niv} : toucher pour ${reduit ? 'l’afficher à mi-hauteur' : grand ? 'revenir à mi-hauteur' : 'la développer'}"><i></i></button><button type="button" class="acs-niv" data-acs-niv aria-expanded="${!reduit}" aria-label="${reduit ? 'Développer la fiche' : 'Réduire la fiche'}">${SV(reduit ? '<path d="M6 15l6-6 6 6"/>' : '<path d="M6 9l6 6 6-6"/>', 22)}</button></div>`;
    if (vue === 'rep' && cur && reduit) {
      const f = cur, fv = $('.pn-fav', panel);
      sh.innerHTML = `${poignee}<div class="acs-f acs-fr">${vignZ(f)}<div class="acs-t"><h2>${esc(titre(f))}</h2><p>${esc(nomC(f))}</p></div>
        <div class="acs-bt">${fv ? `<button type="button" class="acs-i" data-acs-fav aria-pressed="${fv.getAttribute('aria-pressed') === 'true'}" aria-label="Favori">${SV(IC.heart, 22)}</button>` : ''}<button type="button" class="acs-i" data-acs-x aria-label="Fermer">${SV(IC.x, 20)}</button></div></div>`;
    } else if (vue === 'rep' && cur) {
      const f = cur, nomCat = (C.cats[f.cat] || {}).court || (C.cats[f.cat] || {}).nom || 'Catégorie', fv = $('.pn-fav', panel), L = grand && mode !== 'seul' ? voisins(f, mode).sort((p, q) => d2(p, f) - d2(q, f)).slice(0, 12) : [];
      // seul : description complète qui contient déjà l'indice, affichée une seule fois
      const t = indiceDe(f), d = String(f.desc || '').trim(), plus = grand && !cache(f) && d && nrm(d) !== nrm(t) ? d : '', seul = plus && t && nrm(plus).includes(nrm(t)), a = action(f), hero = grand && f.img && !spoil(f);
      sh.innerHTML = `${poignee}${tete(f, fv)}
        ${hero ? `<figure class="acs-hero"><button type="button" data-acs-zoom aria-label="Agrandir la photo"><img src="${ROOT}${esc(f.imgS || f.img)}" alt="Photo : ${esc(f.nom)}" decoding="async"></button><figcaption>${legende(f)}</figcaption></figure>` : ''}
        ${grand && !hero && !masque(f) && C.extrait ? C.extrait(f, C.cats[f.cat] || {}, f.precision !== 'exacte').replace('pn-hero pn-ext pn-more', 'pn-ext acs-ext') : ''}
        ${masque(f) ? `<div class="l6-sp">${SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>', 22)}<span><b>Mode anti-spoiler actif</b><small>Le nom, la photo et l’indice restent cachés. Révéler ce secret ne révèle pas les autres.</small></span></div><div class="l6-spa"><button type="button" class="acs-b acs-b1" data-acs-ind>Révéler ce secret</button><button type="button" class="acs-b" data-acs-x>Retour à la carte</button></div>` : seul ? '' : blocInd(f)}${plus ? `<p class="acs-d${seul ? ' acs-d--seul' : ''}">${esc(plus)}</p>` : ''}
        ${(() => { if (f.cat !== 'collection' || masque(f)) return ''; if (!grand && innerHeight < 700) return ''; // petit écran : le premier toucher reste au tiers, la suggestion est dans la fiche dépliée
          const L = prochains(f, grand ? 3 : 1); if (!L.length) return '';
          return grand ? `<div class="acs-h"><b>Prochains à trouver</b><small>à vol d’oiseau, pas un itinéraire</small></div><ul class="acs-l">${L.map((x) => ligne(x, true)).join('')}</ul>`
            : `<button type="button" class="acs-nx" data-acs-go="${esc(L[0].id)}">${SV('<path d="M5 12h14M13 6l6 6-6 6"/>', 18)}<span>Prochain à trouver : <b>${esc(L[0].nom)}</b><small>le plus proche sur la carte, à vol d’oiseau</small></span></button>`; })()}
        ${(() => { if (!f.vs || masque(f)) return ''; // complément 7-9 (10) : véhicule à plusieurs endroits, choix du lieu sans quitter la fiche
          const L = C.atlas.feats().filter((x) => x.vs === f.vs && !x.label); if (L.length < 2) return ''; const i = L.findIndex((x) => x.id === f.id); if (i < 0) return '';
          const pv = L[(i - 1 + L.length) % L.length], nx = L[(i + 1) % L.length], lieu = (x) => esc(x.lieuNom || nomC(x));
          return `<div class="acs-sb" role="group" aria-label="Emplacements de ce véhicule"><button type="button" class="acs-sbb" data-acs-vs="${esc(pv.id)}" data-acs-sens="p" aria-label="Emplacement précédent : ${lieu(pv)}">${SV('<path d="M15 6l-6 6 6 6"/>', 20)}</button><span class="acs-sbn">Emplacement ${i + 1} / ${L.length} <small>de ce véhicule</small></span><button type="button" class="acs-sbb" data-acs-vs="${esc(nx.id)}" data-acs-sens="n" aria-label="Emplacement suivant : ${lieu(nx)}">${SV('<path d="M9 6l6 6-6 6"/>', 20)}</button></div>`; })()}
        ${grand ? prog(f) : ''}
        ${grand && f.cat === 'collection' && !masque(f) && window.__L4 ? `<div class="acs-l4"><button type="button" class="acs-b acs-b1" data-acs-l4nx>${SV('<path d="M5 12h14M13 6l6 6-6 6"/>', 18)}Prochain à trouver</button><button type="button" class="acs-b" data-acs-l4pg>${SV('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 18)}Ma progression</button></div>` : ''}
        ${grand && f.missions && f.missions.length && !spoil(f) ? `<ul class="acs-mis">${f.missions.slice(0, 6).map((m) => `<li><a href="${esc(urlP('missions/' + m.id + '/'))}">${SV('<path d="M5 21V4h11l-2 4 2 4H5"/>', 16)}<span>${esc(m.t)}</span></a></li>`).join('')}</ul>` : ''}
        <div class="acs-a">${a}<button type="button" class="acs-b acs-au" data-acs-au aria-pressed="${mode !== 'seul'}">${SV('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', 18)}${a ? 'Autour' : 'Explorer autour'}</button>${lienPublic(f) ? `<button type="button" class="acs-b acs-pt" data-acs-part aria-label="Partager ce repère">${SV('<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', 18)}<span>Partager</span></button>` : ''}</div>
        ${garS(f)}
        ${grand ? fiab(f) : ''}
        ${grand && !masque(f) && C.incertitude ? C.incertitude(f).replace('pn-incert pn-more', 'pn-incert acs-inc') : ''}
        ${grand || mode !== 'seul' ? `<div class="acs-h"><b>Autour</b><small>zone visible</small></div>
        <div class="ac-seg" role="radiogroup" aria-label="Repères affichés autour">${[['seul', 'Lui seul'], ['cat', esc(nomCat)], ['tout', 'Tout']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${mode === v}" data-acm="${v}">${l}</button>`).join('')}</div>${mode !== 'seul' ? `<p class="acs-portee" role="status">Affichage temporaire : ${mode === 'tout' ? 'toutes les catégories' : `seulement ${esc(nomCat)}`} autour de ce repère. Tes filtres reviennent à la fermeture.</p>` : ''}` : ''}
        ${L.length ? `<ul class="acs-l">${L.map(ligne).join('')}</ul>` : grand && mode !== 'seul' ? '<p class="ac-0">Aucun autre repère dans la zone visible. Dézoome puis choisis à nouveau.</p>' : ''}
        ${grand ? `<button type="button" class="acs-ch" data-acf>${SV(IC.sl, 22)}<span>Choisir les catégories</span>${SV(IC.chev, 18)}</button>` : ''}
        ${grand ? `<div class="acs-plus">${f.url ? `<a class="acs-b acs-b1" href="${esc(urlP(f.url))}">Voir la fiche complète</a>` : ''}<button type="button" class="acs-b" data-acs-det>Tous les détails</button>${window.LG_CONTACT && C.signalerHtml ? '<button type="button" class="acs-b" data-acs-sig>Signaler une erreur</button>' : ''}</div>` : ''}`;
      garderVisible();
    } else if (vue === 'cat' && C.sel.size) {
      const k = [...C.sel], cat = C.cats[k[0]] || {}; const P = proches(grand ? 25 : 1); // repères de la zone visible, du centre vers les bords (jamais l'ancien contenu du panneau)
      sh.innerHTML = `${poignee}<div class="acs-ct"><h2>${k.length > 1 ? k.length + ' catégories' : esc(cat.court || cat.nom || '')}</h2><button type="button" class="acs-vl" data-acs-liste>${SV(IC.list, 22)}Voir la liste</button></div>
        ${reduit ? '' : P.length ? `<ul class="acs-l">${P.map(ligne).join('')}</ul>` : '<p class="ac-0">Aucun repère de ces catégories dans la zone visible. Dézoome ou déplace la carte.</p>'}`;
    } else { montrer(false); }
  }
  const pleine = (ouvrir) => { montrer(false); document.body.classList.add('acs-full'); if (ouvrir) { const t = $('[data-tg]', panel); if (t && panel.dataset.taille !== 'grand') t.click(); } };
  sh.addEventListener('click', (e) => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.hasAttribute('data-acs-p')) { if (glisse) return; if (reduit) reduit = false; else grand = !grand; rendu(); }
    else if (t.hasAttribute('data-acs-niv')) { reduit = !reduit; grand = false; rendu(); }
    else if (t.hasAttribute('data-acs-x')) C.closePanel();
    else if (t.hasAttribute('data-acs-au') && cur) { if (mode === 'seul') { figer(); mode = 'cat'; } else mode = 'seul'; appliquer(); const n = $('[data-acs-au]', sh); if (n) n.focus(); } // « Autour » en un geste, retour immédiat au second
    else if (t.hasAttribute('data-acs-ind') && cur) { vus.add(cur.id); rendu(); const p = $('.acs-ind', sh); if (p) { p.tabIndex = -1; p.focus(); } }
    else if (t.hasAttribute('data-acs-zoom') && cur) zoomPhoto(cur, t);
    else if (t.hasAttribute('data-ext') && cur) { grand = false; rendu(); C.atlas.flyTo(cur.x, cur.y, Math.max(C.atlas.cam.s, 0.6), 0.5); }
    else if (t.hasAttribute('data-acs-sig') && cur) signaler(cur, t);
    else if (t.hasAttribute('data-acs-part') && cur) partager(cur, t);
    else if (t.hasAttribute('data-acs-l4nx') && cur && window.__L4) window.__L4.prochain(cur); // lot 4 : écran « Prochain à trouver »
    else if (t.hasAttribute('data-acs-l4pg') && cur && window.__L4) window.__L4.progression(cur); // lot 4 : « Ma progression » de la série
    else if (t.hasAttribute('data-acs-found')) { const bt = $('[data-found]', panel); if (bt) { bt.click(); rendu(); const n = $('[data-acs-found]', sh); if (n) n.focus(); } }
    else if (t.hasAttribute('data-acs-gown')) { const bo = $('[data-gar-own]', panel); if (bo) { bo.click(); rendu(); } }
    else if (t.hasAttribute('data-acs-fav')) { const fv = $('.pn-fav', panel); if (fv) { fv.click(); t.setAttribute('aria-pressed', fv.getAttribute('aria-pressed')); } }
    else if (t.dataset.acm) { if (mode === 'seul') figer(); mode = t.dataset.acm; appliquer(); }
    else if (t.dataset.acsVs) { const g = C.atlas.feats().find((y) => y.id === t.dataset.acsVs), sens = t.dataset.acsSens; // même bouton reçoit le focus après le rendu
      if (g) { if (C.ensureShown) C.ensureShown(g); C.atlas.select(g, { fly: true, s: Math.max(C.atlas.cam.s, 0.45) }); setTimeout(() => { const n = sh.querySelector(`[data-acs-sens="${sens}"]`); if (n) n.focus({ preventScroll: true }); }, 60); } }
    else if (t.dataset.acsGo) { const g = C.atlas.feats().find((y) => y.id === t.dataset.acsGo); if (g) C.atlas.select(g, { fly: true, s: Math.max(C.atlas.cam.s, 0.45) }); }
    else if (t.hasAttribute('data-acf')) { const fb = $('[data-filtres]'); montrer(false); if (cur) { rendre(); C.closePanel(); } if (fb) fb.click(); }
    else if (t.hasAttribute('data-acs-liste') && panel.hidden && C.openResults) { C.openResults(); pleine(true); } // sélection multiple : la liste du site n'est pas encore ouverte
    else if (t.hasAttribute('data-acs-liste') || t.hasAttribute('data-acs-det')) pleine(true);
  });
  // annulation (« Annuler » du bandeau du site) : la fiche reprend aussitôt l'état réel du repère
  document.addEventListener('click', (e) => { if (e.target.closest('[data-snack-undo]')) setTimeout(() => { if (cur && !sh.hidden && vue === 'rep') rendu(); }, 0); });
  // photo en échec (hors ligne, fichier absent ou illisible) : pictogramme aussitôt, même cadre, sans nouvel essai ; photo dépliée retirée
  // (intégration 1-9, correction du 02/01) : les vignettes data-acs-fid sont traitées par vignKo (document, phase de capture, avant la fiche) ;
  // ce gestionnaire ne traite plus que la photo dépliée. Auparavant il remplaçait aussi, par outerHTML, une image que vignKo venait de retirer :
  // « Failed to set the 'outerHTML' property on 'Element': This element has no parent node » (Autour, fiche développée, photos indisponibles).
  sh.addEventListener('error', (e) => { const i = e.target; if (!(i instanceof HTMLImageElement) || !i.isConnected || !sh.contains(i)) return;
    if (i.dataset.acsFid) { const f = C.atlas.feats().find((x) => x.id === i.dataset.acsFid); if (f) vignKo(f); return; }
    const h = i.closest('.acs-hero'); if (h) h.remove(); }, true);
  // glisser : la fiche suit le doigt, puis se cale sur le niveau voisin (haut : développer ; bas : réduire, puis fermer).
  // Un seul doigt ; ignoré si le contenu défile ; les gestes de la fiche ne passent jamais à la carte (zoom et déplacement intacts).
  let glisse = null;
  sh.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button > 0 || (sh.scrollTop > 0 && !e.target.closest('.acs-pr')) || e.target.closest('.ac-seg, .acs-l')) { glisse = null; return; }
    glisse = { y: e.clientY, id: e.pointerId, bouge: false };
  });
  sh.addEventListener('pointermove', (e) => {
    if (!glisse || e.pointerId !== glisse.id) return; const dy = e.clientY - glisse.y;
    if (!glisse.bouge && Math.abs(dy) < 8) return;
    glisse.bouge = true; sh.classList.add('acs-drag'); sh.style.transform = `translateY(${dy > 0 ? dy : Math.max(-40, dy * .35)}px)`;
  });
  const finGlisse = (e) => {
    if (!glisse || e.pointerId !== glisse.id) return; const g = glisse, dy = e.clientY - g.y;
    sh.classList.remove('acs-drag'); sh.style.transform = '';
    if (!g.bouge) { glisse = null; return; }
    if (dy < -36) { if (reduit) reduit = false; else grand = true; rendu(); }
    else if (dy > 36) { if (grand) { grand = false; rendu(); } else if (!reduit && !colonneSite()) { reduit = true; rendu(); } else if (vue === 'rep') C.closePanel(); else montrer(false); }
    setTimeout(() => { glisse = null; }, 0); // le clic qui suit un glissement n'agit pas
  };
  sh.addEventListener('pointerup', finGlisse); sh.addEventListener('pointercancel', finGlisse);
  ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => sh.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  // déplacer la carte quand la fiche est à mi-hauteur : elle se réduit (le repère reste choisi et affiché) pour libérer la vue
  { const st = $('.atp-stage'); let p0 = null;
    if (st) { st.addEventListener('pointerdown', (e) => { p0 = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; }, { passive: true });
      st.addEventListener('pointermove', (e) => { if (!p0 || sh.hidden || reduit || grand || vue !== 'rep' || colonneSite()) return; if (Math.hypot(e.clientX - p0.x, e.clientY - p0.y) > 14) { p0 = null; reduit = true; rendu(); } }, { passive: true });
      addEventListener('pointerup', () => { p0 = null; }, { passive: true }); } }
  // hauteur de la fiche publiée en variable CSS : les commandes de la carte restent juste au-dessus, jamais dessous
  new ResizeObserver(() => document.body.style.setProperty('--acs-h', (sh.hidden ? 0 : Math.round(sh.getBoundingClientRect().height)) + 'px')).observe(sh);
  new MutationObserver(() => document.body.style.setProperty('--acs-h', (sh.hidden ? 0 : Math.round(sh.getBoundingClientRect().height)) + 'px')).observe(sh, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.atp-cats [data-cat]')) setTimeout(() => { if (cur) return; if (C.sel.size) { vue = 'cat'; grand = false; document.body.classList.remove('acs-full'); montrer(true); rendu(); } else montrer(false); }, 350);
    else if (e.target.closest('[data-filtres],[data-list]')) { montrer(false); document.body.classList.add('acs-full'); }
    else if (e.target.closest('[data-explore]') && !cur) setTimeout(() => { if (panel.hidden) voirFeuille(); }, 120); // plein écran : la feuille reste cohérente à l'entrée et à la sortie
  }, true);
  const q0 = $('.atp-search input'); if (q0) q0.addEventListener('focus', () => { if (window.__GF_RENDU_FOCUS) return; montrer(false); document.body.classList.add('acs-full'); });
  // libellés courts sans troncature dans les filtres ; bouton principal « Appliquer les filtres »
  new MutationObserver(() => {
    panel.querySelectorAll('.pn-fcb[data-fc]').forEach((b) => { const c = C.cats[b.dataset.fc], n = b.querySelector('b'); if (c && n && c.court && n.textContent !== c.court) { n.title = n.textContent; n.textContent = c.court; } });
    const rz = $('[data-reset-in]', panel), hd = $('.pn-h', panel); if (rz && hd && $('.pn-fcats', panel) && rz.parentElement !== hd) hd.insertBefore(rz, $('[data-x]', hd));
    const v = $('[data-voir] span', panel); if (v && v.textContent !== 'Appliquer les filtres') v.textContent = 'Appliquer les filtres';
  }).observe(panel, { childList: true, subtree: true });

  // ===== vue de la carte (corrige le décalage vers l'océan ~1 s après l'ouverture) =====
  // Avant : la position était enregistrée toutes les 1,5 s, même sans geste (vol vers un repère d'un lien, états transitoires),
  // sans contrôle, puis rejouée 450 ms après l'ouverture : saut visible, parfois vers une zone vide.
  // Maintenant : première ouverture = Leonida entière ; ensuite, la dernière position VOLONTAIRE (glisser, pincer, molette, zoom,
  // recentrage), vérifiée (centre sur Leonida, zoom valide), appliquée dès la création de la carte, sans animation.
  const KCAM = 'gf:carte-cam2';
  const P0 = new URLSearchParams(location.search), special = ['cat', 'f', 'focus', 'gerer', 'glitch', 'mission', 'pop', 'region', 'sc', 'sect', 'perso', 'q'].some((k) => P0.has(k));
  let terre = null; // emprise des repères = Leonida
  const emprise = (a) => { if (terre) return terre; const F = a.feats().filter((f) => !f.commu && !f.label); if (F.length < 20) return null; const q = (L, p) => L[Math.floor((L.length - 1) * p)]; // 1er et 99e centiles : quelques repères isolés hors des côtes ne comptent pas
    const xs = F.map((f) => f.x).sort((u, v) => u - v), ys = F.map((f) => f.y).sort((u, v) => u - v); terre = { x0: q(xs, 0.01), x1: q(xs, 0.99), y0: q(ys, 0.01), y1: q(ys, 0.99) }; return terre; };
  const valide = (a, c) => { const t = emprise(a); return c && [c.x, c.y, c.s].every(Number.isFinite) && c.s > 0.005 && c.s <= 0.76 && (!t || (c.x >= t.x0 && c.x <= t.x1 && c.y >= t.y0 && c.y <= t.y1)); };
  // 29/12 (essais iPhone 1.0.2) : la position n'est gardée que pendant la session (stockage de session, vidé à chaque lancement
  // de l'appli) : chaque lancement ouvre Leonida entière, centrée ; une fiche ouverte puis refermée, une connexion ou un passage
  // en arrière-plan retrouvent la carte où elle était. Filtres, favoris et progression restent mémorisés sur l'appareil.
  const SES = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { sessionStorage.removeItem(k); } catch (e) {} } };
  const lireCam = () => { try { return JSON.parse(SES.get(KCAM) || 'null'); } catch (e) { return null; } };
  let voulu = false, pret = false, s0 = 0;
  // 25/12 : un cadrage n'est rejoué que s'il est plus serré que Leonida entière (sinon : vue centrée par défaut, et l'enregistrement est effacé),
    const ZUTILE = 1.02;
  const utile = (c) => s0 > 0 && c.s >= s0 * ZUTILE;
  // filtres choisis (catégories, sous-catégories, options) : mémorisés sur l'appareil et rétablis à l'ouverture ;
  // une ouverture par lien (repère, mission, catégorie…) garde ses propres filtres et ne modifie pas ceux mémorisés
  const KFIL = 'gf:carte-filtres';
  const DEFO = { verif: false, cacheT: false, rares: false, spoil: false, favs: false, gl: false, tousv: false, prouve: false, approx: true, nonconf: false, sect: '' };
  let filtresPrets = false, kf = '';
  const instantane = () => { const o = {}; Object.keys(DEFO).forEach((k) => { if (C.opt[k] !== DEFO[k]) o[k] = C.opt[k]; });
    const sb = {}; Object.keys(C.subs).forEach((k) => { if (C.subs[k] && C.subs[k].size) sb[k] = [...C.subs[k]]; });
    return { v: 1, cats: C.state.vide ? [] : [...C.sel], subs: sb, opt: o }; };
  const memoriserFiltres = () => { if (!filtresPrets || special || C.state.solo || C.state.glitch || C.state.pop) return;
    const v = instantane(), k = JSON.stringify(v); if (k === kf) return; kf = k; try { localStorage.setItem(KFIL, k); } catch (e) {} };
  function restaurerFiltres(a) {
    let m = null; try { m = JSON.parse(localStorage.getItem(KFIL) || 'null'); } catch (e) {}
    const cats = C.cats || {};
    if (m && m.v === 1) {
      const L = (m.cats || []).filter((k) => cats[k]);
      if (L.length) { C.sel.clear(); L.forEach((k) => C.sel.add(k)); C.state.vide = false;
        Object.entries(m.subs || {}).forEach(([k, v]) => { if (cats[k] && Array.isArray(v) && v.length) C.subs[k] = new Set(v.map(String)); }); }
      Object.entries(m.opt || {}).forEach(([k, v]) => { if (k in DEFO && typeof v === typeof DEFO[k]) C.opt[k] = v; });
      C.applyFilter();
    }
    kf = JSON.stringify(instantane()); filtresPrets = true;
    const sf = a.setFilter; a.setFilter = (fn) => { sf(fn); queueMicrotask(memoriserFiltres); };
  }
  const vueInitiale = (a) => {
    if (pret) return; pret = true;
    try { localStorage.removeItem('gf:carte-cam'); localStorage.removeItem(KCAM); } catch (e) {} // anciennes positions enregistrées sur l'appareil (1.0.0 à 1.0.2) : jamais rejouées
    s0 = a.cam.s; // zoom de la vue « Leonida entière » (calculé pour cet écran)
    const c = special ? null : lireCam();
    if (c && valide(a, c) && utile(c)) a.setVue({ x: c.x, y: c.y, s: c.s }); // position exacte de la session (vérifiée : centre sur Leonida, zoom plus serré que la vue entière) else if (c && !special) SES.del(KCAM);
    // lot 6 · 06/11 : un lien reçu garde ses propres filtres, mais la protection anti-spoiler du destinataire s'applique toujours
    if (special) { try { const m = JSON.parse(localStorage.getItem(KFIL) || 'null'); if (m && m.opt && m.opt.spoil === true) { C.opt.spoil = true; C.applyFilter(); } } catch (e) { /* */ } }
    if (!special) setTimeout(() => restaurerFiltres(a), 0); // après l'initialisation de carte.js : ni panneau ni recadrage automatiques
    // marquer les gestes volontaires ; la position n'est enregistrée qu'après eux
    const st = a.stage; const vouloir = () => { voulu = true; };
    st.addEventListener('pointerdown', vouloir, true); st.addEventListener('wheel', vouloir, { capture: true, passive: true });
    // intégration 1-9 : un enregistrement pouvait tomber pendant un glissement commencé juste après un pincement (caméra pas encore
    // déplacée) et clore le geste : la fin de chaque geste réarme donc l'enregistrement (position finale, après l'inertie)
    addEventListener('pointerup', (e) => { if (st.contains(e.target)) voulu = true; }, true); addEventListener('pointercancel', (e) => { if (st.contains(e.target)) voulu = true; }, true);
    document.addEventListener('click', (e) => { if (e.target.closest('[data-z],[data-recentrer],.at-cl,.at-dot')) voulu = true; }, true);
    let k0 = ''; // enregistrement une fois la caméra immobile (après l'inertie ou le vol déclenché par le geste)
    setInterval(() => { if (!voulu || avant || document.querySelector('.atp-stage.is-drag')) return; const v = { x: a.cam.x, y: a.cam.y, s: a.cam.s }, k = [Math.round(v.x), Math.round(v.y), v.s.toFixed(4)].join();
      if (k !== k0) { k0 = k; return; } voulu = false; try { if (valide(a, v) && utile(v)) SES.set(KCAM, JSON.stringify(v)); else if (v.s < s0 * ZUTILE) SES.del(KCAM); } catch (e) {} }, 700);
    // 29/12 (essai émulateur Android) : un geste suivi aussitôt d'une fiche ou d'une mise en arrière-plan est aussi enregistré
    // au moment de quitter la carte (appareil lent : la caméra n'avait pas encore été vue immobile deux fois)
    const sortie = () => { if (!voulu || avant) return; const v = { x: a.cam.x, y: a.cam.y, s: a.cam.s }; voulu = false; try { if (valide(a, v) && utile(v)) SES.set(KCAM, JSON.stringify(v)); else if (v.s < s0 * ZUTILE) SES.del(KCAM); } catch (e) {} };
    addEventListener('pagehide', sortie); document.addEventListener('visibilitychange', () => { if (document.hidden) sortie(); });
    document.addEventListener('click', (e) => { if (e.target.closest('a[href]')) sortie(); }, true);
  };
  window.__CARTE_INIT = (a) => { vueInitiale(a); couleurs(a); };

  // ===== couleurs des catégories (identiques sur la carte, les puces, les filtres et la légende) ; le turquoise reste la couleur de l'appli =====
  const COUL = { vehicules: '#FF8A1F', argent: '#34D17A', armes: '#FF4B55', secrets: '#FF5FC1', collection: '#A47CFF', missions: '#FFD23F', activites: '#4FA3FF', proprietes: '#C9884A', commerces: '#F3EBDD', services: '#98A2B3' };
  const ORDRE = ['vehicules', 'argent', 'armes', 'secrets', 'collection', 'missions', 'activites', 'proprietes', 'commerces', 'services'];
  const NOMS = { vehicules: 'Véhicules', argent: 'Argent', armes: 'Armes', secrets: 'Secrets', collection: 'Collections', missions: 'Missions', activites: 'Activités', proprietes: 'Garages et propriétés', commerces: 'Commerces', services: 'Services' };
  function couleurs(a) {
    const ORIG = {}; Object.entries(COUL).forEach(([k, c]) => { if (!C.cats[k]) return; ORIG[String(C.cats[k].color).toLowerCase()] = c; C.cats[k].color = c; C.cats[k].court = NOMS[k]; });
    // tout élément du site coloré par catégorie (puces, filtres, légende, raccourcis, panneaux) reprend la même couleur et le même nom court
    const teinter = (r = document) => { r.querySelectorAll('[data-cat],[data-fc],[style*="--c"]').forEach((e) => { const k = e.dataset.cat || e.dataset.fc, v = e.style.getPropertyValue('--c').trim().toLowerCase(); const c = COUL[k] || ORIG[v]; if (c && v !== c.toLowerCase()) e.style.setProperty('--c', c); }); };
    teinter(); new MutationObserver(() => teinter(panel)).observe(panel, { childList: true, subtree: true });
    const lg = document.querySelector('[data-legende], .atp-leg'); if (lg) new MutationObserver(() => teinter(lg)).observe(lg, { childList: true, subtree: true });
    barre(a); a.render(true);
  }
  // ===== barre des catégories : toutes, défilante, sélection multiple, Tout afficher / Tout masquer ; Filtres reste fixe à droite =====
  function barre(a) {
    const bc = document.querySelector('.atp-cats'); if (!bc || bc.dataset.ac) return; bc.dataset.ac = '1';
    const modele = bc.querySelector('.atp-chip[data-cat]');
    ORDRE.forEach((k) => { if (!C.cats[k]) return; let b = bc.querySelector(`[data-cat="${k}"]`);
      if (!b && modele) { b = modele.cloneNode(true); b.dataset.cat = k; b.title = C.cats[k].nom || NOMS[k]; const n = b.querySelector('[data-n]'); if (n) n.dataset.n = k; }
      if (!b) return; const sp = b.querySelector('span'); if (sp) sp.textContent = NOMS[k]; b.style.setProperty('--c', COUL[k]); b.classList.add('ac-chip'); bc.append(b); });
    const mk = (cls, txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'atp-chip ac-chip-x ' + cls; b.textContent = txt; b.addEventListener('click', fn); bc.append(b); return b; };
    const tous = mk('ac-tous', 'Tout afficher', () => { C.unsolo(); C.state.pop = ''; C.state.lq = ''; C.sel.clear(); ORDRE.forEach((k) => C.cats[k] && C.sel.add(k)); C.state.vide = false; C.applyFilter(); marquer(); voirFeuille(); });
    const aucun = mk('ac-aucun', 'Tout masquer', () => { C.unsolo(); C.state.pop = ''; C.sel.clear(); C.state.vide = true; C.applyFilter(); marquer(); voirFeuille(); });
    // « À trouver » (lot 2) : masque les repères déjà trouvés, réversible (option mémorisée avec les filtres, progression intacte)
    const atr = mk('ac-atr', 'À trouver', () => { C.opt.cacheT = !C.opt.cacheT; C.comptes(); C.applyFilter(); marquer(); });
    const rs = bc.querySelector('[data-reset]'); if (rs) bc.append(rs); // « Réinitialiser » en fin de barre, jamais tronqué
    // sélection multiple : un toucher ajoute ou retire la catégorie (la logique « catégorie seule » du site est interceptée)
    bc.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b || !bc.contains(b)) return; e.stopPropagation(); e.preventDefault();
      const k = b.dataset.cat; C.unsolo(); C.state.pop = ''; C.state.lq = '';
      if (C.state.vide) C.sel.clear(); if (C.sel.has(k)) C.sel.delete(k); else C.sel.add(k); delete C.subs[k];
      C.state.vide = !C.sel.size; C.applyFilter(); marquer(); voirFeuille(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, true);
    const sf = a.setFilter; a.setFilter = (fn) => { sf(fn); queueMicrotask(marquer); };
    function marquer() { const n = C.state.vide ? 0 : C.sel.size;
      bc.querySelectorAll('[data-cat]').forEach((b) => { const on = !C.state.vide && !C.state.solo && C.sel.has(b.dataset.cat); b.classList.toggle('ac-on', on); b.setAttribute('aria-pressed', String(on)); });
      atr.setAttribute('aria-pressed', String(!!C.opt.cacheT));
      tous.setAttribute('aria-pressed', String(n === ORDRE.length)); aucun.setAttribute('aria-pressed', String(n === 0 && !C.state.solo)); }
    marquer();
    const debut = () => { bc.scrollLeft = 0; }; debut(); requestAnimationFrame(debut); setTimeout(debut, 400); // la barre s'ouvre sur Véhicules (le premier)
  }
  window.__ACS_VOIR = () => voirFeuille(); // lot 4 : panneau commun refermé, la feuille de catégorie revient
  function voirFeuille() { setTimeout(() => { if (cur || !panel.hidden) return; /* lot 6.1 : une liste ouverte entre-temps (regroupement) garde la main */ if (C.sel.size && !C.state.vide) { vue = 'cat'; grand = false; document.body.classList.remove('acs-full'); montrer(true); rendu(); } else montrer(false); }, 50); }
  // ===== bouton « Recentrer sur Leonida » =====
  setTimeout(() => { const ctl = $('.atp-ctrl'); if (!ctl || ctl.querySelector('[data-recentrer]')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'hm-btn ac-rc'; b.dataset.recentrer = ''; b.setAttribute('aria-label', 'Recentrer sur Leonida'); b.title = 'Recentrer sur Leonida';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
    b.addEventListener('click', () => { if (C.atlas) { voulu = true; C.atlas.reset(); } }); ctl.prepend(b); }, 0);
  if (C.atlas) window.__CARTE_INIT(C.atlas); // carte déjà créée (données en cache)

  // repères personnels (gf:reperes, sur cet appareil) : « Mon repère », puis toucher la carte ; toucher un repère pour le renommer ou le supprimer
  (() => {
    const st = $('.atp-stage'); if (!st) return;
    const lire = () => { try { return JSON.parse(localStorage.getItem('gf:reperes') || '[]'); } catch (e) { return []; } };
    const ecrire = (L) => { try { localStorage.setItem('gf:reperes', JSON.stringify(L)); } catch (e) {} try { const m = JSON.parse(localStorage.getItem('gf:ea-maj') || '{}'); m.reperes = Date.now(); localStorage.setItem('gf:ea-maj', JSON.stringify(m)); } catch (e) {} };
    const svg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    const couche = document.createElement('div'); couche.className = 'rp-c'; st.append(couche);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rp-b'; b.innerHTML = svg + '<span>Mon repère</span>'; b.setAttribute('aria-pressed', 'false'); st.append(b);
    const aide = document.createElement('p'); aide.className = 'rp-a'; aide.hidden = true; aide.textContent = 'Touche la carte pour poser ton repère'; st.append(aide);
    let pose = false, cle = '';
    const mode = (on) => { pose = on; b.setAttribute('aria-pressed', String(on)); aide.hidden = !on; st.classList.toggle('rp-pose', on); };
    const monde = (sx, sy) => { const c = C.atlas.cam, [ox, oy] = C.atlas.toScreen(c.x, c.y); return [c.x + (sx - ox) / c.s, c.y - (sy - oy) / c.s]; };
    function dessiner() {
      if (!C.atlas || !C.atlas.cam) { requestAnimationFrame(dessiner); return; }
      const L = lire(), c = C.atlas.cam, k = c.x + ':' + c.y + ':' + c.s + ':' + L.length + ':' + L.map((x) => x.n).join();
      if (k !== cle) { cle = k; couche.innerHTML = L.map((x) => { const [sx, sy] = C.atlas.toScreen(x.x, x.y); return `<button class="rp" data-rp="${esc(x.id)}" style="left:${sx}px;top:${sy}px" aria-label="Mon repère : ${esc(x.n)}">${svg}<span>${esc(x.n)}</span></button>`; }).join(''); }
      requestAnimationFrame(dessiner);
    }
    requestAnimationFrame(dessiner);
    b.addEventListener('click', () => mode(!pose));
    let d0 = null;
    st.addEventListener('pointerdown', (e) => { d0 = pose ? [e.clientX, e.clientY] : null; }, true);
    st.addEventListener('pointerup', (e) => {
      if (!pose || !d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 8 || e.target.closest('button')) return;
      e.stopPropagation(); const r = st.getBoundingClientRect(), [x, y] = monde(e.clientX - r.left, e.clientY - r.top);
      const L = lire(), n = (prompt('Nom du repère', 'Repère ' + (L.length + 1)) || '').replace(/[<>]/g, '').trim().slice(0, 40);
      mode(false); if (!n) return;
      L.unshift({ id: 'r' + Date.now().toString(36), n, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, ts: Date.now() }); ecrire(L);
    }, true);
    couche.addEventListener('click', (e) => {
      const t = e.target.closest('[data-rp]'); if (!t) return; e.stopPropagation();
      const L = lire(), i = L.findIndex((x) => x.id === t.dataset.rp); if (i < 0) return;
      const n = prompt('Renommer le repère (laisser vide pour le supprimer)', L[i].n); if (n === null) return;
      if (n.trim()) L[i].n = n.replace(/[<>]/g, '').trim().slice(0, 40); else L.splice(i, 1); ecrire(L);
    });
    const q = new URLSearchParams(location.search).get('perso');
    if (q === 'nouveau') mode(true);
    else if (q) { const r = lire().find((x) => x.id === q); if (r) setTimeout(() => C.atlas.flyTo(r.x, r.y, Math.max(C.atlas.cam.s, 0.6), 0.6), 300); }
  })();
  // regroupement « Au même endroit » : sa liste s'affiche au-dessus de tout (la feuille la cachait) ; elle se referme
  // d'elle-même quand plus aucun de ses repères n'est à l'écran ; la feuille de catégorie suit la zone visible
  let grp = null, tV = 0;
  // appuis rapides : pendant 650 ms après une ouverture, ni la carte ni le panneau apparu sous le doigt ne réagissent à un nouvel appui
  let tOuv = 0, tPe = 0;
  const ouvert = () => { tOuv = Date.now(); panel.style.pointerEvents = 'none'; sh.style.pointerEvents = 'none'; clearTimeout(tPe); tPe = setTimeout(() => { panel.style.pointerEvents = ''; sh.style.pointerEvents = ''; }, 650); };
  window.__CARTE_BLANC = () => Date.now() - tOuv > 650; window.__CARTE_OUVERT = ouvert;
  window.__CARTE_GRP = (m) => { grp = new Set(m.map((f) => f.id)); montrer(false); document.body.classList.remove('acs-full'); ouvert();
    // panneau ouvert par-dessus le regroupement (paysage, tablette) : la carte glisse pour le garder visible à côté de sa liste
    requestAnimationFrame(() => { if (!grp || C.atlas.inView().some((f) => grp.has(f.id))) return; const x = m.reduce((t, f) => t + f.x, 0) / m.length, y = m.reduce((t, f) => t + f.y, 0) / m.length; C.atlas.flyTo(x, y, C.atlas.cam.s, 0.45); }); };
  window.__CARTE_VUE = () => { clearTimeout(tV); tV = setTimeout(() => {
    if (grp && !panel.hidden && $('[data-rl]', panel)) { const st = $('.atp-stage').getBoundingClientRect(); if (!C.atlas.feats().some((f) => { if (!grp.has(f.id)) return false; const [sx, sy] = C.atlas.toScreen(f.x, f.y); return sx >= 0 && sx <= st.width && sy >= 0 && sy <= st.height; })) C.closePanel(); }
    else if (!cur && !sh.hidden && vue === 'cat') rendu();
  }, 250); };
  new MutationObserver(() => {
    if (!panel.hidden) return;
    grp = null;
    const avaitRep = !!cur; rendre(); document.body.classList.remove('acs-full');
    if (C.sel.size && !C.state.lq) { vue = 'cat'; grand = false; montrer(true); rendu(); } else montrer(false);
    if (avaitRep && !C.sel.size) montrer(false);
    // repère refermé : il ne reste pas « actif » (sinon il passe au-dessus de son voisin aux mêmes coordonnées, qui devient impossible à choisir)
    if (avaitRep && C.state.choisi && !C.state.solo) { const k = $('[data-keep-off]'); if (k) k.click(); else { C.state.choisi = null; C.atlas.clearActive(); } }
  }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
})();
