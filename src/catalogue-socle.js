/* GTA 6 Facile — lots 8-9 : socle commun des catalogues véhicules et armes du site.
   Grille (vue initiale) ou galerie, mémorisée par rubrique et par profil sur cet appareil (gf:cat-vue:<rubrique>:<profil>, invité séparé).
   Même liste, mêmes éléments : seul l'habillage change (aucun doublon, aucun téléchargement en plus).
   Filtres dans un panneau (bas de l'écran sur mobile, côté sur ordinateur) : les réglages s'appliquent à un brouillon dont le vrai total
   s'affiche ; fermer sans valider rétablit l'état précédent ; Réinitialiser garde la recherche.
   Favori (cœur, lg:favs, géré par app.js) distinct de la possession (garage, arme obtenue). Amélioration progressive : sans JavaScript, la page reste la liste complète. */
(() => {
  'use strict';
  const SVG = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    grille: SVG('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
    galerie: SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>'),
    filt: SVG('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    coeur: SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    gar: SVG('<path d="M3 10l9-6 9 6v11H3z"/><path d="M7 21v-7h10v7M7 17h10"/>'),
  };
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => { try { return localStorage.getItem('lg:sb-uid') || 'invite'; } catch (e) { return 'invite'; } };
  const lireMode = (r) => { try { return localStorage.getItem(`gf:cat-vue:${r}:${uid()}`) === 'galerie' ? 'galerie' : 'grille'; } catch (e) { return 'grille'; } };
  const ecrireMode = (r, m) => { try { localStorage.setItem(`gf:cat-vue:${r}:${uid()}`, m); } catch (e) { /* mode privé */ } };
  const favs = () => { try { return JSON.parse(localStorage.getItem('lg:favs') || '[]'); } catch (e) { return []; } };
  const trouves = () => { try { return new Set(JSON.parse(localStorage.getItem('lg:carte-trouves') || '[]')); } catch (e) { return new Set(); } };
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // o : { root, rub, cartes() -> éléments, id(c), fav(c) -> {id,type,t,u,i,c}, possede?(c, t) , controles: élément des filtres,
  //       barre: élément avant lequel placer la barre, champ: champ de recherche, compte() -> n, actifs() -> n, instantane(), restaurer(s), vider(), apres?() }
  window.GFCat = function (o) {
    const root = o.root; root.classList.add('gfcat');
    const mode = lireMode(o.rub); root.dataset.cmode = mode;

    // ---------- barre : présentation + Filtres ----------
    const seg = document.createElement('div'); seg.className = 'gfc-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Présentation du catalogue');
    seg.innerHTML = ['grille', 'galerie'].map((m) => `<button type="button" data-gfc-mode="${m}" aria-pressed="${m === mode}" aria-label="${m === 'grille' ? 'Grille' : 'Galerie'}" title="${m === 'grille' ? 'Grille' : 'Galerie'}">${IC[m]}</button>`).join('');
    const bf = document.createElement('button'); bf.type = 'button'; bf.className = 'gfc-fil'; bf.setAttribute('aria-haspopup', 'dialog'); bf.dataset.gfcFil = '';
    const majBouton = () => { const n = o.actifs(); bf.classList.toggle('on', !!n); bf.innerHTML = `${IC.filt}<span>Filtres</span>${n ? `<b>${n}</b>` : ''}`; bf.setAttribute('aria-label', n ? `Filtres (${n} actif${n > 1 ? 's' : ''})` : 'Filtres'); };
    const outils = document.createElement('div'); outils.className = 'gfc-outils';
    o.champ.parentNode.insertBefore(outils, o.champ); outils.append(o.champ, bf, seg);
    const place = document.createComment('filtres'); o.controles.before(place); o.controles.classList.add('gfc-ctl');
    majBouton();

    // ---------- présentation : le premier élément visible reste en tête ----------
    const haut = () => Math.max(0, (document.querySelector('.topbar, header.site, .hdr') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom);
    const premier = () => o.cartes().find((c) => !c.hidden && c.offsetParent && c.getBoundingClientRect().bottom > haut() + 40);
    const recaler = (c, k = 4, d = 16) => { if (!c || !c.offsetParent) return; window.scrollTo(0, window.scrollY + c.getBoundingClientRect().top - haut() - d); if (k) requestAnimationFrame(() => recaler(c, k - 1, d)); };
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-gfc-mode]'); if (!b || root.dataset.cmode === b.dataset.gfcMode) return;
      const c = premier(); ecrireMode(o.rub, b.dataset.gfcMode); root.dataset.cmode = b.dataset.gfcMode;
      seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      if (!reduit()) { root.classList.remove('gfc-fondu'); void root.offsetWidth; root.classList.add('gfc-fondu'); }
      recaler(c); garder(c);
    });
    // intégration 1-9 : appareil lent : des vignettes qui finissent de se charger au-dessus de l'élément de tête le décalaient après
    // les 5 images du recalage ; pendant 1,5 s, chaque chargement le recale, sauf si l'utilisateur fait lui-même défiler la page
    let ancre = null, ancreFin = 0, ancreD = 16;
    const lache = () => { ancre = null; };
    const garder = (c, d = 16) => { ancre = c; ancreD = d; ancreFin = Date.now() + 1500; };
    ['wheel', 'touchmove', 'keydown'].forEach((t) => addEventListener(t, lache, { passive: true, capture: true }));
    root.addEventListener('load', () => { if (ancre && Date.now() < ancreFin) recaler(ancre, 0, ancreD); else ancre = null; }, true);

    // ---------- favori (cœur) et possession sur chaque carte ----------
    const F = new Set(favs().map((x) => x.type + ':' + x.id)), T = trouves();
    o.cartes().forEach((c) => {
      const f = o.fav(c); if (!f) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gfc-fav'; b.dataset.fav = JSON.stringify(f);
      b.setAttribute('aria-pressed', F.has(f.type + ':' + f.id)); b.setAttribute('aria-label', `Favori : ${f.t}`); b.innerHTML = IC.coeur; c.appendChild(b);
      if (o.possede && o.possede(c, T)) c.classList.add('gfc-own');
    });
    if (o.possede) { const m = () => { const t = trouves(); o.cartes().forEach((c) => c.classList.toggle('gfc-own', !!o.possede(c, t))); }; document.addEventListener('lg:remote', m); addEventListener('storage', (e) => { if (e.key === 'lg:carte-trouves') m(); }); }

    // ---------- panneau de filtres ----------
    let ouvert = null;
    function ouvrir() {
      if (ouvert) return;
      const avant = o.instantane(), retour = document.activeElement;
      const fond = document.createElement('div'); fond.className = 'gfc-fond';
      const p = document.createElement('div'); p.className = 'gfc-panneau'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'gfc-t');
      p.innerHTML = `<div class="gfc-h"><h2 id="gfc-t">Filtres</h2><button type="button" class="gfc-x" data-gfc-x aria-label="Fermer sans appliquer">${IC.x}</button></div><div class="gfc-c"></div>
        <div class="gfc-p"><button type="button" class="btn gfc-ok" data-gfc-ok></button><button type="button" class="gfc-rz" data-gfc-rz>Réinitialiser</button></div>`;
      p.querySelector('.gfc-c').appendChild(o.controles);
      const ok = p.querySelector('[data-gfc-ok]');
      const total = () => { const n = o.compte(); ok.textContent = n ? `Afficher ${n} résultat${n > 1 ? 's' : ''}` : 'Aucun résultat'; ok.setAttribute('aria-disabled', String(!n)); };
      const obs = () => requestAnimationFrame(total);
      p.addEventListener('click', obs); p.addEventListener('input', obs); p.addEventListener('change', obs);
      const fermer = (appliquer) => {
        if (!appliquer) o.restaurer(avant);
        place.after(o.controles); fond.remove(); p.remove(); ouvert = null;
        document.documentElement.classList.remove('gfc-on'); document.removeEventListener('keydown', clavier, true);
        majBouton(); if (o.apres) o.apres(); setTimeout(() => window.dispatchEvent(new Event('gfc:etat')), 0);
        (retour && retour.isConnected ? retour : bf).focus({ preventScroll: true });
      };
      const clavier = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(false); return; }
        if (e.key !== 'Tab') return;
        const L = [...p.querySelectorAll('button, input, select, a[href]')].filter((x) => !x.disabled && x.offsetParent); if (!L.length) return;
        if (e.shiftKey && document.activeElement === L[0]) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === L[L.length - 1]) { e.preventDefault(); L[0].focus(); }
      };
      p.addEventListener('click', (e) => {
        if (e.target.closest('[data-gfc-x]')) fermer(false);
        else if (e.target.closest('[data-gfc-ok]')) { if (o.compte()) fermer(true); }
        else if (e.target.closest('[data-gfc-rz]')) { o.vider(); obs(); }
      });
      fond.addEventListener('click', () => fermer(false));
      document.body.append(fond, p); document.documentElement.classList.add('gfc-on'); document.addEventListener('keydown', clavier, true);
      ouvert = { fermer }; total(); requestAnimationFrame(() => p.querySelector('[data-gfc-x]').focus());
    }
    bf.addEventListener('click', ouvrir);
    window.__gfcFermer = () => { if (!ouvert) return false; ouvert.fermer(false); return true; };

    // ---------- complément 7-9 (7) : état du catalogue conservé pendant la session, par rubrique ----------
    // filtres du panneau + état propre au catalogue (o.etat / o.remettre : recherche, famille, tri quand ils ne sont pas dans l'adresse) ;
    // restauré seulement au retour sur la même adresse (retour depuis une fiche) : un lien partagé ou une autre recherche l'emportent
    const CLE = `gf:cat-etat:${o.rub}:${uid()}`;
    // intégration 1-9 (02/01) : élément de tête mémorisé avec sa position. Appareil lent : le navigateur rétablissait le défilement
    // avant que la présentation (galerie) et les vignettes soient en place, et le retour depuis une fiche arrivait des milliers de px plus bas
    const cle = (c) => c && (c.dataset.id || (c.querySelector('a[href]') || { getAttribute: () => '' }).getAttribute('href'));
    const sauver = () => { if (ouvert) return; try { const c = premier(); sessionStorage.setItem(CLE, JSON.stringify({ s: location.search, f: o.instantane(), x: o.etat ? o.etat() : null, t: c ? { id: cle(c), d: Math.round(c.getBoundingClientRect().top - haut()) } : null })); } catch (e) { /* stockage indisponible */ } };
    try { const e = JSON.parse(sessionStorage.getItem(CLE) || 'null'); if (e && e.s === location.search) { if (e.x && o.remettre) o.remettre(e.x); if (e.f) o.restaurer(e.f); majBouton();
        // retour depuis une fiche (même adresse) : l'élément de tête reprend sa place, y compris après le chargement des vignettes
        const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
        if (e.t && e.t.id && nav.type === 'back_forward') {
          const replacer = (k = 4) => { const c = o.cartes().find((x) => cle(x) === e.t.id); if (!c || !c.offsetParent) return; if (k === 4) garder(c, e.t.d); recaler(c, 0, e.t.d); if (k) requestAnimationFrame(() => replacer(k - 1)); };
          requestAnimationFrame(() => replacer());
          addEventListener('pageshow', (ev) => { if (ev.persisted) replacer(); }, { once: true });
        } } } catch (e) { /* état illisible : ignoré */ }
    let tS = 0; const plus = () => { clearTimeout(tS); tS = setTimeout(sauver, 150); };
    ['input', 'change', 'click'].forEach((t) => document.addEventListener(t, plus, true)); addEventListener('pagehide', sauver); addEventListener('gfc:etat', sauver);
    return { majBouton, sauver };
  };
})();
