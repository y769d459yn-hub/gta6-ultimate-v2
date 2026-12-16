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
  const mini = (v) => v.im ? `catalogue-mini/${v.im}` : null;
  const grande = (v) => v.im ? `catalogue/${v.im}` : null;
  const page = (u) => { const [p, q = ''] = u.split(/(?=[?#])/); return (p.endsWith('/') ? p + 'index.html' : p) + q; };

  // ---------- barre de navigation ----------
  const ONG = [['#/', 'Accueil', 'home'], ['carte/index.html', 'Carte', 'map'], ['#/recherche', '', 'search'], ['astuces/index.html', 'Guides', 'book'], ['compte/index.html', 'Profil', 'user']];
  function barre(actif) {
    let t = $('.tab'); if (!t) { t = document.createElement('nav'); t.className = 'tab'; t.setAttribute('aria-label', 'Navigation principale'); document.body.append(t); }
    t.innerHTML = ONG.map(([u, l, n]) => n === 'search'
      ? `<a class="fab" href="${u}" aria-label="Rechercher"${actif === 'recherche' ? ' aria-current="page"' : ''}>${ic(n)}</a>`
      : `<a href="${u}"${(actif === 'accueil' && u === '#/') ? ' aria-current="page"' : ''}>${ic(n)}${l}</a>`).join('');
  }

  // ---------- cartes véhicule ----------
  const stat = (l, v) => `<div class="sr"><span>${l}</span><div class="bar"><i style="width:${Math.max(0, Math.min(10, v)) * 10}%"></i></div><b>${Number(v).toFixed(1)}</b></div>`;
  const carteVeh = (v, courant) => `<a class="card vc" href="#/v/${v.s}"${courant ? ' aria-current="true"' : ''}>
    <div class="ph${v.im ? '' : ' vide'}">${v.im ? `<img src="${mini(v)}" alt="" loading="lazy" decoding="async">` : ic('car')}<span class="bdg cl">${esc(v.c)}</span>${possede(v.s) ? `<span class="own" title="Dans mon garage">${ic('gar')}</span>` : ''}</div>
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
    return `<div class="top"><div><h1 class="h1">Véhicules</h1><div class="sub">${D.totaux.vehicules} modèles · ${D.vehicules.filter((v) => v.st).length} avec statistiques du jeu</div></div><a class="ib" href="#/garage" aria-label="Mon garage">${ic('gar')}</a></div>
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
      const gar = t.filter((x) => x.startsWith('possede:veh:')).length, ast = lire('done', []).length, favs = lire('favs', []);
      const p = T.missions ? Math.round(mis / T.missions * 100) : 0;
      const rapides = D.vehicules.filter((v) => v.im && v.st && v.st[0] != null).sort((a, b) => b.st[0] - a.st[0]).slice(0, 8);
      const garage = D.vehicules.filter((v) => t.includes('possede:veh:' + v.s)).slice(0, 10);
      return `<div class="top"><div><div class="sub">GTA 6 Facile</div><h1 class="h1">Ton aventure</h1></div><div style="display:flex;gap:8px"><a class="ib" href="favoris/index.html" aria-label="Favoris">${ic('heart')}</a><a class="ib" href="compte/index.html" aria-label="Profil">${ic('user')}</a></div></div>
      <a class="card hero" href="missions/index.html"><div class="ring" style="--p:${p}"><div><b>${p} %</b></div></div><div><div style="font-weight:700;font-size:16px">Histoire</div><div class="sub" style="margin:4px 0 0">${mis} mission${mis > 1 ? 's' : ''} terminée${mis > 1 ? 's' : ''} sur ${T.missions}</div><div class="sub" style="margin-top:8px;color:var(--rose);font-weight:700">Voir les missions ›</div></div></a>
      <div class="tiles">${[['flag', mis, '/' + fr(T.missions), '#ff2d87', 'missions/index.html'], ['box', obj, '/' + fr(T.objets), '#9b5cff', 'collection/index.html'], ['gar', gar, 'garage', '#ffb547', '#/garage'], ['bulb', ast, '/' + T.astuces, '#19e3e3', 'astuces/index.html']]
        .map(([n, a, b, c, u]) => `<a class="card tile" href="${u}" style="color:${c}">${ic(n)}<b style="color:var(--tx)">${fr(a)}</b><small>${b}</small></a>`).join('')}</div>
      <div class="sec">Raccourcis</div>
      <div class="short">${[['map', 'Carte', '#19e3e3', 'carte/index.html'], ['car', 'Véhicules', '#ffb547', '#/vehicules'], ['gun', 'Armes', '#ff5a3c', 'armes/index.html'], ['flag', 'Missions', '#ff2d87', 'missions/index.html'],
        ['box', 'Collections', '#9b5cff', 'collection/index.html'], ['key', 'Codes', '#3ddc84', 'codes/index.html'], ['star', 'Astuces', '#ff2d87', 'astuces/index.html'], ['gar', 'Garage', '#ffb547', '#/garage']]
        .map(([n, l, c, u]) => `<a href="${u}" style="--k:${c}"><span>${ic(n)}</span>${l}</a>`).join('')}</div>
      ${garage.length ? `<div class="sec">Mon garage · ${gar}<a href="#/garage">Tout voir</a></div><div class="strip">${garage.map((v) => carteVeh(v)).join('')}</div>` : ''}
      <div class="sec">Les plus rapides<a href="#/vehicules" data-tri-vitesse>Tout voir</a></div><div class="strip">${rapides.map((v) => carteVeh(v)).join('')}</div>
      ${favs.length ? `<div class="sec">Mes favoris · ${favs.length}<a href="favoris/index.html">Tout voir</a></div><div style="padding:0 var(--g)">${favs.slice(0, 4).map((f) => `<a class="card res" style="margin-bottom:8px" href="${f.type === 'vehicule' ? '#/v/' + esc(f.id) : page(esc(f.u))}"><span class="pi" style="--k:${esc(f.c || '#ff2d87')}">${ic(f.type === 'vehicule' ? 'car' : f.type === 'astuce' ? 'bulb' : 'star')}</span><span><b>${esc(f.t)}</b></span></a>`).join('')}</div>` : ''}
      <div class="sec">Tout le guide</div><a class="card res" style="margin:0 var(--g)" href="guide.html"><span class="pi" style="--k:#9b5cff">${ic('news')}</span><span><b>Actualités, dossiers et guides</b><small>L'ensemble des rubriques du guide</small></span>${ic('chev')}</a>`;
    },
    async vehicules() { return `<div data-gal>${galerieHtml()}</div>`; },
    async garage() {
      const L = D.vehicules.filter((v) => possede(v.s));
      return `<div class="top"><a class="ib" href="#/" aria-label="Retour">${ic('back')}</a><div style="flex:1"><h1 class="h1">Mon garage</h1><div class="sub">${L.length} véhicule${L.length > 1 ? 's' : ''} possédé${L.length > 1 ? 's' : ''}</div></div><a class="ib" href="mon-garage/index.html" aria-label="Garage virtuel complet">${ic('gar')}</a></div>
      ${L.length ? `<div class="grid">${L.map((v) => carteVeh(v)).join('')}</div>` : `<div class="vide-msg">${ic('gar')}<p style="margin-top:8px">Ton garage est vide.<br>Sur une fiche, touche « Mon garage » pour ajouter un véhicule que tu possèdes.</p><a class="btn p" style="margin-top:16px" href="#/vehicules">${ic('car')}Parcourir les véhicules</a></div>`}`;
    },
    async v(s) {
      const v = V(s); if (!v) return `<div class="vide-msg">Véhicule introuvable.</div>`;
      const fiche = ficheHtml(v);
      return large() ? `<div class="md"><div class="liste" data-gal>${galerieHtml(s)}</div><div class="fiche">${fiche}</div></div>` : `<div class="fiche">${fiche}</div>`;
    },
    async recherche() {
      return `<div class="top"><h1 class="h1">Recherche</h1></div><label class="srch">${ic('search')}<input type="search" data-rq placeholder="Mission, véhicule, lieu, code…" enterkeyhint="search" autocomplete="off" value="${esc(sessionStorage.getItem('ui:rq') || '')}"></label><div data-rr></div>`;
    },
  };
  const statut = (v) => v.ok ? '<span class="bdg ok">✓ Repère confirmé</span>' : v.rep ? '<span class="bdg av">● Repère à vérifier</span>' : '';
  function ficheHtml(v) {
    const F = [v.px && ['Prix d’immat.', fr(v.px) + ' $'], v.pl && ['Places', v.pl], v.po && ['Poids', v.po], v.ra && ['Rapports', v.ra], v.tr && ['Transmission', v.tr]].filter(Boolean);
    const carteU = v.focus ? `carte/index.html?focus=${encodeURIComponent(v.focus)}` : null;
    const stats = v.st ? `<div class="card stats"><h3><span>Statistiques du jeu</span><span class="sub">sur 10</span></h3>${['Vitesse', 'Accélération', 'Maniabilité', 'Tout-terrain'].map((l, i) => v.st[i] != null ? stat(l, v.st[i]) : '').join('')}</div>` : '';
    return `<div class="fh"><div class="ph">${v.im ? `<img src="${grande(v)}" alt="${esc(v.n)}" decoding="async">` : ''}</div>
      <div class="nav"><a class="ib" href="#/vehicules" aria-label="Retour">${ic('back')}</a><button class="ib" data-fav aria-label="Favori">${ic('heart')}</button></div>
      </div>
      <div class="ft"><div class="bdgs"><span class="bdg vio">${esc(v.c)}</span>${statut(v)}${v.rep ? `<span class="bdg tqb">${v.rep} repère${v.rep > 1 ? 's' : ''}</span>` : ''}${v.va ? `<span class="bdg tqb">${v.va} variante${v.va > 1 ? 's' : ''}</span>` : ''}</div>
      <div class="mk">${esc(v.f || '')}</div><h1 class="h1">${esc(v.m || v.n)}</h1>${v.ins ? `<div class="sub" style="margin-top:4px">Inspiré de : ${esc(v.ins)}</div>` : ''}${v.im && v.cr ? `<div class="veh-credit">Image : ${esc(v.cr)}</div>` : ''}</div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      <div class="duo">${stats}</div>
      <div class="acts">${carteU ? `<a class="btn p" href="${carteU}">${ic('pin')}Voir sur la carte</a>` : `<a class="btn p" href="vehicules/${v.s}/index.html">${ic('book')}Fiche complète</a>`}<button class="btn" data-garage aria-pressed="${possede(v.s)}">${ic('gar')}<span>${possede(v.s) ? 'Dans mon garage' : 'Mon garage'}</span></button></div>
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
  let dernier = '';
  async function aller() {
    await charger();
    const h = location.hash.replace(/^#\/?/, ''); const [nom, arg] = h.split('/');
    const ecran = R[nom || 'accueil'] ? (nom || 'accueil') : 'accueil';
    const html = await R[ecran](arg ? decodeURIComponent(arg) : undefined);
    const garderListe = ecran === 'v' && large() && dernier.startsWith('v') && $('.md .liste');
    const pos = garderListe ? $('.md .liste').scrollTop : 0;
    app.innerHTML = html; barre(ecran);
    if (garderListe) $('.md .liste').scrollTop = pos; else if (ecran !== 'vehicules' || !dernier.startsWith('v')) window.scrollTo(0, 0);
    if (ecran === 'vehicules' || (ecran === 'v' && large())) brancherGalerie(ecran === 'v' ? $('.md') : $('[data-gal]'), arg);
    if (ecran === 'v' && V(arg)) {
      const v = V(arg); sections(v, app);
      $('[data-garage]', app).addEventListener('click', (e) => { const on = basculerGarage(v.s); const b = e.currentTarget; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Dans mon garage' : 'Mon garage'; toast(on ? 'Ajouté à ton garage' : 'Retiré de ton garage'); });
      document.title = v.n + ' · GTA 6 Facile';
    } else document.title = 'GTA 6 Facile';
    if (ecran === 'recherche') brancherRecherche(app);
    if (ecran === 'accueil') { const a = $('[data-tri-vitesse]', app); a && a.addEventListener('click', () => { G.tri = 'vitesse'; G.g = ''; garderG(); }); }
    dernier = ecran + (arg || '');
  }
  addEventListener('hashchange', aller);
  document.addEventListener('lg:remote', () => { if (!location.hash.startsWith('#/recherche')) aller(); }); // synchronisation du compte : affichage à jour
  aller();
})();
