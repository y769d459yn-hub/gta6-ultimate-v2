/* GTA 6 Facile — interface de l'appli (refonte, lot 1) : Accueil, Véhicules (galerie, fiche, garage), Recherche.
   Données : assets/ui-donnees.json (tiré des mêmes sources que le site), data/index.json (recherche du site) et,
   pour le détail d'une fiche, la page du site embarquée (toujours à jour). Stockage local identique au site (lg:*),
   donc favoris, progression, garage et synchronisation du compte sont conservés. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const fr = (n) => Number(n).toLocaleString('fr-FR');
  const I = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', map: '<path d="M9 4l6 2 6-2v16l-6 2-6-2-6 2V6z"/><path d="M9 4v16M15 6v16"/>',
    car: '<path d="M3 15l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v4h-3v-2H6v2H3z"/><circle cx="7.5" cy="15" r="1.3"/><circle cx="16.5" cy="15" r="1.3"/>',
    gun: '<path d="M3 9h15l3-2v4h-6l-2 3h-3l-1 5H5l1-6H3z"/>', flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>', box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v3"/>', star: '<path d="M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1-5.5-2.9-5.5 2.9 1-6.1L3 9.5l6.3-.9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', pin: '<path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    gar: '<path d="M3 10l9-6 9 6v11H3z"/><path d="M7 21v-7h10v7M7 17h10"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h5"/>', back: '<path d="M15 6l-6 6 6 6"/>', chev: '<path d="M9 6l6 6-6 6"/>',
    check: '<path d="M5 12l5 5 9-10"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pistol: '<path d="M3 7h16v4h-7l-1.5 2.5H9L8 20H4l1.2-9H3z"/><path d="M9 11v2"/>', shotgun: '<path d="M2 9h20v2.5H10L8 18H5l1.4-6.5H2z"/><path d="M12 11.5v2h3"/>',
    rifle: '<path d="M2 9h15l2-2h3v4h-7l-1 2h-2v5h-2.5l-.5-5H6l-1 4H2.5l.8-5H2z"/>', smg: '<path d="M4 7h14v4h-4v7h-2.5v-5H10l-1 5H6.5l1-7H4z"/><path d="M18 9h3"/>',
    sniper: '<path d="M2 12h16l2-1.5h2v3.5h-8l-1 1.5h-2v4H8.5l-.5-4H6l-1 3H3l.6-4H2z"/><rect x="8" y="7" width="6" height="3" rx="1"/>', launcher: '<path d="M2 9h17l3 2-3 2H2z"/><path d="M8 13v5h2.5v-5M13 13v3"/>',
    knife: '<path d="M14 3l6 1-9 11-3-3z"/><path d="M8 12l-4 4 1.5 1.5L4 19l1 1 1.5-1.5L8 20l4-4"/>', grenade: '<circle cx="12" cy="14.5" r="6"/><path d="M10 8.5V6h4v2.5M14 6l3-2.5M9.5 14.5h5"/>',
    can: '<path d="M6 7h8l4 4v10H6z"/><path d="M9 7V4h4v3M9 14h6"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    city: '<path d="M3 21V9l6-3v15M9 21V3l8 4v14M17 21v-9l4 2v7M3 21h18"/>', news: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || I.star}</svg>`;

  // ---------- stockage (mêmes clés que le site ; compte.js voit les changements et synchronise) ----------
  const lire = (k, d) => { try { const v = localStorage.getItem('lg:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem('lg:' + k, JSON.stringify(v)); } catch (e) { /* mode privé */ } };
  const trouves = () => new Set(lire('carte-trouves', []));
  const possede = (s) => trouves().has('possede:veh:' + s);
  const basculerGarage = (s) => { const t = trouves(), k = 'possede:veh:' + s; t.has(k) ? t.delete(k) : t.add(k); ecrire('carte-trouves', [...t]); return t.has(k); };
  const estFavori = (id, type) => lire('favs', []).some((x) => x.id === id && x.type === type);
  const basculerFavori = (o) => {
    const f = lire('favs', []), i = f.findIndex((x) => x.id === o.id && x.type === o.type);
    if (i >= 0) f.splice(i, 1); else f.unshift({ ...o, ts: Date.now() });
    ecrire('favs', f); return i < 0;
  };
  let toastT; const toast = (m) => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2000); };

  // ---------- données ----------
  let D = null, IDX = null;
  const charger = () => D ? Promise.resolve(D) : fetch('assets/ui-donnees.json').then((r) => r.json()).then((d) => (D = d));
  const index = () => IDX ? Promise.resolve(IDX) : fetch('data/index.json').then((r) => r.json()).then((d) => (IDX = d.items || [])).catch(() => (IDX = []));
  const V = (s) => D.vehicules.find((v) => v.s === s);
  const mini = (v) => (D.vg && (v.pg || v.ip || v.im) ? `assets/vg/${v.s}.webp` : v.ip || (v.im ? `${v.nm ? 'catalogue' : 'catalogue-mini'}/${v.im}` : null)); // vignette légère (bundle) sinon image du site
  const enJeu = (v) => v.ip || (v.im ? `catalogue/${v.im}` : null); // image du site (même crédit que la fiche du site)
  const grande = (v) => (v.pg ? `assets/pg/v/${v.s}.webp` : enJeu(v)); // photo GTABase (studio, modèle exact) en priorité
  const creditV = (v) => (v.pg ? D.creditPG : v.cr);
  // image du site gardée dans la fiche quand elle diffère de la photo GTABase (pas de doublon quand elle venait déjà de GTABase)
  const photoJeu = (v) => (v.pg && enJeu(v) && !/GTABase/i.test(v.cr || '') ? enJeu(v) : null);
  const page = (u) => { const [p, q = ''] = u.split(/(?=[?#])/); return (p.endsWith('/') ? p + 'index.html' : p) + q; };

  // ---------- barre de navigation ----------
  const ONG = [['#/', 'Accueil', 'home'], ['carte/index.html', 'Carte', 'map'], ['#/recherche', '', 'search'], ['#/guides', 'Guides', 'book'], ['#/profil', 'Profil', 'user']];
  const ACTIF = { accueil: '#/', guides: '#/guides', profil: '#/profil', garage: '#/profil' };
  const actifDe = (e) => ACTIF[e] || (e === 'recherche' ? '' : '#/guides');
  function barre(actif) {
    let t = $('.tab'); if (!t) { t = document.createElement('nav'); t.className = 'tab'; t.setAttribute('aria-label', 'Navigation principale'); document.body.append(t); }
    t.innerHTML = ONG.map(([u, l, n]) => n === 'search'
      ? `<a class="fab" href="${u}" aria-label="Rechercher"${actif === 'recherche' ? ' aria-current="page"' : ''}>${ic(n)}</a>`
      : `<a href="${u}"${actifDe(actif) === u ? ' aria-current="page"' : ''}>${ic(n)}${l}</a>`).join('');
  }

  // ---------- cartes véhicule ----------
  // même présentation que la carte « Performances » du site : 10 segments remplis au dixième près, note avec virgule
  // carte Performances des armes (même présentation que le site) : chargeur, 4 barres sur 10, note globale
  const perfA = (x, mini) => (x.st || x.cp ? `<div class="card stats pfa${mini ? ' mini' : ''}"><h3><span>Performances</span><span class="sub">menu des armes${x.st ? ', sur 10' : ''}</span></h3>${x.cp ? `<div class="cap"><span>Capacité du chargeur</span><b>${x.cp}</b></div>` : ''}${x.st ? ['Dégâts', 'Précision', 'Maniabilité', 'Portée'].map((l, i) => stat(l, x.st[i])).join('') : ''}${x.st && typeof x.g === 'number' ? `<div class="glob">${stat('Note globale', x.g)}</div>` : ''}</div>` : '');
  const stat = (l, v) => { const x = Math.max(0, Math.min(10, Number(v))), f = x.toFixed(1).replace('.', ','); return `<div class="sr"><span>${l}</span><b>${f}<small>/10</small></b><div class="seg" role="img" aria-label="${l} : ${f} sur 10">${Array.from({ length: 10 }, (_, i) => `<i style="--f:${Math.max(0, Math.min(1, x - i)).toFixed(2)}"></i>`).join('')}</div></div>`; };
  const carteVeh = (v, courant) => `<a class="card vc" href="#/v/${v.s}"${courant ? ' aria-current="true"' : ''}>
    <div class="ph${mini(v) ? '' : ' vide'}">${mini(v) ? `<img src="${mini(v)}" alt="" loading="lazy" decoding="async">` : ic('car')}<span class="bdg cl">${esc(v.c)}</span>${possede(v.s) ? `<span class="own" title="Dans mon garage">${ic('gar')}</span>` : ''}</div>
    <div class="bd"><div class="mk">${esc(v.f || '')}</div><div class="nm">${esc(v.m || v.n)}</div>
    <div class="mt">${v.st && v.st[0] != null ? `${ic('bolt')}<div class="bar"><i style="width:${v.st[0] * 10}%"></i></div>${v.st[0]}` : v.rep ? `${ic('pin')}${v.rep} repère${v.rep > 1 ? 's' : ''}` : ''}${v.px ? `<span class="px">${fr(v.px)} $</span>` : ''}</div></div></a>`;

  // ---------- état de la galerie (conservé pendant la session) ----------
  const G = { q: '', g: '', tri: 'defaut', f: new Set() };
  try { Object.assign(G, JSON.parse(sessionStorage.getItem('ui:galerie') || '{}')); G.f = new Set(G.f || []); } catch (e) { /* */ }
  const garderG = () => { try { sessionStorage.setItem('ui:galerie', JSON.stringify({ ...G, f: [...G.f] })); } catch (e) { /* */ } };
  function filtrer() {
    const q = norm(G.q).split(' ').filter(Boolean);
    let L = D.vehicules.filter((v) => (!G.g || v.g === G.g)
      && (!G.f.has('rep') || v.rep) && (!G.f.has('px') || v.px) && (!G.f.has('st') || v.st) && (!G.f.has('own') || possede(v.s))
      && (!q.length || q.every((w) => norm([v.n, v.c, v.ins].join(' ')).includes(w))));
    const k = { vitesse: (v) => -(v.st ? v.st[0] ?? -1 : -1), prix: (v) => -(v.px || 0), nom: null, reperes: (v) => -(v.rep || 0) }[G.tri];
    if (G.tri === 'nom') L = L.slice().sort((a, b) => a.n.localeCompare(b.n, 'fr'));
    else if (k) L = L.slice().sort((a, b) => k(a) - k(b) || a.n.localeCompare(b.n, 'fr'));
    return L;
  }
  const TRIS = [['defaut', 'Par catégorie'], ['vitesse', 'Vitesse'], ['prix', 'Prix'], ['reperes', 'Repères'], ['nom', 'A → Z']];
  const FILTRES = [['rep', 'pin', 'Emplacement connu'], ['px', 'money', 'Prix connu'], ['st', 'bolt', 'Statistiques'], ['own', 'gar', 'Mon garage']];
  function galerieHtml(courant) {
    const L = filtrer();
    return `<div class="ut"><div><h1 class="h1">Véhicules</h1><div class="sub">${D.totaux.vehicules} fiches · ${D.vehicules.filter((v) => v.st).length} avec statistiques du jeu</div></div><a class="ib" href="#/garage" aria-label="Mon garage">${ic('gar')}</a></div>
    <label class="srch">${ic('search')}<input type="search" data-q placeholder="Nom, marque, vraie voiture…" value="${esc(G.q)}" enterkeyhint="search" autocomplete="off"></label>
    <div class="chips" data-groupes><button class="chip" data-g="" aria-pressed="${!G.g}">Tous</button>${D.groupes.map((g) => `<button class="chip" data-g="${g.id}" aria-pressed="${G.g === g.id}">${esc(g.n)}</button>`).join('')}</div>
    <div class="chips"><button class="chip" data-tri aria-label="Trier">${ic('sort')}${TRIS.find((t) => t[0] === G.tri)[1]}</button>${FILTRES.map(([k, n, l]) => `<button class="chip" data-f="${k}" aria-pressed="${G.f.has(k)}">${ic(n)}${l}</button>`).join('')}</div>
    <div class="sec">${L.length} résultat${L.length > 1 ? 's' : ''}</div>
    ${L.length ? `<div class="grid">${L.map((v) => carteVeh(v, v.s === courant)).join('')}</div>` : '<p class="vide-msg">Aucun véhicule ne correspond. Essaie un autre filtre.</p>'}`;
  }
  function brancherGalerie(racine, courant) {
    const maj = (focusQ) => { const r = racine.querySelector('.liste') || racine; const pos = r === racine ? null : r.scrollTop; r.innerHTML = galerieHtml(courant); brancherGalerie(racine, courant); if (pos != null) r.scrollTop = pos; if (focusQ) { const i = $('[data-q]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const r = racine.querySelector('.liste') || racine;
    let t; $('[data-q]', r).addEventListener('input', (e) => { G.q = e.target.value; garderG(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-g]', r).forEach((b) => b.addEventListener('click', () => { G.g = b.dataset.g; garderG(); maj(); }));
    $$('[data-f]', r).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.f; G.f.has(k) ? G.f.delete(k) : G.f.add(k); garderG(); maj(); }));
    $('[data-tri]', r).addEventListener('click', () => { const i = TRIS.findIndex((x) => x[0] === G.tri); G.tri = TRIS[(i + 1) % TRIS.length][0]; garderG(); maj(); });
  }

  // ---------- écrans ----------
  const large = () => matchMedia('(min-width: 900px)').matches;
  const R = {
    async accueil() {
      const T = D.totaux, mis = lire('missions', []).length, t = [...trouves()], obj = t.filter((x) => !x.startsWith('possede:')).length;
      const gar = t.filter((x) => x.startsWith('possede:veh:')).length, ast = D.astuces.filter((a) => lire('done', []).includes(a.s)).length, favs = lire('favs', []);
      const H = histoire(), f = faites(), fH = H.filter((m) => f.has(m.id)).length, p = H.length ? Math.round(fH / H.length * 100) : 0; // même calcul que l'écran Missions
      const rapides = D.vehicules.filter((v) => v.im && v.st && v.st[0] != null).sort((a, b) => b.st[0] - a.st[0]).slice(0, 8);
      const garage = D.vehicules.filter((v) => t.includes('possede:veh:' + v.s)).slice(0, 10);
      return `<div class="ut"><div><div class="sub">GTA 6 Facile</div><h1 class="h1">Ton aventure</h1></div><div style="display:flex;gap:8px"><a class="ib" href="favoris/index.html" aria-label="Favoris">${ic('heart')}</a><a class="ib" href="#/profil" aria-label="Profil">${ic('user')}</a></div></div>
      <a class="card hero" href="#/missions"><div class="ring" style="--p:${p}"><div><b>${p} %</b></div></div><div><div style="font-weight:700;font-size:16px">Histoire</div><div class="sub" style="margin:4px 0 0">${fH} / ${H.length} étapes de l’histoire</div><div class="sub" style="margin-top:8px;color:var(--rose);font-weight:700">Voir les missions ›</div></div></a>
      <div class="tiles">${[['flag', mis, '/' + fr(T.missions), '#ff2d87', '#/missions'], ['box', obj, '/' + fr(T.objets), '#9b5cff', '#/collections'], ['gar', gar, 'garage', '#ffb547', '#/garage'], ['bulb', ast, '/' + D.astuces.length, '#19e3e3', '#/astuces']]
        .map(([n, a, b, c, u]) => `<a class="card tile" href="${u}" style="color:${c}">${ic(n)}<b style="color:var(--tx)">${fr(a)}</b><small>${b}</small></a>`).join('')}</div>
      <div class="sec">Raccourcis</div>
      <div class="short">${[['map', 'Carte', '#19e3e3', 'carte/index.html'], ['car', 'Véhicules', '#ffb547', '#/vehicules'], ['gun', 'Armes', '#ff5a3c', '#/armes'], ['flag', 'Missions', '#ff2d87', '#/missions'],
        ['box', 'Collections', '#9b5cff', '#/collections'], ['key', 'Codes', '#3ddc84', '#/codes'], ['bulb', 'Astuces', '#19e3e3', '#/astuces'], ['eye', 'Secrets', '#9d7bff', '#/secrets']]
        .map(([n, l, c, u]) => `<a href="${u}" style="--k:${c}"><span>${ic(n)}</span>${l}</a>`).join('')}</div>
      ${garage.length ? `<div class="sec">Mon garage · ${gar}<a href="#/garage">Tout voir</a></div><div class="strip">${garage.map((v) => carteVeh(v)).join('')}</div>` : ''}
      <div class="sec">Les plus rapides<a href="#/vehicules" data-tri-vitesse>Tout voir</a></div><div class="strip">${rapides.map((v) => carteVeh(v)).join('')}</div>
      ${favs.length ? `<div class="sec">Mes favoris · ${favs.length}<a href="favoris/index.html">Tout voir</a></div><div style="padding:0 var(--g)">${favs.slice(0, 4).map((f) => `<a class="card res" style="margin-bottom:8px" href="${f.type === 'vehicule' ? '#/v/' + esc(f.id) : f.type === 'astuce' && D.astuces.some((a) => a.s === f.id) ? '#/t/' + esc(f.id) : f.type === 'code' ? '#/codes' : f.type === 'arme' && A(f.id) ? '#/a/' + esc(f.id) : page(esc(f.u))}"><span class="pi" style="--k:${esc(f.c || '#ff2d87')}">${ic(f.type === 'vehicule' ? 'car' : f.type === 'astuce' ? 'bulb' : f.type === 'code' ? 'key' : f.type === 'arme' ? fam((A(f.id) || {}).fam)[0] : 'star')}</span><span><b>${esc(f.t)}</b></span></a>`).join('')}</div>` : ''}
      <div class="sec">Tout le guide</div><a class="card res" style="margin:0 var(--g)" href="guide.html"><span class="pi" style="--k:#9b5cff">${ic('news')}</span><span><b>Actualités, dossiers et guides</b><small>L'ensemble des rubriques du guide</small></span>${ic('chev')}</a>`;
    },
    async vehicules() { return `<div data-gal>${galerieHtml()}</div>`; },
    async garage() {
      const L = D.vehicules.filter((v) => possede(v.s));
      return `<div class="ut"><a class="ib" href="#/" aria-label="Retour">${ic('back')}</a><div style="flex:1"><h1 class="h1">Mon garage</h1><div class="sub">${L.length} véhicule${L.length > 1 ? 's' : ''} possédé${L.length > 1 ? 's' : ''}</div></div><a class="ib" href="mon-garage/index.html" aria-label="Garage virtuel complet">${ic('gar')}</a></div>
      ${L.length ? `<div class="grid">${L.map((v) => carteVeh(v)).join('')}</div>` : `<div class="vide-msg">${ic('gar')}<p style="margin-top:8px">Ton garage est vide.<br>Sur une fiche, touche « Mon garage » pour ajouter un véhicule que tu possèdes.</p><a class="btn p" style="margin-top:16px" href="#/vehicules">${ic('car')}Parcourir les véhicules</a></div>`}`;
    },
    async v(s) {
      const v = V(s); if (!v) return `<div class="vide-msg">Véhicule introuvable.</div>`;
      const fiche = ficheHtml(v);
      return large() ? `<div class="md"><div class="liste" data-gal>${galerieHtml(s)}</div><div class="fiche">${fiche}</div></div>` : `<div class="fiche">${fiche}</div>`;
    },
    async armes() { return `<div data-arm>${armesHtml()}</div>`; },
    async a(id) {
      const w = A(id); if (!w) return `<div class="vide-msg">Arme introuvable.</div>`;
      return large() ? `<div class="md"><div class="liste" data-arm>${armesHtml(id)}</div><div class="fiche">${ficheArme(w)}</div></div>` : `<div class="fiche">${ficheArme(w)}</div>`;
    },
    async missions() { return `<div data-mis>${missionsHtml()}</div>`; },
    async m(id) {
      const m = D.missions.find((x) => x.id === id); if (!m) return `<div class="vide-msg">Mission introuvable.</div>`;
      return large() ? `<div class="md"><div class="liste" data-mis>${missionsHtml(id)}</div><div class="fiche fm">${ficheMission(m)}</div></div>` : `<div class="fiche fm">${ficheMission(m)}</div>`;
    },
    async guides() { return guidesHtml(); },
    async collections() { return `<div data-col>${collectionsHtml()}</div>`; },
    async c(slug) {
      const c = D.collections.find((x) => x.s === slug); if (!c) return `<div class="vide-msg">Collection introuvable.</div>`;
      ZC = { s: slug, Z: await collectionDetail(c) };
      return large() ? `<div class="md"><div class="liste" data-col>${collectionsHtml(slug)}</div><div class="fiche fc">${collectionHtml(c, ZC.Z)}</div></div>` : `<div class="fiche fc">${collectionHtml(c, ZC.Z)}</div>`;
    },
    async codes() { return `<div data-cod>${codesHtml()}</div>`; },
    async astuces() { return `<div data-ast>${astucesHtml()}</div>`; },
    async t(slug) {
      const a = D.astuces.find((x) => x.s === slug); if (!a) return `<div class="vide-msg">Astuce introuvable.</div>`;
      return large() ? `<div class="md"><div class="liste" data-ast>${astucesHtml(slug)}</div><div class="fiche ftA">${ficheAstuce(a)}</div></div>` : `<div class="fiche ftA">${ficheAstuce(a)}</div>`;
    },
    async secrets() { return `<div data-sec>${secretsHtml()}</div>`; },
    async profil() { return `<div data-prof>${profilHtml()}</div>`; },
    async recherche() {
      return `<div class="ut"><h1 class="h1">Recherche</h1></div><label class="srch">${ic('search')}<input type="search" data-rq placeholder="Mission, véhicule, lieu, code…" enterkeyhint="search" autocomplete="off" value="${esc(sessionStorage.getItem('ui:rq') || '')}"></label><div data-rr></div>`;
    },
  };
  const statut = (v) => v.ok ? '<span class="bdg ok">✓ Repère confirmé</span>' : v.rep ? '<span class="bdg av">● Repère à vérifier</span>' : '';
  function ficheHtml(v) {
    const F = [v.px && ['Prix d’immat.', fr(v.px) + ' $'], v.pl && ['Places', v.pl], v.po && ['Poids', v.po], v.ra && ['Rapports', v.ra], v.tr && ['Transmission', v.tr]].filter(Boolean);
    const carteU = v.focus ? `carte/index.html?focus=${encodeURIComponent(v.focus)}` : null;
    const sv = D.sourceVeh, credit = (v.sts || v.pxs) && sv ? `<div class="src">${v.sts ? esc(sv.credit) : 'Prix : NiaDB'} · <a href="${esc(sv.url)}" rel="noopener" target="_blank">meowdb.com</a></div>` : '';
    const stats = v.st ? `<div class="card stats"><h3><span>Statistiques du jeu</span><span class="sub">sur 10</span></h3>${['Vitesse', 'Accélération', 'Tenue de route', 'Tout-terrain', 'Solidité'].map((l, i) => v.st[i] != null ? stat(l, v.st[i]) : '').join('')}${credit}</div>` : '';
    return `<div class="fh${v.pg ? ' pg' : ''}"><div class="ph">${grande(v) ? `<img src="${grande(v)}" alt="${esc(v.n)}" decoding="async">` : ''}</div>
      <div class="nav"><a class="ib" href="#/vehicules" aria-label="Retour">${ic('back')}</a><button class="ib" data-fav aria-label="Favori">${ic('heart')}</button></div>
      </div>
      <div class="ft"><div class="bdgs"><span class="bdg vio">${esc(v.c)}</span>${statut(v)}${v.rep ? `<span class="bdg tqb">${v.rep} repère${v.rep > 1 ? 's' : ''}</span>` : ''}${v.va ? `<span class="bdg tqb">${v.va} variante${v.va > 1 ? 's' : ''}</span>` : ''}</div>
      <div class="mk">${esc(v.f || '')}</div><h1 class="h1">${esc(v.m || v.n)}</h1>${v.ins ? `<div class="sub" style="margin-top:4px">Inspiré de : ${esc(v.ins)}</div>` : ''}${grande(v) && creditV(v) ? `<div class="veh-credit">${v.pg ? '' : 'Image : '}${esc(creditV(v))}</div>` : ''}</div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      <div class="duo">${stats}</div>
      <div class="acts">${carteU ? `<a class="btn p" href="${carteU}">${ic('pin')}Voir sur la carte</a>` : `<a class="btn p" href="vehicules/${v.s}/index.html">${ic('book')}Fiche complète</a>`}<button class="btn" data-garage aria-pressed="${possede(v.s)}">${ic('gar')}<span>${possede(v.s) ? 'Dans mon garage' : 'Mon garage'}</span></button></div>
      ${photoJeu(v) ? `<figure class="card jeu"><img src="${photoJeu(v)}" alt="${esc(v.n)} dans le jeu" loading="lazy" decoding="async"><figcaption><b>Dans le jeu</b><span>Image : ${esc(v.cr || '')}</span></figcaption></figure>` : ''}
      <div data-sections><p class="lien-fiche">Chargement des détails…</p></div>
      <a class="lien-fiche" href="vehicules/${v.s}/index.html">Ouvrir la fiche complète ›</a>`;
  }
  // détail : sections de la page du site (même contenu, présenté en volets dépliables)
  async function sections(v, racine) {
    const zone = $('[data-sections]', racine); if (!zone) return;
    let favObj = { id: v.s, type: 'vehicule', t: v.n, u: `vehicules/${v.s}/`, i: 'car', c: '#ffd23f' };
    try {
      const base = new URL(`vehicules/${v.s}/index.html`, location.href);
      const h = await (await fetch(base.href)).text();
      const doc = new DOMParser().parseFromString(h, 'text/html');
      const fb = doc.querySelector('[data-fav]'); if (fb) { try { favObj = JSON.parse(fb.dataset.fav); } catch (e) { /* */ } }
      const secs = [...doc.querySelectorAll('main article section')].filter((s) => !s.classList.contains('related') && !s.closest('section section'));
      const out = secs.map((s) => {
        s.querySelectorAll('style,script,button,form,[data-fav],[data-copy],[data-done],[hidden]').forEach((e) => e.remove());
        s.querySelectorAll('[href],[src]').forEach((e) => { for (const a of ['href', 'src']) { const x = e.getAttribute(a); if (!x || /^(?:[a-z]+:|#)/i.test(x)) continue; const u = new URL(x, base); const rel = u.pathname.replace(/^\//, ''); e.setAttribute(a, page(rel) + u.search + u.hash); } });
        s.querySelectorAll('[srcset]').forEach((e) => e.removeAttribute('srcset'));
        const h2 = s.querySelector('h2'); let titre = (h2 && h2.textContent.trim()) || s.getAttribute('aria-label') || '';
        if (s.classList.contains('veh-rep')) titre = 'Réponse rapide';
        if (h2) h2.remove();
        const txt = s.textContent.trim(); if (!txt) return '';
        return `<details class="card acc"${s.classList.contains('veh-rep') ? ' open' : ''}><summary>${esc(titre || 'Informations')}</summary><div class="acc-c">${s.innerHTML}</div></details>`;
      }).join('');
      zone.innerHTML = out || '';
    } catch (e) { zone.innerHTML = ''; }
    const bf = $('[data-fav]', racine);
    const majF = () => { const on = estFavori(favObj.id, favObj.type); bf.classList.toggle('on', on); bf.setAttribute('aria-pressed', on); };
    majF(); bf.addEventListener('click', () => { const on = basculerFavori(favObj); majF(); toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris'); });
  }

  // ---------- armes : galerie, fiche (même rangement « possede:arme:<id> » que la page Armes du site) ----------
  const FAM = { 'Pistolets et revolvers': ['pistol', '#ff2d87'], 'Mitraillettes': ['smg', '#9b5cff'], 'Fusils à pompe': ['shotgun', '#ff5a3c'], "Fusils d'assaut": ['rifle', '#19e3e3'],
    'Fusils tactiques': ['rifle', '#3ddc84'], 'Fusils de précision': ['sniper', '#ffb547'], 'Mitrailleuses légères': ['rifle', '#ff7ab6'], 'Lance-projectiles': ['launcher', '#ff5a3c'],
    'Armes de jet': ['grenade', '#3ddc84'], 'Corps à corps': ['knife', '#b3aec4'], 'Bidon': ['can', '#ffb547'] };
  const fam = (f) => FAM[f] || ['gun', '#ff2d87'];
  const aObt = (id) => trouves().has('possede:arme:' + id);
  const basculerArme = (id) => { const t = trouves(), k = 'possede:arme:' + id; t.has(k) ? t.delete(k) : t.add(k); ecrire('carte-trouves', [...t]); return t.has(k); };
  const A = (id) => D.armes.find((w) => w.id === id);
  // photo : 1 = ancienne photo de l'appli (assets/pg/a), sinon chemin de la photo partagée avec le site (photos/armes/…)
  const imgA = (w) => (w.ph === 1 ? `assets/pg/a/${encodeURIComponent(w.id)}.webp` : esc(w.ph));
  const creditA = (w) => (w.ph === 1 ? D.creditPG : D.armesInfo.creditPhotos || D.creditPG);
  const TV = { boutique: 'Boutique', monde: 'Dans le monde', operation: 'Opération', histoire: 'Histoire', annexe: 'Mission annexe', evenement: 'Événement', edition: 'Édition Ultimate', defi: 'Défi' };
  const carteU = (c) => `carte/index.html?focus=${encodeURIComponent(c)}`;
  const carteArme = (w, courant) => { const [n, c] = fam(w.fam); return `<a class="card vc ac" href="#/a/${encodeURIComponent(w.id)}"${courant ? ' aria-current="true"' : ''} style="--k:${c}">
    <div class="ph pa${w.ph ? ' ph-a' : ''}">${w.ph ? `<img src="${imgA(w)}" alt="" loading="lazy" decoding="async">` : ic(n)}<span class="bdg cl">${esc(w.fam)}</span>${aObt(w.id) ? `<span class="own" title="Obtenue">${ic('check')}</span>` : ''}${w.ok ? '' : '<span class="bdg av mini">À confirmer</span>'}</div>
    <div class="bd"><div class="nm">${esc(w.n)}</div><div class="mt">${w.st ? `${ic('bolt')}<div class="bar"><i style="width:${w.st[0] * 10}%"></i></div>${w.st[0].toFixed(1)}` : w.un ? `${ic('star')}${w.un.length} unique${w.un.length > 1 ? 's' : ''}` : ''}${w.px ? `<span class="px">${fr(w.px)} $</span>` : ''}</div></div></a>`; };
  const AG = { q: '', fam: '', tri: 'defaut', f: new Set() };
  try { const x = JSON.parse(sessionStorage.getItem('ui:armes') || '{}'); Object.assign(AG, x); AG.f = new Set(x.f || []); } catch (e) { /* */ }
  const garderA = () => { try { sessionStorage.setItem('ui:armes', JSON.stringify({ ...AG, f: [...AG.f] })); } catch (e) { /* */ } };
  const ATRIS = [['defaut', 'Par famille'], ['degats', 'Dégâts'], ['prix', 'Prix'], ['nom', 'A → Z']];
  const AFIL = [['ach', 'money', 'En boutique'], ['st', 'bolt', 'Statistiques'], ['un', 'star', 'Versions uniques'], ['own', 'check', 'Obtenues']];
  function armesFiltrees() {
    const q = norm(AG.q).split(' ').filter(Boolean);
    let L = D.armes.filter((w) => (!AG.fam || w.fam === AG.fam) && (!AG.f.has('ach') || w.ach) && (!AG.f.has('st') || w.st) && (!AG.f.has('un') || w.un) && (!AG.f.has('own') || aObt(w.id))
      && (!q.length || q.every((x) => norm([w.n, w.fam, ...(w.ach || []).map((a) => a.b), ...(w.un || []).map((u) => u.n)].join(' ')).includes(x))));
    if (AG.tri === 'degats') L = L.slice().sort((a, b) => (b.st ? b.st[0] : -1) - (a.st ? a.st[0] : -1) || a.n.localeCompare(b.n, 'fr'));
    else if (AG.tri === 'prix') L = L.slice().sort((a, b) => (b.px || 0) - (a.px || 0) || a.n.localeCompare(b.n, 'fr'));
    else if (AG.tri === 'nom') L = L.slice().sort((a, b) => a.n.localeCompare(b.n, 'fr'));
    return L;
  }
  function armesHtml(courant) {
    const L = armesFiltrees(), conf = D.armes.filter((w) => w.ok), obt = conf.filter((w) => aObt(w.id)).length;
    return `<div class="ut"><div><h1 class="h1">Armes</h1><div class="sub">${D.armes.length} modèles · ${D.armes.reduce((n, w) => n + (w.un ? w.un.length : 0), 0) + D.armesInfo.uniques.length} versions uniques</div></div><a class="ib" href="armes/index.html" aria-label="Guide complet des armes">${ic('book')}</a></div>
    <div class="card prog"><div><b>${obt}</b> / ${conf.length} armes confirmées obtenues</div><div class="bar"><i style="width:${conf.length ? obt / conf.length * 100 : 0}%"></i></div></div>
    <label class="srch">${ic('search')}<input type="search" data-aq placeholder="Arme, boutique, version unique…" value="${esc(AG.q)}" enterkeyhint="search" autocomplete="off"></label>
    <div class="chips"><button class="chip" data-af="" aria-pressed="${!AG.fam}">Toutes</button>${D.armesInfo.familles.map((f) => `<button class="chip" data-af="${esc(f)}" aria-pressed="${AG.fam === f}">${ic(fam(f)[0])}${esc(f)}</button>`).join('')}</div>
    <div class="chips"><button class="chip" data-atri>${ic('sort')}${ATRIS.find((t) => t[0] === AG.tri)[1]}</button>${AFIL.map(([k, n, l]) => `<button class="chip" data-afl="${k}" aria-pressed="${AG.f.has(k)}">${ic(n)}${l}</button>`).join('')}</div>
    <div class="sec">${L.length} arme${L.length > 1 ? 's' : ''}</div>
    ${L.length ? `<div class="grid">${L.map((w) => carteArme(w, w.id === courant)).join('')}</div>` : '<p class="vide-msg">Aucune arme ne correspond. Essaie un autre filtre.</p>'}`;
  }
  function brancherArmes(racine, courant) {
    const r = racine.querySelector('.liste') || racine;
    const maj = (focusQ) => { const pos = r === racine ? null : r.scrollTop; r.innerHTML = armesHtml(courant); brancherArmes(racine, courant); if (pos != null) r.scrollTop = pos; if (focusQ) { const i = $('[data-aq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    let t; $('[data-aq]', r).addEventListener('input', (e) => { AG.q = e.target.value; garderA(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-af]', r).forEach((b) => b.addEventListener('click', () => { AG.fam = b.dataset.af; garderA(); maj(); }));
    $$('[data-afl]', r).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.afl; AG.f.has(k) ? AG.f.delete(k) : AG.f.add(k); garderA(); maj(); }));
    $('[data-atri]', r).addEventListener('click', () => { const i = ATRIS.findIndex((x) => x[0] === AG.tri); AG.tri = ATRIS[(i + 1) % ATRIS.length][0]; garderA(); maj(); });
  }
  function ficheArme(w) {
    const [n, c] = fam(w.fam), src = D.armesInfo.stats;
    const F = [w.px && ['Prix dès', fr(w.px) + ' $'], w.ach && ['Boutique' + (w.ach.length > 1 ? 's' : ''), w.ach.length], w.un && ['Unique' + (w.un.length > 1 ? 's' : ''), w.un.length], w.ch && ['Chargeur', w.ch + ' coups'], w.fb && ['Fabricant', w.fb]].filter(Boolean);
    const lien = (x) => x.c ? `<a class="pinl" href="${carteU(x.c)}" aria-label="Voir sur la carte">${ic('pin')}</a>` : '';
    return `<div class="fh fa" style="--k:${c}"><div class="ph pa${w.ph ? ' ph-a' : ''}">${w.ph ? `<img src="${imgA(w)}" alt="${esc(w.n)}" decoding="async">` : ic(n)}</div>
      <div class="nav"><a class="ib" href="#/armes" aria-label="Retour">${ic('back')}</a>${favBtn({ id: w.id, type: 'arme', t: w.n, u: w.fi ? `armes/${w.id}/` : 'armes/', i: n, c })}</div></div>
      <div class="ft"><div class="bdgs"><span class="bdg vio">${esc(w.fam)}</span>${w.ok ? '<span class="bdg ok">✓ Confirmée</span>' : '<span class="bdg av">● Présence à confirmer</span>'}</div><h1 class="h1">${esc(w.n)}</h1>${w.ph && creditA(w) ? `<div class="veh-credit">${esc(creditA(w))}</div>` : ''}${w.d ? `<p class="sub" style="margin-top:6px">${esc(w.d)}</p>` : ''}</div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      ${w.st || w.cp ? `<div class="duo">${perfA(w)}${w.st && src && !w.sg ? `<div class="src" style="margin:4px var(--g) 0">${esc(src.credit)} · <a href="${esc(src.url)}" rel="noopener" target="_blank">meowdb.com</a></div>` : ''}</div>` : ''}
      <div class="acts"><button class="btn${aObt(w.id) ? ' p' : ''}" data-obt aria-pressed="${aObt(w.id)}">${ic('check')}<span>${aObt(w.id) ? 'Obtenue' : 'Je l’ai'}</span></button>${w.ach && w.ach[0].c ? `<a class="btn" href="${carteU(w.ach[0].c)}">${ic('pin')}Boutique la plus proche</a>` : ''}</div>
      ${w.ach ? `<div class="sec">Où l’acheter</div><div class="lst">${w.ach.map((x) => `<div class="card li"><span class="pi" style="--k:#ffb547">${ic('money')}</span><span><b>${esc(x.b)}</b>${Number.isFinite(x.p) ? `<small>${fr(x.p)} $</small>` : ''}</span>${lien(x)}</div>`).join('')}</div>` : ''}
      ${w.un ? `<div class="sec">Versions uniques · ${w.un.length}</div><div class="lst">${w.un.map((x) => `<div class="card li">${x.ph ? `<img class="pi" src="${esc(x.ph)}" alt="" loading="lazy" decoding="async" style="object-fit:contain;background:#1b1530">` : `<span class="pi" style="--k:${c}">${ic('star')}</span>`}<span><b>${esc(x.n)}</b>${x.t || x.b ? `<small style="display:block">${esc([TV[x.t], x.b].filter(Boolean).join(' · '))}</small>` : ''}${x.o ? (['histoire', 'annexe'].includes(x.t) ? `<details class="ob"><summary>Comment l’obtenir (spoiler)</summary><span class="ob">${esc(x.o)}</span></details>` : `<span class="ob">${esc(x.o)}</span>`) : ''}</span>${lien(x)}</div>${perfA(x, 1)}`).join('')}</div>` : ''}
      ${w.cond ? `<details class="card acc" open><summary>Condition</summary><div class="acc-c">${esc(w.cond)}</div></details>` : ''}
      ${!w.ach && !w.un ? '<p class="vide-msg" style="padding:16px var(--g)">Emplacement et prix pas encore relevés.</p>' : ''}
      <a class="lien-fiche" href="${w.fi ? `armes/${encodeURIComponent(w.id)}/index.html` : 'armes/index.html'}">${w.fi ? 'Ouvrir la fiche complète' : 'Guide complet des armes'} ›</a>`;
  }

  // ---------- missions : liste compacte par chapitre, progression, mode sans spoiler (préférence du site : lg:prefs.spoil) ----------
  const faites = () => new Set(lire('missions', []));
  const sansSpoil = () => (lire('prefs', {}) || {}).spoil === 'off';
  const histoire = () => D.missions.filter((m) => !m.fac);
  const prochaine = () => { const f = faites(); return histoire().find((m) => !f.has(m.id)); };
  const MG = { vue: 'histoire' }; try { Object.assign(MG, JSON.parse(sessionStorage.getItem('ui:missions') || '{}')); } catch (e) { /* */ }
  const VUES = [['histoire', 'Histoire'], ['fac', 'Facultatives'], ['man', 'Manquables'], ['toutes', 'Toutes']];
  function missionsHtml(courant) {
    const f = faites(), H = histoire(), fH = H.filter((m) => f.has(m.id)).length, p = H.length ? Math.round(fH / H.length * 100) : 0, nx = prochaine(), sp = sansSpoil();
    const iNx = nx ? D.missions.indexOf(nx) : D.missions.length;
    const L = D.missions.filter((m) => MG.vue === 'toutes' || (MG.vue === 'histoire' ? !m.fac : MG.vue === 'fac' ? m.fac : m.man));
    const cacher = (m) => sp && !f.has(m.id) && D.missions.indexOf(m) > iNx;
    const ligne = (m) => `<div class="mr${f.has(m.id) ? ' fait' : ''}${m.id === courant ? ' cur' : ''}"><button class="ck" data-mf="${m.id}" aria-pressed="${f.has(m.id)}" aria-label="Mission faite">${ic('check')}</button>
      <a href="#/m/${m.id}"><span class="num">${m.tache ? 'T' : m.k}</span><span class="mn${cacher(m) ? ' flou' : ''}">${esc(m.n)}</span>${m.man ? `<span class="tg w" title="Manquable">${ic('warn')}</span>` : ''}${m.fac ? '<span class="tg">F</span>' : ''}</a></div>`;
    const ch = D.chapitres.map((c) => { const M = L.filter((m) => m.ch === c.id); if (!M.length) return ''; const d = M.filter((m) => f.has(m.id)).length; const futur = sp && M.every(cacher);
      return `<details class="card chap"${(nx && nx.ch === c.id) || courant && M.some((m) => m.id === courant) ? ' open' : ''}><summary><span class="ci">${c.id === 'prologue' ? 'P' : c.id}</span><span class="ct"><b class="${futur ? 'flou' : ''}">${esc(c.n)}</b><span class="bar"><i style="width:${d / M.length * 100}%"></i></span></span><small>${d}/${M.length}</small></summary><div class="ml">${M.map(ligne).join('')}</div></details>`; }).join('');
    return `<div class="ut"><div><h1 class="h1">Missions</h1><div class="sub">${H.length} étapes de l’histoire · ${D.missions.length - H.length} facultatives</div></div><button class="ib" data-spoil aria-pressed="${sp}" aria-label="${sp ? 'Afficher les spoilers' : 'Masquer les spoilers'}">${ic(sp ? 'lock' : 'eye')}</button></div>
      <div class="card hero mh"><div class="ring" style="--p:${p}"><div><b>${p} %</b></div></div><div style="min-width:0"><div class="sub">${fH} / ${H.length} étapes de l’histoire</div>${nx ? `<div class="sub" style="margin-top:6px">Prochaine</div><a href="#/m/${nx.id}" class="nx"><b>${nx.k}. ${esc(nx.n)}</b>${ic('next')}</a>` : '<b>Histoire terminée</b>'}</div></div>
      <div class="chips">${VUES.map(([k, l]) => `<button class="chip" data-mv="${k}" aria-pressed="${MG.vue === k}">${l}</button>`).join('')}<button class="chip" data-spoil aria-pressed="${sp}">${ic(sp ? 'lock' : 'eye')}${sp ? 'Sans spoiler' : 'Spoilers visibles'}</button></div>
      <div class="chaps">${ch}</div>`;
  }
  function brancherMissions(racine, courant) {
    const r = racine.querySelector('.liste') || racine;
    const maj = () => { const pos = r === racine ? window.scrollY : r.scrollTop; const ouverts = $$('details.chap', r).map((d) => d.open); r.innerHTML = missionsHtml(courant); $$('details.chap', r).forEach((d, i) => { if (ouverts[i] != null) d.open = ouverts[i]; }); brancherMissions(racine, courant); if (r === racine) window.scrollTo(0, pos); else r.scrollTop = pos; };
    $$('[data-mf]', r).forEach((b) => b.addEventListener('click', () => { const f = faites(), id = b.dataset.mf; f.has(id) ? f.delete(id) : f.add(id); ecrire('missions', [...f]); toast(f.has(id) ? 'Mission marquée comme faite' : 'Mission marquée à faire'); maj(); if (courant) majFicheMission(); }));
    $$('[data-mv]', r).forEach((b) => b.addEventListener('click', () => { MG.vue = b.dataset.mv; try { sessionStorage.setItem('ui:missions', JSON.stringify(MG)); } catch (e) { /* */ } maj(); }));
    $$('[data-spoil]', r).forEach((b) => b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.spoil = P.spoil === 'off' ? '' : 'off'; ecrire('prefs', P); toast(P.spoil ? 'Spoilers masqués : touche un nom flou pour le lire' : 'Spoilers affichés'); maj(); }));
  }
  let majFicheMission = () => {};
  function ficheMission(m) {
    const f = faites(), i = D.missions.indexOf(m), av = D.missions[i - 1], ap = D.missions[i + 1], c = D.chapitres.find((x) => x.id === m.ch);
    const sp = sansSpoil() && !f.has(m.id), nx = prochaine(), apres = sp && nx && i > D.missions.indexOf(nx);
    const F = [m.dn && ['Donneur', m.dn], m.rc && ['Récompense', m.rc], m.pe && ['Personnage', m.pe.split(',').map((x) => x[0].toUpperCase() + x.slice(1)).join(' et ')]].filter(Boolean);
    return `<div class="ut"><a class="ib" href="#/missions" aria-label="Retour">${ic('back')}</a><div style="flex:1;min-width:0"><div class="sub">${c ? esc(c.id === 'prologue' ? c.n : 'Chapitre ' + c.id + ' · ' + c.n) : ''}</div><h1 class="h1 h1m"><span class="${apres ? 'flou' : ''}">${m.tache ? '' : m.k + '. '}${esc(m.n)}</span></h1>${m.en ? `<div class="sub">${esc(m.en)}</div>` : ''}</div></div>
      <div class="ft" style="padding-top:0"><div class="bdgs">${m.fac ? '<span class="bdg vio">Facultative</span>' : '<span class="bdg vio">Histoire</span>'}${m.tache ? '<span class="bdg tqb">Tâche</span>' : ''}${m.man ? `<span class="bdg av">${ic('warn')} Manquable</span>` : ''}${f.has(m.id) ? '<span class="bdg ok">✓ Faite</span>' : ''}</div></div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      ${m.rs ? `<div class="card resume${sp ? ' flou' : ''}" data-rev>${esc(m.rs)}</div>` : ''}
      <div class="acts"><button class="btn${f.has(m.id) ? ' p' : ''}" data-mfait aria-pressed="${f.has(m.id)}">${ic('check')}<span>${f.has(m.id) ? 'Mission faite' : 'Marquer comme faite'}</span></button></div>
      ${m.et ? `<div class="sec">Étapes · ${m.et.length}</div><ol class="steps${sp ? ' flou' : ''}" data-rev>${m.et.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>` : ''}
      ${m.bl ? `<details class="card acc"><summary>Si tu bloques</summary><div class="acc-c"><ul>${m.bl.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div></details>` : ''}
      <div class="pn">${av ? `<a class="card" href="#/m/${av.id}">${ic('back')}<span>Précédente</span></a>` : '<span></span>'}${ap ? `<a class="card" href="#/m/${ap.id}"><span>Suivante</span>${ic('chev')}</a>` : '<span></span>'}</div>
      <a class="lien-fiche" href="missions/${m.id}/index.html">Ouvrir la fiche complète ›</a>`;
  }

  // ---------- lot 3 : guides, collections, codes, astuces, secrets, profil ----------
  // Mêmes données et même rangement que le site : objets trouvés = lg:carte-trouves, astuces faites = lg:done, favoris = lg:favs.
  const tete = (titre, sous, retour, droite = '') => `<div class="ut">${retour ? `<a class="ib" href="${retour}" aria-label="Retour">${ic('back')}</a>` : ''}<div style="flex:1;min-width:0"><h1 class="h1">${titre}</h1>${sous ? `<div class="sub">${sous}</div>` : ''}</div>${droite}</div>`;
  const barreP = (a, b, k) => `<div class="bar"${k ? ` style="--k:${k}"` : ''}><i style="width:${b ? Math.min(100, a / b * 100) : 0}%"></i></div>`;
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const favBtn = (o) => `<button class="ib fv${estFavori(o.id, o.type) ? ' on' : ''}" data-fv='${esc(JSON.stringify(o))}' aria-pressed="${estFavori(o.id, o.type)}" aria-label="Favori">${ic('heart')}</button>`;
  const brancherFavs = (r) => $$('[data-fv]', r).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const o = JSON.parse(b.dataset.fv); const on = basculerFavori(o); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris'); }));
  // emplacement groupé « id|alt » (même objet à plusieurs positions, comme sur le site) : trouvé si l'un d'eux l'est ; cocher ajoute l'identifiant principal, décocher les retire tous
  const aT = (t, k) => k.split('|').some((x) => t.has(x));
  const basculerTrouve = (k) => { const t = trouves(), L = k.split('|'); const on = !aT(t, k); if (on) t.add(L[0]); else L.forEach((x) => t.delete(x)); ecrire('carte-trouves', [...t]); return on; };

  // guides : toutes les rubriques en un écran
  function guidesHtml() {
    const t = trouves(), T = D.totaux, f = faites(), obj = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0), nb = D.collections.reduce((n, c) => n + c.ids.length, 0);
    const R1 = [['car', 'Véhicules', `${D.vehicules.length} fiches`, '#ffb547', '#/vehicules'], ['gun', 'Armes', `${D.armes.length} modèles`, '#ff5a3c', '#/armes'],
      ['flag', 'Missions', `${f.size} / ${D.missions.length} faites`, '#ff2d87', '#/missions'], ['box', 'Collections', `${obj} / ${fr(nb)} trouvés`, '#9b5cff', '#/collections'],
      ['key', 'Codes de triche', `${D.codes.length} codes`, '#3ddc84', '#/codes'], ['bulb', 'Astuces', `${lire('done', []).length} / ${D.astuces.length} lues`, '#19e3e3', '#/astuces'],
      ['eye', 'Secrets', `${D.secrets ? D.secrets.sec.reduce((n, z) => n + (z.it || []).length, 0) : 0} secrets`, '#9d7bff', '#/secrets'], ['gar', 'Mon garage', `${[...t].filter((x) => x.startsWith('possede:veh:')).length} véhicules`, '#ffb547', '#/garage']];
    const R2 = [['map', 'Carte interactive', `${fr(T.reperes)} repères`, '#19e3e3', 'carte/index.html'], ['city', 'Lieux', 'Quartiers et adresses', '#ff2d87', 'lieux/index.html'],
      ['book', 'Encyclopédie', 'Personnages, marques, garages', '#9b5cff', 'encyclopedie/index.html'], ['bolt', 'Glitchs', 'Méthodes vérifiées', '#ffb547', 'glitchs/index.html'],
      ['news', 'Actualités', 'Mises à jour du jeu', '#ff5a3c', 'actualites/index.html'], ['star', 'Tout le guide', 'Dossiers et pages du site', '#3ddc84', 'guide.html']];
    const tuile = ([n, l, s, c, u]) => `<a class="card gt" href="${u}" style="--k:${c}"><span class="pi">${ic(n)}</span><b>${l}</b><small>${s}</small></a>`;
    return `${tete('Guides', 'Toutes les rubriques, hors ligne')}<div class="gtg">${R1.map(tuile).join('')}</div><div class="sec">Plus de guides</div><div class="gtg">${R2.map(tuile).join('')}</div>`;
  }

  // collections : index et détail (secteurs lus dans la page du type embarquée, toujours identique au site)
  function collectionsHtml(courant) {
    const t = trouves(), tot = D.collections.reduce((n, c) => n + c.ids.length, 0), ok = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0);
    return `${tete('Collections', `${D.collections.length} types · ${fr(tot)} emplacements`, '', `<a class="ib" href="carte/index.html?cat=collection" aria-label="Collections sur la carte">${ic('map')}</a>`)}
      <div class="card prog"><div><b>${fr(ok)}</b> / ${fr(tot)} objets trouvés · ${pct(ok, tot)} %</div>${barreP(ok, tot)}</div>
      <div class="lst">${D.collections.map((c) => { const k = c.ids.filter((x) => aT(t, x)).length; return `<a class="card li col${c.s === courant ? ' cur' : ''}" href="#/c/${c.s}" style="--k:${esc(c.c)}"><span class="pi">${ic('box')}</span><span><b>${esc(c.n)}</b>${barreP(k, c.ids.length, c.c)}</span><span class="cnt${k === c.ids.length ? ' fin' : ''}">${k}/${c.ids.length}</span></a>`; }).join('')}</div>`;
  }
  const CG = { f: '' }; // filtre du détail : '' tous, 'a' à trouver, 't' trouvés
  async function collectionDetail(c) {
    let Z = [];
    try {
      const h = await (await fetch(`collection/${c.s}/index.html`)).text(), doc = new DOMParser().parseFromString(h, 'text/html');
      Z = [...doc.querySelectorAll('section.col-z, details.col-set[data-col-z]')].map((z) => ({ n: (z.querySelector('.col-set-t b') || {}).textContent || ((z.querySelector('h2') || {}).firstChild || {}).textContent || 'Secteur', it: [...z.querySelectorAll('li.col-it')].map((li) => ({ id: [li.dataset.id, ...(li.dataset.alt ? li.dataset.alt.split(' ') : [])].join('|'), n: (li.querySelector('.col-t b') || {}).textContent || '', d: (li.querySelector('.col-t small') || {}).textContent || '' })) }));
    } catch (e) { /* page absente : liste simple par identifiant */ }
    // emplacements du compteur absents des secteurs lus : regroupés à part (le total reste celui du site)
    const vus = new Set(Z.flatMap((z) => z.it.map((x) => x.id))), reste = c.ids.filter((id) => !vus.has(id));
    if (reste.length) Z.push({ n: Z.length ? 'Autres emplacements' : 'Emplacements', it: reste.map((id) => ({ id, n: c.n, d: '' })) });
    return Z;
  }
  function collectionHtml(c, Z) {
    const t = trouves(), k = c.ids.filter((x) => aT(t, x)).length;
    const vis = (it) => !CG.f || (CG.f === 't') === aT(t, it.id);
    return `${tete(esc(c.n), `${k} / ${c.ids.length} trouvés`, '#/collections', `<a class="ib" href="${carteU(c.ids[0].split('|')[0])}" aria-label="Voir sur la carte">${ic('map')}</a>`)}
      <div class="card prog" style="--k:${esc(c.c)}"><div><b>${pct(k, c.ids.length)} %</b> de la collection</div>${barreP(k, c.ids.length, c.c)}</div>
      <div class="chips">${[['', 'Tous'], ['a', 'À trouver'], ['t', 'Trouvés']].map(([v, l]) => `<button class="chip" data-cf="${v}" aria-pressed="${CG.f === v}">${l}</button>`).join('')}</div>
      <div class="chaps">${Z.map((z) => { const L = z.it.filter(vis), d = z.it.filter((x) => aT(t, x.id)).length; if (!L.length) return '';
        return `<details class="card chap"${d < z.it.length || CG.f ? ' open' : ''}><summary><span class="ci" style="background:color-mix(in srgb,${esc(c.c)} 22%,transparent)">${ic('pin')}</span><span class="ct"><b>${esc(z.n.trim())}</b>${barreP(d, z.it.length, c.c)}</span><small>${d}/${z.it.length}</small></summary><div class="ml">${L.map((x) => `<div class="mr ci2${aT(t, x.id) ? ' fait' : ''}"><button class="ck" data-tr="${esc(x.id)}" aria-pressed="${aT(t, x.id)}" aria-label="Trouvé">${ic('check')}</button><span class="cit"><b>${esc(x.n)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span><a class="pinl" href="${carteU(x.id.split('|')[0])}" aria-label="Voir sur la carte">${ic('pin')}</a></div>`).join('')}</div></details>`; }).join('') || '<p class="vide-msg">Rien à afficher avec ce filtre.</p>'}</div>
      <a class="lien-fiche" href="collection/${c.s}/index.html">Ouvrir la page complète ›</a>`;
  }

  // codes de triche : même procédure et mêmes mentions de fiabilité que la page Codes du site
  const DIR = { haut: -90, droite: 0, bas: 90, gauche: 180 }, DIRT = { haut: 'Haut', bas: 'Bas', gauche: 'Gauche', droite: 'Droite' };
  const seqHtml = (sq) => `<div class="dpad" role="img" aria-label="${sq.map((d) => DIRT[d]).join(', ')}">${sq.map((d) => `<span style="--r:${DIR[d]}deg">${ic('next')}</span>`).join('')}</div>`;
  const KG = { q: '', cat: '' }; try { Object.assign(KG, JSON.parse(sessionStorage.getItem('ui:codes') || '{}')); } catch (e) { /* */ }
  function codesHtml() {
    const q = norm(KG.q).split(' ').filter(Boolean), C = D.codes.filter((c) => (!KG.cat || c.cat === KG.cat) && (!q.length || q.every((w) => norm([c.n, c.en, c.e, c.d].join(' ')).includes(w))));
    const K = (id) => D.codesCat.find((k) => k.id === id) || { i: 'key', c: '#3ddc84', n: '' };
    return `${tete('Codes de triche', `${D.codes.length} codes · PS5 et Xbox`)}
      <details class="card acc act"><summary>${ic('bulb')}Comment activer un code</summary><div class="acc-c"><ol class="steps">${['Termine l’histoire principale.', 'Remplis les conditions du code.', 'Sors ton téléphone en jeu avec ↑.', 'Saisis le code avec la croix directionnelle.'].map((x) => `<li>${x}</li>`).join('')}</ol>
        <div class="pads"><div><b>PS5</b><span><kbd>L1</kbd> + <kbd>R1</kbd></span></div><div><b>Xbox</b><span><kbd>LB</kbd> + <kbd>RB</kbd></span></div></div><p class="sub" style="margin-top:8px">Maintiens la première touche et appuie sur la seconde.</p>
        <p class="warnl">${ic('warn')}<span>Sauvegarde avant de tricher : sauvegardes et trophées pourraient être bloqués pendant la session. Quitte le jeu et recharge ta sauvegarde pour revenir à la normale. Procédure rapportée, non testée en jeu.</span></p></div></details>
      <label class="srch">${ic('search')}<input type="search" data-kq placeholder="Argent, munitions, tank…" value="${esc(KG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chips"><button class="chip" data-kc="" aria-pressed="${!KG.cat}">Tous</button>${D.codesCat.map((k) => `<button class="chip" data-kc="${k.id}" aria-pressed="${KG.cat === k.id}">${esc(k.n)}</button>`).join('')}</div>
      <div class="sec">${C.length} code${C.length > 1 ? 's' : ''}</div>
      <div class="lst">${C.map((c) => { const k = K(c.cat); return `<article class="card code2" id="${c.id}" style="--k:${k.c}"><div class="cth"><span class="pi">${ic(k.i === 'gun' ? 'gun' : k.i === 'car' ? 'car' : k.i === 'sun' ? 'bulb' : k.i === 'eye' ? 'eye' : 'user')}</span><span style="flex:1;min-width:0"><b>${esc(c.n)}</b><small>${esc(c.e)}</small></span>${favBtn({ id: c.id, type: 'code', t: c.fn || c.n, u: `codes/#${c.id}`, i: k.i, c: k.c })}</div>
        ${c.va ? c.va.map((v, i) => `<div class="sub" style="margin:8px 0 4px">Version ${'AB'[i]}, selon ${esc(v.s)} (non vérifiée)</div>${seqHtml(v.sq)}`).join('') : c.sq ? seqHtml(c.sq) : '<p class="sub" style="margin-top:8px">Combinaison pas encore découverte</p>'}
        <div class="cond">${ic('lock')}<span><b>Avant de saisir ce code :</b> ${esc(c.d)} <i>Condition rapportée, non vérifiée en jeu.</i></span></div>
        <div class="bdgs" style="margin-top:8px"><span class="bdg ${c.fi === 'Sources contradictoires' ? 'av' : 'tqb'}">${esc(c.fi || 'Code à vérifier')}</span></div></article>`; }).join('') || '<p class="vide-msg">Aucun code ne correspond.</p>'}</div>
      <p class="sub" style="padding:12px var(--g)">Les codes signalés ne constituent pas une garantie de fonctionnement.</p>`;
  }
  function brancherCodes(r) {
    const maj = (fq) => { r.innerHTML = codesHtml(); brancherCodes(r); if (fq) { const i = $('[data-kq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const g = () => { try { sessionStorage.setItem('ui:codes', JSON.stringify(KG)); } catch (e) { /* */ } };
    let t; $('[data-kq]', r).addEventListener('input', (e) => { KG.q = e.target.value; g(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-kc]', r).forEach((b) => b.addEventListener('click', () => { KG.cat = b.dataset.kc; g(); maj(); }));
    brancherFavs(r);
  }

  // astuces : liste par catégorie, « lue » = lg:done (même clé que le bouton de la page du site)
  const ACAT = [['', 'Toutes'], ['argent', 'Argent', 'money'], ['vehicules', 'Véhicules', 'car'], ['gameplay', 'Gameplay', 'bolt'], ['missions', 'Missions', 'flag'], ['debuter', 'Débutants', 'star'], ['exploration', 'Exploration', 'map']];
  const aIc = (cat) => (ACAT.find((x) => x[0] === cat) || [])[2] || 'bulb';
  const ST = { confirme: ['ok', '✓ Confirmé'], 'a-verifier': ['av', '● À vérifier'], provisoire: ['tqb', 'Provisoire'] };
  const lues = () => new Set(lire('done', []));
  const TG = { q: '', cat: '' }; try { Object.assign(TG, JSON.parse(sessionStorage.getItem('ui:astuces') || '{}')); } catch (e) { /* */ }
  function astucesHtml(courant) {
    const L0 = lues(), q = norm(TG.q).split(' ').filter(Boolean), n = D.astuces.filter((a) => L0.has(a.s)).length;
    const L = D.astuces.filter((a) => (!TG.cat || a.cat === TG.cat) && (!q.length || q.every((w) => norm([a.t, a.c, a.r].join(' ')).includes(w))));
    return `${tete('Astuces', `${D.astuces.length} astuces · réponse en 1 minute`)}
      <div class="card prog"><div><b>${n}</b> / ${D.astuces.length} astuces lues</div>${barreP(n, D.astuces.length)}</div>
      <label class="srch">${ic('search')}<input type="search" data-tq placeholder="Argent, voiture, débuter…" value="${esc(TG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chips">${ACAT.map(([v, l, i]) => `<button class="chip" data-tc="${v}" aria-pressed="${TG.cat === v}">${i ? ic(i) : ''}${l}</button>`).join('')}</div>
      <div class="sec">${L.length} astuce${L.length > 1 ? 's' : ''}</div>
      <div class="lst">${L.map((a) => `<div class="card li ast${a.s === courant ? ' cur' : ''}${L0.has(a.s) ? ' fait' : ''}" style="--k:${esc(a.k || '#19e3e3')}"><a href="#/t/${a.s}"><span class="pi">${ic(aIc(a.cat))}</span><span><b>${esc(a.c)}</b><small>${a.du ? a.du + ' min · ' : ''}${esc(a.ni || '')}${a.st === 'confirme' ? ' · ✓ confirmé' : ''}</small></span></a><button class="ck" data-tl="${a.s}" aria-pressed="${L0.has(a.s)}" aria-label="Astuce lue">${ic('check')}</button></div>`).join('') || '<p class="vide-msg">Aucune astuce ne correspond.</p>'}</div>`;
  }
  function brancherAstuces(racine, courant) {
    const r = racine.querySelector('.liste') || racine;
    const maj = (fq) => { const pos = r === racine ? null : r.scrollTop; r.innerHTML = astucesHtml(courant); brancherAstuces(racine, courant); if (pos != null) r.scrollTop = pos; if (fq) { const i = $('[data-tq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const g = () => { try { sessionStorage.setItem('ui:astuces', JSON.stringify(TG)); } catch (e) { /* */ } };
    let t; $('[data-tq]', r).addEventListener('input', (e) => { TG.q = e.target.value; g(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-tc]', r).forEach((b) => b.addEventListener('click', () => { TG.cat = b.dataset.tc; g(); maj(); }));
    $$('[data-tl]', r).forEach((b) => b.addEventListener('click', () => { const on = basculerLue(b.dataset.tl); toast(on ? 'Astuce marquée comme lue' : 'Astuce marquée à lire'); maj(); if (courant === b.dataset.tl) majFicheAstuce(); }));
  }
  const basculerLue = (s) => { const L = lire('done', []), i = L.indexOf(s); if (i >= 0) L.splice(i, 1); else L.push(s); ecrire('done', L); return i < 0; };
  let majFicheAstuce = () => {};
  function ficheAstuce(a) {
    const lu = lues().has(a.s), [sc, sl] = ST[a.st] || ['tqb', 'À vérifier'], cat = ACAT.find((x) => x[0] === a.cat);
    return `<div class="ut"><a class="ib" href="#/astuces" aria-label="Retour">${ic('back')}</a><div style="flex:1;min-width:0"><div class="sub">${esc(cat ? cat[1] : '')}</div><h1 class="h1 h1m">${esc(a.c)}</h1></div>${favBtn({ id: a.s, type: 'astuce', t: a.c, u: `astuces/${a.s}/`, i: aIc(a.cat) === 'money' ? 'money' : 'bulb', c: a.k || '#19e3e3' })}</div>
      <div class="ft" style="padding-top:0"><div class="bdgs"><span class="bdg ${sc}">${sl}</span>${a.du ? `<span class="bdg tqb">${a.du} min</span>` : ''}${a.ni ? `<span class="bdg vio">${esc(a.ni)}</span>` : ''}${lu ? '<span class="bdg ok">✓ Lue</span>' : ''}</div></div>
      <div class="card resume" style="--k:${esc(a.k || '#19e3e3')}"><div class="sub" style="margin-bottom:4px">${esc(a.t)}</div>${esc(a.r)}</div>
      ${a.et ? `<div class="sec">Étapes · ${a.et.length}</div><ol class="steps">${a.et.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>` : ''}
      ${a.as ? `<p class="warnl" style="margin:12px var(--g)">${ic('bulb')}<span><b>À savoir :</b> ${esc(a.as)}</span></p>` : ''}
      <div class="acts"><button class="btn${lu ? ' p' : ''}" data-tlu aria-pressed="${lu}">${ic('check')}<span>${lu ? 'Astuce lue' : 'Marquer comme lue'}</span></button><a class="btn" href="astuces/${a.s}/index.html">${ic('book')}Fiche complète</a></div>`;
  }

  // secrets : le dossier du site, en volets ; chaque secret s'ouvre et mène à la carte quand l'emplacement est connu
  const SG = { q: '' };
  const decoupe = (d) => { // « Où : … Avant : … 1) … 2) … » → paragraphe + étapes numérotées
    const p = String(d).split(/\s(?=\d{1,2}\)\s)/), tete2 = p.shift();
    return `<p>${esc(tete2).replace(/(Où|Avant|Récompense|Quand|Astuce) :/g, '<b>$1 :</b>')}</p>${p.length ? `<ol class="steps">${p.map((x) => `<li>${esc(x.replace(/^\d{1,2}\)\s/, ''))}</li>`).join('')}</ol>` : ''}`;
  };
  function secretsHtml() {
    const S = D.secrets; if (!S) return `${tete('Secrets', '', '#/guides')}<p class="vide-msg">Rubrique indisponible.</p>`;
    const q = norm(SG.q).split(' ').filter(Boolean), ok = (x) => !q.length || q.every((w) => norm(x.t + ' ' + x.d).includes(w));
    const n = S.sec.reduce((k, z) => k + (z.it || []).length, 0);
    return `${tete('Secrets', `${n} secrets et Easter eggs`, '', `<a class="ib" href="dossiers/secrets/index.html" aria-label="Page complète">${ic('book')}</a>`)}
      <div class="card resume">${esc(S.r)}</div>
      <label class="srch">${ic('search')}<input type="search" data-sq placeholder="OVNI, Bigfoot, tenue…" value="${esc(SG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chaps">${S.sec.map((z) => { if (z.w) return q.length ? '' : `<p class="warnl">${ic('warn')}<span><b>${esc(z.t)} :</b> ${esc(z.w)}</span></p>`; const L = (z.it || []).filter(ok); if (!L.length) return '';
        return `<details class="card chap"${q.length ? ' open' : ''}><summary><span class="ci">${ic('eye')}</span><span class="ct"><b>${esc(z.t)}</b>${z.i ? `<small class="sub ell">${esc(z.i)}</small>` : ''}</span><small>${L.length}</small></summary><div class="ml">${L.map((x) => `<details class="sx"><summary><span>${esc(x.t)}</span>${ic('chev')}</summary><div class="sxc">${decoupe(x.d)}${x.c ? `<a class="btn" href="${carteU(x.c)}">${ic('pin')}Voir sur la carte</a>` : ''}</div></details>`).join('')}</div></details>`; }).join('')}</div>
      ${!q.length && S.faq.length ? `<div class="sec">Questions fréquentes</div><div class="chaps">${S.faq.map(([qq, r]) => `<details class="card acc"><summary>${esc(qq)}</summary><div class="acc-c">${esc(r)}</div></details>`).join('')}</div>` : ''}`;
  }
  function brancherSecrets(r) {
    let t; $('[data-sq]', r).addEventListener('input', (e) => { SG.q = e.target.value; clearTimeout(t); t = setTimeout(() => { r.innerHTML = secretsHtml(); brancherSecrets(r); const i = $('[data-sq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200); });
  }

  // profil : progression, préférences, compte (connexion, synchronisation et suppression restent sur la page Compte)
  function profilHtml() {
    const t = trouves(), f = faites(), H = histoire(), fH = H.filter((m) => f.has(m.id)).length, tot = D.collections.reduce((n, c) => n + c.ids.length, 0), obj = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0);
    const conf = D.armes.filter((w) => w.ok), arm = conf.filter((w) => t.has('possede:arme:' + w.id)).length, gar = [...t].filter((x) => x.startsWith('possede:veh:')).length, lu = D.astuces.filter((a) => lues().has(a.s)).length;
    let co = false; try { co = !!localStorage.getItem('lg:sb-uid'); } catch (e) { /* */ }
    const sp = sansSpoil(), favs = lire('favs', []).length;
    let st = false; try { st = localStorage.getItem('lg:stats-appli') === '1'; } catch (e) { /* */ }
    const P = [['flag', 'Histoire', fH, H.length, '#ff2d87', '#/missions'], ['box', 'Collections', obj, tot, '#9b5cff', '#/collections'], ['gun', 'Armes', arm, conf.length, '#ff5a3c', '#/armes'], ['bulb', 'Astuces', lu, D.astuces.length, '#19e3e3', '#/astuces']];
    const lien = (n, l, s, u, k = '#9b5cff', ext) => `<a class="card li" href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''} style="--k:${k}"><span class="pi">${ic(n)}</span><span><b>${l}</b>${s ? `<small class="mu">${s}</small>` : ''}</span>${ic('chev')}</a>`;
    return `${tete('Profil', 'Ta progression, sur tous tes appareils')}
      <a class="card hero acct" href="compte/index.html"><span class="pi" style="--k:${co ? '#3ddc84' : '#ff2d87'}">${ic('user')}</span><div style="flex:1;min-width:0"><b>${co ? 'Compte connecté' : 'Sauvegarde ta progression'}</b><div class="sub" style="margin-top:2px">${co ? 'Synchronisation active sur cet appareil' : 'Connecte-toi pour la retrouver partout'}</div></div>${ic('chev')}</a>
      <div class="sec">Progression</div>
      <div class="pgrid">${P.map(([n, l, a, b, k, u]) => `<a class="card pg" href="${u}" style="--k:${k}"><span class="pi">${ic(n)}</span><b>${pct(a, b)} %</b><small>${l} · ${fr(a)}/${fr(b)}</small>${barreP(a, b, k)}</a>`).join('')}</div>
      <div class="lst" style="margin-top:8px">${lien('gar', 'Mon garage', `${gar} véhicule${gar > 1 ? 's' : ''}`, '#/garage', '#ffb547')}${lien('heart', 'Mes favoris', `${favs} favori${favs > 1 ? 's' : ''}`, 'favoris/index.html', '#ff2d87')}</div>
      <div class="sec">Préférences</div>
      <div class="lst"><button class="card li" data-pspoil aria-pressed="${sp}" style="--k:#9b5cff;text-align:left"><span class="pi">${ic(sp ? 'lock' : 'eye')}</span><span><b>Mode sans spoiler</b><small class="mu">${sp ? 'Activé : missions à venir floutées' : 'Désactivé'}</small></span><span class="sw${sp ? ' on' : ''}"><i></i></span></button><button class="card li" data-pstats aria-pressed="${st}" style="--k:#19e3e3;text-align:left"><span class="pi">${ic('star')}</span><span><b>Statistiques anonymes</b><small class="mu">${st ? 'Activées : une ouverture par jour au plus, sans identifiant' : 'Désactivées (par défaut) : rien n’est envoyé'}</small></span><span class="sw${st ? ' on' : ''}"><i></i></span></button></div>
      <div class="sec">Compte et informations</div>
      <div class="lst">${lien('user', 'Compte et synchronisation', 'Connexion, sauvegarde, suppression du compte', 'compte/index.html', '#3ddc84')}${lien('news', 'Actualités', 'Mises à jour et nouveautés', 'actualites/index.html', '#ff5a3c')}
        ${lien('book', 'À propos et fiabilité', 'Comment les informations sont vérifiées', 'a-propos/index.html', '#19e3e3')}${lien('lock', 'Confidentialité et mentions légales', '', 'mentions-legales/index.html', '#a59cc8')}
        ${lien('star', 'Instagram', '@gta6facile', 'https://www.instagram.com/gta6facile/', '#ff2d87', 1)}</div>
      <p class="sub" style="padding:16px var(--g);text-align:center">Application indépendante, non affiliée à Rockstar Games ni Take-Two.</p>`;
  }

  // ---------- recherche ----------
  const G2I = { vehicule: 'car', astuce: 'bulb', lieu: 'city', page: 'book', ency: 'book', actu: 'news', activite: 'star', personnage: 'user' };
  async function brancherRecherche(racine) {
    const inp = $('[data-rq]', racine), out = $('[data-rr]', racine); const items = await index();
    const rendu = () => {
      const q = norm(inp.value).split(' ').filter(Boolean); sessionStorage.setItem('ui:rq', inp.value);
      if (!q.length) { out.innerHTML = `<div class="sec">Accès rapide</div><div class="chips" style="flex-wrap:wrap">${['argent', 'voiture rare', 'flamants', 'code', 'coffre', 'Randy', 'trophée'].map((x) => `<button class="chip" data-x="${x}">${x}</button>`).join('')}</div>`; $$('[data-x]', out).forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.x; rendu(); })); return; }
      const ok = (s) => { const n = norm(s); return q.every((w) => n.includes(w)); };
      const veh = D.vehicules.filter((v) => ok([v.n, v.c, v.ins].join(' '))).slice(0, 12);
      const res = items.filter((x) => x.g !== 'vehicule' && ok([x.t, x.q, x.k, x.d].join(' '))).slice(0, 40);
      out.innerHTML = (veh.length ? `<div class="sec">Véhicules · ${veh.length}</div><div class="strip">${veh.map((v) => carteVeh(v).replace('class="card vc"', 'class="card vc rv"')).join('')}</div>` : '')
        + (res.length ? `<div class="sec">Guides et lieux · ${res.length}</div>${res.map((x) => `<a class="res" href="${page(x.u)}"><span class="pi" style="--k:${esc(x.c || '#ff2d87')}">${ic(G2I[x.g] || 'star')}</span><span><b>${esc(x.t)}</b><small>${esc(x.d || '')}</small></span></a>`).join('')}` : '')
        || '<p class="vide-msg">Aucun résultat. Essaie un autre mot.</p>';
    };
    let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(rendu, 150); }); rendu();
    if (!inp.value) setTimeout(() => inp.focus(), 50);
  }

  // ---------- routeur ----------
  let ZC = null; // secteurs de la collection affichée
  let dernier = '', dernierE = ''; const POS = {}, FICHE = { vehicules: 'v', armes: 'a', missions: 'm', collections: 'c', astuces: 't' };
  async function aller() {
    await charger();
    if (dernierE) POS[dernierE] = window.scrollY;
    const h = location.hash.replace(/^#\/?/, ''); const [nom, arg] = h.split('/');
    const ecran = R[nom || 'accueil'] ? (nom || 'accueil') : 'accueil';
    const html = await R[ecran](arg ? decodeURIComponent(arg) : undefined);
    const garderListe = ['v', 'a', 'm', 'c', 't'].includes(ecran) && large() && dernierE === ecran && $('.md .liste');
    const pos = garderListe ? $('.md .liste').scrollTop : 0;
    app.innerHTML = html; barre(ecran);
    if (garderListe) $('.md .liste').scrollTop = pos; else window.scrollTo(0, FICHE[ecran] && dernierE === FICHE[ecran] ? POS[ecran] || 0 : 0);
    if (ecran === 'vehicules' || (ecran === 'v' && large())) brancherGalerie(ecran === 'v' ? $('.md') : $('[data-gal]'), arg);
    if (ecran === 'v' && V(arg)) {
      const v = V(arg); sections(v, app);
      $('[data-garage]', app).addEventListener('click', (e) => { const on = basculerGarage(v.s); const b = e.currentTarget; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Dans mon garage' : 'Mon garage'; toast(on ? 'Ajouté à ton garage' : 'Retiré de ton garage'); });
      document.title = v.n + ' · GTA 6 Facile';
    } else document.title = 'GTA 6 Facile';
    if (ecran === 'armes' || (ecran === 'a' && large())) brancherArmes(ecran === 'a' ? $('.md') : $('[data-arm]'), arg);
    if (ecran === 'a' && A(arg)) {
      const w = A(arg); document.title = w.n + ' · GTA 6 Facile';
      brancherFavs(app);
      $('[data-obt]', app).addEventListener('click', (e) => { const on = basculerArme(w.id); const b = e.currentTarget; b.setAttribute('aria-pressed', on); b.classList.toggle('p', on); $('span', b).textContent = on ? 'Obtenue' : 'Je l’ai'; toast(on ? 'Arme obtenue' : 'Arme retirée'); });
    }
    if (ecran === 'missions' || (ecran === 'm' && large())) brancherMissions(ecran === 'm' ? $('.md') : $('[data-mis]'), arg);
    if (ecran === 'm') {
      const m = D.missions.find((x) => x.id === arg);
      if (m) {
        document.title = m.n + ' · GTA 6 Facile';
        majFicheMission = () => { const z = $('.fm'); if (!z) return; z.innerHTML = ficheMission(m); brancherFiche(); };
        const brancherFiche = () => {
          $$('.fm [data-rev]').forEach((e) => e.addEventListener('click', () => e.classList.remove('flou')));
          $$('.fm .h1m .flou').forEach((e) => e.addEventListener('click', () => e.classList.remove('flou')));
          const b = $('.fm [data-mfait]'); b && b.addEventListener('click', () => { const f = faites(); f.has(m.id) ? f.delete(m.id) : f.add(m.id); ecrire('missions', [...f]); toast(f.has(m.id) ? 'Mission marquée comme faite' : 'Mission marquée à faire'); majFicheMission(); const l = $('.md .liste'); if (l) { const pos = l.scrollTop; const o = $$('details.chap', l).map((d) => d.open); l.innerHTML = missionsHtml(m.id); $$('details.chap', l).forEach((d, i) => { d.open = o[i]; }); brancherMissions($('.md'), m.id); l.scrollTop = pos; } });
        };
        brancherFiche();
      }
    }
    if (ecran === 'missions' || ecran === 'm') $$('.mn.flou, .ct .flou').forEach((e) => e.addEventListener('click', (ev) => { if (e.classList.contains('flou')) { ev.preventDefault(); ev.stopPropagation(); e.classList.remove('flou'); } }, true));
    if (ecran === 'recherche') brancherRecherche(app);
    if (ecran === 'c' && ZC) {
      const c = D.collections.find((x) => x.s === arg); document.title = c.n + ' · GTA 6 Facile';
      const z = $('.fc'), brancherC = () => {
        const maj = () => { const ouv = $$('details.chap', z).map((d) => d.open), pos = window.scrollY; z.innerHTML = collectionHtml(c, ZC.Z); $$('details.chap', z).forEach((d, i) => { if (ouv[i] != null && !CG.f) d.open = ouv[i]; }); brancherC(); window.scrollTo(0, pos);
          const l = $('.md .liste'); if (l) { const p = l.scrollTop; l.innerHTML = collectionsHtml(c.s); l.scrollTop = p; } };
        $$('[data-tr]', z).forEach((b) => b.addEventListener('click', () => { const on = basculerTrouve(b.dataset.tr); toast(on ? 'Objet trouvé' : 'Objet à trouver'); maj(); }));
        $$('[data-cf]', z).forEach((b) => b.addEventListener('click', () => { CG.f = b.dataset.cf; maj(); }));
      };
      brancherC();
    }
    if (ecran === 'codes') brancherCodes($('[data-cod]'));
    if (ecran === 'astuces' || (ecran === 't' && large())) brancherAstuces(ecran === 't' ? $('.md') : $('[data-ast]'), arg);
    if (ecran === 't') {
      const a = D.astuces.find((x) => x.s === arg);
      if (a) {
        document.title = a.c + ' · GTA 6 Facile';
        majFicheAstuce = () => { const z = $('.ftA'); if (!z) return; z.innerHTML = ficheAstuce(a); brancherFA(); };
        const brancherFA = () => { brancherFavs($('.ftA')); const b = $('.ftA [data-tlu]'); b && b.addEventListener('click', () => { const on = basculerLue(a.s); toast(on ? 'Astuce marquée comme lue' : 'Astuce marquée à lire'); majFicheAstuce(); const l = $('.md .liste'); if (l) { const p = l.scrollTop; l.innerHTML = astucesHtml(a.s); brancherAstuces($('.md'), a.s); l.scrollTop = p; } }); };
        brancherFA();
      }
    }
    if (ecran === 'secrets') brancherSecrets($('[data-sec]'));
    if (ecran === 'profil') {
      const bs = $('[data-pstats]'); bs && bs.addEventListener('click', () => { let on = false; try { on = localStorage.getItem('lg:stats-appli') === '1'; if (on) localStorage.removeItem('lg:stats-appli'); else { localStorage.setItem('lg:stats-appli', '1'); localStorage.removeItem('lg:sans-mesure'); } } catch (e) { /* stockage bloqué : rien n'est envoyé */ } toast(on ? 'Statistiques désactivées' : 'Statistiques activées'); aller(); });
      const b = $('[data-pspoil]'); b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.spoil = P.spoil === 'off' ? '' : 'off'; ecrire('prefs', P); toast(P.spoil ? 'Mode sans spoiler activé' : 'Mode sans spoiler désactivé'); aller(); });
    }
    if (ecran === 'accueil') { const a = $('[data-tri-vitesse]', app); a && a.addEventListener('click', () => { G.tri = 'vitesse'; G.g = ''; garderG(); }); }
    dernier = ecran + (arg || ''); dernierE = ecran;
  }
  addEventListener('hashchange', aller);
  document.addEventListener('lg:remote', () => { if (!location.hash.startsWith('#/recherche')) aller(); }); // synchronisation du compte : affichage à jour
  aller();
})();
