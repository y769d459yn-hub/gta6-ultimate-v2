/* GTA 6 Facile — interface de l'appli (refonte mobile 2026 : lots A à E ; avant : refonte, lot 1) : Accueil, Véhicules (galerie, fiche, garage), Recherche.
   Données : data/ui-donnees.json (mise à jour à distance avec les données du site) (tiré des mêmes sources que le site), data/index.json (recherche du site) et,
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
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    ext: '<path d="M7 17L17 7"/><path d="M8 7h9v9"/>',
    pad: '<path d="M6 8h12a4 4 0 0 1 4 4l-1 5a2 2 0 0 1-3.5 1L15 16H9l-2.5 2A2 2 0 0 1 3 17l-1-5a4 4 0 0 1 4-4z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    o_putter: '<path d="M15 3l-6 15"/><path d="M9 18h-4.5a1.5 1.5 0 0 0 0 3H11l-2-3"/>',
    o_bat: '<path d="M19.5 3.5c1 1 1 2.6 0 3.6l-9.4 9.4-2.6-2.6 9.4-9.4c1-1 2.6-1 2.6-1z"/><path d="M7.5 13.9l-3 3a1.4 1.4 0 0 0 2 2l3-3"/>',
    o_knife: '<path d="M20 4L9 15l-2-2L18 3c1 0 2 0 2 1z"/><path d="M8.5 13.5L4 18a1.4 1.4 0 0 0 2 2l4.5-4.5"/>',
    o_cleaver: '<path d="M9 4h11v9H11l-2-2z"/><path d="M9 8.5H4.5a1.5 1.5 0 0 0 0 3H9"/><circle cx="17" cy="7" r=".8"/>',
    o_hammer: '<path d="M7 4h8l2 2v3H7z"/><path d="M11 9v11"/>',
    o_sledge: '<rect x="5" y="3" width="14" height="6" rx="1.5"/><path d="M12 9v12"/>',
    o_shovel: '<path d="M12 3v10"/><path d="M9 3h6"/><path d="M8 13h8v4a4 4 0 0 1-8 0z"/>',
    o_spade: '<path d="M12 3v10"/><path d="M9 3h6"/><path d="M8 13h8v6l-4 2-4-2z"/>',
    o_pipe: '<rect x="3" y="9.5" width="18" height="5" rx="1"/><path d="M6 9.5v5M18 9.5v5"/>',
    o_wrench: '<path d="M14.5 4.5a4 4 0 0 0 4.9 5.2L10 19a2 2 0 0 1-3-3l9.3-9.3"/><path d="M14.5 4.5L16 8l3.4 1.7"/>',
    o_torque: '<path d="M4 20l13-13"/><circle cx="18.5" cy="5.5" r="2.5"/><path d="M8 13l3 3"/>',
    o_mallet: '<rect x="4" y="4" width="11" height="7" rx="2"/><path d="M12 11l7 9"/>',
    o_racket: '<ellipse cx="14" cy="9" rx="6" ry="6.5" transform="rotate(35 14 9)"/><path d="M9.5 14L4 20"/><path d="M11 6l6 6M10 9l4.5 4.5M13 5l4.5 4.5"/>',
    o_ball: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17"/><path d="M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12"/>',
    o_volley: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c-1 4 0 7 3 9.5M20.3 13.5c-4 0-7 1-9.3 4.5M5 17c2-3.5 2-7 .5-11"/>',
    o_oval: '<path d="M4.5 19.5C2 17 3 9 8 5s11-1.5 11.5-1S21 11.5 16 16s-9 6-11.5 3.5z"/><path d="M9 15l6-6M10.5 10.5l3 3M12 9l1.5 1.5"/>',
    o_disc: '<ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="11.4" rx="5" ry="1.8"/>',
    o_egg: '<path d="M12 3c3.5 0 6.5 6 6.5 10a6.5 6.5 0 0 1-13 0C5.5 9 8.5 3 12 3z"/><path d="M6.5 11l2.5 1.5L12 11l3 1.5 2.5-1.5"/>',
    o_can: '<path d="M6 6h9l3 3v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M15 6V3h-3v3M9 10h6v7H9z"/>',
    o_crowbar: '<path d="M6 20L18 5c1-1 3-.5 3 1"/><path d="M6 20c-1 1-3 0-3-1.5S4 16 5 17"/>',
    o_flash: '<rect x="7" y="7" width="10" height="14" rx="3"/><path d="M10 7V4h4v3M14 4l3-1.5"/><path d="M12 11v2M12 16v1"/>',
    o_taser: '<path d="M3 8h13l2 2v2H9l-1 7H4l1-7H3z"/><path d="M18 9h3M18 11h3"/>',

    boat: '<path d="M3 17l2 3h14l2-3"/><path d="M5 17l1-6h12l1 6"/><path d="M12 11V4l5 4h-5"/>',
    moto: '<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h5l3-6h-4l-2 3H7"/><path d="M15 6h3l1.5 4.5"/>',
    plane: '<path d="M2 13l8-2 4-7h2l-1.5 7 6 1.5v2L14.5 14 16 20h-2l-4-5-8-1z"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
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
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>', filt: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', chd: '<path d="M6 9l6 6 6-6"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    city: '<path d="M3 21V9l6-3v15M9 21V3l8 4v14M17 21v-9l4 2v7M3 21h18"/>', news: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || I.star}</svg>`;

  // ---------- stockage (mêmes clés que le site ; compte.js voit les changements et synchronise) ----------
  const lire = (k, d) => { try { const v = localStorage.getItem('lg:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem('lg:' + k, JSON.stringify(v)); } catch (e) { /* mode privé */ } };
  const trouves = () => new Set(lire('carte-trouves', []));
  const possede = (s) => trouves().has('possede:veh:' + s);
  const GTRI = { t: '' };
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
  let VG = new Set(), ILL = new Set();
  const charger = () => D ? Promise.resolve(D) : Promise.all([fetch('data/ui-donnees.json').then((r) => r.json()), fetch('assets/vg.json').then((r) => r.json()).catch(() => []), fetch('assets/illu.json').then((r) => r.json()).catch(() => [])]).then(([d, vg, il]) => { VG = new Set(vg); ILL = new Set(il); return (D = d); });
  const index = () => IDX ? Promise.resolve(IDX) : fetch('data/index.json').then((r) => r.json()).then((d) => (IDX = d.items || [])).catch(() => (IDX = []));
  const V = (s) => D.vehicules.find((v) => v.s === s);
  const mini = (v) => (VG.has(v.s) && (v.pg || v.ip || v.im) ? `assets/vg/${v.s}.webp` : v.ip || (v.im ? `${v.nm ? 'catalogue' : 'catalogue-mini'}/${v.im}` : null)); // vignette légère (bundle) sinon image du site
  const enJeu = (v) => v.ip || (v.im ? `catalogue/${v.im}` : null); // image du site (même crédit que la fiche du site)
  const grande = (v) => (v.pg ? `assets/pg/v/${v.s}.webp` : enJeu(v)); // photo GTABase (studio, modèle exact) en priorité
  const creditV = (v) => (v.pg ? D.creditPG : v.cr);
  // image du site gardée dans la fiche quand elle diffère de la photo GTABase (pas de doublon quand elle venait déjà de GTABase)
  const photoJeu = (v) => (v.pg && enJeu(v) && !/GTABase/i.test(v.cr || '') ? enJeu(v) : null);
  const page = (u) => { const [p, q = ''] = u.split(/(?=[?#])/); return (p.endsWith('/') ? p + 'index.html' : p) + q; };

  // ---------- barre de navigation ----------
  const ONG = [['#/', 'Accueil', 'home'], ['carte/index.html', 'Carte', 'map'], ['#/recherche', 'Chercher', 'search'], ['#/guides', 'Guides', 'book'], ['#/profil', 'Profil', 'user']];
  const ACTIF = { accueil: '#/', personnaliser: '#/', guides: '#/guides', profil: '#/profil', garage: '#/profil', arsenal: '#/profil', monprofil: '#/profil', historique: '#/profil', plustard: '#/profil', reperes: '#/profil', parametres: '#/profil', badges: '#/profil', favoris: '#/profil', horsligne: '#/profil' };
  const actifDe = (e) => ACTIF[e] || (e === 'recherche' ? '' : '#/guides');
  const ongletDe = (e) => (e === 'recherche' ? '#/recherche' : actifDe(e));
  function barre(actif) {
    let t = $('.tab'); if (!t) { t = document.createElement('nav'); t.className = 'tab'; t.setAttribute('aria-label', 'Navigation principale'); document.body.append(t); }
    const cur = ongletDe(actif), mem = (u) => { try { return u !== cur && u.startsWith('#/') && sessionStorage.getItem('gf:tab:' + u) || u; } catch (e) { return u; } }; // chaque onglet rouvre là où on l'avait laissé
    t.innerHTML = ONG.map(([u, l, n]) => `<a${n === 'search' ? ' class="fab"' : ''} href="${mem(u)}" data-tab${cur === u ? ' aria-current="page"' : ''}>${n === 'search' ? `<span>${ic(n)}</span>` : ic(n)}${l}</a>`).join('');
  }

  // ---------- cartes véhicule ----------
  // même présentation que la carte « Performances » du site : 10 segments remplis au dixième près, note avec virgule
  // carte Performances des armes (même présentation que le site) : chargeur, 4 barres sur 10, note globale
  const perfA = (x, mini) => (x.st || x.cp ? `<div class="card stats pfa${mini ? ' mini' : ''}"><h3><span>Performances</span><span class="sub">menu des armes${x.st ? ', sur 10' : ''}</span></h3>${x.cp ? `<div class="cap"><span>Capacité du chargeur</span><b>${x.cp}</b></div>` : ''}${x.st ? ['Dégâts', 'Précision', 'Maniabilité', 'Portée'].map((l, i) => stat(l, x.st[i])).join('') : ''}${x.st && typeof x.g === 'number' ? `<div class="glob">${stat('Note globale', x.g)}</div>` : ''}</div>` : '');
  const stat = (l, v) => { const x = Math.max(0, Math.min(10, Number(v))), f = x.toFixed(1).replace('.', ','); return `<div class="sr"><span>${l}</span><b>${f}<small>/10</small></b><div class="seg" role="img" aria-label="${l} : ${f} sur 10">${Array.from({ length: 10 }, (_, i) => `<i style="--f:${Math.max(0, Math.min(1, x - i)).toFixed(2)}"></i>`).join('')}</div></div>`; };
  const carteVeh = (v, courant) => `<div class="card vc" data-cid="${v.s}"${courant ? ' aria-current="true"' : ''}><a class="vc-a" href="#/v/${v.s}">
    <div class="ph${mini(v) ? '' : ' vide'}">${mini(v) ? `<img src="${mini(v)}" alt="" loading="lazy" decoding="async">` : picto(vIc(v))}${v.vr ? '<span class="bdg vrp">Visuel représentatif</span>' : ''}</div>
    <div class="bd"><div class="mk">${esc(v.f || v.c || '')}</div><div class="nm">${esc(v.m || v.n)}</div>
    <div class="mt">${possede(v.s) ? `<span class="cown" title="Dans mon garage" aria-label="Dans mon garage">${ic('gar')}</span>` : ''}${v.st && v.st[0] != null ? `${ic('bolt')}<div class="bar" aria-hidden="true"><i style="width:${v.st[0] * 10}%"></i></div><span>${v.st[0]}</span>` : v.rep ? `${ic('pin')}<span>${v.rep} repère${v.rep > 1 ? 's' : ''}</span>` : ''}${v.px ? `<span class="px">${fr(v.px)} $</span>` : ''}</div></div></a>${favC({ id: v.s, type: 'vehicule', t: v.n, u: `vehicules/${v.s}/`, i: 'car', c: '#ffd23f' }, v.m || v.n)}</div>`;

  // ---------- lots 8-9 : socle commun des catalogues véhicules et armes ----------
  // Grille (vue initiale) ou galerie, mémorisée par rubrique et par profil sur cet appareil (invité séparé, jamais synchronisée).
  // Même liste de données pour les deux modes : seul l'habillage change. Favori (cœur, lg:favs) distinct de la possession (garage, arme obtenue).
  const uidC = () => { try { return localStorage.getItem('lg:sb-uid') || 'invite'; } catch (e) { return 'invite'; } };
  const modeC = (r) => { try { return localStorage.getItem(`gf:cat-vue:${r}:${uidC()}`) === 'galerie' ? 'galerie' : 'grille'; } catch (e) { return 'grille'; } };
  const modeCW = (r, m) => { try { localStorage.setItem(`gf:cat-vue:${r}:${uidC()}`, m); } catch (e) { /* mode privé */ } };
  const segC = (r) => { const m = modeC(r); return `<div class="cseg" role="group" aria-label="Présentation du catalogue"><button type="button" data-cmode="grille" aria-pressed="${m === 'grille'}" aria-label="Grille">${ic('grid')}</button><button type="button" data-cmode="galerie" aria-pressed="${m === 'galerie'}" aria-label="Galerie">${ic('image')}</button></div>`; };
  const favC = (o, nom) => { const on = estFavori(o.id, o.type); return `<button type="button" class="cfav${on ? ' on' : ''}" data-fv='${esc(JSON.stringify(o))}' aria-pressed="${on}" aria-label="Favori : ${esc(nom)}">${ic('heart')}</button>`; };
  const pl = (n, a, b) => `${n} ${n > 1 ? b : a}`;
  // barre : recherche + bouton Filtres (nombre de filtres actifs) ; résultats + tri ; état vide avec deux actions distinctes
  const outilsC = (attrQ, q, ph, nF) => `<div class="ctool"><label class="srch">${ic('search')}<input type="search" ${attrQ} placeholder="${ph}" value="${esc(q)}" enterkeyhint="search" autocomplete="off" aria-label="${ph}"></label><button type="button" class="cfil${nF ? ' on' : ''}" data-cfil aria-haspopup="dialog" aria-label="Filtres${nF ? ` (${nF} actif${nF > 1 ? 's' : ''})` : ''}">${ic('filt')}<span>Filtres</span>${nF ? `<b>${nF}</b>` : ''}</button></div>`;
  const resC = (txt, tris, tri) => `<div class="cres"><span role="status" aria-live="polite">${txt}</span><label class="ctri"><span class="vh-sr">Trier</span><select data-ctri aria-label="Trier">${tris.map(([k, l]) => `<option value="${k}"${k === tri ? ' selected' : ''}>${l}</option>`).join('')}</select>${ic('chd')}</label></div>`;
  const videC = (quoi, nF, q) => `<div class="cvide"><p>${ic('search')}Aucun${quoi === 'arme' ? 'e arme ne correspond' : ' véhicule ne correspond'}${nF && q ? ' à la recherche et aux filtres' : nF ? ' aux filtres' : ' à la recherche'}.</p><div>${nF ? '<button type="button" class="btn-s" data-cvf>Effacer les filtres</button>' : ''}${q ? '<button type="button" class="btn-s" data-cvq>Effacer la recherche</button>' : ''}</div></div>`;
  // premier élément visible (identifiant stable) : replacé près du haut après un changement de présentation
  const premierVisible = (r) => { const t = $('.ctool', r), h = t ? t.getBoundingClientRect().bottom : 0; return [...r.querySelectorAll('[data-cid]')].find((c) => c.getBoundingClientRect().bottom > h + 40); };
  // les cartes hors écran ont une hauteur estimée (content-visibility) : on recale sur quelques images, le temps qu'elles prennent leur vraie taille
  const replacer = (r, id, k = 4) => { replacer1(r, id); if (k > 0) requestAnimationFrame(() => replacer(r, id, k - 1)); };
  const replacer1 = (r, id) => { if (!id) return; const c = [...r.querySelectorAll('[data-cid]')].find((x) => x.dataset.cid === id); if (!c) return; const sc = r.classList && r.classList.contains('liste') ? r : null; const bar = ($('.ctool', r) || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom; if (sc) sc.scrollTop += c.getBoundingClientRect().top - sc.getBoundingClientRect().top - 72; else window.scrollTo(0, window.scrollY + c.getBoundingClientRect().top - Math.max(bar, 70) - 12); };
  // panneau de filtres : brouillon, vrai total avant validation ; fermer sans appliquer annule ; Réinitialiser garde la recherche
  function panneauFiltres({ titre, sections, brouillon, compter, appliquer, vider }) {
    const fond = document.createElement('div'); fond.className = 'csheet-f';
    const p = document.createElement('div'); p.className = 'csheet'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'csheet-t');
    const retour = document.activeElement;
    const rendre = () => { const n = compter(brouillon); p.innerHTML = `<div class="csheet-h"><h2 id="csheet-t">${titre}</h2><button type="button" class="ib sm" data-cx aria-label="Fermer sans appliquer">${ic('x')}</button></div>
      <div class="csheet-c">${sections(brouillon)}</div>
      <div class="csheet-p"><button type="button" class="btn-p" data-cok${n ? '' : ' aria-disabled="true"'}>${n ? `Afficher ${pl(n, 'résultat', 'résultats')}` : 'Aucun résultat'}</button><button type="button" class="btn-s" data-crz>Réinitialiser</button></div>`; };
    const fermer = (ok) => { if (ok) appliquer(brouillon); fond.remove(); p.remove(); document.removeEventListener('keydown', clavier, true); document.documentElement.classList.remove('csheet-on'); if (retour && retour.isConnected) retour.focus(); else { const b = $('[data-cfil]'); if (b) b.focus(); } };
    const clavier = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(false); } else if (e.key === 'Tab') { const L = [...p.querySelectorAll('button,input,select')].filter((x) => !x.disabled); if (!L.length) return; const a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cx')) return fermer(false);
      if (b.hasAttribute('data-cok')) { if (compter(brouillon)) fermer(true); return; }
      if (b.hasAttribute('data-crz')) { vider(brouillon); rendre(); const x = p.querySelector('[data-crz]'); if (x) x.focus(); return; }
      if (b.dataset.cb != null) { const [k, v] = b.dataset.cb.split('='); if (v !== undefined) brouillon[k] = brouillon[k] === v && v !== '' ? '' : v; else brouillon.f.has(k) ? brouillon.f.delete(k) : brouillon.f.add(k); const sel = b.dataset.cb; rendre(); const x = [...p.querySelectorAll('[data-cb]')].find((y) => y.dataset.cb === sel); if (x) x.focus(); }
    });
    fond.addEventListener('click', () => fermer(false));
    rendre(); document.body.append(fond, p); document.documentElement.classList.add('csheet-on'); document.addEventListener('keydown', clavier, true);
    requestAnimationFrame(() => { const x = p.querySelector('[data-cx]'); if (x) x.focus(); });
  }
  // image indisponible (hors ligne, fichier absent) : pictogramme de la famille, jamais de cadre vide
  document.addEventListener('error', (e) => { const im = e.target; if (!(im instanceof HTMLImageElement) || !im.closest('.cat7 .ph')) return; const ph = im.parentNode; ph.classList.add('vide'); const sp = document.createElement('span'); sp.className = 'pic'; sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', 'Image indisponible'); sp.innerHTML = ic(ph.closest('.ac') ? 'gun' : 'car') + '<small>Image indisponible</small>'; im.replaceWith(sp); }, true);
  const optC = (k, on, n, l, v) => `<button type="button" class="chip" data-cb="${k}${v !== undefined ? '=' + esc(v) : ''}" aria-pressed="${on}">${n ? ic(n) : ''}${esc(l)}</button>`;
  const brancherSeg = (r, rub, maj, rac) => $$('[data-cmode]', r).forEach((b) => b.addEventListener('click', () => { if (modeC(rub) === b.dataset.cmode) return; const c = premierVisible(rac()), id = c && c.dataset.cid; modeCW(rub, b.dataset.cmode); $$('[data-cmode]', r).forEach((x) => x.setAttribute('aria-pressed', x === b)); maj(); replacer(rac(), id); }));
  // branchement commun : filtres, tri, favoris, effacer
  function brancherC(r, o) {
    const bf = $('[data-cfil]', r); if (bf) bf.addEventListener('click', () => panneauFiltres({ ...o.filtres(), appliquer: (d) => { o.appliquer(d); o.maj(); } }));
    const st = $('[data-ctri]', r); if (st) st.addEventListener('change', () => { o.trier(st.value); o.maj(); const x = $('.cdyn [data-ctri]', o.racine()); if (x) x.focus(); });
    const vf = $('[data-cvf]', r); if (vf) vf.addEventListener('click', () => { o.viderF(); o.maj(); });
    const vq = $('[data-cvq]', r); if (vq) vq.addEventListener('click', () => { o.viderQ(); o.maj(true); });
    r.__cat = o;
  }
  // cœur : bascule seulement le favori (annonce accessible par le message d'état) ; liste « favoris uniquement » mise à jour
  // cœur (délégué : catalogues, garage, accueil, arsenal) : bascule seulement le favori ; en « favoris uniquement », la liste se met à jour
  document.addEventListener('click', (e) => { const b = e.target.closest('.cfav[data-fv]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const x = JSON.parse(b.dataset.fv); const on = basculerFavori(x);
    $$('.cfav[data-fv]').filter((y) => y.dataset.fv === b.dataset.fv).forEach((y) => { y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); });
    toast(on ? `${x.t} ajouté aux favoris` : `${x.t} retiré des favoris`);
    const d = b.closest('.cdyn'), o = d && d.__cat; if (o && o.favFiltre()) { const c = b.closest('[data-cid]'), n = c && (c.nextElementSibling || c.previousElementSibling), id = n && n.dataset.cid; o.maj(); replacer(o.racine(), id);
      // complément 7-9 (7) : la carte disparaît de « favoris uniquement » ; le focus passe au cœur de la carte suivante (ou précédente),
      // sinon au message « aucun résultat », jamais perdu sur la page
      const R = o.racine(), nc = id && [...R.querySelectorAll('[data-cid]')].find((y) => y.dataset.cid === id), cible = nc ? (nc.querySelector('.cfav') || nc.querySelector('a[href], button')) : R.querySelector('.cvide');
      if (cible) { if (!nc) cible.setAttribute('tabindex', '-1'); cible.focus({ preventScroll: true }); } } }, true);

  // ---------- état de la galerie (conservé pendant la session) ----------
  const G = { q: '', g: '', tri: 'defaut', f: new Set() }, GV = G;
  try { Object.assign(G, JSON.parse(sessionStorage.getItem('ui:galerie') || '{}')); G.f = new Set(G.f || []); } catch (e) { /* */ }
  const garderG = () => { try { sessionStorage.setItem('ui:galerie', JSON.stringify({ ...G, f: [...G.f] })); } catch (e) { /* */ } };
  function filtrer(G = GV) {
    const q = norm(G.q).split(' ').filter(Boolean);
    let L = D.vehicules.filter((v) => (!G.g || v.g === G.g)
      && (!G.f.has('rep') || v.rep) && (!G.f.has('px') || v.px) && (!G.f.has('st') || v.st) && (!G.f.has('own') || possede(v.s)) && (!G.f.has('fav') || estFavori(v.s, 'vehicule'))
      && (!q.length || q.every((w) => norm([v.n, v.c, v.ins].join(' ')).includes(w))));
    const k = { vitesse: (v) => -(v.st ? v.st[0] ?? -1 : -1), prix: (v) => -(v.px || 0), nom: null, reperes: (v) => -(v.rep || 0) }[G.tri];
    if (G.tri === 'nom') L = L.slice().sort((a, b) => a.n.localeCompare(b.n, 'fr'));
    else if (k) L = L.slice().sort((a, b) => k(a) - k(b) || a.n.localeCompare(b.n, 'fr'));
    else L = L.slice().sort((a, b) => tierV(a) - tierV(b)); // par défaut : photo exacte, puis visuel représentatif, puis sans photo (tri stable)
    const qn = norm(G.q); if (qn) L.sort((a, b) => (norm(b.n) === qn || norm(b.m) === qn) - (norm(a.n) === qn || norm(a.m) === qn)); // nom exact en tête
    return L;
  }
  const tierV = (v) => (!mini(v) ? 2 : v.vr ? 1 : 0);
  const TRIS = [['defaut', 'Photos d’abord'], ['vitesse', 'Vitesse'], ['prix', 'Prix'], ['reperes', 'Repères'], ['nom', 'A → Z']];
  const FILTRES = [['fav', 'heart', 'Mes favoris uniquement'], ['own', 'gar', 'Dans mon garage'], ['rep', 'pin', 'Emplacement connu'], ['px', 'money', 'Prix connu'], ['st', 'bolt', 'Statistiques']];
  function galerieHtml(courant) {
    return `<div class="ut"><div><h1 class="h1">Véhicules</h1></div>${segC('vehicules')}</div>
    <div class="craccs"><a class="chip" href="#/garage">${ic('gar')}Mon garage</a><a class="chip" href="#/comparer">${ic('sort')}Comparer</a></div>
    ${D.garages ? (() => { const S = gStats(); return `<a class="card gr-ban cban" href="#/garages"><span class="gr-ban-i">${ic('gar')}</span><span class="gr-ban-t"><b>Garages et propriétés</b><small>${S.own.length} / ${S.L.length} possédés · ${S.cap} place${S.cap > 1 ? 's' : ''}</small>${barreP(S.own.length, S.L.length)}</span>${ic('chev')}</a>`; })() : ''}
    <div class="cdyn">${vehDyn(courant)}</div>`;
  }
  function vehDyn(courant) {
    const L = filtrer(), nF = G.f.size + (G.g ? 1 : 0), m = modeC('vehicules');
    return `${outilsC('data-q', G.q, 'Nom, marque, vraie voiture…', nF)}
    <div class="chips cfam" data-groupes role="group" aria-label="Familles"><button class="chip" data-g="" aria-pressed="${!G.g}">Tous</button>${D.groupes.map((g) => `<button class="chip" data-g="${g.id}" aria-pressed="${G.g === g.id}">${esc(g.n)}</button>`).join('')}</div>
    ${resC(pl(L.length, 'véhicule', 'véhicules'), TRIS, G.tri)}
    <div class="cat7" data-mode="${m}">${L.length ? `<div class="grid">${L.map((v) => carteVeh(v, v.s === courant)).join('')}</div>` : videC('vehicule', nF, G.q.trim())}</div>`;
  }
  function brancherGalerie(racine, courant, dyn) {
    const rac = () => racine.querySelector('.liste') || racine;
    const maj = (focusQ) => { const d = $('.cdyn', rac()); d.innerHTML = vehDyn(courant); brancherGalerie(racine, courant, true); if (focusQ) { const i = $('[data-q]', d); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const r = $('.cdyn', rac());
    let t; $('[data-q]', r).addEventListener('input', (e) => { G.q = e.target.value; garderG(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-g]', r).forEach((b) => b.addEventListener('click', () => { G.g = b.dataset.g; garderG(); maj(); }));
    if (!dyn) brancherSeg(rac(), 'vehicules', maj, rac);
    brancherC(r, { rub: 'vehicules', maj, racine: rac, favFiltre: () => G.f.has('fav'),
      trier: (k) => { G.tri = k; garderG(); }, viderF: () => { G.f = new Set(); G.g = ''; garderG(); }, viderQ: () => { G.q = ''; garderG(); },
      appliquer: (d) => { G.f = new Set(d.f); G.g = d.g; garderG(); },
      filtres: () => ({ titre: 'Filtres', brouillon: { q: G.q, g: G.g, tri: G.tri, f: new Set(G.f) }, compter: (d) => filtrer(d).length, vider: (d) => { d.f = new Set(); d.g = ''; },
        sections: (d) => `<div class="csec">${FILTRES.map(([k, n, l]) => optC(k, d.f.has(k), n, l)).join('')}</div><h3>Famille</h3><div class="csec">${optC('g', !d.g, '', 'Tous', '')}${D.groupes.map((g) => optC('g', d.g === g.id, '', g.n, g.id)).join('')}</div>` }) });
  }

  // ---------- écrans ----------
  const large = () => matchMedia('(min-width: 900px)').matches;
  const R = {
    async accueil() { return accueilHtml(); },
    async personnaliser() { PERSO = null; return `<div data-perso>${persoHtml()}</div>`; },
    async vehicules() { return `<div data-gal>${galerieHtml()}</div>`; },
    async garage() {
      // ordre d'ajout (ordre de la liste enregistrée), tri au choix ; véhicule vedette choisi (gf:vedette) sinon le dernier ajouté
      const ord = [...trouves()].filter((x) => x.startsWith('possede:veh:')).map((x) => x.slice(12));
      const L0 = ord.map((s) => V(s)).filter(Boolean), L = GTRI.t === 'prix' ? L0.slice().sort((a, b) => (b.px || -1) - (a.px || -1)) : GTRI.t === 'az' ? L0.slice().sort((a, b) => (a.m || a.n).localeCompare(b.m || b.n, 'fr')) : L0.slice().reverse();
      const P = L.filter((v) => v.px), val = P.reduce((n, v) => n + v.px, 0);
      const ved = L0.find((v) => v.s === pref('vedette', '')) || L0[L0.length - 1];
      const resume = L.length ? `<div class="gstat"><div class="card"><small>Véhicules</small><b>${L.length}</b></div><div class="card"><small>Valeur d’immatriculation</small><b>${P.length ? fr(val) + ' $' : '—'}</b>${P.length < L.length ? `<small>${P.length} prix connu${P.length > 1 ? 's' : ''} sur ${L.length}</small>` : ''}</div></div>
        <div class="act2"><a class="btn-p" href="#/vehicules">${ic('plus')}Ajouter un véhicule</a><a class="btn-s" href="#/comparer">${ic('sort')}Comparer</a></div>` : '';
      return `<div class="ut"><a class="ib" href="#/" aria-label="Retour">${ic('back')}</a><div style="flex:1"><h1 class="h1">Mon garage</h1><div class="sub">Mes véhicules possédés · ${L.length}</div></div><a class="ib" href="mon-garage/index.html" aria-label="Garage virtuel complet">${ic('gar')}</a></div>
      ${ved ? `<div class="card ved">${mini(ved) ? `<img src="${esc(V(ved.s).ip || mini(ved))}" alt="" decoding="async">` : `<span class="ved-0">${ic('car')}</span>`}<span class="ved-b">${ic('star')}En vedette</span>
        <div class="ved-t"><small>${esc(ved.f || '')}</small><b>${esc(ved.m || ved.n)}</b>${ved.px ? `<span>${fr(ved.px)} $</span>` : ''}</div>
        <div class="ved-a"><a class="btn-s" href="#/v/${ved.s}">Voir la fiche</a><label class="vh-sr" for="gved">Véhicule en vedette</label><select id="gved" data-gved aria-label="Véhicule en vedette">${L0.map((v) => `<option value="${v.s}"${v.s === ved.s ? ' selected' : ''}>${esc(v.m || v.n)}</option>`).join('')}</select><button class="btn-s" data-gret="${ved.s}">Retirer</button></div></div>` : ''}
      ${resume}${D.garages ? (() => { const S = gStats(); return `<a class="card gr-ban" href="#/garages"><span class="gr-ban-i">${ic('home')}</span><span class="gr-ban-t"><b>Mes garages · ${S.own.length} / ${S.L.length}</b><small>${S.cap ? `${S.occ} / ${S.cap} place${S.cap > 1 ? 's' : ''} occupée${S.occ > 1 ? 's' : ''}${S.nonRanges ? ` · ${S.nonRanges} véhicule${S.nonRanges > 1 ? 's' : ''} non rangé${S.nonRanges > 1 ? 's' : ''}` : ''}` : 'Coche tes garages pour y ranger tes véhicules'}</small>${S.cap ? barreP(S.occ, S.cap) : ''}</span>${ic('chev')}</a>`; })() : ''}${L.length ? `<div class="sec">Mes véhicules<span class="segc gtri" role="radiogroup" aria-label="Trier">${[['', 'Récents'], ['prix', 'Prix'], ['az', 'A → Z']].map(([v, l]) => `<button role="radio" aria-checked="${GTRI.t === v}" data-gtri="${v}">${l}</button>`).join('')}</span></div><div class="cat7" data-mode="grille"><div class="grid">${L.map((v) => carteVeh(v)).join('')}</div></div>` : `<div class="vide-msg">${ic('gar')}<p style="margin-top:8px">Ton garage est vide.<br>Sur une fiche, touche « Mon garage » pour ajouter un véhicule que tu possèdes.</p><a class="btn p" style="margin-top:16px" href="#/vehicules">${ic('car')}Parcourir les véhicules</a></div>`}`;
    },
    async v(s) {
      const v = V(s); if (!v) return `<div class="vide-msg">Véhicule introuvable.</div>`;
      const fiche = ficheHtml(v);
      return large() ? `<div class="md"><div class="liste" data-gal>${galerieHtml(s)}</div><div class="fiche">${fiche}</div></div>` : `<div class="fiche">${fiche}</div>`;
    },
    async armes() { return `<div data-arm>${armesHtml()}</div>`; },
    async comparer(arg) { const [a, b] = (arg || '').split(','); CMP.a = V(a) ? a : CMP.a && V(CMP.a) ? CMP.a : ''; CMP.b = V(b) ? b : ''; if (CMP.a === CMP.b) CMP.b = ''; CMP.pick = !CMP.a ? 'a' : !CMP.b ? 'b' : ''; CMP.q = ''; return `<div data-cmp>${comparerHtml()}</div>`; },
    async arsenal() { return `<div data-ars>${arsenalHtml()}</div>`; },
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
    async monprofil() { return monProfilHtml(); },
    async historique() { return listeHtml('Historique', 'Fiches et pages consultées sur cet appareil', pref('vus', []) || [], 'vus', 'Aucune fiche consultée pour l’instant.'); },
    async plustard() { return listeHtml('À lire plus tard', 'Astuces, actualités et dossiers mis de côté', plusTard(), 'plustard', 'Rien à lire plus tard. Touche « Lire plus tard » sur une astuce ou un article.'); },
    async reperes() { return reperesHtml(); },
    async profil() { return `<div data-prof>${profilHtml()}</div>`; },
    async parametres() { return `<div data-prof>${parametresHtml()}</div>`; },
    async badges() { return badgesHtml(); },
    async favoris() { return `<div data-favs>${favorisHtml()}</div>`; },
    async horsligne() { return horsLigneHtml(); },
    async recherche() {
      return `<div class="ut"><h1 class="h1">Chercher</h1></div><label class="srch">${ic('search')}<input type="search" data-rq placeholder="Véhicule, arme, mission, lieu, code…" enterkeyhint="search" autocomplete="off" aria-label="Rechercher dans tout le guide" value="${esc(sessionStorage.getItem('ui:rq') || '')}"></label><div class="chips" data-rf role="group" aria-label="Filtrer les résultats"></div><div data-rr aria-live="polite"></div>`;
    },
  };
  // ---------- garages et propriétés (rubrique de la section Véhicules) ----------
  // Données : D.garages (data/garages.json, mêmes chiffres vérifiés que la carte et la page Garages du site).
  // Stockage, dans la liste déjà synchronisée avec le compte (lg:carte-trouves), mêmes clés que le site :
  //   possédé « possede:<id du repère> », à acheter plus tard « possede:gplus:<id du repère> »,
  //   rangement d'un véhicule « possede:vinfo:<exemplaire>|<id du repère>|<valeur>|<horodatage> » (format de Mon garage du site).
  // Tout est saisi à la main : l'appli ne lit pas la partie du joueur.
  const GC = { payant: ['Payants', 'Payant', 'money', '#3ddc84'], gratuit: ['Gratuits (histoire)', 'Gratuit', 'flag', '#ff5c8a'], deblocable: ['À débloquer', 'À débloquer', 'key', '#b388ff'], exclusif: ['Exclusifs', 'Exclusif', 'star', '#ffc53d'] };
  const GORD = ['payant', 'gratuit', 'deblocable', 'exclusif'];
  const GSECT = { kelly: 'Kelly County', leonard: 'Leonard County', ambrosia: 'Ambrosia', capri: 'Capri', 'vice-beach': 'Vice Beach', 'vice-city': 'Vice City', grassrivers: 'Grassrivers', 'leonida-keys': 'Leonida Keys' };
  const GR = { q: '', t: '', vue: '', z: '', px: '', pl: 0, tri: '', masq: false, st: false, fo: false };
  try { Object.assign(GR, JSON.parse(sessionStorage.getItem('ui:garages') || '{}')); } catch (e) { /* */ }
  const garderGR = () => { try { sessionStorage.setItem('ui:garages', JSON.stringify(GR)); } catch (e) { /* */ } };
  const GL = () => (D.garages ? D.garages.liste : []);
  const GG = (id) => GL().find((g) => g.id === id);
  const gCle = (g) => g.c || 'g-' + g.id;
  const gOwn = (g, t = trouves()) => t.has('possede:' + gCle(g));
  const gPlus = (g, t = trouves()) => t.has('possede:gplus:' + gCle(g));
  const gReduc = () => { try { return localStorage.getItem('lg:garages-reduc') === '1'; } catch (e) { return false; } };
  const gPrix = (g) => (g.px ? (gReduc() && g.pxr ? g.pxr : g.px) : 0);
  const dol = (n) => `${fr(Math.round(n))} $`;
  const gBasculer = (g, k) => { const t = trouves(), c = k + gCle(g), on = !t.has(c); on ? t.add(c) : t.delete(c); if (on && k === 'possede:') t.delete('possede:gplus:' + gCle(g)); ecrire('carte-trouves', [...t]); return on; };
  // exemplaires de véhicules possédés et leur rangement (le plus récent l'emporte, comme sur le site)
  const gInst = () => [...new Set(lire('carte-trouves', []).filter((x) => typeof x === 'string' && x.startsWith('possede:veh:')).map((x) => x.slice(12)))].filter(Boolean);
  const gInfos = () => { const o = {}; for (const x of lire('carte-trouves', [])) { if (typeof x !== 'string' || !x.startsWith('possede:vinfo:')) continue; const [s, g, v, t] = x.slice(14).split('|'); if (!o[s] || (+t || 0) >= o[s].t) o[s] = { g: g || '', v: v == null || v === '' || isNaN(+v) ? '' : v, t: +t || 0 }; } return o; };
  const gRanger = (inst, gid) => { const I = gInfos()[inst] || { v: '' }, a = lire('carte-trouves', []).filter((x) => !(typeof x === 'string' && x.startsWith('possede:vinfo:' + inst + '|'))); a.push(`possede:vinfo:${inst}|${gid || ''}|${I.v}|${Date.now()}`); ecrire('carte-trouves', a); };
  const gOcc = (cle, inf = gInfos(), ins = gInst()) => ins.filter((i) => inf[i] && inf[i].g === cle);
  const vehInst = (i) => V(i.split('~')[0]);
  const gStats = () => {
    const t = trouves(), L = GL(), own = L.filter((g) => gOwn(g, t)), inf = gInfos(), ins = gInst();
    const ach = L.filter((g) => g.t === 'payant'), achO = ach.filter((g) => gOwn(g, t));
    const cap = own.reduce((n, g) => n + (g.pl || 0), 0), occ = own.reduce((n, g) => n + gOcc(gCle(g), inf, ins).length, 0);
    return { L, own, cap, occ, libre: Math.max(0, cap - occ), ach, achO, inv: achO.reduce((n, g) => n + gPrix(g), 0), reste: ach.filter((g) => !gOwn(g, t)).reduce((n, g) => n + gPrix(g), 0),
      plus: L.filter((g) => gPlus(g, t) && !gOwn(g, t)), nonRanges: ins.filter((i) => !(inf[i] && own.some((g) => gCle(g) === inf[i].g))).length, nVeh: ins.length, capT: L.reduce((n, g) => n + (g.pl || 0), 0) };
  };
  const gCarte = (g) => (g.c ? `carte/index.html?focus=${encodeURIComponent(g.c)}` : '');
  const G_MANQ = 'carte/index.html?cat=proprietes&sc=proprietes:garages&f=gmanq', G_TOUS = 'carte/index.html?cat=proprietes&sc=proprietes:garages';
  const gSpoil = (g) => sansSpoil() && g.t !== 'payant';
  const gObtenir = (g) => (g.t === 'payant' ? `À acheter dans l’appli ${D.garages.achat.app} du téléphone, disponible après la mission « Daily Driver » (chapitre 2).` : g.ob || 'Non précisé par les sources.');
  const gZone = (g) => GSECT[g.sec] || '';
  // visuel : aucune photo en jeu dont les droits sont vérifiés pour l'instant, donc une illustration graphique (porte de garage), jamais une image inventée du lieu
  // exclusifs : le contenu requis (édition, pack, abonnement) remplace le prix ; jamais « Gratuit » seul
  const GEXCL = { 'Édition Ultimate': ['Édition Ultimate', 'Inclus dans l’Édition Ultimate, édition payante du jeu'], 'Vintage Vice City Pack': ['Vintage Vice City Pack', 'Inclus dans le Vintage Vice City Pack (bonus de précommande)'], 'GTA+': ['Abonnement GTA+', 'Réservé aux membres GTA+, abonnement payant'] };
  const gPxL = (g) => (g.px ? dol(gPrix(g)) : g.t === 'exclusif' ? (GEXCL[g.ed] || [g.ed || 'Contenu exclusif'])[0] : 'Gratuit');
  const gPxS = (g) => (g.px ? (g.pl ? `${dol(gPrix(g) / g.pl)} / place` : '') : g.t === 'exclusif' ? 'Contenu requis' : g.t === 'gratuit' ? 'Offert par l’histoire' : 'À débloquer en jeu');
  const gPxD = (g) => (g.px ? `${dol(g.px)}${g.pxr ? ` (${dol(g.pxr)} avec BuckMe Gold)` : ''}` : g.t === 'exclusif' ? (GEXCL[g.ed] || ['', g.ed || 'Contenu exclusif'])[1] : g.t === 'gratuit' ? 'Gratuit : offert par l’histoire' : 'Gratuit : à débloquer en jeu');
  // photos : uniquement des captures en jeu authentiques dont l'utilisation est autorisée (data/photos-lieux.json) ; sinon aucune image
  const gPhs = (g) => (Array.isArray(g.ph) ? g.ph : []);
  // illustration IA : repérée discrètement (« Illustration »), jamais présentée comme une capture du jeu ; miniature dans les listes
  const gImg = (x, cls = '', grand, sz = '(max-width:699px) 94vw, 380px') => `<img class="${cls}" src="${esc(grand || !x.m ? x.u : x.m)}"${!grand && x.m ? ` srcset="${esc(x.m)} 480w, ${esc(x.u)} 1024w" sizes="${sz}"` : ''} alt="${x.ia ? '' : esc(x.l || '')}" loading="lazy" decoding="async">${x.ia ? '<span class="g-ia" title="Illustration IA – aspect du lieu non vérifié (pas une capture du jeu)">Illustration IA</span>' : ''}`;
  const gEtat = (g, t) => (gOwn(g, t) ? `<span class="gst gst-own">${ic('check')}Possédé</span>` : gPlus(g, t) ? `<span class="gst gst-plus">${ic('mark')}Acheter plus tard</span>` : '<span class="gst gst-no">Non possédé</span>');
  const gBadge = (g) => { const c = GC[g.t] || GC.payant; return `<span class="gr-ty" style="--gc:${c[3]}">${ic(c[2])}${c[1]}</span>`; };

  function garagesHtml(courant) {
    if (!D.garages) return `${tete('Garages et propriétés', '', '#/vehicules')}<p class="vide-msg">Données des garages indisponibles. Mets à jour le contenu de l’appli.</p>`;
    const S = gStats(), t = trouves(), q = norm(GR.q).split(' ').filter(Boolean), pct = S.L.length ? Math.round(100 * S.own.length / S.L.length) : 0, red = Math.round(D.garages.achat.taux * 100);
    let L = S.L.filter((g) => (!GR.t || g.t === GR.t) && (!GR.z || g.sec === GR.z) && (!GR.pl || (g.pl || 0) >= GR.pl)
      && (GR.vue !== 'own' || gOwn(g, t)) && (GR.vue !== 'manq' || !gOwn(g, t)) && (GR.vue !== 'plus' || (gPlus(g, t) && !gOwn(g, t))) && !(GR.masq && gOwn(g, t))
      && (!GR.px || (GR.px === 'gratuit' ? !g.px : GR.px === 'a' ? g.px && gPrix(g) <= 15000 : GR.px === 'b' ? g.px && gPrix(g) > 15000 && gPrix(g) <= 30000 : g.px && gPrix(g) > 30000))
      && (!q.length || q.every((w) => norm([g.n, (g.va || []).join(' '), g.z, gZone(g), GC[g.t][1], g.v, g.ed].join(' ')).includes(w))));
    const ordre = (g) => GORD.indexOf(g.t) * 1e7 + (g.px || 0);
    const K = { px: (g) => (g.px ? gPrix(g) : 1e9), '-px': (g) => -(g.px ? gPrix(g) : -1), '-pl': (g) => -(g.pl || 0), pp: (g) => (g.px && g.pl ? gPrix(g) / g.pl : 1e9), az: null }[GR.tri];
    L = GR.tri === 'az' ? L.slice().sort((a, b) => a.n.localeCompare(b.n, 'fr')) : L.slice().sort((a, b) => (K ? K(a) - K(b) : 0) || ordre(a) - ordre(b));
    const sects = [...new Set(S.L.map((g) => g.sec).filter(Boolean))];
    const TRI = [['', 'Par type'], ['px', 'Prix croissant'], ['-px', 'Prix décroissant'], ['-pl', 'Plus de places'], ['pp', 'Prix par place'], ['az', 'Nom A → Z']];
    const VUES = [['', 'Tous', S.L.length], ['own', 'Possédés', S.own.length], ['manq', 'À avoir', S.L.length - S.own.length], ['plus', 'Plus tard', S.plus.length]];
    const nFil = [GR.z, GR.px, GR.pl, GR.tri, GR.masq].filter(Boolean).length;
    const carteG = (g) => { const o = gOwn(g, t), p = gPlus(g, t) && !o, c = GC[g.t], ph = gPhs(g)[0]; return `<article class="card gc2${o ? ' own' : ''}${p ? ' plus' : ''}${ph ? ' a-ph' : ''}${g.id === courant ? ' cur' : ''}" style="--gc:${c[3]}">
      ${ph ? `<a class="gc2-ph" href="#/g/${g.id}" tabindex="-1" aria-hidden="true">${gImg(ph)}</a>` : ''}
      <a class="gc2-l" href="#/g/${g.id}"><span class="gc2-top">${gBadge(g)}${gEtat(g, t)}</span>
        <b class="gc2-n">${esc(g.n)}</b><span class="gc2-z">${ic('pin')}${esc(gZone(g) || g.z || '')}</span>
        <span class="gc2-k"><span class="gc2-px"><b>${esc(gPxL(g))}</b><small>${esc(gPxS(g))}</small></span><span class="gc2-pl"><b>${g.pl || '?'}</b><small>place${(g.pl || 0) > 1 ? 's' : ''}</small></span>${g.ch ? `<span class="gc2-ch"><b>${g.ch}</b><small>chapitre</small></span>` : ''}</span></a>
      <div class="gc2-a"><button class="gr-own${o ? ' on' : ''}" data-gown="${g.id}" aria-pressed="${o}">${ic('check')}<span>${o ? 'Possédé' : 'Je le possède'}</span></button>${g.t === 'payant' && !o ? `<button class="ib sm gc2-plus${p ? ' on' : ''}" data-gplus="${g.id}" aria-pressed="${p}" aria-label="${p ? 'Retirer de « Acheter plus tard »' : 'Acheter plus tard'} : ${esc(g.n)}">${ic('mark')}</button>` : ''}${g.c ? `<a class="ib sm" href="${gCarte(g)}" aria-label="Localiser ${esc(g.n)} sur la carte">${ic('pin')}</a>` : ''}</div></article>`; };
    return `${tete('Garages et propriétés', 'Les lieux où ranger tes véhicules', '#/vehicules', `<a class="ib" href="#/gcomp" aria-label="Comparer deux garages">${ic('sort')}</a><a class="ib" href="${G_TOUS}" aria-label="Tous les garages sur la carte">${ic('map')}</a>`)}
      <section class="gd2 card" aria-label="Mon tableau de bord des garages">
        <div class="gd2-r">
          <div class="gr-ring gd2-ring" style="--p:${pct}" role="img" aria-label="${S.own.length} garages possédés sur ${S.L.length}"><b>${S.own.length}<small>/${S.L.length}</small></b></div>
          <div class="gd2-k"><small>Possédés</small><b>${S.own.length} / ${S.L.length}</b><span>${S.cap} place${S.cap > 1 ? 's' : ''}</span></div>
          <div class="gd2-k"><small>Libres</small><b class="${S.cap && !S.libre ? 'warn' : ''}">${S.libre}</b><span>${S.occ} occupée${S.occ > 1 ? 's' : ''}</span></div>
          <div class="gd2-k"><small>À acheter</small><b>${S.reste ? dol(S.reste) : '0 $'}</b><span>${S.achO.length} / ${S.ach.length} achetés</span></div>
        </div>
        <details class="gd2-more" data-gst${GR.st ? ' open' : ''}><summary>${ic('star')}Statistiques et réduction BuckMe</summary>
          <div class="gr-dash-g">
            <div><small>Capacité</small><b>${S.cap}</b><span>place${S.cap > 1 ? 's' : ''}</span></div>
            <div><small>Occupées</small><b>${S.occ}</b><span>véhicule${S.occ > 1 ? 's' : ''} rangé${S.occ > 1 ? 's' : ''}</span></div>
            <div><small>Investi</small><b>${dol(S.inv)}</b><span>${S.achO.length} / ${S.ach.length} achetés</span></div>
            <div><small>Places au total</small><b>${D.garages.total ? D.garages.total.places : S.capT}</b><span>dans les ${S.L.length} garages</span></div>
          </div>
          <div class="gr-tro">${ic('star')}<span>Trophée « ${esc(D.garages.achat.trophee.nom)} » : ${S.achO.length} / ${S.ach.length} garages à vendre</span>${barreP(S.achO.length, S.ach.length)}</div>
          <button class="gr-red" role="switch" aria-checked="${gReduc()}" data-gred><span class="sw2${gReduc() ? ' on' : ''}"><i></i></span><span><b>J’ai la réduction BuckMe Gold (−${red} %)</b><small>Les prix affichés et le budget en tiennent compte</small></span></button>
          ${S.nVeh ? `<a class="gr-dash-n" href="#/garage">${ic('car')}${S.nonRanges ? `${S.nonRanges} véhicule${S.nonRanges > 1 ? 's' : ''} de Mon garage pas encore rangé${S.nonRanges > 1 ? 's' : ''}` : 'Tous tes véhicules sont rangés'}${ic('chev')}</a>` : ''}
          <p class="gr-dash-m">Compteurs calculés à partir de ce que tu coches : l’appli ne lit pas ta partie.</p>
        </details>
      </section>
      <div class="gr-acts2"><a class="btn-p" href="${G_MANQ}">${ic('map')}Localiser les manquants</a><a class="btn-s" href="#/gcomp">${ic('sort')}Comparer</a></div>
      <div class="segc gr-vues" role="radiogroup" aria-label="Afficher">${VUES.map(([v, l, n]) => `<button role="radio" aria-checked="${GR.vue === v}" data-gvue="${v}">${l} <small>${n}</small></button>`).join('')}</div>
      <label class="srch">${ic('search')}<input type="search" data-grq placeholder="Nom, quartier, véhicule offert…" value="${esc(GR.q)}" enterkeyhint="search" autocomplete="off" aria-label="Rechercher un garage"></label>
      <div class="chips gr-cats"><button class="chip" data-gt="" aria-pressed="${!GR.t}">Tous <small>${S.L.length}</small></button>${GORD.map((k) => `<button class="chip gr-cat" data-gt="${k}" aria-pressed="${GR.t === k}" style="--gc:${GC[k][3]}"><i class="gr-dot"></i>${GC[k][0]} <small>${S.L.filter((g) => g.t === k).length}</small></button>`).join('')}</div>
      <details class="gr-fil" data-gfo${GR.fo ? ' open' : ''}><summary>${ic('sort')}Filtres et tri${nFil ? ` <span class="gr-fil-n">${nFil}</span>` : ''}</summary>
        <div class="gr-sel">
          <label>Zone<select data-gz><option value="">Toutes</option>${sects.map((x) => `<option value="${x}"${GR.z === x ? ' selected' : ''}>${esc(GSECT[x] || x)}</option>`).join('')}</select></label>
          <label>Prix<select data-gpx>${[['', 'Tous'], ['gratuit', 'Sans achat'], ['a', 'Jusqu’à 15 000 $'], ['b', '15 000 à 30 000 $'], ['c', 'Plus de 30 000 $']].map(([v, l]) => `<option value="${v}"${GR.px === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Places<select data-gpl>${[[0, 'Toutes'], [2, '2 ou plus'], [3, '3']].map(([v, l]) => `<option value="${v}"${+GR.pl === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Trier<select data-gtri>${TRI.map(([v, l]) => `<option value="${v}"${GR.tri === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <button class="chip gr-masq" data-gmasq aria-pressed="${GR.masq}">${ic(GR.masq ? 'eyeoff' : 'eye')}Masquer ceux que je possède</button>
      </details>
      <div class="sec">${L.length} garage${L.length > 1 ? 's' : ''}</div>
      ${L.length ? `<div class="gr-grid2">${L.map(carteG).join('')}</div>` : `<p class="vide-msg">${GR.vue === 'plus' ? 'Ta liste « Acheter plus tard » est vide. Sur un garage payant, touche le marque-page.' : GR.vue === 'own' ? 'Aucun garage possédé pour l’instant. Touche « Je le possède » sur un garage.' : 'Aucun garage ne correspond. Essaie un autre filtre.'}</p>`}
      ${courant ? '' : garagesAnnexes(S)}`;
  }
  // sous la liste : types de lieux, planques de l'histoire, réduction BuckMe, fiabilité
  function garagesAnnexes(S) {
    const G = D.garages, sp = sansSpoil(), M = (id) => D.missions.find((m) => m.id === id), f = faites();
    const mis = (id) => { const m = M(id); return m ? `<a href="#/m/${m.id}"${sp && !f.has(m.id) ? ' class="flou" data-gflou' : ''}>${esc(m.n)}</a>` : '?'; };
    const peg = GG('pegassi-residences-garage');
    return `<div class="sec">Types de lieux</div>
      <div class="gr-types">
        <div class="card"><span class="pi">${ic('gar')}</span><b>Garages permanents · ${S.L.length}</b><small>Ils gardent tes véhicules pour de bon : ${S.capT} places au total, de 1 à 3 par garage.</small></div>
        <div class="card"><span class="pi">${ic('home')}</span><b>Planques (temporaires) · ${G.planques.length}</b><small>Liées à l’histoire : chacune n’est occupée que pendant certains chapitres et ne s’achète pas.</small></div>
        ${peg ? `<a class="card" href="#/g/${peg.id}"><span class="pi">${ic('city')}</span><b>Propriété avec garage</b><small>Pegassi Residences : la dernière planque de l’histoire a son garage de ${peg.pl} places.</small></a>` : ''}
        <a class="card" href="carte/index.html?cat=services"><span class="pi">${ic('pin')}</span><b>Simples parkings · ${G.parkings}</b><small>Stationnements repérés sur la carte : aucune source ne dit qu’un véhicule y reste gardé.</small></a>
      </div>
      <div class="sec">Planques de l’histoire</div>
      <div class="lst gr-plq">${G.planques.map((p) => `<div class="card li"><span class="pi">${ic('home')}</span><span style="flex:1;min-width:0"><b>${esc(p.n)}</b><small class="mu">${esc(p.z)} · chapitre ${p.ch}</small><small class="mu">De ${p.de ? mis(p.de) : '?'}${p.fi ? ` à ${mis(p.fi)}` : ' jusqu’à la fin'}</small></span>${p.c ? `<a class="ib sm" href="carte/index.html?focus=${encodeURIComponent(p.c)}" aria-label="${esc(p.n)} sur la carte">${ic('pin')}</a>` : ''}</div>`).join('')}</div>
      ${sp ? '<p class="sub" style="padding:6px var(--g)">Mode sans spoiler : les missions pas encore faites sont floutées. Touche pour les afficher.</p>' : ''}
      <details class="card acc gr-acc"><summary>Réduction BuckMe Gold : comment l’obtenir</summary><div class="acc-c">${G.buckme.map((x) => `<p>${esc(x)}</p>`).join('')}</div></details>
      <details class="card acc gr-acc"><summary>Ce qui n’est pas un garage</summary><div class="acc-c"><p>${esc(G.pas)}</p></div></details>
      <p class="gr-verif">${ic('check')}<span>Informations vérifiées le ${G.verifie.split('-').reverse().join('/')} · version du jeu : ${esc(G.version)}. Chaque garage s’appuie sur une source officielle ou sur des guides spécialisés reconnus. Les emplacements viennent de la carte des joueurs (position indicative).</span></p>`;
  }
  function brancherGarages(racine) {
    const r = racine || $('[data-gar2]'); if (!r) return;
    const zone = r.querySelector('.liste') || r;
    const maj = (focusQ) => { const pos = zone === r ? null : zone.scrollTop; zone.innerHTML = garagesHtml(r.dataset.cur || ''); brancherGarages(r); if (pos != null) zone.scrollTop = pos; if (focusQ) { const i = $('[data-grq]', zone); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const set = (k, v) => { GR[k] = v; garderGR(); maj(); };
    let tm; const q = $('[data-grq]', zone); q && q.addEventListener('input', () => { GR.q = q.value; garderGR(); clearTimeout(tm); tm = setTimeout(() => maj(true), 160); });
    $$('[data-gt]', zone).forEach((b) => b.addEventListener('click', () => set('t', b.dataset.gt)));
    $$('[data-gvue]', zone).forEach((b) => b.addEventListener('click', () => set('vue', b.dataset.gvue)));
    [['[data-gz]', 'z'], ['[data-gpx]', 'px'], ['[data-gtri]', 'tri']].forEach(([s, k]) => { const e = $(s, zone); e && e.addEventListener('change', () => set(k, e.value)); });
    const pl = $('[data-gpl]', zone); pl && pl.addEventListener('change', () => set('pl', +pl.value));
    const m = $('[data-gmasq]', zone); m && m.addEventListener('click', () => set('masq', !GR.masq));
    [['[data-gst]', 'st'], ['[data-gfo]', 'fo']].forEach(([sl, k]) => { const d = $(sl, zone); d && d.addEventListener('toggle', () => { GR[k] = d.open; garderGR(); }); });
    $$('[data-gplus]', zone).forEach((b) => b.addEventListener('click', () => { const g = GG(b.dataset.gplus), on = gBasculer(g, 'possede:gplus:'); re(); toast(on ? `${g.n} ajouté à « Acheter plus tard »` : `${g.n} retiré de « Acheter plus tard »`); }));
    const rd = $('[data-gred]', zone); rd && rd.addEventListener('click', () => { try { localStorage.setItem('lg:garages-reduc', gReduc() ? '0' : '1'); } catch (e) { /* */ } maj(); });
    const re = () => (r.dataset.cur ? aller() : maj());
    $$('[data-gown]', zone).forEach((b) => b.addEventListener('click', () => { const g = GG(b.dataset.gown), t0 = lire('carte-trouves', []), on = gBasculer(g, 'possede:'); re(); toastAnnuler(on ? `${g.n} ajouté à tes garages` : `${g.n} retiré de tes garages`, () => { ecrire('carte-trouves', t0); re(); }); }));
    $$('[data-gflou]', zone).forEach((a) => a.addEventListener('click', (e) => { if (a.classList.contains('flou')) { e.preventDefault(); a.classList.remove('flou'); } }));
  }

  function ficheGarage(g) {
    const t = trouves(), o = gOwn(g, t), p = gPlus(g, t), c = GC[g.t], G = D.garages, red = Math.round(G.achat.taux * 100), sp = gSpoil(g), f = faites();
    const inf = gInfos(), ins = gInst(), occ = gOcc(gCle(g), inf, ins), autres = ins.filter((i) => !occ.includes(i));
    const vMod = g.vs && V(g.vs), m = g.mi && D.missions.find((x) => x.id === g.mi), PH = gPhs(g), ph = PH[0];
    const F = [['Prix', gPxL(g), g.px && g.pxr ? `${dol(g.pxr)} avec −${red} %` : g.t === 'exclusif' ? 'contenu requis' : g.t === 'gratuit' ? 'offert par l’histoire' : 'à débloquer'],
      ['Places', g.pl ? String(g.pl) : '?', g.px && g.pl ? `${dol(gPrix(g) / g.pl)} / place` : g.pl ? `véhicule${g.pl > 1 ? 's' : ''}` : 'non précisé'],
      ['Zone', gZone(g) || '—', ''], g.ch ? ['Disponible', `Chapitre ${g.ch}`, ''] : null].filter(Boolean);
    const proches = GL().filter((x) => x.id !== g.id && x.x != null && g.x != null).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y)).slice(0, 4);
    const sources = g.off ? `Source officielle Rockstar${g.ns > 1 ? ` et ${g.ns - 1} guide${g.ns > 2 ? 's' : ''} spécialisé${g.ns > 2 ? 's' : ''}` : ''}` : `${g.ns} guide${g.ns > 1 ? 's' : ''} spécialisé${g.ns > 1 ? 's' : ''} reconnu${g.ns > 1 ? 's' : ''}`;
    return `<div class="gfh${ph ? ' a-ph' : ''}" style="--gc:${c[3]}">${ph ? gImg(ph, 'gfh-img', 1) : ''}
        <div class="nav"><a class="ib" href="#/garages" aria-label="Retour">${ic('back')}</a><button class="ib" data-gfav aria-label="Favori">${ic('heart')}</button></div>
        <div class="gfh-t"><div class="bdgs">${gBadge(g)}${g.ed ? `<span class="gr-ed">${esc(g.ed)}</span>` : ''}${gEtat(g, t)}</div>
          <h1 class="h1">${esc(g.n)}</h1>${g.va ? `<div class="sub">Aussi écrit : ${esc(g.va.join(', '))}</div>` : ''}<div class="gr-fz">${ic('pin')}${esc(g.z)}</div>${ph ? `<span class="gfh-cr">${ph.ia ? 'Illustration IA – aspect du lieu non vérifié · pas une capture du jeu' : `${esc(ph.l || 'Capture en jeu')}${ph.c ? ` · ${esc(ph.c)}` : ''}`}</span>` : ''}</div></div>
      ${PH.length > 1 ? `<div class="gfh-gal">${PH.map((x) => `<span>${gImg(x)}</span>`).join('')}</div>` : ''}
      <div class="gf-k">${F.map(([a, b, d]) => `<div><small>${a}</small><b>${esc(b)}</b>${d ? `<span>${esc(d)}</span>` : ''}</div>`).join('')}</div>
      <div class="gf-acts">${g.c ? `<a class="btn-p gf-loc" href="${gCarte(g)}">${ic('pin')}Localiser sur la carte</a>` : ''}<button class="btn-s gf-own${o ? ' on' : ''}" data-gfown aria-pressed="${o}">${ic('check')}<span>${o ? 'Possédé' : 'Je le possède'}</span></button></div>
      <div class="act2">${g.t === 'payant' && !o ? `<button class="${p ? 'btn-s on' : 'btn-s'}" data-gfplus aria-pressed="${p}">${ic('mark')}${p ? 'Sur ma liste « Plus tard »' : 'Acheter plus tard'}</button>` : ''}<a class="btn-s" href="#/gcomp/${g.id}">${ic('sort')}Comparer</a></div>
      <section class="card gr-s"><h2>${ic(g.t === 'payant' ? 'money' : 'key')}Comment l’obtenir</h2>${sp ? `<button class="gr-sp" data-gsp>${ic('eye')}<span><b>Afficher</b><small>Mode sans spoiler : cette condition peut dévoiler l’histoire.</small></span></button><div class="gr-sp-t" hidden>` : '<div>'}<p class="gf-cond"><b>${esc(gPxD(g))}</b></p><p>${esc(gObtenir(g))}</p>${m ? `<p><a class="lnk" href="#/m/${m.id}">${ic('flag')}Mission : ${esc(m.n)}${f.has(m.id) ? ' (faite)' : ''}</a></p>` : ''}${g.co ? `<p class="gr-code">${ic('key')}Code du clavier : <b>${esc(g.co)}</b></p>` : ''}${g.re ? `<p class="gr-re">${ic('lock')}${esc(g.re)}</p>` : ''}</div>
        ${g.t === 'payant' ? `<p class="mu">${esc(G.achat.capacite)}</p>` : ''}
        <p class="gf-src">${g.st === 'confirme' ? `<span class="bdg tqb">${ic('check')}Confirmé</span>` : '<span class="bdg av">À confirmer</span>'}<span>${esc(sources)} · vérifié le ${G.verifie.split('-').reverse().join('/')}</span></p>
        ${g.inc ? `<div class="gf-inc">${ic('warn')}<span><b>Point encore incertain</b>${esc(g.inc)}</span></div>` : `<p class="gf-ok">${ic('check')}Aucun point incertain relevé sur le prix, l’emplacement, les places et l’obtention.</p>`}</section>
      ${g.v ? `<section class="card gr-s gr-veh"><h2>${ic('car')}Véhicule offert</h2>${vMod ? `<a class="gr-veh-l" href="#/v/${vMod.s}">${mini(vMod) ? `<img src="${esc(mini(vMod))}" alt="" loading="lazy">` : `<span class="pi">${ic('car')}</span>`}<span><b>${esc(g.v)}</b><small>${g.vm ? 'Photo et fiche du modèle de série' : 'Voir la fiche du véhicule'}</small></span>${ic('chev')}</a>` : `<p><b>${esc(g.v)}</b></p>`}</section>` : ''}
      ${g.sv && g.sv.length ? `<section class="card gr-s"><h2>${ic('star')}Avantages</h2><ul class="gr-ul">${g.sv.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
      ${g.no || g.man ? `<section class="card gr-s gr-warn"><h2>${ic('warn')}Bon à savoir</h2>${g.man ? `<p><b>Manquable :</b> ${esc(g.man)}.</p>` : ''}${g.no ? `<p>${esc(g.no)}</p>` : ''}</section>` : ''}
      <section class="card gr-s gr-rang"><h2>${ic('gar')}Mes véhicules rangés ici</h2>
        ${o && g.pl ? `<div class="gr-cap"><span>${occ.length} / ${g.pl} place${g.pl > 1 ? 's' : ''} occupée${occ.length > 1 ? 's' : ''}</span>${barreP(occ.length, g.pl)}</div>
          ${occ.length ? `<div class="lst">${occ.map((i) => { const v = vehInst(i); return `<div class="res res2"><a href="${v ? '#/v/' + v.s : '#/garage'}"><span class="pi">${v && mini(v) ? `<img src="${esc(mini(v))}" alt="" loading="lazy">` : ic('car')}</span><span><b>${esc(v ? v.m || v.n : i)}</b><small>${v ? esc(v.c) : ''}</small></span></a><button class="ib sm" data-gsortir="${esc(i)}" aria-label="Sortir ${esc(v ? v.n : i)} de ce garage">${ic('x')}</button></div>`; }).join('')}</div>` : ''}
          ${occ.length < g.pl ? (autres.length ? `<details class="gr-ranger"><summary class="btn-s">${ic('plus')}Ranger un véhicule</summary><div class="lst">${autres.map((i) => { const v = vehInst(i), ou = inf[i] && inf[i].g && GL().find((x) => gCle(x) === inf[i].g); return `<button class="res res2 gr-pick" data-granger="${esc(i)}"><span class="pi">${v && mini(v) ? `<img src="${esc(mini(v))}" alt="" loading="lazy">` : ic('car')}</span><span><b>${esc(v ? v.m || v.n : i)}</b><small>${ou ? `Rangé : ${esc(ou.n)} (sera déplacé)` : 'Non rangé'}</small></span></button>`; }).join('')}</div></details>` : `<p class="mu">Ajoute d’abord tes véhicules à <a class="lnk" href="#/garage">Mon garage</a>.</p>`) : '<p class="mu">Ce garage est plein.</p>'}`
        : o ? '<p class="mu">Nombre de places non précisé par les sources : rangement indisponible.</p>' : '<p class="mu">Coche « Je le possède » pour y ranger tes véhicules de Mon garage.</p>'}
        <p class="gr-dash-m">Rangement noté à la main, synchronisé avec ton compte : l’appli ne lit pas ta partie.</p></section>
      ${proches.length ? `<section class="gr-s2"><h2>${ic('map')}Garages les plus proches</h2><div class="gpx">${proches.map((x) => { const q = gPhs(x)[0]; return `<a class="card gpx-c${q ? ' a-ph' : ''}" href="#/g/${x.id}" style="--gc:${GC[x.t][3]}">${q ? gImg(q, 'gpx-img', 0, '180px') : ''}<span class="gpx-t">${gBadge(x)}<b>${esc(x.n)}</b><small>${esc(gZone(x))}</small><span class="gpx-p">${esc(gPxL(x))}${x.pl ? ` · ${x.pl} pl.` : ''}${gOwn(x, t) ? ` · ${ic('check')}` : ''}</span></span></a>`; }).join('')}</div><p class="mu">Classés à vol d’oiseau d’après les positions de la carte.</p></section>` : ''}
      <section class="card gr-s gr-fiab"><h2>${ic('check')}Fiabilité</h2><dl><div><dt>Informations</dt><dd>${g.st === 'confirme' ? 'Confirmées' : 'À confirmer'} · ${esc(sources)}</dd></div>${g.inc ? `<div><dt>Point incertain</dt><dd>${esc(g.inc)}</dd></div>` : ''}<div><dt>Emplacement</dt><dd>Position relevée par les joueurs sur la carte (indicative)</dd></div><div><dt>Dernière vérification</dt><dd>${G.verifie.split('-').reverse().join('/')}</dd></div><div><dt>Version du jeu</dt><dd>${esc(G.version)}</dd></div><div><dt>Image</dt><dd>${PH.length && !PH[0].ia ? PH.map((x) => esc(x.c || 'Capture en jeu')).join(' · ') : PH.length ? 'Illustration IA – aspect du lieu non vérifié : image générée par IA, pas une capture du jeu ; remplacée dès qu’une capture en jeu autorisée sera disponible' : 'Aucune capture en jeu dont l’utilisation est autorisée pour l’instant'}</dd></div></dl></section>`;
  }
  function brancherFicheGarage(g, racine) {
    const z = racine || app, maj = () => aller();
    const fo = { id: g.id, type: 'garage', t: g.n, u: `encyclopedie/garages/#gar-${g.id}`, i: 'garage', c: GC[g.t][3] };
    const bf = $('[data-gfav]', z); if (bf) { const mf = () => { const on = estFavori(fo.id, fo.type); bf.classList.toggle('on', on); bf.setAttribute('aria-pressed', on); }; mf(); bf.addEventListener('click', () => { const on = basculerFavori(fo); mf(); toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris'); }); }
    const bo = $('[data-gfown]', z); bo && bo.addEventListener('click', () => { const t0 = lire('carte-trouves', []), on = gBasculer(g, 'possede:'); maj(); toastAnnuler(on ? 'Ajouté à tes garages' : 'Retiré de tes garages', () => { ecrire('carte-trouves', t0); maj(); }); });
    const bp = $('[data-gfplus]', z); bp && bp.addEventListener('click', () => { const on = gBasculer(g, 'possede:gplus:'); maj(); toast(on ? 'Ajouté à « Acheter plus tard »' : 'Retiré de « Acheter plus tard »'); });
    const bs = $('[data-gsp]', z); bs && bs.addEventListener('click', () => { bs.nextElementSibling.hidden = false; bs.remove(); });
    $$('[data-granger]', z).forEach((b) => b.addEventListener('click', () => { const t0 = lire('carte-trouves', []); gRanger(b.dataset.granger, gCle(g)); maj(); toastAnnuler('Véhicule rangé', () => { ecrire('carte-trouves', t0); maj(); }); }));
    $$('[data-gsortir]', z).forEach((b) => b.addEventListener('click', () => { const t0 = lire('carte-trouves', []); gRanger(b.dataset.gsortir, ''); maj(); toastAnnuler('Véhicule sorti du garage', () => { ecrire('carte-trouves', t0); maj(); }); }));
  }

  // comparateur de deux garages : prix, places, prix par place, lieu, avantages, conditions
  const GCMP = { a: '', b: '' };
  function gCompHtml() {
    const L = GL().slice().sort((x, y) => GORD.indexOf(x.t) - GORD.indexOf(y.t) || (x.px || 0) - (y.px || 0)), a = GG(GCMP.a), b = GG(GCMP.b), t = trouves(), red = Math.round(D.garages.achat.taux * 100);
    const sel = (k, cur) => `<label class="gr-cmp-s"><span class="vh-sr">Garage ${k === 'a' ? '1' : '2'}</span><select data-gc="${k}"><option value="">Choisir un garage…</option>${GORD.map((ty) => `<optgroup label="${GC[ty][0]}">${L.filter((g) => g.t === ty).map((g) => `<option value="${g.id}"${g.id === cur ? ' selected' : ''}>${esc(g.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    const pp = (g) => (g && g.px && g.pl ? gPrix(g) / g.pl : null), pxC = (g) => (g.px ? g.px : g.t === 'gratuit' ? 0 : null);
    const mieux = (va, vb, bas) => (va == null || vb == null || va === vb ? ['', ''] : (bas ? va < vb : va > vb) ? [' win', ''] : ['', ' win']);
    const lignes = a && b ? [
      ['Type', (g) => gBadge(g)],
      // complément 7-9 (8) : prix inconnu ≠ gratuit : seul un garage offert par l'histoire vaut 0 ; exclusif ou à débloquer : pas de comparaison
      ['Prix', (g) => esc(g.px ? dol(g.px) : gPxL(g)), mieux(pxC(a), pxC(b), true)],
      [`Avec −${red} %`, (g) => (g.pxr ? dol(g.pxr) : '—')],
      ['Places', (g) => (g.pl ? String(g.pl) : 'Non précisé'), mieux(a.pl, b.pl, false)],
      ['Prix par place', (g) => (pp(g) != null ? dol(pp(g)) : !g.px && g.t === 'gratuit' ? 'Gratuit' : '—'), mieux(pp(a), pp(b), true)],
      ['Zone', (g) => esc(gZone(g) || '—')],
      ['Lieu', (g) => esc(g.z)],
      ['Disponible', (g) => (g.ch ? `Chapitre ${g.ch}` : '—')],
      ['Édition ou abonnement', (g) => esc(g.ed || 'Aucun')],
      ['Véhicule offert', (g) => esc(g.v || 'Aucun')],
      ['Avantages', (g) => (g.sv ? esc(g.sv.join(' · ')) : 'Non précisés')],
      ['Comment l’obtenir', (g) => (gSpoil(g) ? '<span class="flou" data-gflou>' + esc(gObtenir(g)) + '</span>' : esc(gObtenir(g)))],
      ['Possédé', (g) => (gOwn(g, t) ? `${ic('check')}Oui` : 'Non')],
    ] : [];
    return `${tete('Comparer deux garages', 'Prix, places, prix par place et conditions', '#/garages')}
      <div class="gr-cmp-h">${sel('a', GCMP.a)}<span class="gr-vs">VS</span>${sel('b', GCMP.b)}</div>
      ${a && b ? `<div class="gr-cmp-n"><a href="#/g/${a.id}">${gPhs(a)[0] ? gImg(gPhs(a)[0], 'gcm-img', 0, '(max-width:699px) 46vw, 320px') : ''}${gBadge(a)}<b>${esc(a.n)}</b></a><a href="#/g/${b.id}">${gPhs(b)[0] ? gImg(gPhs(b)[0], 'gcm-img', 0, '(max-width:699px) 46vw, 320px') : ''}${gBadge(b)}<b>${esc(b.n)}</b></a></div>
        <div class="gr-cmp">${lignes.map(([l, fn, w = ['', '']]) => `<div class="gr-cmp-r"><div class="gr-cmp-l">${l}</div><div class="gr-cmp-v${w[0]}">${fn(a)}</div><div class="gr-cmp-v${w[1]}">${fn(b)}</div></div>`).join('')}</div>
        <p class="sub" style="padding:8px var(--g)">En vert : la meilleure valeur. Prix par place calculé ${gReduc() ? 'avec' : 'sans'} la réduction BuckMe Gold.</p>`
        : '<p class="vide-msg">Choisis deux garages pour les comparer.</p>'}`;
  }
  function brancherGComp() {
    $$('[data-gc]').forEach((s) => s.addEventListener('change', () => { GCMP[s.dataset.gc] = s.value; const h = `#/gcomp/${[GCMP.a, GCMP.b].filter(Boolean).join(',')}`; if (location.hash !== h) history.replaceState(history.state, '', h); app.innerHTML = gCompHtml(); barre('gcomp'); brancherGComp(); }));
    $$('[data-gflou]').forEach((e) => e.addEventListener('click', () => e.classList.remove('flou')));
  }
  Object.assign(R, {
    async garages() { return `<div data-gar2>${garagesHtml()}</div>`; },
    async g(id) {
      const g = D.garages && GG(id); if (!g) return `${tete('Garage', '', '#/garages')}<div class="vide-msg">Garage introuvable.</div>`;
      return large() ? `<div class="md" data-gar2 data-cur="${g.id}"><div class="liste">${garagesHtml(g.id)}</div><div class="fiche gr-fiche">${ficheGarage(g)}</div></div>` : `<div class="fiche gr-fiche">${ficheGarage(g)}</div>`;
    },
    async gcomp(arg) { if (!D.garages) return garagesHtml(); const [a, b] = (arg || '').split(','); GCMP.a = GG(a) ? a : ''; GCMP.b = GG(b) && b !== a ? b : ''; return gCompHtml(); },
  });
  const statut = (v) => v.ok ? '<span class="bdg ok">✓ Repère confirmé</span>' : v.rep ? '<span class="bdg av">● Repère à vérifier</span>' : '';
  function ficheHtml(v) {
    const F = [v.pl && ['Places', v.pl], v.po && ['Poids', v.po], v.ra && ['Rapports', v.ra], v.tr && ['Transmission', v.tr]].filter(Boolean);
    const carteU = v.focus ? `carte/index.html?focus=${encodeURIComponent(v.focus)}` : null;
    const sv = D.sourceVeh, credit = (v.sts || v.pxs) && sv ? `<div class="src">${v.sts ? esc(sv.credit) : 'Prix : NiaDB'} · <a href="${esc(sv.url)}" rel="noopener" target="_blank">meowdb.com</a></div>` : '';
    const stats = v.st ? `<div class="card stats"><h3><span>Statistiques du jeu</span><span class="sub">sur 10</span></h3>${['Vitesse', 'Accélération', 'Tenue de route', 'Tout-terrain', 'Solidité'].map((l, i) => v.st[i] != null ? stat(l, v.st[i]) : '').join('')}${credit}</div>` : '';
    return `<div class="fh${v.pg ? ' pg' : ''}"><div class="ph${grande(v) ? '' : ' vide'}">${grande(v) ? `<img src="${grande(v)}" alt="${esc(v.n)}" decoding="async" data-zoom>${ZB}` : picto(vIc(v), 'Visuel à venir')}</div>
      <div class="nav"><a class="ib" href="#/vehicules" aria-label="Retour">${ic('back')}</a><button class="ib" data-fav aria-label="Favori">${ic('heart')}</button></div>
      </div>
      <div class="ft"><div class="bdgs"><span class="bdg vio">${esc(v.c)}</span>${statut(v)}${v.rep ? `<span class="bdg tqb">${v.rep} repère${v.rep > 1 ? 's' : ''}</span>` : ''}${v.va ? `<span class="bdg tqb">${v.va} variante${v.va > 1 ? 's' : ''}</span>` : ''}</div>
      <div class="mk">${esc(v.f || '')}</div><div class="ft-l"><h1 class="h1">${esc(v.m || v.n)}</h1>${v.px ? `<b class="ft-px">${fr(v.px)} $</b>` : ''}</div>${v.ins ? `<div class="sub" style="margin-top:4px">Inspiré de : ${esc(v.ins)}</div>` : ''}${grande(v) && creditV(v) ? `<div class="veh-credit">${v.vr ? 'Visuel représentatif · ' : ''}${v.pg ? '' : 'Image : '}${esc(creditV(v))}</div>` : ''}</div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      <div class="acts">${carteU ? `<a class="btn p" href="${carteU}">${ic('pin')}Voir sur la carte</a>` : `<a class="btn p" href="vehicules/${v.s}/index.html">${ic('book')}Fiche complète</a>`}<button class="btn" data-garage aria-pressed="${possede(v.s)}">${ic('gar')}<span>${possede(v.s) ? 'Dans mon garage' : 'Mon garage'}</span></button></div>
      ${photoJeu(v) ? `<figure class="card jeu"><img src="${photoJeu(v)}" alt="${esc(v.n)} dans le jeu" loading="lazy" decoding="async"><figcaption><b>Dans le jeu</b><span>Image : ${esc(v.cr || '')}</span></figcaption></figure>` : ''}
      <div class="act2"><a class="btn-s" href="#/comparer/${v.s}">${ic('sort')}Comparer</a></div>
      <div class="duo">${stats}</div>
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
  const carteArme = (w, courant) => { const [n, c] = fam(w.fam); return `<div class="card vc ac" data-cid="${esc(w.id)}"${courant ? ' aria-current="true"' : ''} style="--k:${c}"><a class="vc-a" href="#/a/${encodeURIComponent(w.id)}">
    <div class="ph pa${w.ph ? ' ph-a' : ' vide'}">${w.ph ? `<img src="${imgA(w)}" alt="" loading="lazy" decoding="async">` : picto(oIc(w, n))}${w.ok ? '' : '<span class="bdg av mini">À confirmer</span>'}</div>
    <div class="bd"><div class="mk">${esc(w.fam)}</div><div class="nm">${esc(w.n)}</div><div class="mt">${aObt(w.id) ? `<span class="cown cobt" title="Obtenue" aria-label="Obtenue">${ic('check')}</span>` : ''}${w.st ? `${ic('bolt')}<div class="bar" aria-hidden="true"><i style="width:${w.st[0] * 10}%"></i></div><span>${w.st[0].toFixed(1)}</span>` : w.un ? `${ic('star')}<span>${w.un.length} version${w.un.length > 1 ? 's' : ''} unique${w.un.length > 1 ? 's' : ''}</span>` : ''}${w.px ? `<span class="px">${fr(w.px)} $</span>` : ''}</div></div></a>${favC({ id: w.id, type: 'arme', t: w.n, u: w.fi ? `armes/${w.id}/` : 'armes/', i: n, c }, w.n)}</div>`; };
  const AG = { q: '', fam: '', tri: 'defaut', f: new Set() }, AGV = AG;
  // pictogramme soigné pour les fiches sans visuel fiable (jamais de case vide)
  const ZB = `<span class="zb" aria-hidden="true">${'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/></svg>'}</span>`;
  const OIC = {'mini-golf-club': 'o_putter', 'flasher': 'o_taser', 'shocker': 'o_taser', 'flashbangs': 'o_flash', 'jerry-can': 'o_can', 'crowbar': 'o_crowbar', 'aluminum-bat': 'o_bat', 'cleaver': 'o_cleaver', 'club-hammer': 'o_hammer', 'sledgehammer': 'o_sledge', 'shovel': 'o_shovel', 'spade': 'o_spade', 'pipe': 'o_pipe', 'wrench': 'o_wrench', 'torque-wrench': 'o_torque', 'chefs-knife': 'o_knife', 'fillet-knife': 'o_knife', 'vegetable-knife': 'o_knife', 'mallet': 'o_mallet', 'tennis-racket': 'o_racket', 'basketball': 'o_ball', 'football': 'o_oval', 'mini-football': 'o_oval', 'volleyball': 'o_volley', 'wheee-disc': 'o_disc', 'easter-egg': 'o_egg'};
  const oIc = (w, n) => OIC[w.id] || n;
  // illustration : visuel HD fourni (assets/illu/<nom>.webp), sinon photo réelle du site donnée en secours, sinon emplacement neutre
  const illu = (nom, secours, n = 'star') => ILL.has(nom) ? `<img class="ill" src="assets/illu/${nom}.webp" alt="" loading="lazy" decoding="async">`
    : secours ? `<img class="ill" src="${esc(secours)}" alt="" loading="lazy" decoding="async">` : `<span class="ill ill-v" data-illu="${nom}" aria-hidden="true">${ic(n)}</span>`;
  const vIc = (v) => ({ bateaux: 'boat', motos: 'moto', avions: 'plane' })[v.t] || 'car';
  const picto = (n, l = 'Visuel à venir') => `<span class="pic" role="img" aria-label="${l}">${ic(n)}<small>${l}</small></span>`;
  // signalement par e-mail : aucune donnée personnelle ajoutée, l'écran concerné seulement
  const signaler = (quoi) => 'mailto:contact@gta6facile.fr?subject=' + encodeURIComponent('Signalement appli : ' + quoi) + '&body=' + encodeURIComponent(`Écran : ${quoi}\nAdresse : ${location.hash || '#/'}\n\nDécris le problème :\n`);
  // historique des fiches consultées (gf:vus, sur cet appareil) et lecture différée (gf:plustard)
  const noterVu = (o) => { const L = (pref('vus', []) || []).filter((x) => x.h !== o.h); L.unshift({ ...o, ts: Date.now() }); prefW('vus', L.slice(0, 40)); };
  const plusTard = () => pref('plustard', []) || [];
  const basculerPlusTard = (o) => { const L = plusTard(), i = L.findIndex((x) => x.h === o.h); if (i >= 0) L.splice(i, 1); else L.unshift({ ...o, ts: Date.now() }); prefW('plustard', L); return i < 0; };
  try { const x = JSON.parse(sessionStorage.getItem('ui:armes') || '{}'); Object.assign(AG, x); AG.f = new Set(x.f || []); } catch (e) { /* */ }
  const garderA = () => { try { sessionStorage.setItem('ui:armes', JSON.stringify({ ...AG, f: [...AG.f] })); } catch (e) { /* */ } };
  const ATRIS = [['defaut', 'Par famille'], ['degats', 'Dégâts'], ['prix', 'Prix'], ['nom', 'A → Z']];
  const AFIL = [['fav', 'heart', 'Mes favoris uniquement'], ['own', 'check', 'Obtenues'], ['ach', 'money', 'En boutique'], ['st', 'bolt', 'Statistiques'], ['un', 'star', 'Versions uniques']];
  function armesFiltrees(AG = AGV) {
    const q = norm(AG.q).split(' ').filter(Boolean);
    let L = D.armes.filter((w) => (!AG.fam || w.fam === AG.fam) && (!AG.f.has('ach') || w.ach) && (!AG.f.has('st') || w.st) && (!AG.f.has('un') || w.un) && (!AG.f.has('own') || aObt(w.id)) && (!AG.f.has('fav') || estFavori(w.id, 'arme'))
      && (!q.length || q.every((x) => norm([w.n, w.fam, ...(w.ach || []).map((a) => a.b), ...(w.un || []).map((u) => u.n)].join(' ')).includes(x))));
    if (AG.tri === 'degats') L = L.slice().sort((a, b) => (b.st ? b.st[0] : -1) - (a.st ? a.st[0] : -1) || a.n.localeCompare(b.n, 'fr'));
    else if (AG.tri === 'prix') L = L.slice().sort((a, b) => (b.px || 0) - (a.px || 0) || a.n.localeCompare(b.n, 'fr'));
    else if (AG.tri === 'nom') L = L.slice().sort((a, b) => a.n.localeCompare(b.n, 'fr'));
    else L = L.slice().sort((a, b) => !a.ph - !b.ph); // par défaut : armes avec photo d'abord (tri stable)
    const qn = norm(AG.q); if (qn) L.sort((a, b) => (norm(b.n) === qn) - (norm(a.n) === qn)); // nom exact en tête
    return L;
  }
  function armesHtml(courant) {
    const conf = D.armes.filter((w) => w.ok), obt = conf.filter((w) => aObt(w.id)).length;
    const nU = D.armes.reduce((n, w) => n + (w.un ? w.un.length : 0), 0) + D.armesInfo.uniques.length;
    return `<div class="ut"><div><h1 class="h1">Armes</h1></div>${segC('armes')}</div>
    <div class="craccs"><a class="chip" href="#/arsenal">${ic('gun')}Mon arsenal</a><a class="chip" href="armes/index.html#comparateur">${ic('sort')}Comparer</a><a class="chip" href="armes/index.html">${ic('book')}Guide complet</a></div>
    <div class="card prog cban"><div><b>${obt}</b> / ${conf.length} armes confirmées obtenues</div><div class="bar"><i style="width:${conf.length ? obt / conf.length * 100 : 0}%"></i></div><small>${D.armes.length} modèles · ${nU} versions uniques recensées</small></div>
    <div class="cdyn">${armDyn(courant)}</div>`;
  }
  function armDyn(courant) {
    const L = armesFiltrees(), nF = AG.f.size + (AG.fam ? 1 : 0), m = modeC('armes');
    return `${outilsC('data-aq', AG.q, 'Arme, boutique, version unique…', nF)}
    <div class="chips cfam" role="group" aria-label="Familles"><button class="chip" data-af="" aria-pressed="${!AG.fam}">Toutes</button>${D.armesInfo.familles.map((f) => `<button class="chip" data-af="${esc(f)}" aria-pressed="${AG.fam === f}">${ic(fam(f)[0])}${esc(f)}</button>`).join('')}</div>
    ${resC(pl(L.length, 'arme', 'armes'), ATRIS, AG.tri)}
    <div class="cat7" data-mode="${m}">${L.length ? `<div class="grid">${L.map((w) => carteArme(w, w.id === courant)).join('')}</div>` : videC('arme', nF, AG.q.trim())}</div>`;
  }
  function brancherArmes(racine, courant, dyn) {
    const rac = () => racine.querySelector('.liste') || racine;
    const r = $('.cdyn', rac());
    const maj = (focusQ) => { const d = $('.cdyn', rac()); d.innerHTML = armDyn(courant); brancherArmes(racine, courant, true); if (focusQ) { const i = $('[data-aq]', d); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    let t; $('[data-aq]', r).addEventListener('input', (e) => { AG.q = e.target.value; garderA(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-af]', r).forEach((b) => b.addEventListener('click', () => { AG.fam = b.dataset.af; garderA(); maj(); }));
    if (!dyn) brancherSeg(rac(), 'armes', maj, rac);
    brancherC(r, { rub: 'armes', maj, racine: rac, favFiltre: () => AG.f.has('fav'),
      trier: (k) => { AG.tri = k; garderA(); }, viderF: () => { AG.f = new Set(); AG.fam = ''; garderA(); }, viderQ: () => { AG.q = ''; garderA(); },
      appliquer: (d) => { AG.f = new Set(d.f); AG.fam = d.fam; garderA(); },
      filtres: () => ({ titre: 'Filtres', brouillon: { q: AG.q, fam: AG.fam, tri: AG.tri, f: new Set(AG.f) }, compter: (d) => armesFiltrees(d).length, vider: (d) => { d.f = new Set(); d.fam = ''; },
        sections: (d) => `<div class="csec">${AFIL.map(([k, n, l]) => optC(k, d.f.has(k), n, l)).join('')}</div><h3>Famille</h3><div class="csec">${optC('fam', !d.fam, '', 'Toutes', '')}${D.armesInfo.familles.map((f) => optC('fam', d.fam === f, fam(f)[0], f, f)).join('')}</div>` }) });
  }
  function ficheArme(w) {
    const [n, c] = fam(w.fam), src = D.armesInfo.stats;
    const F = [w.px && ['Prix dès', fr(w.px) + ' $'], w.ach && ['Boutique' + (w.ach.length > 1 ? 's' : ''), w.ach.length], w.un && ['Unique' + (w.un.length > 1 ? 's' : ''), w.un.length], w.ch && ['Chargeur', w.ch + ' coups'], w.fb && ['Fabricant', w.fb]].filter(Boolean);
    const lien = (x) => x.c ? `<a class="pinl" href="${carteU(x.c)}" aria-label="Voir sur la carte">${ic('pin')}</a>` : '';
    return `<div class="fh fa" style="--k:${c}"><div class="ph pa${w.ph ? ' ph-a' : ' vide'}">${w.ph ? `<img src="${imgA(w)}" alt="${esc(w.n)}" decoding="async" data-zoom>${ZB}` : picto(oIc(w, n), 'Visuel à venir')}</div>
      <div class="nav"><a class="ib" href="#/armes" aria-label="Retour">${ic('back')}</a>${favBtn({ id: w.id, type: 'arme', t: w.n, u: w.fi ? `armes/${w.id}/` : 'armes/', i: n, c })}</div></div>
      <div class="ft"><div class="bdgs"><span class="bdg vio">${esc(w.fam)}</span>${w.ok ? '' : '<span class="bdg av">● Présence à confirmer</span>'}</div><h1 class="h1">${esc(w.n)}</h1>${w.ph && creditA(w) ? `<div class="veh-credit">${esc(creditA(w))}</div>` : ''}${w.d ? `<p class="sub" style="margin-top:6px">${esc(w.d)}</p>` : ''}</div>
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
    const q = norm(MG.q || '').split(' ').filter(Boolean), Fc = D.missions.filter((m) => m.fac), fF = Fc.filter((m) => f.has(m.id)).length;
    const L = D.missions.filter((m) => (!MG.cache || !f.has(m.id)) && (q.length || MG.vue === 'toutes' || (MG.vue === 'histoire' ? !m.fac : MG.vue === 'fac' ? m.fac : m.man)) && (!q.length || q.every((w) => norm([m.n, m.en, m.dn].filter(Boolean).join(' ')).includes(w))));
    const cacher = (m) => sp && !f.has(m.id) && D.missions.indexOf(m) > iNx;
    const ligne = (m) => `<div class="mr${f.has(m.id) ? ' fait' : ''}${m.id === courant ? ' cur' : ''}"><button class="ck" data-mf="${m.id}" aria-pressed="${f.has(m.id)}" aria-label="Mission faite">${ic('check')}</button>
      <a href="#/m/${m.id}"><span class="num">${m.tache ? 'T' : m.k != null ? m.k : ''}</span><span class="mn${cacher(m) ? ' flou' : ''}">${esc(m.n)}</span>${m.man ? `<span class="tg w" title="Manquable">${ic('warn')}</span>` : ''}${m.fac ? '<span class="tg">F</span>' : ''}</a></div>`;
    const ch = D.chapitres.map((c) => { const M = L.filter((m) => m.ch === c.id); if (!M.length) return ''; const d = M.filter((m) => f.has(m.id)).length; const futur = sp && M.every(cacher);
      return `<details class="card chap"${q.length || MG.tout === 1 || (MG.tout !== 0 && ((nx && nx.ch === c.id) || courant && M.some((m) => m.id === courant))) ? ' open' : ''}><summary><span class="ci">${c.id === 'prologue' ? 'P' : c.id}</span><span class="ct"><b class="${futur ? 'flou' : ''}">${esc(c.n)}</b><span class="bar"><i style="width:${d / M.length * 100}%"></i></span></span><small>${d}/${M.length}</small><span class="chv" aria-hidden="true">${ic('chev')}</span></summary><div class="ml">${M.map(ligne).join('')}</div></details>`; }).join('');
    return `<div class="ut"><div><h1 class="h1">Missions</h1><div class="sub">${H.length} étapes de l’histoire · ${D.missions.length - H.length} facultatives</div></div><button class="ib" data-spoil aria-pressed="${sp}" aria-label="${sp ? 'Afficher les spoilers' : 'Masquer les spoilers'}">${ic(sp ? 'lock' : 'eye')}</button></div>
      <div class="xhero xhero-m">${illu('missions-hero', '', 'flag')}<div class="xhero-t"><small>Histoire principale</small><b>${fH} / ${H.length} étapes</b>${barreP(fH, H.length)}<span class="xhero-s">Facultatives : ${fF} / ${Fc.length} (hors progression principale)</span></div></div>
      <div class="card hero mh"><div style="min-width:0">${nx ? `<div class="sub" style="margin-top:6px">Prochaine</div><a href="#/m/${nx.id}" class="nx"><b>${nx.k}. ${esc(nx.n)}</b>${ic('next')}</a>` : '<b>Histoire terminée</b>'}</div></div>
      <button class="xsp xsp-c" role="switch" aria-checked="${sp}" data-spoil><span class="xsp-i">${ic('eyeoff')}</span><span class="xsp-t"><b>Mode anti-spoiler</b><small>Floute les missions à venir</small></span><span class="xsw"><i></i></span></button>
      <div class="chips" role="group" aria-label="Filtrer">${VUES.map(([k, l]) => `<button class="chip" data-mv="${k}" aria-pressed="${MG.vue === k}">${l}</button>`).join('')}</div>
      <label class="srch">${ic('search')}<input type="search" data-mq placeholder="Rechercher dans toutes les missions" value="${esc(MG.q || '')}" enterkeyhint="search" autocomplete="off"></label>
      ${q.length ? '<div class="sub" role="status">Recherche dans toutes les catégories</div>' : ''}
      <div class="mtl"><span>${L.length} mission${L.length > 1 ? 's' : ''}</span><button class="lnk" data-mcache aria-pressed="${!!MG.cache}">${MG.cache ? 'Afficher les faites' : 'Masquer les faites'}</button><button class="lnk" data-mtout="1">Tout déplier</button><button class="lnk" data-mtout="0">Tout replier</button></div>
      ${ch ? `<div class="chaps">${ch}</div>` : '<p class="vide-msg">Aucune mission ne correspond.</p>'}`;
  }
  function brancherMissions(racine, courant) {
    const r = racine.querySelector('.liste') || racine;
    const maj = (recherche = false) => { const pos = r === racine ? window.scrollY : r.scrollTop; const ouverts = recherche ? [] : $$('details.chap', r).map((d) => d.open); r.innerHTML = missionsHtml(courant); $$('details.chap', r).forEach((d, i) => { if (ouverts[i] != null) d.open = ouverts[i]; }); brancherMissions(racine, courant); if (r === racine) window.scrollTo(0, pos); else r.scrollTop = pos; };
    $$('[data-mf]', r).forEach((b) => b.addEventListener('click', () => { const f = faites(), id = b.dataset.mf; f.has(id) ? f.delete(id) : f.add(id); ecrire('missions', [...f]); toast(f.has(id) ? 'Mission marquée comme faite' : 'Mission marquée à faire'); if (f.has(id) && window.gfAvisSucces) window.gfAvisSucces(); maj(); if (courant) majFicheMission(); }));
    $$('[data-mcache]', r).forEach((b) => b.addEventListener('click', () => { MG.cache = !MG.cache; try { sessionStorage.setItem('ui:missions', JSON.stringify(MG)); } catch (e) { /* */ } maj(); }));
    $$('[data-mtout]', r).forEach((b) => b.addEventListener('click', () => { const o = b.dataset.mtout === '1'; MG.tout = o ? 1 : 0; $$('details.chap', r).forEach((d) => { d.open = o; }); }));
    let tq; const iq = $('[data-mq]', r); if (iq) iq.addEventListener('input', () => { MG.q = iq.value; clearTimeout(tq); tq = setTimeout(() => { maj(true); const i = $('[data-mq]', r); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); });
    $$('[data-mv]', r).forEach((b) => b.addEventListener('click', () => { MG.vue = b.dataset.mv; try { sessionStorage.setItem('ui:missions', JSON.stringify(MG)); } catch (e) { /* */ } maj(); }));
    $$('[data-spoil]', r).forEach((b) => b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.spoil = P.spoil === 'off' ? '' : 'off'; ecrire('prefs', P); toast(P.spoil ? 'Spoilers masqués : touche un nom flou pour le lire' : 'Spoilers affichés'); maj(); }));
  }
  let majFicheMission = () => {};
  // objectifs de mission cochables (gf:obj, sur cet appareil) ; cocher puis décocher annule
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-mo]'); if (!b || b.closest('.flou')) return; const id = decodeURIComponent(location.hash.replace(/^#\/m\//, '')); if (!D || !D.missions.some((x) => x.id === id)) return;
    const O = pref('obj', {}) || {}, L = new Set(O[id] || []), i = Number(b.dataset.mo); L.has(i) ? L.delete(i) : L.add(i); O[id] = [...L]; prefW('obj', O); majFicheMission();
  });
  function ficheMission(m) {
    const f = faites(), i = D.missions.indexOf(m), av = D.missions[i - 1], ap = D.missions[i + 1], c = D.chapitres.find((x) => x.id === m.ch);
    const sp = sansSpoil() && !f.has(m.id), nx = prochaine(), apres = sp && nx && i > D.missions.indexOf(nx);
    const F = [m.dn && ['Donneur', m.dn], m.rc && ['Récompense', m.rc], m.pe && ['Personnage', m.pe.split(',').map((x) => x[0].toUpperCase() + x.slice(1)).join(' et ')]].filter(Boolean);
    return `<div class="ut"><a class="ib" href="#/missions" aria-label="Retour">${ic('back')}</a><div style="flex:1;min-width:0"><div class="sub">${c ? esc(c.id === 'prologue' ? c.n : 'Chapitre ' + c.id + ' · ' + c.n) : ''}</div><h1 class="h1 h1m"><span class="${apres ? 'flou' : ''}">${m.tache || m.k == null ? '' : m.k + '. '}${esc(m.n)}</span></h1>${m.en ? `<div class="sub">${m.nof ? `Titre original : ${esc(m.en)} · traduction non officielle` : esc(m.en)}</div>` : ''}</div></div>
      <div class="ft" style="padding-top:0"><div class="bdgs">${m.fac ? '<span class="bdg vio">Facultative</span>' : '<span class="bdg vio">Histoire</span>'}${m.tache ? '<span class="bdg tqb">Tâche</span>' : ''}${m.man ? `<span class="bdg av">${ic('warn')} Manquable</span>` : ''}${f.has(m.id) ? '<span class="bdg ok">✓ Faite</span>' : ''}</div></div>
      ${F.length ? `<div class="facts">${F.map(([a, b]) => `<div class="card"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      ${m.rs ? `<div class="card resume${sp ? ' flou' : ''}" data-rev>${esc(m.rs)}</div>` : ''}
      <div class="acts"><button class="btn${f.has(m.id) ? ' p' : ''}" data-mfait aria-pressed="${f.has(m.id)}">${ic('check')}<span>${f.has(m.id) ? 'Mission faite' : 'Marquer comme faite'}</span></button></div>
      ${m.et ? (() => { const O = new Set((pref('obj', {}) || {})[m.id] || []); return `<div class="sec">Objectifs cochés · ${O.size} / ${m.et.length}</div><p class="sub obj-n">Suivi facultatif, pour t’y retrouver pendant la mission. Seul « Mission faite » compte dans ta progression.</p><ol class="steps obj${sp ? ' flou' : ''}" data-rev>${m.et.map((e, i) => `<li><button class="ob-c" data-mo="${i}" aria-pressed="${O.has(i)}" aria-label="Objectif ${i + 1}${O.has(i) ? ' fait' : ''}">${O.has(i) ? ic('check') : ''}</button><span>${esc(e)}</span></li>`).join('')}</ol>`; })() : ''}
      ${m.bl ? `<details class="card acc"><summary>Si tu bloques</summary><div class="acc-c"><ul>${m.bl.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div></details>` : ''}
      <div class="pn">${av ? `<a class="card" href="#/m/${av.id}">${ic('back')}<span>Précédente</span></a>` : '<span></span>'}${ap ? `<a class="card" href="#/m/${ap.id}"><span>Suivante</span>${ic('chev')}</a>` : '<span></span>'}</div>
      <a class="lien-fiche" href="missions/${m.id}/index.html">Ouvrir la fiche complète ›</a>`;
  }

  // ---------- lot 3 : guides, collections, codes, astuces, secrets, profil ----------
  // Mêmes données et même rangement que le site : objets trouvés = lg:carte-trouves, astuces faites = lg:done, favoris = lg:favs.
  const tete = (titre, sous, retour, droite = '') => `<div class="ut">${retour ? `<a class="ib" href="${retour}" aria-label="Retour">${ic('back')}</a>` : ''}<div style="flex:1;min-width:0"><h1 class="h1">${titre}</h1>${sous ? `<div class="sub">${sous}</div>` : ''}</div>${droite}</div>`;
  // une progression commencée reste visible : barre d'au moins 2 %, « < 1 % » au lieu de 0 %, 99 % tant que tout n'est pas fait
  const barreP = (a, b, k) => `<div class="bar"${k ? ` style="--k:${k}"` : ''}><i style="width:${b ? (a > 0 ? Math.max(2, Math.min(100, a / b * 100)) : 0) : 0}%"></i></div>`;
  const pct = (a, b) => { if (!b) return 0; const v = Math.round(a / b * 100); return a > 0 && v === 0 ? '< 1' : a < b && v === 100 ? 99 : v; };
  const favBtn = (o) => `<button class="ib fv${estFavori(o.id, o.type) ? ' on' : ''}" data-fv='${esc(JSON.stringify(o))}' aria-pressed="${estFavori(o.id, o.type)}" aria-label="Favori">${ic('heart')}</button>`;
  const brancherFavs = (r) => $$('[data-fv]', r).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const o = JSON.parse(b.dataset.fv); const on = basculerFavori(o); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris'); }));
  // emplacement groupé « id|alt » (même objet à plusieurs positions, comme sur le site) : trouvé si l'un d'eux l'est ; cocher ajoute l'identifiant principal, décocher les retire tous
  const aT = (t, k) => k.split('|').some((x) => t.has(x));
  const basculerTrouve = (k) => { const t = trouves(), L = k.split('|'); const on = !aT(t, k); if (on) t.add(L[0]); else L.forEach((x) => t.delete(x)); ecrire('carte-trouves', [...t]); if (on && window.gfAvisSucces) window.gfAvisSucces(); return on; };

  // guides : toutes les rubriques en un écran


  // collections : index et détail (secteurs lus dans la page du type embarquée, toujours identique au site)
  const COLF = { f: '' };
  function collectionsHtml(courant) {
    const t = trouves(), tot = D.collections.reduce((n, c) => n + c.ids.length, 0), ok = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0);
    return `${tete('Collections', `${D.collections.length} types · ${fr(tot)} emplacements`, '', `<a class="ib" href="carte/index.html?cat=collection" aria-label="Collections sur la carte">${ic('map')}</a>`)}
      <div class="xhero">${illu('collections-hero', '', 'box')}<div class="xhero-t"><small>Ma progression</small><b>${fr(ok)} / ${fr(tot)}</b>${barreP(ok, tot)}</div></div>
      <div class="act2"><a class="btn-p" href="carte/index.html?cat=collection&f=cacheT">${ic('map')}Voir les objets manquants</a></div>
      ${(() => { const r = pref('reprendre', null), rc = r && /^#\/c\//.test(r.h || '') && D.collections.find((c) => '#/c/' + c.s === r.h), c = rc || D.collections.map((x) => [x, x.ids.filter((y) => aT(t, y)).length]).filter(([x, k]) => k && k < x.ids.length).sort((a, b) => b[1] / b[0].ids.length - a[1] / a[0].ids.length).map((x) => x[0])[0];
        if (!c || courant) return ''; const k = c.ids.filter((x) => aT(t, x)).length; return `<div class="sec">À reprendre</div><a class="card prg" href="#/c/${c.s}" style="margin:0 var(--g)"><span class="pi" style="--k:${esc(c.c)}">${ic('box')}</span><span class="prg-t"><b>${esc(c.n)}</b><small>${fr(k)} / ${fr(c.ids.length)} trouvés</small>${barreP(k, c.ids.length)}</span>${ic('chev')}</a>`; })()}
      <div class="chips" role="group" aria-label="Filtrer les collections">${[['', 'Toutes'], ['en', 'En cours'], ['fin', 'Terminées']].map(([v, l]) => `<button class="chip" data-colf="${v}" aria-pressed="${COLF.f === v}">${l}</button>`).join('')}</div>
      <div class="sec sec-tri"><span>Autres collections</span><label class="zsel zsel-c"><select data-colt aria-label="Trier les collections">${[['', 'Ordre du guide'], ['prog', 'Les plus avancées'], ['reste', 'Le moins à trouver'], ['nom', 'Nom']].map(([v, l]) => `<option value="${v}"${(COLF.t || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div><div class="xcg">${D.collections.filter((c) => { const k = c.ids.filter((x) => aT(t, x)).length; return !COLF.f || (COLF.f === 'fin' ? k === c.ids.length : k > 0 && k < c.ids.length); }).map((c) => [c, c.ids.filter((x) => aT(t, x)).length]).sort(([a, ka], [b, kb]) => (COLF.t === 'prog' ? kb / b.ids.length - ka / a.ids.length : COLF.t === 'reste' ? (a.ids.length - ka) - (b.ids.length - kb) : COLF.t === 'nom' ? a.n.localeCompare(b.n, 'fr') : 0)).map(([c]) => c).map((c) => { const k = c.ids.filter((x) => aT(t, x)).length; return `<a class="card li col${c.s === courant ? ' cur' : ''}" href="#/c/${c.s}" style="--k:${esc(c.c)}"><span class="pi pi-il">${illu('collection-' + c.s, '', 'box')}</span><span><b>${esc(c.n)}</b>${barreP(k, c.ids.length, c.c)}</span><span class="cnt${k === c.ids.length ? ' fin' : ''}">${k}/${c.ids.length}</span></a>`; }).join('')}</div>`;
  }
  const CG = { f: '', v: '', z: -2 }; // filtre du détail : '' tous, 'a' à trouver, 't' trouvés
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
    const zi = (id) => (c.z ? c.z[c.ids.indexOf(id)] : -1), zn = (i) => (D.zones && D.zones[i]) || '';
    const zs = c.z && D.zones ? [...new Set(c.z.filter((i) => i >= 0))].sort((a, b) => zn(a).localeCompare(zn(b), 'fr')) : [];
    if (CG.z >= 0 && !zs.includes(CG.z)) CG.z = -2;
    const cq = norm(CG.q || '').split(' ').filter(Boolean);
    const vis = (it) => (!CG.f || (CG.f === 't') === aT(t, it.id)) && (CG.z < 0 || zi(it.id) === CG.z) && (!cq.length || cq.every((w) => norm([it.n, it.d, zn(zi(it.id))].filter(Boolean).join(' ')).includes(w)));
    return `${tete(esc(c.n), `${k} / ${c.ids.length} trouvés`, '#/collections', `<a class="ib" href="${carteU(c.ids[0].split('|')[0])}" aria-label="Voir sur la carte">${ic('map')}</a>`)}
      <div class="card prog" style="--k:${esc(c.c)}"><div><b>${pct(k, c.ids.length)} %</b> de la collection</div>${barreP(k, c.ids.length, c.c)}</div>
      <div class="chips">${[['', 'Tous'], ['a', 'À trouver'], ['t', 'Trouvés']].map(([v, l]) => `<button class="chip" data-cf="${v}" aria-pressed="${CG.f === v}">${l}</button>`).join('')}<button class="chip" data-cvue aria-pressed="${CG.v === 'album'}">${ic('box')}Album</button></div>
      ${c.ids.length > 20 ? `<label class="srch">${ic('search')}<input type="search" data-cq placeholder="Chercher (nom, quartier, indice)" value="${esc(CG.q || '')}" enterkeyhint="search" autocomplete="off"></label>` : ''}
      ${zs.length > 1 ? `<label class="zsel">${ic('pin')}<select data-cz aria-label="Zone"><option value="-2">Toutes les zones</option>${zs.map((i) => { const n = c.ids.filter((id) => zi(id) === i), m = n.filter((id) => !aT(t, id)).length; return `<option value="${i}"${CG.z === i ? ' selected' : ''}>${esc(zn(i))} · ${m} manquant${m > 1 ? 's' : ''}</option>`; }).join('')}</select></label>` : ''}
      ${CG.v === 'album' ? `<p class="sub" style="padding:6px var(--g) 0">Touche une case pour la marquer trouvée ; l’épingle ouvre l’emplacement sur la carte.</p>${k < c.ids.length ? `<div class="act2"><a class="btn-p" href="carte/index.html?cat=collection&f=cacheT">${ic('map')}Localiser les ${fr(c.ids.length - k)} manquantes</a></div>` : ''}<div class="alb">${c.ids.map((id, i) => ({ id, i })).filter((x) => vis(x)).map(({ id, i }) => `<div class="alb-c${aT(t, id) ? ' fait' : ''}" style="--k:${esc(c.c)}"><button data-tr="${esc(id)}" aria-pressed="${aT(t, id)}" aria-label="${esc(c.n)} n° ${i + 1}${aT(t, id) ? ', trouvé' : ', à trouver'}"><span class="alb-m">GF</span><b>${String(i + 1).padStart(3, '0')}</b>${aT(t, id) ? ic('check') : `<small>${esc(zn(zi(id)) || c.n)}</small>`}</button><a href="${carteU(id.split('|')[0])}" aria-label="Emplacement n° ${i + 1} sur la carte">${ic('pin')}</a></div>`).join('')}</div>` : `<div class="chaps">${Z.map((z) => { const L = z.it.filter(vis), d = z.it.filter((x) => aT(t, x.id)).length; if (!L.length) return '';
        // objets au libellé identique dans le même secteur : numérotés (même ordre que la carte), pour les distinguer
        const cle = (x) => [x.n, x.d, zi(x.id)].join('|'), nb = {}, rg = {}; z.it.forEach((x) => { const k = cle(x); nb[k] = (nb[k] || 0) + 1; rg[x.id] = nb[k]; });
        const hom = (x) => (nb[cle(x)] > 1 ? ` <span class="hn">n° ${rg[x.id]} / ${nb[cle(x)]}</span>` : '');
        return `<details class="card chap"${d < z.it.length || CG.f ? ' open' : ''}><summary><span class="ci" style="background:color-mix(in srgb,${esc(c.c)} 22%,transparent)">${ic('pin')}</span><span class="ct"><b>${esc(z.n.trim())}</b>${barreP(d, z.it.length, c.c)}</span><small>${d}/${z.it.length}</small></summary><div class="ml">${L.map((x) => `<div class="mr ci2${aT(t, x.id) ? ' fait' : ''}"><button class="ck" data-tr="${esc(x.id)}" aria-pressed="${aT(t, x.id)}" aria-label="Trouvé">${ic('check')}</button><span class="cit"><b>${esc(x.n)}${hom(x)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}${zn(zi(x.id)) ? `<small class="zt">${ic('pin')}${esc(zn(zi(x.id)))}</small>` : ''}</span><a class="pinl" href="${carteU(x.id.split('|')[0])}" aria-label="Voir sur la carte">${ic('pin')}</a></div>`).join('')}</div></details>`; }).join('') || '<p class="vide-msg">Rien à afficher avec ce filtre.</p>'}</div>`}
      <a class="lien-fiche" href="collection/${c.s}/index.html">Ouvrir la page complète ›</a>`;
  }

  // codes de triche : même procédure et mêmes mentions de fiabilité que la page Codes du site
  const DIR = { haut: -90, droite: 0, bas: 90, gauche: 180 }, DIRT = { haut: 'Haut', bas: 'Bas', gauche: 'Gauche', droite: 'Droite' };
  const colsK = (n, m) => Math.ceil(n / Math.ceil(n / m)); // lignes équilibrées : jamais une touche seule sur une ligne
  const seqHtml = (sq) => `<div class="dpad" style="--c:${colsK(sq.length, 7)}" role="img" aria-label="${sq.map((d) => DIRT[d]).join(', ')}">${sq.map((d) => `<span style="--r:${DIR[d]}deg">${ic('next')}</span>`).join('')}</div>`;
  const KG = { q: '', cat: '' }; try { Object.assign(KG, JSON.parse(sessionStorage.getItem('ui:codes') || '{}')); } catch (e) { /* */ }
  function codesHtml() {
    const q = norm(KG.q).split(' ').filter(Boolean), C = D.codes.filter((c) => (!KG.cat || c.cat === KG.cat) && (!q.length || q.every((w) => norm([c.n, c.en, c.e, c.d].join(' ')).includes(w))));
    const K = (id) => D.codesCat.find((k) => k.id === id) || { i: 'key', c: '#3ddc84', n: '' };
    const pf = (lire('prefs', {}) || {}).pf === 'xbox' ? 'xbox' : 'ps5';
    return `${tete('Codes de triche', `${D.codes.length} codes`)}
      <div class="segc" role="radiogroup" aria-label="Ta console">${[['ps5', 'PS5'], ['xbox', 'Xbox']].map(([v, l]) => `<button role="radio" aria-checked="${pf === v}" data-kpf="${v}">${l}</button>`).join('')}</div>
      <details class="card acc act"><summary>${ic('bulb')}Comment activer un code</summary><div class="acc-c"><ol class="steps">${['Termine l’histoire principale.', 'Remplis les conditions du code.', 'Sors ton téléphone en jeu avec ↑.', 'Saisis le code avec la croix directionnelle.'].map((x) => `<li>${x}</li>`).join('')}</ol>
        <div class="pads">${pf === 'ps5' ? '<div><b>PS5</b><span><kbd>L1</kbd> + <kbd>R1</kbd></span></div>' : '<div><b>Xbox</b><span><kbd>LB</kbd> + <kbd>RB</kbd></span></div>'}</div><p class="sub" style="margin-top:8px">Maintiens la première touche et appuie sur la seconde.</p>
        <p class="warnl">${ic('warn')}<span>Sauvegarde avant de tricher : sauvegardes et trophées pourraient être bloqués pendant la session. Quitte le jeu et recharge ta sauvegarde pour revenir à la normale.</span></p></div></details>
      <label class="srch">${ic('search')}<input type="search" data-kq placeholder="Argent, munitions, tank…" value="${esc(KG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chips"><button class="chip" data-kc="" aria-pressed="${!KG.cat}">Tous</button>${D.codesCat.map((k) => `<button class="chip" data-kc="${k.id}" aria-pressed="${KG.cat === k.id}">${esc(k.n)}</button>`).join('')}</div>
      <div class="sec">${C.length} code${C.length > 1 ? 's' : ''}</div>
      <div class="lst">${C.map((c) => { const k = K(c.cat); return `<article class="card code2" id="${c.id}" style="--k:${k.c}"><div class="cth"><span class="pi">${ic(k.i === 'gun' ? 'gun' : k.i === 'car' ? 'car' : k.i === 'sun' ? 'bulb' : k.i === 'eye' ? 'eye' : 'user')}</span><span style="flex:1;min-width:0"><b>${esc(c.n)}</b><small>${esc(c.e)}</small></span>${favBtn({ id: c.id, type: 'code', t: c.fn || c.n, u: `codes/#${c.id}`, i: k.i, c: k.c })}</div>
        ${c.va ? c.va.map((v, i) => `<div class="sub" style="margin:8px 0 4px">Version ${'AB'[i]}</div>${seqHtml(v.sq)}<button class="btn-s kfs-b" data-kfs="${c.id}|${i}">${ic('next')}Plein écran · version ${'AB'[i]}</button>`).join('') : c.sq ? `${seqHtml(c.sq)}<button class="btn-s kfs-b" data-kfs="${c.id}|-1">${ic('next')}Plein écran et lecture guidée</button>` : '<p class="sub" style="margin-top:8px">Combinaison pas encore découverte</p>'}
        <div class="cond">${ic('lock')}<span><b>Avant de saisir ce code :</b> ${esc(c.d)}</span></div>
        ${c.fi === 'Sources contradictoires' || c.va ? `<div class="bdgs" style="margin-top:8px"><span class="bdg av">Sources divergentes</span></div>` : ''}</article>`; }).join('') || '<p class="vide-msg">Aucun code ne correspond.</p>'}</div>
      <p class="sub" style="padding:12px var(--g)">Les codes signalés ne constituent pas une garantie de fonctionnement.</p>`;
  }
  function brancherCodes(r) {
    const maj = (fq) => { r.innerHTML = codesHtml(); brancherCodes(r); if (fq) { const i = $('[data-kq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const g = () => { try { sessionStorage.setItem('ui:codes', JSON.stringify(KG)); } catch (e) { /* */ } };
    let t; $('[data-kq]', r).addEventListener('input', (e) => { KG.q = e.target.value; g(); clearTimeout(t); t = setTimeout(() => maj(true), 180); });
    $$('[data-kc]', r).forEach((b) => b.addEventListener('click', () => { KG.cat = b.dataset.kc; g(); maj(); }));
    $$('[data-kfs]', r).forEach((b) => b.addEventListener('click', () => { const [id, i] = b.dataset.kfs.split('|'), c = D.codes.find((x) => x.id === id); if (c) pleinEcranCode(c, Number(i)); }));
    brancherFavs(r);
  }
  // plein écran d'un code : séquence agrandie (portrait et paysage) et lecture guidée facultative, réglable (vitesse, voix), arrêtée par défaut
  function pleinEcranCode(c, vi) {
    const sq = vi >= 0 ? c.va[vi].sq : c.sq, pf = (lire('prefs', {}) || {}).pf === 'xbox' ? ['LB', 'RB'] : ['L1', 'R1'];
    const R = Object.assign({ v: 'normal', voix: false }, pref('lecture', {}) || {}), VIT = { lent: 1400, normal: 900, rapide: 550 };
    const o = document.createElement('div'); o.className = 'kfs'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Code ' + c.n);
    let tm = null, k = -1; const ret = document.activeElement;
    const voix = (t) => { if (!R.voix || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = R.v === 'rapide' ? 1.3 : R.v === 'lent' ? .85 : 1; speechSynthesis.speak(u); } catch (e) { /* voix indisponible */ } };
    const dessiner = () => {
      o.innerHTML = `<div class="kfs-h"><div style="flex:1;min-width:0"><small>${vi >= 0 ? `Version ${'AB'[vi]}` : 'Code de triche'}</small><b>${esc(c.n)}</b></div><button class="ib" data-kx aria-label="Fermer">${ic('x')}</button></div>
        <p class="kfs-p">Maintiens <kbd>${pf[0]}</kbd> + <kbd>${pf[1]}</kbd> puis saisis :</p>
        <div class="kfs-s" aria-live="polite" style="--c:${colsK(sq.length, 5)}">${sq.map((d, i) => `<span class="${i === k ? 'on' : i < k ? 'ok' : ''}" style="--r:${DIR[d]}deg" aria-label="${i + 1}. ${DIRT[d]}">${ic('next')}<i>${i + 1}</i></span>`).join('')}</div>
        <p class="kfs-e">${k >= 0 && k < sq.length ? `Touche ${k + 1} sur ${sq.length} : <b>${DIRT[sq[k]]}</b>` : k >= sq.length ? 'Séquence terminée.' : `${sq.length} touches · ${sq.map((d) => DIRT[d]).join(', ')}`}</p>
        <div class="kfs-c"><button class="btn-p" data-kgo>${tm ? 'Pause' : k >= sq.length ? 'Recommencer' : 'Lecture guidée'}</button>
          <div class="segc" role="radiogroup" aria-label="Vitesse">${[['lent', 'Lent'], ['normal', 'Normal'], ['rapide', 'Rapide']].map(([v, l]) => `<button role="radio" aria-checked="${R.v === v}" data-kv="${v}">${l}</button>`).join('')}</div>
          <button class="btn-s" role="switch" aria-checked="${R.voix}" data-kvo>${R.voix ? 'Voix activée' : 'Voix désactivée'}</button></div>`;
      $('[data-kx]', o).addEventListener('click', fermer);
      $('[data-kgo]', o).addEventListener('click', () => { if (tm) { clearInterval(tm); tm = null; dessiner(); return; } if (k >= sq.length) k = -1; tm = setInterval(pas, VIT[R.v]); pas(); });
      $$('[data-kv]', o).forEach((b) => b.addEventListener('click', () => { R.v = b.dataset.kv; prefW('lecture', R); if (tm) { clearInterval(tm); tm = setInterval(pas, VIT[R.v]); } dessiner(); }));
      $('[data-kvo]', o).addEventListener('click', () => { R.voix = !R.voix; prefW('lecture', R); if (!R.voix && window.speechSynthesis) speechSynthesis.cancel(); dessiner(); });
    };
    const pas = () => { k++; if (k >= sq.length) { clearInterval(tm); tm = null; } else voix(DIRT[sq[k]]); dessiner(); };
    const fermer = () => { clearInterval(tm); if (window.speechSynthesis) speechSynthesis.cancel(); if (o.parentNode) o.parentNode.removeChild(o); document.removeEventListener('keydown', esc2); document.body.classList.remove('kfs-on'); if (ret && ret.focus) ret.focus(); };
    const esc2 = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', esc2); addEventListener('hashchange', fermer, { once: true });
    dessiner(); document.body.append(o); document.body.classList.add('kfs-on'); $('[data-kgo]', o).focus();
  }

  // astuces : liste par catégorie, « lue » = lg:done (même clé que le bouton de la page du site)
  const ACAT = [['', 'Toutes'], ['argent', 'Argent', 'money'], ['vehicules', 'Véhicules', 'car'], ['gameplay', 'Gameplay', 'bolt'], ['missions', 'Missions', 'flag'], ['debuter', 'Débutants', 'star'], ['exploration', 'Exploration', 'map']];
  const aIl = (a) => ILL.has('astuce-' + a.s) ? 'astuce-' + a.s : 'astuce-' + a.cat; // visuel propre à l'astuce, sinon celui de sa catégorie
  const aIc = (cat) => (ACAT.find((x) => x[0] === cat) || [])[2] || 'bulb';
  const ST = { confirme: ['ok', '✓ Confirmé'], 'a-verifier': ['av', '● À vérifier'], provisoire: ['tqb', 'Provisoire'] };
  const lues = () => new Set(lire('done', []));
  const TG = { q: '', cat: '' }; try { Object.assign(TG, JSON.parse(sessionStorage.getItem('ui:astuces') || '{}')); } catch (e) { /* */ }
  function astucesHtml(courant) {
    const L0 = lues(), q = norm(TG.q).split(' ').filter(Boolean), n = D.astuces.filter((a) => L0.has(a.s)).length;
    const L = D.astuces.filter((a) => (!TG.cat || a.cat === TG.cat) && (!q.length || q.every((w) => norm([a.t, a.c, a.r].join(' ')).includes(w))));
    return `${tete('Astuces', `${D.astuces.length} astuces · réponse en 1 minute`)}
      <div class="card prog"><div><b>${n}</b> / ${D.astuces.length} astuces lues</div>${barreP(n, D.astuces.length)}</div>
      ${(() => { const E = pref('etapes', {}) || {}, a = !courant && D.astuces.find((x) => E[x.s] != null && x.et && x.et.length > 1); if (!a) return ''; const i = Math.min(E[a.s], a.et.length - 1);
        return `<a class="card ast-r" href="#/t/${a.s}"><small>${ic('bolt')}À reprendre</small><b>${esc(a.c || a.t)}</b><span>Étape ${i + 1} sur ${a.et.length}</span>${barreP(i + 1, a.et.length)}<span class="btn-p">Continuer${ic('next')}</span></a>`; })()}
      <label class="srch">${ic('search')}<input type="search" data-tq placeholder="Argent, voiture, débuter…" value="${esc(TG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chips">${ACAT.map(([v, l, i]) => `<button class="chip" data-tc="${v}" aria-pressed="${TG.cat === v}">${i ? ic(i) : ''}${l}</button>`).join('')}</div>
      <div class="sec">${L.length} astuce${L.length > 1 ? 's' : ''}</div>
      <div class="lst">${((pv) => L.map((a) => { const nI = aIl(a), dbl = nI === pv; pv = nI; return `<div class="card li ast${a.s === courant ? ' cur' : ''}${L0.has(a.s) ? ' fait' : ''}" style="--k:${esc(a.k || '#19e3e3')}"><a href="#/t/${a.s}"><span class="pi pi-il">${dbl ? `<span class="ill-v">${ic(aIc(a.cat))}</span>` : illu(nI, '', aIc(a.cat))}</span><span><b>${esc(a.c)}</b><small>${a.du ? a.du + ' min · ' : ''}${esc(a.ni || '')}${a.st === 'confirme' ? ' · ✓ confirmé' : ''}</small></span></a><button class="ck" data-tl="${a.s}" aria-pressed="${L0.has(a.s)}" aria-label="Astuce lue">${ic('check')}</button></div>`; }).join(''))('') || '<p class="vide-msg">Aucune astuce ne correspond.</p>'}</div>`;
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
  document.addEventListener('click', (e) => {
    const im = e.target.closest && e.target.closest('.fh .ph'); const img = im && im.querySelector('img[data-zoom]'); if (!img) return;
    const o = document.createElement('div'); o.className = 'zm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Photo agrandie');
    o.innerHTML = `<div class="zm-s"><img src="${img.getAttribute('src')}" alt="${esc(img.alt || '')}"></div><button class="ib zm-x" aria-label="Fermer">${ic('x')}</button><p class="zm-a">Touche deux fois pour zoomer</p>`;
    const sc = o.querySelector('.zm-s'), ret = document.activeElement;
    const fermer = () => { if (o.parentNode) o.parentNode.removeChild(o); document.body.classList.remove('kfs-on'); document.removeEventListener('keydown', ech); if (ret && ret.focus) ret.focus(); };
    const ech = (k) => { if (k.key === 'Escape') fermer(); };
    let t0 = 0; sc.addEventListener('click', (k) => { const n = Date.now(); if (n - t0 < 320) { const r = sc.getBoundingClientRect(), fx = (k.clientX - r.left + sc.scrollLeft) / sc.scrollWidth, fy = (k.clientY - r.top + sc.scrollTop) / sc.scrollHeight;
      o.classList.toggle('x2'); requestAnimationFrame(() => { sc.scrollLeft = fx * sc.scrollWidth - r.width / 2; sc.scrollTop = fy * sc.scrollHeight - r.height / 2; }); t0 = 0; } else t0 = n; });
    o.querySelector('.zm-x').addEventListener('click', fermer); document.addEventListener('keydown', ech); addEventListener('hashchange', fermer, { once: true });
    document.body.append(o); document.body.classList.add('kfs-on'); o.querySelector('.zm-x').focus();
  });
  // tutoriel pas à pas : l'étape en cours est gardée par astuce (gf:etapes) et reprise au retour ; « Terminer » marque l'astuce comme lue
  const PAS = { s: '', i: 0 };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-pas]'); if (!b) return; const a = D && D.astuces.find((x) => '#/t/' + x.s === location.hash); if (!a) return;
    const E = pref('etapes', {}) || {}, k = b.dataset.pas;
    if (k === 'go') { PAS.s = a.s; PAS.i = E[a.s] || 0; } else if (k === 'liste') PAS.s = '';
    else if (k === 'prec') PAS.i = Math.max(0, PAS.i - 1);
    else if (k === 'suiv') { if (PAS.i < a.et.length - 1) PAS.i++; else { PAS.s = ''; delete E[a.s]; prefW('etapes', E); if (!lues().has(a.s)) basculerLue(a.s); toast('Astuce terminée'); majFicheAstuce(); return; } }
    if (PAS.s) { E[a.s] = PAS.i; prefW('etapes', E); }
    majFicheAstuce(); window.scrollTo(0, 0);
  });
  function ficheAstuce(a) {
    const lu = lues().has(a.s), [sc, sl] = ST[a.st] || ['tqb', 'À vérifier'], cat = ACAT.find((x) => x[0] === a.cat);
    return `<div class="ut"><a class="ib" href="#/astuces" aria-label="Retour">${ic('back')}</a><div style="flex:1;min-width:0"><div class="sub">${esc(cat ? cat[1] : '')}</div><h1 class="h1 h1m">${esc(a.c)}</h1></div>${favBtn({ id: a.s, type: 'astuce', t: a.c, u: `astuces/${a.s}/`, i: aIc(a.cat) === 'money' ? 'money' : 'bulb', c: a.k || '#19e3e3' })}</div>
      <div class="ft" style="padding-top:0"><div class="bdgs"><span class="bdg ${sc}">${sl}</span>${a.du ? `<span class="bdg tqb">${a.du} min</span>` : ''}${a.ni ? `<span class="bdg vio">${esc(a.ni)}</span>` : ''}${lu ? '<span class="bdg ok">✓ Lue</span>' : ''}</div></div>
      <div class="card resume" style="--k:${esc(a.k || '#19e3e3')}"><div class="sub" style="margin-bottom:4px">${esc(a.t)}</div>${esc(a.r)}</div>
      ${a.et && a.et.length > 1 && PAS.s === a.s ? (() => { const i = Math.min(PAS.i, a.et.length - 1); return `<div class="pas"><div class="pas-h"><b>Étape ${i + 1} sur ${a.et.length}</b><button class="lnk" data-pas="liste">Toutes les étapes</button></div><div class="pas-b">${a.et.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><p class="pas-t" aria-live="polite">${esc(a.et[i])}</p>
        <div class="act2"><button class="btn-s" data-pas="prec"${i ? '' : ' disabled'}>${ic('back')}Retour</button><button class="btn-p" data-pas="suiv">${i < a.et.length - 1 ? 'Étape suivante' : 'Terminer'}${ic('next')}</button></div></div>`; })()
        : a.et ? `<div class="sec">Étapes · ${a.et.length}${a.et.length > 1 ? '<button class="lnk" data-pas="go">Pas à pas</button>' : ''}</div><ol class="steps">${a.et.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>` : ''}
      ${a.as ? `<p class="warnl" style="margin:12px var(--g)">${ic('bulb')}<span><b>À savoir :</b> ${esc(a.as)}</span></p>` : ''}
      <div class="acts"><button class="btn${lu ? ' p' : ''}" data-tlu aria-pressed="${lu}">${ic('check')}<span>${lu ? 'Astuce lue' : 'Marquer comme lue'}</span></button><button class="btn" data-tpl aria-pressed="${plusTard().some((x) => x.h === '#/t/' + a.s)}">${ic('mark')}<span>${plusTard().some((x) => x.h === '#/t/' + a.s) ? 'Dans « Plus tard »' : 'Lire plus tard'}</span></button><a class="btn" href="astuces/${a.s}/index.html">${ic('book')}Fiche complète</a></div>`;
  }

  // secrets : le dossier du site, en volets ; chaque secret s'ouvre et mène à la carte quand l'emplacement est connu
  const SG = { q: '', f: '' };
  // identifiant stable d'un secret : rubrique + titre normalisés (le même sur tous les appareils et après mise à jour du texte)
  const h32 = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const sid = (z, x) => 'secret:' + h32(norm(z.t) + '|' + norm(x.t));
  const decoupe = (d) => { // « Où : … Avant : … 1) … 2) … » → paragraphe + étapes numérotées
    const p = String(d).split(/\s(?=\d{1,2}\)\s)/), tete2 = p.shift();
    return `<p>${esc(tete2).replace(/(Où|Avant|Récompense|Quand|Astuce) :/g, '<b>$1 :</b>')}</p>${p.length ? `<ol class="steps">${p.map((x) => `<li>${esc(x.replace(/^\d{1,2}\)\s/, ''))}</li>`).join('')}</ol>` : ''}`;
  };
  function secretsHtml() {
    const S = D.secrets; if (!S) return `${tete('Secrets', '', '#/guides')}<p class="vide-msg">Rubrique indisponible.</p>`;
    const T = trouves(), sp = ((lire('prefs', {}) || {}).spoil === 'off');
    const q = norm(SG.q).split(' ').filter(Boolean), okq = (x) => !q.length || q.every((w) => norm(x.t + ' ' + x.d).includes(w));
    let zc = null; const ok = (x) => okq(x) && (!SG.f || (SG.f === 't') === T.has(sid(zc, x)));
    S.sec.forEach((z) => { z.it && z.it.forEach((x) => { x._z = z; }); });
    const n = S.sec.reduce((k, z) => k + (z.it || []).length, 0), nd = S.sec.reduce((k, z) => k + (z.it || []).filter((x) => T.has(sid(z, x))).length, 0);
    return `${tete('Secrets', `${n} secrets et Easter eggs`, '', `<a class="ib" href="dossiers/secrets/index.html" aria-label="Page complète">${ic('book')}</a>`)}
      <div class="xhero">${illu(ILL.has('secrets-hero') ? 'secrets-hero' : 'secret-les-secrets-les-plus-recherches', '', 'eye')}<div class="xhero-t"><small>Ma progression</small><b>${fr(nd)} / ${fr(n)}</b><span class="xhero-s">découverts</span>${barreP(nd, n)}</div></div>
      <button class="xsp xsp-c" role="switch" aria-checked="${sp}" data-sspoil><span class="xsp-i">${ic('eyeoff')}</span><span class="xsp-t"><b>Mode anti-spoiler</b><small>Floute les secrets à découvrir</small></span><span class="xsw"><i></i></span></button>
      <div class="chips" role="group" aria-label="Filtrer">${[['', 'Tous'], ['a', 'À découvrir'], ['t', 'Découverts']].map(([v, l]) => `<button class="chip" data-sf="${v}" aria-pressed="${SG.f === v}">${l}</button>`).join('')}</div>
      <div class="card resume rs-2${sp ? ' flou' : ''}"${sp ? ' data-rev tabindex="0"' : ''}><p>${esc(S.r)}</p><button class="rs-p" data-rsuite aria-expanded="false">Lire la suite</button></div>
      <label class="srch">${ic('search')}<input type="search" data-sq placeholder="OVNI, Bigfoot, tenue…" value="${esc(SG.q)}" enterkeyhint="search" autocomplete="off"></label>
      <div class="chaps">${S.sec.map((z) => { if (z.w) return q.length ? '' : `<p class="warnl"><span class="pi pi-il">${illu('secret-' + norm(z.t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40), '', 'warn')}</span><span><b>${esc(z.t)} :</b> ${esc(z.w)}</span></p>`; zc = z; const L = (z.it || []).filter(ok); if (!L.length) return '';
        return `<details class="card chap"${q.length ? ' open' : ''}><summary><span class="ci pi-il${sp ? ' flou' : ''}">${illu('secret-' + norm(z.t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40), '', 'eye')}</span><span class="ct"><b>${esc(z.t)}</b>${z.i ? `<small class="sub ell${sp ? ' flou' : ''}">${esc(z.i)}</small>` : ''}</span><small>${L.length}</small></summary><div class="ml">${L.map((x) => `<details class="sx${T.has(sid(z, x)) ? ' fait' : ''}"><summary>${T.has(sid(z, x)) ? `<i class="sx-ok" aria-label="Découvert">${ic('check')}</i>` : ''}<span class="${sp && !T.has(sid(z, x)) ? 'flou' : ''}">${esc(x.t)}</span>${ic('chev')}</summary><div class="sxc"><button class="btn-s sx-b" data-sec-t="${sid(z, x)}" aria-pressed="${T.has(sid(z, x))}">${ic('check')}${T.has(sid(z, x)) ? 'Découvert' : 'Marquer comme découvert'}</button>${decoupe(x.d)}${x.c ? `<a class="btn" href="${carteU(x.c)}">${ic('pin')}Voir sur la carte</a>` : ''}</div></details>`).join('')}</div></details>`; }).join('')}</div>
      ${!q.length && S.faq.length ? `<div class="sec">Questions fréquentes</div><div class="chaps">${S.faq.map(([qq, r]) => `<details class="card acc"><summary>${esc(qq)}</summary><div class="acc-c">${esc(r)}</div></details>`).join('')}</div>` : ''}`;
  }
  function brancherSecrets(r) {
    // sans spoiler : résumé, vignettes et introductions floutés ; un toucher (ou Entrée) les révèle
    if (!r._rev) { r._rev = 1; const rev = (e) => { const f = e.target.closest('.resume.flou, .ci.flou, .ell.flou'); if (f && (e.type === 'click' || e.key === 'Enter')) f.classList.remove('flou'); }; r.addEventListener('click', rev); r.addEventListener('keydown', rev); }
    const re = () => { const y = scrollY, ouv = [...r.querySelectorAll('details[open] > summary')].map((x) => x.textContent); r.innerHTML = secretsHtml(); brancherSecrets(r); r.querySelectorAll('details > summary').forEach((x) => { if (ouv.includes(x.textContent)) x.parentNode.open = true; }); scrollTo(0, y); };
    $$('[data-sspoil]', r).forEach((b) => b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.spoil = P.spoil === 'off' ? '' : 'off'; ecrire('prefs', P); toast(P.spoil ? 'Spoilers masqués : touche un élément flou pour le lire' : 'Spoilers affichés'); re(); }));
    $$('[data-rsuite]', r).forEach((b) => b.addEventListener('click', (e) => { const c = b.closest('.rs-2'); if (c.classList.contains('flou')) return; e.stopPropagation(); const o = c.classList.toggle('ouv'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Réduire' : 'Lire la suite'; }));
    $$('[data-sf]', r).forEach((b) => b.addEventListener('click', () => { SG.f = b.dataset.sf; re(); }));
    $$('[data-sec-t]', r).forEach((b) => b.addEventListener('click', () => { const t = trouves(), k = b.dataset.secT; t.has(k) ? t.delete(k) : t.add(k); ecrire('carte-trouves', [...t]); toast(t.has(k) ? 'Secret découvert' : 'Secret à découvrir'); if (t.has(k) && window.gfAvisSucces) window.gfAvisSucces(); re(); }));
    let t; $('[data-sq]', r).addEventListener('input', (e) => { SG.q = e.target.value; clearTimeout(t); t = setTimeout(() => { r.innerHTML = secretsHtml(); brancherSecrets(r); const i = $('[data-sq]', r); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200); });
  }

  // profil : progression, préférences, compte (connexion, synchronisation et suppression restent sur la page Compte)
  // ================= profil personnalisé : pseudo, avatars prédéfinis, bannières déblocables (gf:profil, sur cet appareil) =================
  const AVATARS = [['car', '#12EBD0', '#0A6F66'], ['gun', '#FF8A3D', '#B33A00'], ['map', '#5EA8FF', '#1D4FA8'], ['star', '#FFD24A', '#B07A00'], ['bolt', '#C77DFF', '#5B2A99'], ['city', '#FF5C8A', '#9E1840'], ['boat', '#3DDC84', '#11743E'], ['moto', '#F2F2F2', '#6B7480']];
  // bannières : seuils centralisés et ajustables (niveau calculé à partir des validations, comme les badges)
  const BANS = [['Nuit à Vice City', 1], ['Aube sur Leonida', 2], ['Néons de Vice Beach', 3], ['Marais de Grassrivers', 5], ['Keys au crépuscule', 7], ['Légende de Leonida', 10]];
  const moi = () => Object.assign({ p: '', av: 0, ban: 0 }, pref('profil', {}) || {});
  const avatar = (i, t = '') => { const [n, a, b] = AVATARS[i] || AVATARS[0]; return `<span class="avt ${t}${ILL.has('avatar-' + i) ? ' avt-im' : ''}" style="--a:${a};--b:${b}" aria-hidden="true">${ILL.has('avatar-' + i) ? `<img src="assets/illu/avatar-${i}.webp" alt="" decoding="async">` : ic(n)}</span>`; };
  const banIm = (i) => ILL.has('banniere-' + i) ? `<img class="ban-im" src="assets/illu/banniere-${i}.webp" alt="" decoding="async">` : ''; // bannière panoramique si fournie
  function monProfilHtml() {
    const M = moi(), P = progressionXP();
    return `${tete('Mon profil', 'Pseudo, avatar et bannière · sur cet appareil', '#/profil')}
      <div class="prf2 ban-${M.ban}">${banIm(M.ban)}<span class="ban-v" aria-hidden="true"></span>${avatar(M.av, 'lg')}<div class="prf2-t"><b data-mp-apercu>${esc(M.p || 'Joueur de Leonida')}</b><small>Niveau ${P.niv}</small></div></div>
      <div class="sec">Pseudo</div><label class="srch" style="margin-top:0"><input data-mp-p maxlength="20" value="${esc(M.p)}" placeholder="Joueur de Leonida" autocomplete="off" aria-label="Pseudo (20 caractères au plus)"></label>
      <div class="sec">Avatar</div><div class="avs" role="radiogroup" aria-label="Avatar">${AVATARS.map((_, i) => `<button role="radio" aria-checked="${M.av === i}" data-mp-av="${i}" aria-label="Avatar ${i + 1}">${avatar(i)}</button>`).join('')}</div>
      <div class="sec">Bannière</div><div class="bans" role="radiogroup" aria-label="Bannière">${BANS.map(([n, nv], i) => { const ok = P.niv >= nv; return `<button role="radio" class="ban-${i}" aria-checked="${M.ban === i}" data-mp-ban="${i}"${ok ? '' : ' disabled'} aria-label="${esc(n)}${ok ? '' : ', débloquée au niveau ' + nv}">${banIm(i)}<span class="ban-v" aria-hidden="true"></span><b>${esc(n)}</b><small>${ok ? (M.ban === i ? 'Choisie' : 'Débloquée') : `${ic('lock')} Niveau ${nv}`}</small></button>`; }).join('')}</div>
      <div class="act2"><button class="btn-p" data-mp-ok>${ic('check')}Enregistrer</button></div>
      <p class="sub" style="padding:0 var(--g) 16px">Ton pseudo et ton avatar restent sur cet appareil ; ils ne sont ni publiés ni envoyés.</p>`;
  }
  function brancherMonProfil() {
    const M = moi(), i = $('[data-mp-p]'), ap = $('[data-mp-apercu]');
    i.addEventListener('input', () => { ap.textContent = i.value.trim() || 'Joueur de Leonida'; });
    const choix = (sel, k) => $$(sel).forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; M[k] = Number(b.dataset[k === 'av' ? 'mpAv' : 'mpBan']); $$(sel).forEach((x) => x.setAttribute('aria-checked', String(x === b))); const h = $('.prf2'); if (k === 'ban') h.className = 'prf2 ban-' + M.ban; else h.querySelector(".avt").outerHTML = avatar(M.av, 'lg'); }));
    choix('[data-mp-av]', 'av'); choix('[data-mp-ban]', 'ban');
    $('[data-mp-ok]').addEventListener('click', () => { M.p = i.value.replace(/[<>]/g, '').trim().slice(0, 20); prefW('profil', M); toast('Profil enregistré'); location.hash = '#/profil'; });
  }
  // listes locales : historique, lecture différée (entrées de l'interface « #/… » ou pages du guide)
  function listeHtml(titre, sous, L, k, vide) {
    const lienL = (x) => (x.h.startsWith('#/') ? x.h : x.h.replace(/^\//, ''));
    return `${tete(titre, sous, '#/profil', L.length ? `<button class="ib" data-ltout="${k}" aria-label="Tout effacer">${ic('x')}</button>` : '')}
      ${L.length ? `<div class="lst">${L.map((x, i) => `<div class="res res2"><a href="${esc(lienL(x))}"><span class="pi">${ic(x.i || 'book')}</span><span><b>${esc(x.t)}</b><small>${esc(x.s || 'Page du guide')} · ${ilya(x.ts)}</small></span></a><button class="ib sm" data-ldel="${i}" data-lk="${k}" aria-label="Retirer ${esc(x.t)}">${ic('x')}</button></div>`).join('')}</div>`
        : `<div class="vide-msg">${ic(k === 'vus' ? 'hist' : 'mark')}<p style="margin-top:8px">${vide}</p></div>`}`;
  }
  // repères personnels : posés sur la carte (gf:reperes, sur cet appareil)
  function reperesHtml() {
    const L = pref('reperes', []) || [];
    return `${tete('Mes repères', `${L.length} repère${L.length > 1 ? 's' : ''} personnel${L.length > 1 ? 's' : ''}`, '#/profil')}
      <div class="act2"><a class="btn-p" href="carte/index.html?perso=nouveau">${ic('plus')}Poser un repère sur la carte</a></div>
      ${L.length ? `<div class="lst">${L.map((x, i) => `<div class="res res2"><a href="carte/index.html?perso=${esc(x.id)}"><span class="pi" style="color:var(--ac)">${ic('pin')}</span><span><b>${esc(x.n)}</b><small>Posé ${ilya(x.ts)}</small></span></a><button class="ib sm" data-ldel="${i}" data-lk="reperes" aria-label="Supprimer ${esc(x.n)}">${ic('x')}</button></div>`).join('')}</div>`
        : `<div class="vide-msg">${ic('pin')}<p style="margin-top:8px">Aucun repère personnel.<br>Sur la carte, touche « Mon repère » pour marquer un endroit.</p></div>`}`;
  }
  // ================= lot E : profil (21), favoris (27), badges et XP (29), hors ligne (32) =================
  const connecte = () => { try { return !!localStorage.getItem('lg:sb-uid'); } catch (e) { return false; } };
  // XP et badges internes à l'appli, calculés à partir des validations (ensembles) : un même élément ne compte qu'une fois,
  // même après synchronisation ou nouvelle validation. Seuils centralisés ici, ajustables. Aucun lien avec les trophées du jeu.
  const XP = { mission: 20, objet: 2, arme: 5, version: 5, vehicule: 5, astuce: 5 };
  const NIVEAUX = [0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000];
  function progressionXP() {
    const t = trouves(), f = faites(), mis = D.missions.filter((m) => f.has(m.id)).length, cols = D.collections.map((c) => [c, c.ids.filter((x) => aT(t, x)).length]);
    const obj = cols.reduce((n, [, k]) => n + k, 0), arm = D.armes.filter((w) => w.ok && t.has('possede:arme:' + w.id)).length;
    const ver = D.armes.flatMap((w) => w.un || []).filter((x) => x.id && t.has('possede:arme:' + x.id)).length, veh = D.vehicules.filter((v) => t.has('possede:veh:' + v.s)).length, ast = D.astuces.filter((a) => lues().has(a.s)).length;
    const xp = mis * XP.mission + obj * XP.objet + arm * XP.arme + ver * XP.version + veh * XP.vehicule + ast * XP.astuce;
    let niv = 0; while (niv < NIVEAUX.length - 1 && xp >= NIVEAUX[niv + 1]) niv++;
    const H = histoire(), fH = H.filter((m) => f.has(m.id)).length, cartes = (cols.find(([c]) => c.s === 'carte-a-collectionner') || [null, 0])[1], fin = cols.filter(([c, k]) => k === c.ids.length).length;
    const B = [['explorateur', 'Explorateur', 'Trouve 10 objets de collection', obj, 10, 'map'], ['as-des-cartes', 'As des cartes', 'Trouve 5 cartes à collectionner', cartes, 5, 'box'],
      ['collectionneur', 'Collectionneur', 'Termine une collection', fin, 1, 'star'], ['pilote', 'Pilote', 'Ajoute 5 véhicules à ton garage', veh, 5, 'car'],
      ['armurier', 'Armurier', 'Obtiens 10 armes', arm, 10, 'gun'], ['chasseur', 'Chasseur de raretés', 'Trouve 3 versions uniques d’armes', ver, 3, 'bolt'],
      ['lecteur', 'Lecteur', 'Lis 10 astuces', ast, 10, 'bulb'], ['scenariste', 'Scénariste', 'Termine la moitié de l’histoire', fH, Math.ceil(H.length / 2), 'flag'], ['legende', 'Légende de Leonida', 'Termine toute l’histoire', fH, H.length, 'flag']]
      .map(([id, n, o, a, b, i]) => ({ id, n, o, a: Math.min(a, b), b, i, ok: a >= b }));
    return { xp, niv: niv + 1, bas: NIVEAUX[niv], haut: NIVEAUX[niv + 1] ?? null, B, mis, obj, arm, ast, veh };
  }
  // médailles : dessins SVG originaux (forme et teinte propres à chaque badge), grisées tant que le badge n'est pas obtenu
  const MED = { explorateur: ['hex', '#12EBD0', '#0A6F66'], 'as-des-cartes': ['losange', '#7FE7FF', '#1A6A86'], collectionneur: ['etoile', '#FFD24A', '#A86B00'], pilote: ['ecu', '#5EA8FF', '#1D4FA8'],
    armurier: ['oct', '#FF8A3D', '#9C3A00'], chasseur: ['hex', '#C77DFF', '#5B2A99'], lecteur: ['ecu', '#3DDC84', '#11743E'] };
  const FORMES = { hex: 'M40 6l28 16v32L40 70 12 54V22z', losange: 'M40 4l34 34-34 34L6 38z', etoile: 'M40 4l9 20 22 3-16 15 4 22-19-11-19 11 4-22L9 27l22-3z', ecu: 'M40 6l28 8v22c0 18-12 30-28 36C24 66 12 54 12 36V14z', oct: 'M27 6h26l19 19v26L53 70H27L8 51V25z' };
  const medaille = (x) => { if (ILL.has('badge-' + x.id)) return `<img class="med med-im" src="assets/illu/badge-${x.id}.webp" alt="" loading="lazy" decoding="async">${x.ok ? '' : `<span class="med-i">${ic('lock')}</span>`}`;
    const [f, a, b] = MED[x.id] || ['hex', '#12EBD0', '#0A6F66'], g = 'md-' + x.id;
    return `<svg class="med" viewBox="0 0 80 96" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${g}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="#07090D"/></linearGradient></defs>
      <path d="M26 58l-8 34 12-7 8 9 4-30zM54 58l8 34-12-7-8 9-4-30z" fill="url(#${g}r)"/><path d="${FORMES[f]}" fill="url(#${g})" stroke="#ffffff66" stroke-width="1.5"/><path d="${FORMES[f]}" fill="none" stroke="#07090D55" stroke-width="5" transform="translate(40 38) scale(.78) translate(-40 -38)"/>
      <circle cx="30" cy="22" r="10" fill="#ffffff30"/></svg><span class="med-i">${ic(x.ok ? x.i : 'lock')}</span>`; };
  const badge = (x) => `<div class="bdg2${x.ok ? ' gagne' : ''}" role="img" aria-label="${esc(x.n)} : ${x.ok ? 'obtenu' : `${x.a} sur ${x.b}`}"><span class="medw">${medaille(x)}</span><b>${esc(x.n)}</b></div>`;
  function profilHtml() {
    const P = progressionXP(), t = trouves(), f = faites(), H = histoire(), fH = H.filter((m) => f.has(m.id)).length, tot = D.collections.reduce((n, c) => n + c.ids.length, 0);
    const nF = lire('favs', []).length, co = connecte(), ok = P.B.filter((b) => b.ok);
    return `<div class="ut"><div style="flex:1"><h1 class="h1">Mon profil</h1></div><a class="ib" href="#/parametres" aria-label="Paramètres">${ic('gear')}</a></div>
      ${(() => { const M = moi(); return `<div class="prf2 ban-${M.ban}">${banIm(M.ban)}<span class="ban-v" aria-hidden="true"></span>${avatar(M.av, 'lg')}<div class="prf2-t"><b>${esc(M.p || 'Joueur de Leonida')}</b><a href="#/monprofil">${ic('sort')}Modifier mon profil</a></div></div>`; })()}
      <a class="card prf" href="compte/index.html"><span class="pi">${ic('user')}</span><span style="flex:1;min-width:0"><b>${co ? 'Compte connecté' : 'Mode invité'}</b><small>${co ? 'Progression synchronisée' : 'Progression gardée sur cet appareil · Se connecter'}</small></span>${ic('chev')}</a>
      <a class="card niv" href="#/badges"><span><small>Niveau ${P.niv}</small><b>${fr(P.xp)} XP</b></span>${P.haut ? `<span class="niv-b">${barreP(P.xp - P.bas, P.haut - P.bas)}<small>${fr(P.haut - P.xp)} XP avant le niveau ${P.niv + 1}</small></span>` : '<small>Niveau maximal</small>'}${((b) => b ? `<span class="niv-r">${ic('star')}Prochaine récompense : bannière « ${esc(b[0])} » au niveau ${b[1]}</span>` : '')(BANS.find((x) => x[1] > P.niv))}</a>
      <div class="sec">Ma progression</div>
      <div class="lst">${[['flag', 'Histoire', fH, H.length, '#/missions'], ['box', 'Collections', P.obj, tot, '#/collections'], ['gun', 'Armes', P.arm, D.armes.filter((w) => w.ok).length, '#/arsenal'], ['bulb', 'Astuces lues', P.ast, D.astuces.length, '#/astuces'], ...(D.garages ? [['home', 'Garages', gStats().own.length, GL().length, '#/garages']] : [])]
        .map(([n, l, a, b, u]) => `<a class="card prg" href="${u}"><span class="pi">${ic(n)}</span><span class="prg-t"><b>${l}</b><small>${fr(a)} / ${fr(b)}</small>${barreP(a, b)}</span><b class="prg-p">${pct(a, b)} %</b></a>`).join('')}</div>
      <div class="sec">Mes badges · ${ok.length} / ${P.B.length}<a href="#/badges">Tout voir</a></div>
      <div class="bdgs2">${(ok.length ? ok : P.B).slice(0, 3).map(badge).join('')}</div>
      <div class="gtil" style="padding-top:12px"><a class="card gti sans" href="#/garage"><span class="pi">${ic('gar')}</span><b>Mon garage</b><small>${P.veh} véhicule${P.veh > 1 ? 's' : ''}</small></a><a class="card gti sans" href="#/favoris"><span class="pi">${ic('heart')}</span><b>Mes favoris</b><small>${nF} favori${nF > 1 ? 's' : ''}</small></a></div>
      <div class="lst" style="margin-top:10px">${[['gun', 'Mon arsenal', '#/arsenal'], ['pin', 'Mes repères', '#/reperes'], ['map', 'Gérer mes repères trouvés', 'carte/index.html?gerer=1'], ['hist', 'Historique', '#/historique'], ['mark', 'À lire plus tard', '#/plustard'], ['sort', 'Personnaliser mon accueil', '#/personnaliser'], ['box', 'Contenu hors ligne', '#/horsligne'], ['user', 'Paramètres', '#/parametres']].map(([n, l, u]) => `<a class="card li" href="${u}"><span class="pi">${ic(n)}</span><span style="flex:1"><b>${l}</b></span>${ic('chev')}</a>`).join('')}</div>`;
  }
  function badgesHtml() {
    const P = progressionXP(), ok = P.B.filter((b) => b.ok).length, pro = P.B.filter((b) => !b.ok).sort((a, b) => b.a / b.b - a.a / a.b)[0];
    return `${tete('Mes badges', `${ok} / ${P.B.length} obtenus`, '#/profil')}
      <div class="card niv big"><span><small>Niveau ${P.niv}</small><b>${fr(P.xp)} XP</b></span>${P.haut ? `<span class="niv-b">${barreP(P.xp - P.bas, P.haut - P.bas)}<small>${fr(P.xp - P.bas)} / ${fr(P.haut - P.bas)} XP</small></span>` : ''}${((b) => b ? `<span class="niv-r">${ic('star')}Prochaine récompense : bannière « ${esc(b[0])} » au niveau ${b[1]}</span>` : '')(BANS.find((x) => x[1] > P.niv))}</div>
      ${pro ? `<div class="sec">Prochain objectif</div><div class="card prg" style="margin:0 var(--g)"><span class="pi">${ic(pro.i)}</span><span class="prg-t"><b>${esc(pro.n)}</b><small>${esc(pro.o)} · ${pro.a} / ${pro.b}</small>${barreP(pro.a, pro.b)}</span></div>` : ''}
      <div class="sec">Ma collection</div><div class="bdgs2 grille">${P.B.map((x) => `<div>${badge(x)}<small>${x.ok ? 'Obtenu' : `${esc(x.o)} · ${x.a}/${x.b}`}</small></div>`).join('')}</div>
      <div class="sec">Barème XP</div><p class="sub" style="padding:0 var(--g)">Mission faite ${XP.mission} · objet trouvé ${XP.objet} · arme ${XP.arme} · version unique ${XP.version} · véhicule au garage ${XP.vehicule} · astuce lue ${XP.astuce}. Chaque élément compte une seule fois ; décocher retire ses points. Badges et niveaux propres à l’appli, sans lien avec les trophées du jeu ; seuils ajustables.</p>`;
  }
  // favoris (27) : par catégorie, recherche, tri, épinglage ; mêmes données que le site (lg:favs), épingles locales (gf:epingles)
  const FV = { q: '', t: '', tri: 'recent' };
  const FT = [['', 'Tous'], ['vehicule', 'Véhicules'], ['garage', 'Garages'], ['arme', 'Armes'], ['astuce', 'Guides'], ['lieu', 'Lieux'], ['code', 'Codes']];
  const favLien = (f) => (f.type === 'garage' && D.garages && GG(f.id) ? '#/g/' + f.id : f.type === 'vehicule' ? '#/v/' + f.id : f.type === 'astuce' && D.astuces.some((a) => a.s === f.id) ? '#/t/' + f.id : f.type === 'code' ? '#/codes' : f.type === 'arme' && A(f.id) ? '#/a/' + f.id : page(f.u || ''));
  function favorisHtml() {
    const F = lire('favs', []), E = new Set(pref('epingles', []) || []), q = norm(FV.q).split(' ').filter(Boolean), cat = (f) => (FT.some((x) => x[0] === f.type) ? f.type : 'lieu');
    let L = F.filter((f) => (!FV.t || cat(f) === FV.t) && (!q.length || q.every((w) => norm(f.t).includes(w))));
    L = L.slice().sort((a, b) => E.has(b.type + ':' + b.id) - E.has(a.type + ':' + a.id) || (FV.tri === 'az' ? a.t.localeCompare(b.t, 'fr') : (b.ts || 0) - (a.ts || 0)));
    const img = (f) => (f.type === 'vehicule' && V(f.id) && mini(V(f.id)) ? mini(V(f.id)) : f.type === 'arme' && A(f.id) && A(f.id).ph ? imgA(A(f.id)) : '');
    const ep = (f) => E.has(f.type + ':' + f.id), grp = [['Épinglés', L.filter(ep)], ...FT.slice(1).map(([k, l]) => [l, L.filter((f) => !ep(f) && cat(f) === k)])].filter(([, x]) => x.length);
    return `${tete('Mes favoris', `${F.length} favori${F.length > 1 ? 's' : ''}`, '#/profil', `<button class="ib" data-ftri aria-label="Trier : ${FV.tri === 'az' ? 'A → Z' : 'récents'}">${ic('sort')}</button>`)}
      ${F.length ? `<label class="srch">${ic('search')}<input type="search" data-fq placeholder="Rechercher dans mes favoris" value="${esc(FV.q)}" autocomplete="off" aria-label="Rechercher dans mes favoris"></label>
      <div class="chips">${FT.map(([k, l]) => `<button class="chip" data-ft="${k}" aria-pressed="${FV.t === k}">${l}</button>`).join('')}</div>
      <p class="sub" style="padding:4px var(--g)">Tri : ${FV.tri === 'az' ? 'A → Z' : 'ajoutés récemment'}</p>
      ${grp.map(([l, x]) => `<div class="sec">${l} · ${x.length}</div><div class="lst">${x.map((f) => { const k = f.type + ':' + f.id, im = img(f); return `<div class="res res2"><a href="${esc(favLien(f))}"><span class="pi">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ic(f.type === 'vehicule' ? 'car' : f.type === 'arme' ? 'gun' : f.type === 'code' ? 'key' : f.type === 'astuce' ? 'bulb' : 'pin')}</span><span><b>${esc(f.t)}</b>${E.has(k) ? '<small>Épinglé</small>' : ''}</span></a><button class="ib sm${E.has(k) ? ' on' : ''}" data-fpin="${esc(k)}" aria-pressed="${E.has(k)}" aria-label="${E.has(k) ? 'Désépingler' : 'Épingler'} ${esc(f.t)}">${ic('star')}</button><button class="ib sm on" data-fdel="${esc(k)}" aria-label="Retirer ${esc(f.t)} des favoris">${ic('heart')}</button></div>`; }).join('')}</div>`).join('') || '<p class="vide-msg">Aucun favori ne correspond.</p>'}`
      : `<div class="vide-msg">${ic('heart')}<p style="margin-top:8px">Aucun favori pour l’instant.<br>Touche le cœur d’une fiche pour la retrouver ici.</p></div>`}
      <a class="lien-fiche" href="favoris/index.html">Page complète des favoris ›</a>`;
  }
  function brancherFavoris() {
    const z = $('[data-favs]'); if (!z) return; const maj = (fq) => { z.innerHTML = favorisHtml(); brancherFavoris(); if (fq) { const i = $('[data-fq]', z); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    const i = $('[data-fq]', z); let tm; i && i.addEventListener('input', () => { FV.q = i.value; clearTimeout(tm); tm = setTimeout(() => maj(true), 150); });
    $$('[data-ft]', z).forEach((b) => b.addEventListener('click', () => { FV.t = b.dataset.ft; maj(); }));
    const tr = $('[data-ftri]'); tr && tr.addEventListener('click', () => { FV.tri = FV.tri === 'az' ? 'recent' : 'az'; maj(); });
    $$('[data-fpin]', z).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.fpin, E = new Set(pref('epingles', []) || []); E.has(k) ? E.delete(k) : E.add(k); prefW('epingles', [...E]); maj(); }));
    $$('[data-fdel]', z).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.fdel, F = lire('favs', []), j = F.findIndex((f) => f.type + ':' + f.id === k); if (j < 0) return; const [o] = F.splice(j, 1); ecrire('favs', F); maj();
      toastAnnuler('Retiré des favoris', () => { const G2 = lire('favs', []); G2.splice(j, 0, o); ecrire('favs', G2); maj(); }); }));
  }
  function toastAnnuler(m, fn) { toast(m); const t = $('.toast'); if (!t) return; const b = document.createElement('button'); b.className = 'lnk'; b.textContent = 'Annuler'; b.style.marginLeft = '10px'; b.addEventListener('click', () => { fn(); t.hidden = true; }, { once: true }); t.append(b); }
  // hors ligne (32) : tailles mesurées sur le manifeste embarqué ; état et vérification via natif.js quand l'appli tourne sur téléphone
  let TAI = null;
  async function horsLigneHtml() {
    if (!TAI) TAI = await fetch('assets/app-tailles.json').then((r) => r.json()).catch(() => null);
    const T = TAI || {}, tot = Object.values(T).reduce((x, y) => x + y, 0);
    const mo = (o) => (o / 1048576).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' Mo', E = window.natifContenu ? await window.natifContenu.etat().catch(() => null) : null;
    const v = (n) => (n ? String(n).replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d).*/, '$3/$2/$1 $4 h $5') : '—');
    const auto = localStorage.getItem('gf:majauto') !== '0', wifi = localStorage.getItem('gf:wifi') === '1', hl = navigator.onLine === false;
    return `${tete('Contenu hors ligne', hl ? 'Hors ligne · tout le contenu reste disponible' : 'Tout le guide est intégré à l’appli', '#/profil')}
      <div class="card niv big"><span><small>Contenu intégré</small><b>${TAI ? mo(tot) : '—'}</b></span><small>${E ? `Contenu du ${v(E.actif || E.embarque)}${E.actif ? ' (mis à jour)' : ' (livré avec l’appli)'}` : 'Livré avec l’appli'}</small></div>
      <div class="sec">Sur cet appareil</div>
      <div class="lst">${TAI ? [['book', 'Guides et fiches', T.pages], ['map', 'Carte, repères et données', T.donnees], ['box', 'Photos', T.photos], ['bolt', 'Application (code, polices, icônes)', T.appli]].map(([n, l, o]) => `<div class="card li"><span class="pi">${ic(n)}</span><span style="flex:1"><b>${l}</b><small class="mu">Inclus dans l’appli</small></span><b>${mo(o || 0)}</b></div>`).join('') : '<p class="sub" style="padding:0 var(--g)">Volumes indisponibles.</p>'}</div>
      <div class="sec">Mises à jour du contenu</div>
      <div class="lst"><button class="card li" role="switch" aria-checked="${auto}" data-hmaj style="width:100%;font:inherit;color:inherit;text-align:left"><span class="pi">${ic('bolt')}</span><span style="flex:1"><b>Mises à jour automatiques</b><small class="mu">Pages, données et images seulement</small></span><span class="sw2${auto ? ' on' : ''}"><i></i></span></button>
        <button class="card li" role="switch" aria-checked="${wifi}" data-hwifi style="width:100%;font:inherit;color:inherit;text-align:left"><span class="pi">${ic('city')}</span><span style="flex:1"><b>Wi-Fi uniquement</b><small class="mu">Sinon : petites mises à jour aussi en données mobiles</small></span><span class="sw2${wifi ? ' on' : ''}"><i></i></span></button></div>
      ${window.natifContenu ? `<div class="act2"><button class="btn-p" data-hverif>${ic('next')}Vérifier les mises à jour</button></div><p class="sub" style="padding:0 var(--g)">Dernière vérification : ${E && E.verif ? new Date(E.verif).toLocaleString('fr-FR') : 'jamais'}${E && E.precedent ? ` · version précédente gardée (${v(E.precedent)}) pour revenir en arrière en cas d’échec` : ''}${E && E.echec ? ' · dernière tentative refusée, contenu précédent conservé' : ''}.</p>`
        : '<p class="sub" style="padding:8px var(--g)">Vérification manuelle disponible dans l’appli installée.</p>'}
      <p class="sub" style="padding:12px var(--g);display:flex;gap:6px">${ic('check')}Ta progression, tes favoris et ton garage ne sont jamais touchés par une mise à jour. Les photos font partie du paquet de l’appli : elles ne peuvent pas être retirées séparément.</p>`;
  }
  function brancherHorsLigne() {
    const sw = (sel, k, inv) => { const b = $(sel); b && b.addEventListener('click', () => { const on = localStorage.getItem(k) === (inv ? '0' : '1'); localStorage.setItem(k, on ? (inv ? '1' : '0') : (inv ? '0' : '1')); aller(); }); };
    sw('[data-hmaj]', 'gf:majauto', true); sw('[data-hwifi]', 'gf:wifi', false);
    const b = $('[data-hverif]'); b && b.addEventListener('click', async () => { b.disabled = true; b.textContent = 'Vérification…'; try { const r = await window.natifContenu.verifier(); toast(r && r.echec && r.echec !== r.actif ? 'Téléchargement interrompu : nouvel essai possible plus tard' : 'Vérification terminée'); } catch (e) { toast('Vérification impossible'); } aller(); });
  }
  function parametresHtml() {
    const t = trouves(), f = faites(), H = histoire(), fH = H.filter((m) => f.has(m.id)).length, tot = D.collections.reduce((n, c) => n + c.ids.length, 0), obj = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0);
    const conf = D.armes.filter((w) => w.ok), arm = conf.filter((w) => t.has('possede:arme:' + w.id)).length, gar = [...t].filter((x) => x.startsWith('possede:veh:')).length, lu = D.astuces.filter((a) => lues().has(a.s)).length;
    let co = false; try { co = !!localStorage.getItem('lg:sb-uid'); } catch (e) { /* */ }
    const sp = sansSpoil(), favs = lire('favs', []).length;
    let st = false; try { st = localStorage.getItem('lg:stats-appli') === '1'; } catch (e) { /* */ }
    const P = [['flag', 'Histoire', fH, H.length, '#ff2d87', '#/missions'], ['box', 'Collections', obj, tot, '#9b5cff', '#/collections'], ['gun', 'Armes', arm, conf.length, '#ff5a3c', '#/armes'], ['bulb', 'Astuces', lu, D.astuces.length, '#19e3e3', '#/astuces']];
    const lien = (n, l, s, u, k = '#9b5cff', ext) => `<a class="card li" href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''} style="--k:${k}"><span class="pi">${ic(n)}</span><span><b>${l}</b>${s ? `<small class="mu">${s}</small>` : ''}</span>${ic('chev')}</a>`;
    return `${tete('Paramètres', 'Compte, préférences, assistance', '#/profil')}
      <a class="card hero acct" href="compte/index.html"><span class="pi" style="--k:${co ? '#3ddc84' : '#ff2d87'}">${ic('user')}</span><div style="flex:1;min-width:0"><b>${co ? 'Compte connecté' : 'Sauvegarde ta progression'}</b><div class="sub" style="margin-top:2px">${co ? 'Synchronisation active sur cet appareil' : 'Connecte-toi pour la retrouver partout'}</div></div>${ic('chev')}</a>
      <div class="sec">Préférences de jeu</div>
      <div class="segc" role="radiogroup" aria-label="Ta console" style="margin-bottom:8px">${[['ps5', 'PS5'], ['xbox', 'Xbox']].map(([v, l]) => `<button role="radio" aria-checked="${((lire('prefs', {}) || {}).pf || 'ps5') === v}" data-kpf="${v}">${l}</button>`).join('')}</div>
      <div class="lst">${lien('sort', 'Personnaliser l’accueil', 'Blocs et raccourcis', '#/personnaliser', '#12EBD0')}${lien('box', 'Contenu hors ligne', 'Taille, version, mises à jour', '#/horsligne', '#12EBD0')}${lien('heart', 'Mes favoris', '', '#/favoris', '#12EBD0')}${lien('map', 'Gérer mes repères trouvés', 'Réinitialiser tout ou une catégorie, restaurer', 'carte/index.html?gerer=1', '#12EBD0')}</div>
      <div class="lst" style="margin-top:8px"><button class="card li" data-pspoil aria-pressed="${sp}" style="--k:#9b5cff;text-align:left"><span class="pi">${ic(sp ? 'lock' : 'eye')}</span><span><b>Mode sans spoiler</b><small class="mu">${sp ? 'Activé : missions à venir floutées' : 'Désactivé'}</small></span><span class="sw${sp ? ' on' : ''}"><i></i></span></button><button class="card li" data-pstats aria-pressed="${st}" style="--k:#19e3e3;text-align:left"><span class="pi">${ic('star')}</span><span><b>Statistiques anonymes</b><small class="mu">${st ? 'Activées : une ouverture par jour au plus, sans identifiant' : 'Désactivées (par défaut) : rien n’est envoyé'}</small></span><span class="sw${st ? ' on' : ''}"><i></i></span></button></div>
      <div class="sec">Compte et informations</div>
      <div class="lst">${lien('user', 'Compte et synchronisation', 'Connexion, sauvegarde, suppression du compte', 'compte/index.html', '#3ddc84')}${lien('news', 'Actualités', 'Mises à jour et nouveautés', 'actualites/index.html', '#ff5a3c')}
        ${lien('book', 'À propos et fiabilité', 'Comment les informations sont vérifiées', 'a-propos/index.html', '#19e3e3')}${lien('lock', 'Confidentialité et mentions légales', '', 'mentions-legales/index.html', '#a59cc8')}${lien('mail', 'Signaler un problème ou suggérer une idée', 'Par e-mail à contact@gta6facile.fr', signaler('Paramètres'), '#12EBD0')}${(() => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.getPlatform() === 'ios'; } catch (e) { return false; } })() ? lien('star', 'Évaluer l’application', 'Laisser une note ou un avis sur l’App Store', 'https://apps.apple.com/app/id6848823019?action=write-review', '#ffc53d', 1) : ''}
        ${lien('star', 'Instagram', '@gta6facile', 'https://www.instagram.com/gta6facile/', '#ff2d87', 1)}</div>
      <p class="sub" style="padding:16px var(--g);text-align:center">Application indépendante, non affiliée à Rockstar Games ni Take-Two.</p>`;
  }

  // ---------- recherche ----------
  // ================= refonte mobile (lot A) : accueil, personnalisation, guides, recherche globale, bienvenue =================
  // préférences propres à l'appli (clé gf:*, jamais synchronisées ni écrasées par une mise à jour du contenu)
  const pref = (k, d) => { try { const v = localStorage.getItem('gf:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const prefW = (k, v) => { try { localStorage.setItem('gf:' + k, JSON.stringify(v)); } catch (e) { /* mode privé */ } if (['profil', 'reperes', 'plustard'].includes(k)) try { const m = JSON.parse(localStorage.getItem('gf:ea-maj') || '{}'); m[k] = Date.now(); localStorage.setItem('gf:ea-maj', JSON.stringify(m)); } catch (e) {} };
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ilya = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 2 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
  // « Reprendre » : dernière fiche réellement ouverte (jamais d'activité inventée)
  function noterActivite(ecran, arg) {
    let o = null;
    if (ecran === 'v' && V(arg)) { const v = V(arg); o = { t: v.n, s: 'Fiche véhicule · ' + v.c, i: 'car', img: mini(v) }; }
    else if (ecran === 'a' && A(arg)) { const w = A(arg); o = { t: w.n, s: 'Fiche arme · ' + w.fam, i: 'gun', img: w.ph ? imgA(w) : null }; }
    else if (ecran === 'm') { const m = D.missions.find((x) => x.id === arg); if (m) o = { t: m.n, s: 'Mission', i: 'flag', mis: m.id }; }
    else if (ecran === 'c') { const c = D.collections.find((x) => x.s === arg); if (c) o = { t: c.n, s: 'Collection', i: 'box' }; }
    else if (ecran === 't') { const a = D.astuces.find((x) => x.s === arg); if (a) o = { t: a.c, s: 'Astuce', i: 'bulb' }; }
    if (o) { prefW('reprendre', { ...o, h: location.hash, ts: Date.now() }); noterVu({ h: location.hash, t: o.t, s: o.s, i: o.i }); }
  }
  const RACC = { vehicules: ['car', 'Véhicules', '#/vehicules'], armes: ['gun', 'Armes', '#/armes'], codes: ['key', 'Codes', '#/codes'], secrets: ['eye', 'Secrets', '#/secrets'],
    missions: ['flag', 'Missions', '#/missions'], collections: ['box', 'Collections', '#/collections'], astuces: ['bulb', 'Astuces', '#/astuces'], garage: ['car', 'Mon garage', '#/garage'], garages: ['gar', 'Garages', '#/garages'],
    carte: ['map', 'Carte', 'carte/index.html'], favoris: ['heart', 'Favoris', '#/favoris'], glitchs: ['bolt', 'Glitchs', 'glitchs/index.html'], lieux: ['city', 'Lieux', 'lieux/index.html'] };
  const BLOCS = { reprendre: 'Reprendre', garages: 'Garages et propriétés', astuces: 'Astuces à lire', progression: 'Ma progression', garage: 'Mon garage', favoris: 'Mes favoris', collections: 'Collections', actus: 'Actualités' };
  const DEF = { mode: 'auto', ordre: Object.keys(BLOCS), off: [], racc: ['vehicules', 'armes', 'codes', 'secrets'] };
  function confAccueil() {
    const c = pref('accueil', {}) || {}, ordre = (Array.isArray(c.ordre) ? c.ordre : []).filter((k) => BLOCS[k]);
    Object.keys(BLOCS).forEach((k) => { if (!ordre.includes(k)) ordre.push(k); }); // nouveaux blocs ajoutés à la fin, l'ordre choisi reste intact
    const racc = (Array.isArray(c.racc) ? c.racc : []).filter((k) => RACC[k]).slice(0, 4);
    return { mode: c.mode === 'manuel' ? 'manuel' : 'auto', ordre, off: (Array.isArray(c.off) ? c.off : []).filter((k) => BLOCS[k]), racc: racc.length === 4 ? racc : DEF.racc.slice() };
  }
  const titreSec = (t, u, l = 'Tout voir') => `<div class="x2"><h2>${t}</h2>${u ? `<a href="${u}">${l}${ic('chev')}</a>` : ''}</div>`;
  const ligneFav = (f) => `<a class="card res" href="${f.type === 'vehicule' ? '#/v/' + esc(f.id) : f.type === 'astuce' && D.astuces.some((a) => a.s === f.id) ? '#/t/' + esc(f.id) : f.type === 'code' ? '#/codes' : f.type === 'arme' && A(f.id) ? '#/a/' + esc(f.id) : page(esc(f.u || ''))}"><span class="pi" style="--k:${esc(f.c || '#12EBD0')}">${ic(f.type === 'vehicule' ? 'car' : f.type === 'astuce' ? 'bulb' : f.type === 'code' ? 'key' : f.type === 'arme' ? 'gun' : 'star')}</span><span><b>${esc(f.t)}</b></span>${ic('chev')}</a>`;
  async function blocAccueil(k) {
    const t = trouves();
    if (k === 'reprendre') {
      const r0 = pref('reprendre', null), r = r0 && r0.h ? r0 : { h: '#/missions', t: 'Missions principales', s: 'Voir la prochaine mission', i: 'flag' };
      const h = r.h, ca = h.startsWith('#/t/') && (D.astuces.find((a) => '#/t/' + a.s === h) || {}).cat;
      const nomI = /^#\/m/.test(h) ? 'reprendre-missions' : /^#\/(v\/|vehicules|garage|comparer)/.test(h) ? 'reprendre-vehicules' : /^#\/(a\/|armes|arsenal)/.test(h) ? 'reprendre-armes' : /^#\/(c\/|collections)/.test(h) ? 'reprendre-collections' : ca ? (ILL.has('astuce-' + h.slice(4)) ? 'astuce-' + h.slice(4) : 'astuce-' + ca) : 'reprendre-guide';
      return `<div class="xk">${ic('hist')}Reprendre</div><a class="xrep" href="${esc(r.h)}"><span class="xrep-i">${r.img ? `<img class="ill" src="${esc(r.img)}" alt="" loading="lazy" decoding="async">` : illu(nomI, '', r.i || 'flag')}</span><span class="xrep-t"><b${r.mis && sansSpoil() && !faites().has(r.mis) ? ' class="flou"' : ''}>${esc(r.t)}</b><small>${esc(r.s)}${r.ts ? ' · ' + ilya(r.ts) : ''}</small></span>${ic('chev')}</a>`;
    }
    if (k === 'garages') return D.garages ? garagesTuile('xgar') : '';
    if (k === 'astuces') {
      const L = lues(), nl = D.astuces.filter((a) => !L.has(a.s)), A2 = [nl.find((a) => a.cat === 'argent'), nl.find((a) => a.cat === 'vehicules')].filter(Boolean);
      nl.forEach((a) => { if (A2.length < 2 && !A2.includes(a)) A2.push(a); }); if (!A2.length) return '';
      const photoV = (D.vehicules.find((v) => v.s === 'grotti-cheetah-95' && mini(v)) || {}); // photo réelle du jeu publiée par le site
      return `${titreSec('Astuces à découvrir', '#/astuces')}<div class="xpop">${A2.map((a) => `<a class="xpc" href="#/t/${esc(a.s)}">${illu(aIl(a), a.cat === 'vehicules' && photoV.s ? grande(photoV) || mini(photoV) : '', aIc(a.cat))}<b>${esc(a.c)}</b></a>`).join('')}</div>`;
    }
    if (k === 'progression') {
      const f = faites(), H = histoire(), fH = H.filter((m) => f.has(m.id)).length, tot = D.collections.reduce((n, c) => n + c.ids.length, 0), obj = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0);
      const conf = D.armes.filter((w) => w.ok), arm = conf.filter((w) => t.has('possede:arme:' + w.id)).length;
      const P = [['flag', 'Histoire', fH, H.length, '#/missions'], ['box', 'Collections', obj, tot, '#/collections'], ['gun', 'Armes', arm, conf.length, '#/armes'], ['bulb', 'Astuces lues', lues().size, D.astuces.length, '#/astuces']];
      return `${titreSec(BLOCS.progression, '#/profil')}<div class="xlist">${P.slice(0, 2).map(([n, l, a, b, u]) => `<a href="${u}">${ic(n)}<b>${l}</b><span class="xn">${fr(a)} / ${fr(b)}</span>${ic('chev')}</a>`).join('')}</div>`;
    }
    if (k === 'garage') {
      const G = D.vehicules.filter((v) => t.has('possede:veh:' + v.s)); if (!G.length) return '';
      return `${titreSec(`${BLOCS.garage} · ${G.length}`, '#/garage')}<div class="strip cat7" data-mode="grille">${G.slice(0, 10).map((v) => carteVeh(v)).join('')}</div>`;
    }
    if (k === 'favoris') {
      const F = lire('favs', []); if (!F.length) return '';
      return `${titreSec(`${BLOCS.favoris} · ${F.length}`, '#/favoris')}<div class="lst">${F.slice(0, 4).map(ligneFav).join('')}</div>`;
    }
    if (k === 'collections') {
      const C = D.collections.map((c) => [c, c.ids.filter((x) => aT(t, x)).length]).sort((a, b) => (b[1] > 0) - (a[1] > 0) || b[1] / b[0].ids.length - a[1] / a[0].ids.length).slice(0, 4);
      return `${titreSec(BLOCS.collections, '#/collections')}<div class="lst">${C.map(([c, n]) => `<a class="card prg" href="#/c/${esc(c.s)}"><span class="pi" style="--k:${esc(c.c)}">${ic('box')}</span><span class="prg-t"><b>${esc(c.n)}</b><small>${fr(n)} / ${fr(c.ids.length)} trouvés</small>${barreP(n, c.ids.length)}</span>${ic('chev')}</a>`).join('')}</div>`;
    }
    if (k === 'actus') {
      const N = (await index()).filter((x) => x.g === 'actu').slice(0, 3); if (!N.length) return '';
      return `${titreSec(BLOCS.actus, 'actualites/index.html')}<div class="lst">${N.map((x) => `<a class="card res" href="${page(x.u)}"><span class="pi">${ic('news')}</span><span><b>${esc(x.t)}</b><small>${esc(x.d || '')}</small></span>${ic('chev')}</a>`).join('')}</div>`;
    }
    return '';
  }
  async function accueilHtml() {
    const c = confAccueil(), T = D.totaux;
    let ordre = c.mode === 'manuel' ? c.ordre : DEF.ordre.slice();
    ordre = ordre.filter((k) => !c.off.includes(k));
    const blocs = (await Promise.all(ordre.map(blocAccueil))).join('');
    return `<div class="xv"><header class="xh"><h1 class="xw">GTA <i>6</i> Facile</h1><a class="xib" href="#/favoris" aria-label="Mes favoris">${ic('heart')}</a></header>
      <a class="xs" href="#/recherche">${ic('search')}<span>Rechercher dans le guide</span></a>
      <a class="xmap" href="carte/index.html">${illu('carte-reelle', 'assets/carte-apercu.webp', 'map')}<span class="xmap-t"><b>Carte<br>interactive</b><small>${fr(T.reperes)} repères</small><span class="xbtn">Explorer${ic('ext')}</span></span><small class="xmap-cr">Carte : GTADB, CC BY 4.0</small></a>
      <nav class="xr" aria-label="Raccourcis">${c.racc.map((k) => { const [n, l, u] = RACC[k]; return `<a href="${u}">${ic(n)}<span>${l}</span></a>`; }).join('')}</nav>
      ${blocs}
      <p class="xperso"><a href="#/personnaliser">${ic('sort')}Personnaliser l’accueil</a></p></div>`;
  }
  // écran 22 : personnalisation de l'accueil (l'ordre manuel n'est jamais écrasé par le mode automatique)
  let PERSO = null;
  function persoHtml() {
    const c = PERSO || (PERSO = confAccueil()), man = c.mode === 'manuel';
    return `${tete('Personnaliser', 'Accueil : blocs et raccourcis', '#/')}
      <div class="segc" role="radiogroup" aria-label="Ordre des blocs">${[['auto', 'Automatique'], ['manuel', 'Manuel']].map(([v, l]) => `<button role="radio" aria-checked="${c.mode === v}" data-pmode="${v}">${l}</button>`).join('')}</div>
      <p class="sub" style="padding:8px var(--g) 0">${man ? 'Ton ordre est conservé tel quel. Utilise les flèches pour déplacer un bloc.' : 'Ordre conseillé ; les blocs vides restent masqués. Ton ordre manuel est gardé de côté.'}</p>
      <div class="sec">Blocs de l’accueil</div>
      <ol class="lst perso-l">${(man ? c.ordre : DEF.ordre).map((k, i, L) => `<li class="card li"><span class="pi">${ic('sort')}</span><span style="flex:1"><b>${BLOCS[k]}</b></span>
        ${man ? `<button class="ib" data-pmv="${k}" data-d="-1" aria-label="Monter ${BLOCS[k]}"${i ? '' : ' disabled'}>▲</button><button class="ib" data-pmv="${k}" data-d="1" aria-label="Descendre ${BLOCS[k]}"${i < L.length - 1 ? '' : ' disabled'}>▼</button>` : ''}
        <button class="sw${c.off.includes(k) ? '' : ' on'}" role="switch" aria-checked="${!c.off.includes(k)}" aria-label="Afficher ${BLOCS[k]}" data-pon="${k}"><i></i></button></li>`).join('')}</ol>
      <div class="sec">Raccourcis · ${c.racc.length} / 4</div>
      <div class="chips" style="flex-wrap:wrap">${Object.entries(RACC).map(([k, [n, l]]) => `<button class="chip" aria-pressed="${c.racc.includes(k)}" data-prac="${k}">${ic(n)}${l}${c.racc.includes(k) ? ` · ${c.racc.indexOf(k) + 1}` : ''}</button>`).join('')}</div>
      <div class="act2"><button class="btn-s" data-preset>Réinitialiser</button><button class="btn-p" data-psave${c.racc.length === 4 ? '' : ' disabled'}>Enregistrer</button></div>`;
  }
  function brancherPerso() {
    const z = $('[data-perso]'), maj = () => { z.innerHTML = persoHtml(); brancherPerso(); }, c = PERSO;
    $$('[data-pmode]', z).forEach((b) => b.addEventListener('click', () => { c.mode = b.dataset.pmode; maj(); }));
    $$('[data-pmv]', z).forEach((b) => b.addEventListener('click', () => { const i = c.ordre.indexOf(b.dataset.pmv), j = i + Number(b.dataset.d); [c.ordre[i], c.ordre[j]] = [c.ordre[j], c.ordre[i]]; maj(); $(`[data-pmv="${b.dataset.pmv}"][data-d="${b.dataset.d}"]`)?.focus(); }));
    $$('[data-pon]', z).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.pon; c.off = c.off.includes(k) ? c.off.filter((x) => x !== k) : [...c.off, k]; maj(); }));
    $$('[data-prac]', z).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.prac; if (c.racc.includes(k)) c.racc = c.racc.filter((x) => x !== k); else if (c.racc.length < 4) c.racc.push(k); else { toast('4 raccourcis au maximum'); return; } maj(); }));
    $('[data-preset]', z).addEventListener('click', () => { if (!confirm('Revenir à l’accueil d’origine ? Ton ordre manuel sera remplacé.')) return; PERSO = { ...DEF, ordre: DEF.ordre.slice(), off: [], racc: DEF.racc.slice() }; prefW('accueil', PERSO); toast('Accueil réinitialisé'); maj(); });
    $('[data-psave]', z).addEventListener('click', () => { prefW('accueil', c); PERSO = null; toast('Accueil enregistré'); location.hash = '#/'; });
  }
  // écran 02 : guides (tuiles illustrées, recherche locale, état hors ligne réel)
  // tuile « Garages et propriétés » (accueil, guides) : visuel décoratif du lot de l'appli s'il existe, sinon les vrais chiffres (aucune image de remplacement)
  // raccourci « Garages et propriétés » (accueil, guides), 30/12 : composant de liste existant, sans illustration, dégradé ni anneau
  // (l'ancienne tuile illustrée faisait planter le moteur graphique de l'émulateur Android) ; la rubrique Garages reste complète
  function garagesTuile(cls) {
    const S = gStats(), pl = D.garages.total ? D.garages.total.places : S.capT;
    return `<div class="xlist xgar-l${/xgar-g/.test(cls) ? ' xgar-lg' : ''}"><a href="#/garages">${ic('gar')}<b>Garages et propriétés<small>${S.L.length} garages vérifiés · ${fr(pl)} places · prix et carte</small></b><span class="xn" aria-label="${S.own.length} possédés sur ${S.L.length}">${S.own.length}/${S.L.length}</span>${ic('chev')}</a></div>`;
  }
  function guidesHtml() {
    const t = trouves(), f = faites(), obj = D.collections.reduce((n, c) => n + c.ids.filter((x) => aT(t, x)).length, 0), nb = D.collections.reduce((n, c) => n + c.ids.length, 0);
    const vImg = D.vehicules.find((v) => v.s === 'grotti-cheetah-95' && mini(v)) || D.vehicules.find((v) => v.ok && mini(v)), wImg = D.armes.find((w) => w.ph);
    const T1 = [['Véhicules', `${D.vehicules.length} fiches`, '#/vehicules', vImg ? mini(vImg) : '', 'car'], ['Armes', `${D.armes.length} modèles`, '#/armes', wImg ? imgA(wImg) : '', 'gun'],
      ['Missions', `${f.size} / ${D.missions.length} faites`, '#/missions', '', 'flag'], ['Collections', `${fr(obj)} / ${fr(nb)} trouvés`, '#/collections', '', 'box']];
    const nSec = D.secrets ? D.secrets.sec.reduce((n, z) => n + (z.it || []).length, 0) : 0;
    const L1 = [['key', 'Codes de triche', `${D.codes.length} codes`, '#/codes'], ['bulb', 'Astuces', `${lues().size} / ${D.astuces.length} lues`, '#/astuces'], ['eye', 'Secrets', `${nSec} secrets`, '#/secrets'], ['bolt', 'Glitchs', 'Méthodes vérifiées', 'glitchs/index.html']];
    const L2 = [['map', 'Carte interactive', `${fr(D.totaux.reperes)} repères`, 'carte/index.html'], ['city', 'Lieux', 'Régions, quartiers et adresses', 'lieux/index.html'], ['book', 'Encyclopédie', 'Personnages, marques, garages', 'encyclopedie/index.html'],
      ['news', 'Actualités', 'Mises à jour du jeu', 'actualites/index.html'], ['car', 'Mon garage', `Mes véhicules possédés · ${[...t].filter((x) => x.startsWith('possede:veh:')).length}`, '#/garage'], ['star', 'Tout le guide', 'Dossiers et pages du site', 'guide.html']];
    const hl = navigator.onLine === false;
    const ligne = ([n, l, s, u]) => `<a class="card li" href="${u}" data-gq="${esc(norm(l + ' ' + s))}"><span class="pi">${ic(n)}</span><span style="flex:1"><b>${l}</b><small class="mu">${s}</small></span>${ic('chev')}</a>`;
    const nb2 = { '#/codes': D.codes.length, '#/astuces': D.astuces.length, '#/secrets': nSec };
    const ligne2 = ([n, l, s, u]) => `<a href="${u}" data-gq="${esc(norm(l + ' ' + s))}">${ic(n)}<b>${l}</b>${nb2[u] != null ? `<span class="xn">${fr(nb2[u])}</span>` : ''}${ic('chev')}</a>`;
    const ILX = { 'carte/index.html': ['explorer-carte', 'assets/carte-apercu.webp'], 'lieux/index.html': ['explorer-lieux'], 'encyclopedie/index.html': ['explorer-encyclopedie'], 'actualites/index.html': ['explorer-actualites'], '#/garage': ['explorer-garage', vImg ? mini(vImg) : ''], '#/garages': ['explorer-garages'], 'guide.html': ['explorer-guide'] };
    const ligneI = ([n, l, s, u]) => `<a href="${u}" data-gq="${esc(norm(l + ' ' + s))}"><span class="xth">${illu(ILX[u][0], ILX[u][1], n)}</span><b>${l}</b>${ic('chev')}</a>`;
    const T2 = [['Véhicules', `${fr(D.vehicules.length)} fiches`, '#/vehicules', vImg ? grande(vImg) || mini(vImg) : '', 'car', 'guides-vehicules'], ['Armes', `${D.armes.length} modèles`, '#/armes', wImg ? imgA(wImg) : '', 'gun', 'guides-armes'],
      ['Missions', `${D.missions.length} missions`, '#/missions', '', 'flag', 'guides-missions'], ['Collections', `${fr(nb)} objets`, '#/collections', '', 'box', 'guides-collections']];
    return `<div class="xv"><header class="xh"><h1 class="xt">Guides</h1><span class="xoff" title="Le contenu est intégré à l’appli">${ic('check')}${hl ? 'Hors ligne' : 'Hors ligne'}</span></header>
      <label class="xs">${ic('search')}<input type="search" data-gs placeholder="Rechercher un guide" enterkeyhint="search" autocomplete="off" aria-label="Rechercher un guide"></label>
      ${D.garages ? garagesTuile('xgar xgar-g') : ''}
      <div class="xg4">${T2.map(([l, s, u, im, n, il]) => `<a class="xtile" href="${u}" data-gq="${esc(norm(l))}">${illu(il, im, n)}<b>${l}</b><small>${s}</small></a>`).join('')}</div>
      <div class="x2" data-gh><h2>Aide de jeu</h2></div><div class="xlist">${L1.map(ligne2).join('')}</div>
      <div class="x2" data-gh><h2>Explorer</h2></div><div class="xlist xlist-i">${L2.map(ligneI).join('')}</div>
      <p class="vide-msg" data-gv hidden>Aucune rubrique. Essaie la recherche globale.</p></div>`;
  }
  function brancherGuides() {
    const i = $('[data-gs]'); if (!i) return;
    i.addEventListener('input', () => { const q = norm(i.value).split(' ').filter(Boolean); let n = 0;
      $$('[data-gq]').forEach((e) => { const ok = q.every((w) => e.dataset.gq.includes(w)); e.hidden = !ok; n += ok; });
      $$('[data-gh]').forEach((h) => { h.hidden = !!q.length; }); $('[data-gv]').hidden = n > 0; });
  }
  // écran 23 : recherche globale hors ligne (accents, fautes de frappe, synonymes, historique effaçable, sans spoiler)
  const SYN = {}; // groupes de synonymes, valables dans les deux sens
  ['voiture voitures vehicule auto bagnole caisse', 'moto motos scooter bike', 'bateau bateaux navire yacht', 'avion avions jet', 'helico helicoptere', 'argent dollars cash fric money',
    'arme armes flingue', 'code codes triche cheat', 'secret secrets easter cachette', 'mission missions quete', 'garage garages planque propriete', 'tenue tenues vetement habit', 'carte map plan']
    .forEach((g) => { const L = g.split(' '); L.forEach((w) => { SYN[w] = L.filter((x) => x !== w).join(' '); }); });
  const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); m = Math.min(m, c[j]); } if (m > max) return max + 1; p = c; } return p[b.length]; };
  let CORPUS = null;
  async function corpus() {
    if (CORPUS) return CORPUS;
    const it = await index(), L = [];
    D.vehicules.forEach((v) => L.push({ g: 'vehicule', t: v.n, k: [v.c, v.f, v.m, v.ins, v.t].join(' '), u: '#/v/' + v.s, img: mini(v), fo: v.focus, d: v.c }));
    GL().forEach((g) => L.push({ g: 'garage', t: g.n, k: ['garage propriete', (g.va || []).join(' '), GC[g.t][1], g.z, gZone(g), g.v, g.ed].join(' '), u: '#/g/' + g.id, fo: g.c, d: `${GC[g.t][1]} · ${g.px ? dol(g.px) : 'gratuit'} · ${g.pl ? g.pl + ' place' + (g.pl > 1 ? 's' : '') : ''}` }));
    D.armes.forEach((w) => L.push({ g: 'arme', t: w.n, k: [w.fam, w.en, (w.un || []).map((x) => x.n).join(' ')].join(' '), u: '#/a/' + w.id, img: w.ph ? imgA(w) : null, fo: (w.ach || [])[0]?.c, d: w.fam }));
    D.missions.forEach((m) => L.push({ g: 'mission', t: m.n, k: [m.dn, m.en].join(' '), u: '#/m/' + m.id, d: m.dn || 'Mission', mid: m.id, spP: !!(m.fac || m.k > 1) }));
    D.collections.forEach((c) => L.push({ g: 'collection', t: c.n, k: 'collection objets', u: '#/c/' + c.s, d: `${fr(c.ids.length)} objets` }));
    D.codes.forEach((c) => L.push({ g: 'code', t: c.n, k: [c.en, c.fn, c.e].join(' '), u: '#/codes', d: c.fn || 'Code' }));
    const ast = new Set(D.astuces.map((a) => a.s));
    it.filter((x) => x.g !== 'vehicule' && !/focus=o-garage-/.test(x.u || '')).forEach((x) => { const s = (x.u.match(/^astuces\/([^/]+)\/$/) || [])[1];
      L.push({ g: x.g === 'lieu' ? 'lieu' : 'guide', t: x.t, k: [x.q, x.k].filter(Boolean).join(' '), u: s && ast.has(s) ? '#/t/' + s : page(x.u), d: x.l || x.d || '', fo: x.g === 'lieu' && x.f ? null : null }); });
    L.forEach((x) => { x.nt = norm(x.t); x.nk = norm(x.t + ' ' + x.k + ' ' + x.d); x.tk = [...new Set(x.nk.split(' '))]; });
    return (CORPUS = L);
  }
  const FILTRES_R = [['', 'Tout'], ['vehicule', 'Véhicules'], ['garage', 'Garages'], ['arme', 'Armes'], ['mission', 'Missions'], ['lieu', 'Carte et lieux'], ['guide', 'Guides']];
  const GI = { garage: 'gar', vehicule: 'car', arme: 'gun', mission: 'flag', collection: 'box', code: 'key', lieu: 'pin', guide: 'book' };
  const GN = { vehicule: 'Véhicules', garage: 'Garages et propriétés', arme: 'Armes', mission: 'Missions', collection: 'Collections', code: 'Codes', lieu: 'Carte et lieux', guide: 'Guides et astuces' };
  function chercher(L, brut, filtre) {
    const qn = norm(brut), q = qn.split(' ').filter(Boolean); if (!q.length) return [];
    const alt = q.map((w) => [w, ...(SYN[w] || '').split(' ').filter(Boolean)]);
    // intégration 1-9 (02/01) : l'état « mission à venir » est lu à chaque recherche (progression, compte et synchronisation pris en
    // compte aussitôt) ; le corpus mis en cache ne contient plus que des données fixes. Avant, il figeait la progression du chargement.
    const sp = sansSpoil(), fa = sp ? faites() : null, R2 = [];
    for (const x of L) {
      if (filtre && (filtre === 'guide' ? !['guide', 'collection', 'code'].includes(x.g) : x.g !== filtre)) continue;
      let s = 0, flou = 0;
      if (x.nt === qn) s = 1000; else if (x.nt.startsWith(qn)) s = 600; else if (x.nt.includes(qn)) s = 400;
      else { let ok = true; for (const a of alt) { if (a.some((w) => x.nk.includes(w))) continue; const w = a[0];
          if (w.length >= 4 && x.tk.some((t) => lev(w, t.slice(0, w.length + 1), w.length >= 8 ? 2 : 1) <= (w.length >= 8 ? 2 : 1))) { flou = 1; continue; } ok = false; break; }
        if (!ok) continue; s = 200 - flou * 80 + (q.every((w) => x.nt.includes(w)) ? 100 : 0); }
      if (sp && x.spP && !fa.has(x.mid) && s < 1000) continue; // sans spoiler : une mission à venir n'apparaît que si son nom exact est saisi
      R2.push([s, x]);
    }
    return R2.sort((a, b) => b[0] - a[0] || a[1].t.localeCompare(b[1].t, 'fr')).map((r) => ({ ...r[1], s: r[0] }));
  }
  let RQF = '';
  async function brancherRecherche(racine) {
    const inp = $('[data-rq]', racine), out = $('[data-rr]', racine), fl = $('[data-rf]', racine), L = await corpus();
    const hist = () => pref('hist', []) || [], garder = (v) => { v = v.trim(); if (v.length < 2) return; prefW('hist', [v, ...hist().filter((x) => norm(x) !== norm(v))].slice(0, 10)); };
    const carteM = (x) => `carte/index.html?focus=${encodeURIComponent(x.fo)}`;
    const ligne = (x) => `<div class="res res2"><a href="${esc(x.u)}" data-go><span class="pi">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ic(GI[x.g])}</span><span><b>${esc(x.t)}</b><small>${esc(x.d || '')}</small></span></a>${x.fo ? `<a class="ib sm" href="${carteM(x)}" aria-label="${esc(x.t)} sur la carte" data-go>${ic('pin')}</a>` : ''}</div>`;
    const rendu = () => {
      sessionStorage.setItem('ui:rq', inp.value);
      fl.innerHTML = FILTRES_R.map(([v, l]) => `<button class="chip" aria-pressed="${RQF === v}" data-f="${v}">${l}</button>`).join('');
      $$('[data-f]', fl).forEach((b) => b.addEventListener('click', () => { RQF = b.dataset.f; rendu(); }));
      if (!norm(inp.value)) {
        const H = hist();
        out.innerHTML = (H.length ? `<div class="sec">Recherches récentes<button class="lnk" data-hclr>Tout effacer</button></div><div class="lst">${H.map((h) => `<div class="card li"><button class="hq" data-x="${esc(h)}">${ic('search')}<span>${esc(h)}</span></button><button class="ib sm" data-hdel="${esc(h)}" aria-label="Effacer ${esc(h)}">${ic('x')}</button></div>`).join('')}</div>` : '')
          + `<div class="sec">Idées de recherche</div><div class="chips" style="flex-wrap:wrap">${['argent', 'voiture rare', 'flamants', 'coffre', 'garage', 'tenue', 'trophée'].map((x) => `<button class="chip" data-x="${x}">${x}</button>`).join('')}</div>`;
        $$('[data-x]', out).forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.x; rendu(); }));
        $$('[data-hdel]', out).forEach((b) => b.addEventListener('click', () => { prefW('hist', hist().filter((x) => x !== b.dataset.hdel)); rendu(); }));
        const c = $('[data-hclr]', out); c && c.addEventListener('click', () => { prefW('hist', []); toast('Historique effacé'); rendu(); });
        return;
      }
      const R2 = chercher(L, inp.value, RQF);
      if (!R2.length) { out.innerHTML = '<p class="vide-msg">Aucun résultat. Vérifie l’orthographe ou essaie un autre mot.</p>'; return; }
      const top = R2[0].s >= 1000 || (R2[0].s >= 400 && !(R2[1] && R2[1].s >= R2[0].s)) ? R2[0] : null, reste = top ? R2.slice(1) : R2, grp = {};
      reste.forEach((x) => { (grp[x.g] = grp[x.g] || []).push(x); });
      out.innerHTML = `<p class="sub" style="padding:4px var(--g)">${R2.length} résultat${R2.length > 1 ? 's' : ''}</p>`
        + (top ? `<div class="card top-r">${top.img ? `<img src="${esc(top.img)}" alt="">` : `<span class="pi">${ic(GI[top.g])}</span>`}<div><small>${esc(GN[top.g])}</small><b>${esc(top.t)}</b><small class="mu">${esc(top.d || '')}</small></div>
          <div class="act2"><a class="btn-p" href="${esc(top.u)}" data-go>Voir la fiche</a>${top.fo ? `<a class="btn-s" href="${carteM(top)}" data-go>${ic('pin')}Sur la carte</a>` : ''}</div></div>` : '')
        + Object.keys(GN).filter((g) => grp[g]).map((g) => `<div class="sec">${GN[g]} · ${grp[g].length}</div><div class="lst">${grp[g].slice(0, RQF ? 60 : 8).map(ligne).join('')}</div>${!RQF && grp[g].length > 8 ? `<button class="lnk more" data-plus="${g}">Voir les ${grp[g].length} résultats</button>` : ''}`).join('');
      $$('[data-plus]', out).forEach((b) => b.addEventListener('click', () => { RQF = b.dataset.plus === 'collection' || b.dataset.plus === 'code' ? 'guide' : b.dataset.plus; rendu(); window.scrollTo(0, 0); }));
      $$('[data-go]', out).forEach((a) => a.addEventListener('click', (e) => { e.stopPropagation(); garder(inp.value); }));
    };
    let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(rendu, 120); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { garder(inp.value); inp.blur(); } });
    rendu(); setTimeout(() => inp.focus(), 60);
  }
  // écrans 25 et 33 : bienvenue (facultatif, une seule fois) et ouverture animée (démarrage à froid uniquement)
  function bienvenue() {
    if (localStorage.getItem('gf:bienvenue')) return;
    const existant = ['lg:favs', 'lg:missions', 'lg:done', 'lg:carte-trouves', 'lg:prefs', 'lg:sb-uid'].some((k) => localStorage.getItem(k));
    if (existant) { localStorage.setItem('gf:bienvenue', 'existant'); return; } // utilisateur existant : ses préférences restent intactes
    const st = { pf: 'ps5', sp: true }, d = document.createElement('div');
    d.className = 'bv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'bv-t');
    const rendu = () => { d.innerHTML = `<div class="xbv"><div class="xbv-h">${illu('bienvenue-hero', '', 'city')}<div class="xbv-top"><span class="xw xw-s">GTA <i>6</i> Facile</span><button class="xbv-p" data-bskip>Passer</button></div></div>
      <div class="xbv-c"><h1 class="xt" id="bv-t">Bienvenue à Leonida</h1><p class="xbv-s">Ton guide de fan non officiel pour GTA 6.</p>
      <h2 class="xt2">Sur quelle console joues-tu ?</h2>
      <div class="xpf" role="radiogroup" aria-label="Ta console">${[['ps5', 'PS5', 'manette-ps5'], ['xbox', 'Xbox', 'manette-xbox']].map(([v, l, il]) => `<button role="radio" aria-checked="${st.pf === v}" data-bpf="${v}">${illu(il, '', 'pad')}<b>${l}</b>${st.pf === v ? `<i class="xok">${ic('check')}</i>` : ''}</button>`).join('')}</div>
      <button class="xsp" role="switch" aria-checked="${st.sp}" data-bsp><span class="xsp-i">${ic('eyeoff')}</span><span class="xsp-t"><b>Mode anti-spoiler</b><small>Masque les missions à venir et les secrets à découvrir.</small></span><span class="xsw"><i></i></span></button>
      <button class="xgo" data-bgo>Commencer${ic('next')}</button><p class="xbv-n">Aucun compte requis</p><a class="xbv-l" href="compte/index.html" data-bco>Se connecter</a></div></div>`;
      $$('[data-bpf]', d).forEach((b) => b.addEventListener('click', () => { st.pf = b.dataset.bpf; rendu(); $(`[data-bpf="${st.pf}"]`, d).focus(); }));
      $('[data-bsp]', d).addEventListener('click', () => { st.sp = !st.sp; rendu(); $('[data-bsp]', d).focus(); });
      const fin = () => { const P = lire('prefs', {}) || {}; P.pf = st.pf; if (st.sp) P.spoil = 'off'; ecrire('prefs', P); localStorage.setItem('gf:bienvenue', new Date().toISOString().slice(0, 10)); d.remove(); aller(); };
      $('[data-bgo]', d).addEventListener('click', fin); $('[data-bco]', d).addEventListener('click', fin); $('[data-bskip]', d).addEventListener('click', fin);
    };
    rendu(); if (!ILL.size) charger().then(() => { if (d.isConnected && ILL.size) { rendu(); const t = $('#bv-t', d); if (t) { t.tabIndex = -1; t.focus(); } } }).catch(() => {}); // illustrations connues après chargement
    document.body.append(d); setTimeout(() => { const t = $('#bv-t', d); if (t) { t.tabIndex = -1; t.focus(); } }, 50);
  }
  function ouverture() {
    try { if (sessionStorage.getItem('gf:ouv')) return; sessionStorage.setItem('gf:ouv', '1'); } catch (e) { return; }
    if (reduit()) return; // mouvement réduit : aucune animation
    const o = document.createElement('div'); o.className = 'ouv'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<canvas></canvas><img src="assets/logo-gf.webp" alt=""><b>GTA 6 FACILE</b><i></i>';
    document.body.append(o);
    const c = $('canvas', o), x = c.getContext('2d'), W = c.width = innerWidth * Math.min(2, devicePixelRatio || 1), H = c.height = innerHeight * Math.min(2, devicePixelRatio || 1), h0 = H * 0.69;
    let seed = 323; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, box = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const g = x.createLinearGradient(0, 0, 0, H); [['#040810', 0], ['#092031', .33], ['#164357', .55], ['#de795a', .68], ['#061e2b', .69], ['#030811', 1]].forEach(([k, p]) => g.addColorStop(p, k)); box(0, 0, W, H, g);
    for (let i = 0; i < 90; i++) box(rnd() * W, rnd() * h0 * .7, 2, 2, '#bdeeff55');
    const u = W / 852; for (let k = 0; k < 2; k++) for (let a = -10; a < W;) { const w = (18 + rnd() * 53) * u, hh = (40 + rnd() ** 2 * (k ? 170 : 205)) * u; box(a, h0 - hh, w, hh, k ? '#06111c' : '#132839');
      for (let j = 6 * u; j < w - 4 * u; j += 8 * u) for (let l = 10 * u; l < hh; l += 12 * u) if (rnd() > .66) box(a + j, h0 - hh + l, 4 * u, 5 * u, rnd() > .5 ? '#ffd69d99' : '#8de6ed88'); a += w + u; }
    box(0, h0, W, 3 * u, '#ecb284');
    for (let i = 0; i < 1400; i++) { const y = rnd() ** 2 * (H - h0), a = rnd() * W; x.globalAlpha = (1 - y / (H - h0)) * rnd() * .6; box(a, h0 + 4 + y, (3 + rnd() * 28) * u, (1 + rnd() * 2) * u, Math.cos(a * .047) > .1 ? '#23dacc' : '#ffb178'); }
    const fin = () => { o.classList.add('fin'); setTimeout(() => o.remove(), 320); };
    o.addEventListener('pointerdown', fin); setTimeout(fin, 1250); // aucun délai imposé : toucher l'écran passe l'animation
  }

  // ================= lot C : comparateur (06) et arsenal (28) =================
  // comparateur : statistiques du jeu une par une, prix d'immatriculation ; aucun indice global inventé
  const CMP = { a: '', b: '', pick: '', q: '' };
  const STV = ['Vitesse', 'Accélération', 'Tenue de route', 'Tout-terrain', 'Solidité'];
  function comparerHtml() {
    if (CMP.j == null) CMP.j = 0;
    const va = V(CMP.a), vb = V(CMP.b), u = (x, y) => `#/comparer/${[x, y].filter(Boolean).join(',')}`;
    const slot = (v, k) => v ? `<div class="card cmp-s"><div class="ph">${mini(v) ? `<img src="${mini(v)}" alt="" loading="lazy">` : ic('car')}</div><small>${esc(v.f || v.c)}</small><b>${esc(v.m || v.n)}</b>${v.vr ? '<span class="bdg vrp">Visuel représentatif</span>' : ''}<button class="btn-s" data-cpick="${k}">${ic('sort')}Changer</button></div>`
      : `<button class="card cmp-s vide" data-cpick="${k}">${ic('plus')}<b>Choisir un véhicule</b></button>`;
    let corps = '';
    if (va && vb) {
      const px = va.px && vb.px ? `<div class="sec">Prix d’immatriculation</div><div class="card cmp-r">${[va, vb].map((v) => `<div><b class="cmp-v">${fr(v.px)} $</b><div class="bar"><i style="width:${v.px / Math.max(va.px, vb.px) * 100}%"></i></div></div>`).join('')}</div>
        <p class="sub cmp-n">${va.px === vb.px ? 'Même prix.' : `${esc((va.px < vb.px ? va : vb).m || (va.px < vb.px ? va : vb).n)} coûte ${fr(Math.abs(va.px - vb.px))} $ de moins.`}</p>` : `<p class="sub cmp-n">Prix connu pour ${[va, vb].filter((v) => v.px).length} des 2 véhicules : pas de comparaison.</p>`;
      const lignes = STV.map((l, i) => [l, va.st ? va.st[i] : null, vb.st ? vb.st[i] : null]).filter(([, x, y]) => x != null && y != null);
      const st = lignes.length ? `<div class="sec">Statistiques du jeu · sur 10</div><div class="card cmp-t">${lignes.map(([l, x, y]) => `<div class="cmp-l"><b class="${x > y ? 'plus' : ''}">${String(x).replace('.', ',')}</b><span>${l}<i><em style="width:${x * 10}%"></em></i><i><em style="width:${y * 10}%"></em></i></span><b class="${y > x ? 'plus' : ''}">${String(y).replace('.', ',')}</b></div>`).join('')}</div>
        <p class="sub cmp-n">Comparaison statistique par statistique. Aucun indice global n’est calculé.</p>` : '<p class="sub cmp-n">Statistiques du jeu non disponibles pour les deux véhicules.</p>';
      const jauge = (v) => { const x = v.st[CMP.j], a = Math.PI * 1.5 * 34; return `<div class="jg"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" pathLength="${a}" style="stroke-dasharray:${a} 999" class="jg-f"/><circle cx="40" cy="40" r="34" pathLength="${a}" style="stroke-dasharray:${a * x / 10} 999" class="jg-v"/></svg><b>${String(x).replace('.', ',')}<small>/10</small></b><span>${esc(v.m || v.n)}</span></div>`; };
      const jg = va.st && vb.st ? `<div class="sec">${esc(STV[CMP.j])} · sur 10</div><div class="chips jg-c">${STV.map((l, i) => `<button class="chip" data-cj="${i}" aria-pressed="${CMP.j === i}">${l}</button>`).join('')}</div><div class="card jgs">${jauge(va)}${jauge(vb)}</div>` : '';
      corps = px + jg + st + `<div class="sec">Mon garage</div><div class="act2">${[va, vb].map((v) => `<button class="${possede(v.s) ? 'btn-s' : 'btn-p'}" data-cgar="${v.s}" aria-pressed="${possede(v.s)}">${possede(v.s) ? ic('check') + 'Dans mon garage' : ic('plus') + esc(v.m || v.n)}</button>`).join('')}</div>`;
    }
    const pick = CMP.pick ? (() => { const q = norm(CMP.q).split(' ').filter(Boolean), autre = CMP.pick === 'a' ? CMP.b : CMP.a;
      const L = D.vehicules.filter((v) => v.s !== autre && (!q.length || q.every((w) => norm([v.n, v.c, v.ins].join(' ')).includes(w)))).sort((x, y) => tierV(x) - tierV(y)).slice(0, 40);
      return `<div class="sec">Choisir le véhicule ${CMP.pick === 'a' ? '1' : '2'}</div><label class="srch">${ic('search')}<input type="search" data-cq placeholder="Marque ou modèle" value="${esc(CMP.q)}" autocomplete="off" aria-label="Chercher un véhicule à comparer"></label>
        <div class="lst">${L.map((v) => `<a class="card prg" href="${CMP.pick === 'a' ? u(v.s, CMP.b) : u(CMP.a, v.s)}"><span class="pi">${mini(v) ? `<img src="${mini(v)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px">` : ic('car')}</span><span class="prg-t"><b>${esc(v.n)}</b><small>${esc(v.c)}${v.px ? ' · ' + fr(v.px) + ' $' : ''}</small></span>${ic('chev')}</a>`).join('')}</div>`; })() : '';
    return `${tete('Comparateur', 'Deux véhicules, données du jeu', '#/vehicules')}<div class="cmp">${slot(va, 'a')}${slot(vb, 'b')}</div>${pick || corps}`;
  }
  function brancherComparer() {
    const z = $('[data-cmp]'); if (!z) return; const maj = (f) => { z.innerHTML = comparerHtml(); brancherComparer(); if (f) { const i = $('[data-cq]', z); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
    $$('[data-cpick]', z).forEach((b) => b.addEventListener('click', () => { CMP.pick = b.dataset.cpick; CMP.q = ''; maj(true); }));
    $$('[data-cj]', z).forEach((b) => b.addEventListener('click', () => { CMP.j = Number(b.dataset.cj); maj(); }));
    const i = $('[data-cq]', z); let t; i && i.addEventListener('input', () => { CMP.q = i.value; clearTimeout(t); t = setTimeout(() => maj(true), 150); });
    $$('[data-cgar]', z).forEach((b) => b.addEventListener('click', () => { const on = basculerGarage(b.dataset.cgar); toast(on ? 'Ajouté à ton garage' : 'Retiré de ton garage'); maj(); }));
  }
  // arsenal : armes obtenues et versions uniques trouvées (même liste synchronisée que la carte : possede:arme:…)
  const AR = { f: '' };
  function arsenalHtml() {
    const t = trouves(), conf = D.armes.filter((w) => w.ok), obt = conf.filter((w) => t.has('possede:arme:' + w.id));
    const V2 = D.armes.flatMap((w) => (w.un || []).filter((x) => x.id).map((x) => ({ ...x, w }))), vt = V2.filter((x) => t.has('possede:arme:' + x.id));
    const L = (AR.f === 'obt' ? obt : AR.f === 'non' ? conf.filter((w) => !t.has('possede:arme:' + w.id)) : conf).slice().sort((a, b) => !a.ph - !b.ph);
    const reste = V2.filter((x) => !t.has('possede:arme:' + x.id)), sp = sansSpoil();
    return `${tete('Mon arsenal', 'Armes obtenues et versions uniques', '#/armes')}
      <div class="gstat"><div class="card"><small>Armes confirmées obtenues</small><b>${obt.length} / ${conf.length}</b></div><div class="card"><small>Versions uniques suivies</small><b>${vt.length} / ${V2.length}</b></div></div>
      <p class="sub" style="padding:2px var(--g) 0">${conf.length} armes confirmées sur ${D.armes.length} modèles ; ${V2.length} versions uniques avec une fiche à cocher sur ${D.armes.reduce((n, w) => n + (w.un ? w.un.length : 0), 0) + D.armesInfo.uniques.length} recensées.</p>
      <div class="chips" role="group" aria-label="Filtrer">${[['', 'Toutes'], ['obt', 'Obtenues'], ['non', 'À obtenir']].map(([k, l]) => `<button class="chip" data-arf="${k}" aria-pressed="${AR.f === k}">${l}</button>`).join('')}</div>
      <div class="sec">Mes armes · ${L.length}<a href="#/armes">Catalogue</a></div>
      ${L.length ? `<div class="cat7" data-mode="grille"><div class="grid">${L.map((w) => carteArme(w)).join('')}</div></div>` : '<p class="vide-msg">Aucune arme dans cette liste.</p>'}
      <div class="sec">Versions uniques à trouver · ${reste.length}</div>
      <div class="lst">${reste.slice(0, 60).map((x) => `<div class="card li ars-v">${x.ph ? `<img class="pi" src="${esc(x.ph)}" alt="" loading="lazy" style="object-fit:contain;background:#0b0e13">` : `<span class="pi">${ic('star')}</span>`}<span><b${sp && ['histoire', 'annexe'].includes(x.t) ? ' class="flou" tabindex="0"' : ''}>${esc(x.n)}</b><small class="mu">${esc(x.w.n)}</small></span>${x.c ? `<a class="ib sm" href="carte/index.html?focus=${encodeURIComponent(x.c)}" aria-label="${esc(x.n)} sur la carte">${ic('pin')}</a>` : ''}<button class="ib sm" data-arv="${esc(x.id)}" aria-label="Marquer ${esc(x.n)} comme trouvée">${ic('check')}</button></div>`).join('')}</div>
      ${vt.length ? `<div class="sec">Trouvées · ${vt.length}</div><div class="lst">${vt.map((x) => `<div class="card li ars-v"><span class="pi">${ic('check')}</span><span><b>${esc(x.n)}</b><small class="mu">${esc(x.w.n)}</small></span><button class="ib sm on" data-arv="${esc(x.id)}" aria-label="Remettre ${esc(x.n)} à trouver">${ic('x')}</button></div>`).join('')}</div>` : ''}`;
  }
  function brancherArsenal() {
    const z = $('[data-ars]'); if (!z) return; const maj = () => { const p = window.scrollY; z.innerHTML = arsenalHtml(); brancherArsenal(); window.scrollTo(0, p); };
    $$('[data-arf]', z).forEach((b) => b.addEventListener('click', () => { AR.f = b.dataset.arf; maj(); }));
    $$('[data-arv]', z).forEach((b) => b.addEventListener('click', () => { const k = 'possede:arme:' + b.dataset.arv, s2 = trouves(); s2.has(k) ? s2.delete(k) : s2.add(k); ecrire('carte-trouves', [...s2]); toast(s2.has(k) ? 'Version trouvée' : 'Version à trouver'); maj(); }));
    $$('.flou', z).forEach((e) => e.addEventListener('click', () => e.classList.remove('flou')));
  }

  // ---------- routeur ----------
  let ZC = null; // secteurs de la collection affichée
  let dernier = '', dernierE = '', dernierH = '', navNeuve = false, parOnglet = false, remise = false;
  // mémoire de navigation (session) : position de défilement et sections dépliées de chaque écran, états des filtres,
  // conservés aussi quand on revient d'une page du site ou de la carte (rechargement de cette page)
  const sesL = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const sesW = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  const POS = sesL('ui:pos', {}), OUV = sesL('ui:ouv', {});
  const ETATS = { 'ui:missions': MG, 'ui:colf': COLF, 'ui:cg': CG, 'ui:secrets': SG, 'ui:favoris': FV, 'ui:arsenal': AR, 'ui:gtri': GTRI };
  Object.entries(ETATS).forEach(([k, o]) => { if (k !== 'ui:missions') Object.assign(o, sesL(k, {})); });
  const garderEtats = () => { Object.entries(ETATS).forEach(([k, o]) => sesW(k, o)); sesW('ui:pos', POS); sesW('ui:ouv', OUV); };
  const cleDet = (d) => { const su = d.querySelector('summary'); return ((su && (su.querySelector('b') || su)) || d).textContent.trim().slice(0, 80); }; // sans les compteurs, qui changent
  const noterOuv = () => { if (!dernierH) return; OUV[dernierH] = $$('details', app).filter((d) => d.open).map(cleDet); };
  addEventListener('pagehide', () => { if (dernierH) { POS[dernierH] = window.scrollY; noterOuv(); } garderEtats(); });
  // filtres en rangée : un groupe court (5 filtres au plus) tient toujours en entier sur l'écran ; un groupe long défile,
  // avec un fondu au bord pour signaler la suite (jamais de filtre coupé net sans indication)
  function ajusterFiltres() {
    $$('.chips', app).forEach((c) => { c.classList.remove('ajuste', 'deb', 'debg');
      if (c.scrollWidth <= c.clientWidth + 1) return;
      if (c.children.length <= 5) { c.classList.add('ajuste'); if (c.scrollWidth <= c.clientWidth + 1 && [...c.children].every((x) => x.scrollWidth <= x.clientWidth + 1)) return; c.classList.remove('ajuste'); }
      const maj = () => { c.classList.toggle('deb', c.scrollLeft + c.clientWidth < c.scrollWidth - 4); c.classList.toggle('debg', c.scrollLeft > 4); };
      maj(); if (!c._deb) { c._deb = 1; c.addEventListener('scroll', maj, { passive: true }); } });
  }
  addEventListener('resize', () => { clearTimeout(ajusterFiltres.t); ajusterFiltres.t = setTimeout(ajusterFiltres, 150); });
  new MutationObserver(() => { clearTimeout(ajusterFiltres.m); ajusterFiltres.m = setTimeout(ajusterFiltres, 60); }).observe(app, { childList: true, subtree: true }); // écrans reconstruits après coup (recherche, filtres)
  // en-tête compact (longues listes et fiches) : flèche et titre restent accessibles une fois le grand titre défilé
  let obsT = null;
  function enTeteCompact() {
    let m = $('.ut-mini'); if (obsT) { obsT.disconnect(); obsT = null; }
    const ut = app.querySelector('.ut'), h1 = ut && (ut.querySelector('h1') || app.querySelector('h1')), ret = ut && ut.querySelector('[aria-label="Retour"]');
    if (!ut || !h1 || !ret || (large() && $('.md'))) { if (m) m.classList.remove('on'); return; }
    if (!m) { m = document.createElement('div'); m.className = 'ut-mini'; m.setAttribute('aria-hidden', 'true'); document.body.append(m); }
    m.innerHTML = `<a class="ib" href="${ret.getAttribute('href')}" aria-label="Retour" tabindex="-1">${ic('back')}</a><b>${esc(h1.textContent.trim())}</b>`;
    m.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); ret.click(); });
    m.classList.remove('on'); obsT = new IntersectionObserver(([x]) => { const on = !x.isIntersecting && x.boundingClientRect.top < 0; m.classList.toggle('on', on); m.setAttribute('aria-hidden', String(!on)); }); obsT.observe(h1);
  }
  // retour : la vraie provenance. Chaque entrée de l'historique créée par l'appli est numérotée (sid propre à la session) ;
  // la flèche revient à l'écran précédent (même s'il s'agit d'une page du site ou de la carte), sinon à l'écran parent.
  const SID = sesL('ui:sid', '') || (() => { const v = Math.random().toString(36).slice(2); sesW('ui:sid', v); return v; })();
  let NI = sesL('ui:ni', -1); // -1 : session neuve, le premier écran ouvert est la racine de l'historique (pas de « précédent »)
  const PARENT = { garages: '#/vehicules', gcomp: '#/garages', vehicules: '#/guides', armes: '#/guides', missions: '#/guides', collections: '#/guides', codes: '#/guides', astuces: '#/guides', secrets: '#/guides' };
  const peutRevenir = () => { const st = history.state; return !!(st && st.gf === SID && st.i > 0); };
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a) { navNeuve = !a.hasAttribute('data-tab'); parOnglet = a.hasAttribute('data-tab'); } }, true); // lien suivi : haut de page ; onglet ou retour : position gardée
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('#app a[aria-label="Retour"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    if (peutRevenir()) { e.preventDefault(); navNeuve = false; parOnglet = false; history.back(); }
    else navNeuve = false; // pas d'écran précédent dans cette session (lien direct, appli rouverte) : écran parent, position gardée
  });
  async function aller() {
    await charger();
    if (dernierH && !remise) { POS[dernierH] = window.scrollY; noterOuv(); }
    const st0 = history.state, dejaVue = !!(st0 && st0.gf === SID); // entrée déjà numérotée : retour ou avance dans l'historique
    if (dejaVue) NI = st0.i; else { NI = parOnglet ? 0 : NI + 1; try { history.replaceState({ gf: SID, i: NI }, ''); } catch (e) { /* */ } }
    sesW('ui:ni', NI); parOnglet = false; garderEtats();
    const h = location.hash.replace(/^#\/?/, ''); const [nom, arg] = h.split('/');
    const ecran = R[nom || 'accueil'] ? (nom || 'accueil') : 'accueil';
    const html = await R[ecran](arg ? decodeURIComponent(arg) : undefined);
    const garderListe = ['v', 'a', 'm', 'c', 't'].includes(ecran) && large() && dernierE === ecran && $('.md .liste');
    const pos = garderListe ? $('.md .liste').scrollTop : 0;
    app.innerHTML = html + (['v', 'a', 'm', 't', 'c', 'g'].includes(ecran) ? `<a class="lien-fiche sig" href="${signaler((document.querySelector('#app h1') || {}).textContent || ecran)}">${ic('mail')}Signaler une erreur sur cette fiche</a>` : ''); barre(ecran);
    const sg = app.querySelector('.sig'); if (sg) { const h = app.querySelector('h1'); sg.href = signaler((h && h.textContent.trim()) || ecran); }
    { const ut = app.querySelector('.ut'); if (ut && PARENT[ecran] && !ut.querySelector('[aria-label="Retour"]')) ut.insertAdjacentHTML('afterbegin', `<a class="ib" href="${PARENT[ecran]}" aria-label="Retour">${ic('back')}</a>`); }
    enTeteCompact();
    ajusterFiltres();
    if (!navNeuve && OUV[location.hash]) { const o = OUV[location.hash]; $$('details', app).forEach((d) => { d.open = o.includes(cleDet(d)); }); }
    const lg = garderListe && $('.md .liste'); if (lg) lg.scrollTop = pos; else { const cible = navNeuve || location.hash === dernierH ? (location.hash === dernierH ? POS[location.hash] || 0 : 0) : POS[location.hash] || 0; window.scrollTo(0, cible);
      // retour : la liste se construit par étapes ; on réessaie jusqu'à retrouver la position (1,5 s au plus, abandon au premier geste)
      if (cible > 0 && Math.abs(scrollY - cible) > 2) { const t0 = performance.now(), h = location.hash; let stop = false; const geste = () => { stop = true; }; addEventListener('touchstart', geste, { once: true, passive: true }); addEventListener('wheel', geste, { once: true, passive: true });
        const re = () => { if (stop || location.hash !== h || performance.now() - t0 > 1500) return; window.scrollTo(0, cible); if (Math.abs(scrollY - cible) > 2) requestAnimationFrame(re); }; requestAnimationFrame(re); } }
    navNeuve = false; try { sessionStorage.setItem('gf:tab:' + ongletDe(ecran), location.hash || '#/'); } catch (e) { /* */ }
    if (!remise) noterActivite(ecran, arg);
    if (ecran === 'personnaliser') brancherPerso();
    if (ecran === 'comparer') brancherComparer();
    if (ecran === 'collections') $$('[data-colf]').forEach((b) => b.addEventListener('click', () => { COLF.f = b.dataset.colf; aller(); }));
    if (ecran === 'collections') { const t = $('[data-colt]'); t && t.addEventListener('change', () => { COLF.t = t.value; aller(); }); }
    if (ecran === 'codes') $$('[data-kpf]').forEach((b) => b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.pf = b.dataset.kpf; ecrire('prefs', P); aller(); }));
    if (ecran === 'arsenal') brancherArsenal();
    if (ecran === 'guides') brancherGuides();
    if (ecran === 'vehicules' || (ecran === 'v' && large() && $('.md'))) brancherGalerie(ecran === 'v' ? $('.md') : $('[data-gal]'), arg);
    if (ecran === 'v' && V(arg)) {
      const v = V(arg); sections(v, app);
      $('[data-garage]', app).addEventListener('click', (e) => { const on = basculerGarage(v.s); const b = e.currentTarget; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Dans mon garage' : 'Mon garage'; toast(on ? 'Ajouté à ton garage' : 'Retiré de ton garage'); });
      document.title = v.n + ' · GTA 6 Facile';
    } else document.title = 'GTA 6 Facile';
    if (ecran === 'armes' || (ecran === 'a' && large() && $('.md'))) brancherArmes(ecran === 'a' ? $('.md') : $('[data-arm]'), arg);
    if (ecran === 'a' && A(arg)) {
      const w = A(arg); document.title = w.n + ' · GTA 6 Facile';
      brancherFavs(app);
      $('[data-obt]', app).addEventListener('click', (e) => { const on = basculerArme(w.id); const b = e.currentTarget; b.setAttribute('aria-pressed', on); b.classList.toggle('p', on); $('span', b).textContent = on ? 'Obtenue' : 'Je l’ai'; toast(on ? 'Arme obtenue' : 'Arme retirée'); });
    }
    if (ecran === 'missions' || (ecran === 'm' && large() && $('.md'))) brancherMissions(ecran === 'm' ? $('.md') : $('[data-mis]'), arg);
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
        const cz = $('[data-cz]', z); cz && cz.addEventListener('change', () => { CG.z = Number(cz.value); maj(); });
        let tq; const iq = $('[data-cq]', z); iq && iq.addEventListener('input', () => { CG.q = iq.value; clearTimeout(tq); tq = setTimeout(() => { maj(); const i = $('[data-cq]', z); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); });
        const bv = $('[data-cvue]', z); bv && bv.addEventListener('click', () => { CG.v = CG.v === 'album' ? '' : 'album'; maj(); });
      };
      brancherC();
    }
    if (ecran === 'codes') brancherCodes($('[data-cod]'));
    if (ecran === 'astuces' || (ecran === 't' && large() && $('.md'))) brancherAstuces(ecran === 't' ? $('.md') : $('[data-ast]'), arg);
    if (ecran === 't') {
      const a = D.astuces.find((x) => x.s === arg);
      if (a) {
        document.title = a.c + ' · GTA 6 Facile';
        const Ep = pref('etapes', {}) || {}, reprise = Ep[a.s] != null && PAS.s !== a.s; if (reprise) { PAS.s = a.s; PAS.i = Ep[a.s]; }
        majFicheAstuce = () => { const z = $('.ftA'); if (!z) return; z.innerHTML = ficheAstuce(a); brancherFA(); };
        const brancherFA = () => { brancherFavs($('.ftA')); const bp = $('.ftA [data-tpl]'); bp && bp.addEventListener('click', () => { const on = basculerPlusTard({ h: '#/t/' + a.s, t: a.c, s: 'Astuce', i: 'bulb' }); toast(on ? 'Ajoutée à « Plus tard »' : 'Retirée de « Plus tard »'); majFicheAstuce(); }); const b = $('.ftA [data-tlu]'); b && b.addEventListener('click', () => { const on = basculerLue(a.s); toast(on ? 'Astuce marquée comme lue' : 'Astuce marquée à lire'); majFicheAstuce(); const l = $('.md .liste'); if (l) { const p = l.scrollTop; l.innerHTML = astucesHtml(a.s); brancherAstuces($('.md'), a.s); l.scrollTop = p; } }); };
        if (reprise) majFicheAstuce(); else brancherFA(); // tutoriel en cours : reprise à la même étape (retour de la carte, réouverture)
      }
    }
    if (ecran === 'secrets') brancherSecrets($('[data-sec]'));
    if (ecran === 'favoris') brancherFavoris();
    if (ecran === 'monprofil') brancherMonProfil();
    if (ecran === 'historique' || ecran === 'plustard' || ecran === 'reperes') {
      $$('[data-ldel]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.lk, L = pref(k, []) || [], i = Number(b.dataset.ldel), [o] = L.splice(i, 1); prefW(k, L); aller(); toastAnnuler('Retiré', () => { const M = pref(k, []) || []; M.splice(i, 0, o); prefW(k, M); aller(); }); }));
      const tt = $('[data-ltout]'); tt && tt.addEventListener('click', () => { if (confirm('Tout effacer ?')) { prefW(tt.dataset.ltout, []); aller(); } });
    }
    if (ecran === 'garage') {
      $$('[data-gtri]').forEach((b) => b.addEventListener('click', () => { GTRI.t = b.dataset.gtri; aller(); }));
      const sv = $('[data-gved]'); sv && sv.addEventListener('change', () => { prefW('vedette', sv.value); aller(); });
      const br = $('[data-gret]'); br && br.addEventListener('click', () => { const s = br.dataset.gret, t0 = [...trouves()]; basculerGarage(s); aller();
        toastAnnuler('Retiré du garage', () => { ecrire('carte-trouves', t0); aller(); }); });
    }
    if (ecran === 'horsligne') brancherHorsLigne();
    if (ecran === 'garages' || (ecran === 'g' && large() && $('.md'))) brancherGarages($('[data-gar2]'));
    if (ecran === 'g' && D.garages && GG(arg)) brancherFicheGarage(GG(arg), ecran === 'g' && large() ? $('.md .fiche') : app);
    if (ecran === 'gcomp') brancherGComp();
    if (ecran === 'parametres') {
      $$('[data-kpf]').forEach((x) => x.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.pf = x.dataset.kpf; ecrire('prefs', P); aller(); }));
      const bs = $('[data-pstats]'); bs && bs.addEventListener('click', () => { let on = false; try { on = localStorage.getItem('lg:stats-appli') === '1'; if (on) localStorage.removeItem('lg:stats-appli'); else { localStorage.setItem('lg:stats-appli', '1'); localStorage.removeItem('lg:sans-mesure'); } } catch (e) { /* stockage bloqué : rien n'est envoyé */ } toast(on ? 'Statistiques désactivées' : 'Statistiques activées'); aller(); });
      const b = $('[data-pspoil]'); b.addEventListener('click', () => { const P = lire('prefs', {}) || {}; P.spoil = P.spoil === 'off' ? '' : 'off'; ecrire('prefs', P); toast(P.spoil ? 'Mode sans spoiler activé' : 'Mode sans spoiler désactivé'); aller(); });
    }
    dernier = ecran + (arg || ''); dernierE = ecran; dernierH = location.hash;
  }
  ouverture(); bienvenue();
  addEventListener('hashchange', aller);
  // intégration 1-9 (02/01, accessibilité anti-spoiler) : un élément flouté (.flou) n'expose jamais son texte aux lecteurs d'écran
  // tant qu'il n'est pas révélé. Élément actif (lien, bouton, élément focalisable) : libellé générique ; autre : texte masqué de
  // l'arbre d'accessibilité et remplacé par un libellé générique. Révélé (classe retirée) : le vrai texte est rendu aussitôt.
  { const lib = (e) => { const m = e.closest('a[href^="#/m/"]') || /^#\/(m|missions)\b/.test(location.hash) ? 'Mission masquée' : /^#\/(secrets|s)\b/.test(location.hash) || e.closest('.sx') ? 'Secret masqué' : 'Contenu masqué';
      return `${m} (mode sans spoiler). Touche pour l’afficher.`; };
    const actif = (e) => e.matches('a[href], button, [tabindex]');
    const voiler = (e) => { if (e.dataset.voile) return; e.dataset.voile = '1';
      if (actif(e)) { if (!e.matches('a[href], button') && !e.getAttribute('role')) { e.setAttribute('role', 'button'); e.dataset.voileR = '1'; [...e.children].forEach((x) => { if (!x.hasAttribute('aria-hidden')) { x.setAttribute('aria-hidden', 'true'); x.dataset.voileE = '1'; } }); } e.dataset.voileL = e.getAttribute('aria-label') || ''; e.setAttribute('aria-label', lib(e)); return; }
      e.setAttribute('aria-hidden', 'true'); const l = document.createElement('span'); l.className = 'vh-sr'; l.dataset.voileLab = ''; l.textContent = lib(e); e.after(l); };
    const lever = (e) => { if (!e.dataset.voile) return; delete e.dataset.voile;
      if (e.dataset.voileR) { e.removeAttribute('role'); delete e.dataset.voileR; e.querySelectorAll(':scope > [data-voile-e]').forEach((x) => { x.removeAttribute('aria-hidden'); delete x.dataset.voileE; }); }
      if (e.dataset.voileL !== undefined) { if (e.dataset.voileL) e.setAttribute('aria-label', e.dataset.voileL); else e.removeAttribute('aria-label'); delete e.dataset.voileL; return; }
      e.removeAttribute('aria-hidden'); const l = e.nextElementSibling; if (l && l.dataset.voileLab !== undefined) l.remove(); };
    // flou réellement appliqué : classe .flou, sauf l'en-tête d'un secret déplié (ui.css : .sx[open] summary .flou n'est plus flouté)
    const voile = (e) => e.classList.contains('flou') && !(e.closest('summary') && e.closest('.sx') && e.closest('details') && e.closest('details').open);
    const maj = (e) => (voile(e) ? voiler(e) : lever(e));
    const passe = (r) => { if (r.matches && r.matches('.flou, [data-voile]')) maj(r); r.querySelectorAll('.flou, [data-voile]').forEach(maj); };
    const mo = new MutationObserver((L) => { for (const x of L) { if (x.type === 'attributes') { if (x.attributeName === 'open') passe(x.target); else maj(x.target); } else x.addedNodes.forEach((n) => { if (n.nodeType === 1) passe(n); }); } });
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'open'] }); passe(document.body); }
  // intégration 1-9 (02/01, rotation) : la disposition liste + fiche (.md) n'existe qu'à partir de 900 px. Quand la rotation
  // franchit ce seuil (956 × 440 ↔ 440 × 956), la fiche ouverte est redessinée dans la disposition du nouvel écran, à la même
  // position de défilement, filtres conservés (état de l'écran inchangé), sans nouvelle entrée d'historique ni d'activité.
  { const mq = matchMedia('(min-width: 900px)'); let tR = 0, tRes = 0, yStable = 0;
    // position de lecture juste avant la rotation (le navigateur peut ramener le défilement pendant le changement de taille)
    addEventListener('scroll', () => { if (performance.now() - tRes > 400) yStable = scrollY; }, { passive: true });
    addEventListener('resize', () => { tRes = performance.now(); }, { passive: true });
    const bascule = () => { clearTimeout(tR); tR = setTimeout(() => { const [e, arg] = location.hash.replace(/^#\/?/, '').split('/'); if (!arg || !['v', 'a', 'm', 'c', 't', 'g'].includes(e)) return;
      if (!!$('.md') === mq.matches) return; remise = true; navNeuve = false; POS[location.hash] = yStable; dernierH = location.hash; Promise.resolve(aller()).finally(() => { remise = false; }); }, 60); };
    if (mq.addEventListener) mq.addEventListener('change', bascule); else if (mq.addListener) mq.addListener(bascule); }
  document.addEventListener('lg:remote', () => { if (!location.hash.startsWith('#/recherche')) aller(); }); // synchronisation du compte : affichage à jour
  aller();
})();
