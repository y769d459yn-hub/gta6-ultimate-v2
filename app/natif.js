/* GTA 6 Facile, couche appli (ajoutée seulement dans l'application mobile, jamais sur le site).
   Chargée en tête de chaque page, avant les scripts du site.
   Phase 1 : liens de dossier, bouton retour Android, barre d'état, écran de démarrage.
   Phase 2 : partage natif, hors connexion, connexion Google (Apple prête), liens profonds.
   Phase 3 : détail du 100 % dans le Profil, choix des notifications.
   Mises à jour à distance : pages, données et images du site (jamais de code), vérifiées, avec retour arrière.
   Elles passent par le module natif « Contenu » (android/…/ContenuPlugin.java, ios/App/App/ContenuPlugin.swift). */
(() => {
  'use strict';
  const C = window.Capacitor;
  const SITE = 'https://gta6facile.fr';
  const SCHEMA = 'fr.gta6facile.app';
  const RETOUR_AUTH = SCHEMA + '://auth';
  const ROOT = location.origin + '/';
  const html = document.documentElement;
  html.classList.add('est-appli');

  // chemin de la page (une version téléchargée est servie à la même adresse que le contenu livré)
  const CHEMIN = location.pathname === '/' ? '/index.html' : location.pathname;
  // pages retirées du site depuis la sortie de l'appli (ex. glitch corrigé), relevées à la dernière mise à jour : renvoi vers la rubrique
  const RETIREES = (() => { try { return new Set(JSON.parse(localStorage.getItem('natif.retires') || '[]')); } catch (e) { return new Set(); } })();
  const rubrique = (c) => c.replace(/[^/]+\/index\.html$/, '') + 'index.html';
  if (RETIREES.has(CHEMIN)) { const c = rubrique(CHEMIN); location.replace(c === CHEMIN ? '/index.html' : c); return; }

  // ---------- styles propres à l'appli ----------
  const st = document.createElement('style');
  st.textContent = '[data-install-zone],[data-install-ios]{display:none!important}'
    + '.natif-reseau{position:fixed;left:0;right:0;top:0;z-index:9999;padding:calc(env(safe-area-inset-top) + 6px) 14px 6px;'
    + 'background:#2a1240;color:#ffd23f;font:600 13px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 2px 10px #0008}'
    + '.natif-reseau[hidden]{display:none}'
    // bord à bord (iPhone, Android 15+) : l'en-tête et ce qui se place dessous descendent sous la barre d'état.
    // Android avec une WebView ancienne : Capacitor décale déjà la vue, et --sat vaut 0.
    + 'html.est-appli{--sat:env(safe-area-inset-top,0px);scroll-padding-top:calc(var(--top-h) + var(--sat) + 12px)}'
    + 'html.est-appli .top{height:calc(var(--top-h) + var(--sat));padding-top:var(--sat)}'
    + 'html.est-appli .map-page{top:calc(var(--top-h) + var(--sat))}'
    + 'html.est-appli .atp{top:calc(var(--top-h,60px) + var(--sat))}'
    + 'html.est-appli .atp-snack{top:calc(var(--top-h,60px) + 10px + var(--sat))}'
    + 'html.est-appli .v2 .h-hero{margin-top:calc((var(--top-h) + var(--sat)) * -1);padding-top:calc(var(--top-h) + var(--sat) + 14px)}'
    + 'html.est-appli .hx-banner:not(.hx-banner--img){padding-top:calc(var(--top-h,64px) + 6px + var(--sat))}'
    + 'html.est-appli .drawer-in{padding-top:calc(16px + var(--sat))}'
    + 'html.est-appli .skip{top:calc(8px + var(--sat))}'
    // batterie : les animations décoratives sans fin s'arrêtent après deux tours (les repères de la carte restent animés)
    + 'html.est-appli .ic[data-anim],html.est-appli .tile-ico .ic,html.est-appli .palm,html.est-appli .fiche-ico .ic,html.est-appli .veh-hero .ic,'
    + 'html.est-appli .empty .ic,html.est-appli .h-dot,html.est-appli .h-floor-grid,html.est-appli .h-caret,html.est-appli .hm-dot::after,'
    + 'html.est-appli .veh-svg,html.est-appli .map-banner i,html.est-appli .ht::before{animation-iteration-count:2!important}'
    // fluidité : pas de flou en temps réel sous les éléments fixes ni sur chaque carte (fonds presque opaques à la place)
    + 'html.est-appli .tabbar{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(12,9,20,.96)}'
    + 'html.est-appli .top:not(.v2 .top),html.est-appli .v2 .top.is-scrolled{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(8,6,14,.95)}'
    + 'html.est-appli .v2 .card--v .veh-type{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(8,7,14,.78)}'
    // longues listes : les rubriques hors de l'écran ne sont pas dessinées (chargement et défilement plus légers)
    + 'html.est-appli .vgrp,html.est-appli .mis-list{content-visibility:auto;contain-intrinsic-size:auto 900px}';
  document.head.appendChild(st);

  // ---------- illustrations originales (appli fabriquée sans images Rockstar) ----------
  // aucune image ne vient du site : une page mise à jour qui viserait une image HD du site est bloquée,
  // puis remplacée par la version locale (déjà remplacée) grâce au secours ci-dessous
  if (window.NATIF_IMAGES === 'originales') {
    const csp = document.createElement('meta');
    csp.httpEquiv = 'Content-Security-Policy';
    csp.content = "img-src 'self' data: blob: https://*.googleusercontent.com https://*.supabase.co";
    document.head.prepend(csp);
    // page mise à jour depuis le site : on retire aussi la mention de l'image d'origine
    document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.veh-credit').forEach((c) => { if (/Rockstar/i.test(c.textContent)) c.textContent = 'Illustration : GTA 6 Facile'; }));
  }

  // ---------- batterie : la boucle de secours de ScrollTrigger (60 fois par seconde, même au repos) passe à 1 fois par seconde ----------
  {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => (f && f.name === '_rafBugFix' ? setTimeout(() => raf(f), 1000) : raf(f));
  }

  // ---------- liens internes : « dossier/ » → « dossier/index.html » ----------
  const versPage = (p) => (/\.[a-z0-9]+$/i.test(p) ? p : p.replace(/\/?$/, '/index.html'));
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    let cible = versPage(u.pathname);
    if (RETIREES.has(cible)) cible = rubrique(cible);
    if (cible !== u.pathname) { e.preventDefault(); location.href = cible + u.search + u.hash; }
  }, true);

  // ---------- images HD absentes (hors connexion) → version locale ----------
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.natifSecours) return;
    const m = (img.currentSrc || img.src || '').match(/^https:\/\/gta6facile\.fr\/(catalogue|photos)-hd\/([a-z0-9-]+\.webp)/i);
    if (!m) return;
    img.dataset.natifSecours = '1';
    img.removeAttribute('srcset');
    img.src = `${ROOT}${m[1]}/${m[2]}`;
  }, true);

  // ---------- adresse publique d'une page (pour partager / copier) ----------
  const lienPublic = (v) => {
    try {
      const u = new URL(v || location.href, location.href);
      if (u.origin !== location.origin) return u.href;
      return SITE + u.pathname.replace(/index\.html$/, '') + u.search + u.hash;
    } catch (e) { return v; }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    const ecrire = navigator.clipboard.writeText.bind(navigator.clipboard);
    try { navigator.clipboard.writeText = (t) => ecrire(typeof t === 'string' && t.startsWith(location.origin) ? lienPublic(t) : t); } catch (e) {}
  }

  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const plateforme = C.getPlatform();
  html.classList.add('est-' + plateforme);

  // ---------- partage natif ----------
  if (P.Share) {
    const partager = (d = {}) => P.Share.share({ title: d.title || document.title, text: d.text, url: d.url ? lienPublic(d.url) : undefined, dialogTitle: 'Partager' })
      .catch((err) => { throw new DOMException(String(err && err.message || err), 'AbortError'); });
    try { Object.defineProperty(navigator, 'share', { configurable: true, value: partager }); } catch (e) {}
    try { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true }); } catch (e) {}
  }

  // ---------- mises à jour à distance : CONTENU SEULEMENT ----------
  // Paquet publié avec le site (https://gta6facile.fr/appli/contenu/manifeste.json) : pages, données, images.
  // Chaque version est un dossier complet préparé par le module natif « Contenu » (copie du contenu livré,
  // ou de la version précédente sans place en plus), où seuls les fichiers changés sont remplacés.
  // L'appli est ensuite servie depuis ce dossier, au démarrage suivant (mécanisme officiel de Capacitor).
  // Contrôles : HTTPS, types de fichiers autorisés, taille, empreinte sha256, JSON lisible, et pour chaque page
  // aucun code nouveau (natifVerif). Le code de l'appli (scripts, styles) n'est jamais téléchargé : si celui du
  // site a changé, seules les données et les images sont prises. Retour automatique à la version précédente.
  const DISTANT = SITE + '/';
  const FORMAT = 2, MAX_FICHIER = 8e6, MAX_TOTAL = 120e6, MAX_SANS_WIFI = 5e6, INTERVALLE = 3600e3, ABSENCE = 15 * 60e3;
  const EST_PAGE = /^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/, EST_DONNEE = /^data\/[a-z0-9-]+\.json$/;
  const EST_IMAGE = /^(?!assets\/)(?:[a-z0-9-]+\/)+[a-z0-9._-]+\.(?:webp|png|jpe?g|avif)$/;
  const CT = P.Contenu, PREF = P.Preferences;
  let ESSAI = false; try { ESSAI = localStorage.getItem('natif.essai') === '1'; } catch (e) {} // essais automatiques (CI)
  const prefLire = async (k) => { try { const { value } = await PREF.get({ key: k }); return value ? JSON.parse(value) : null; } catch (e) { return null; } };
  const prefEcrire = (k, v) => PREF.set({ key: k, value: JSON.stringify(v) }).catch(() => {});
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const shaTexte = async (t) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const nomV = (v) => 'v' + v;
  let etat = { actif: null, precedent: null, essai: null, verif: 0 };
  let embarque = { version: 0, fichiers: {} };
  let natif = { servi: 'paquet', retenu: 'paquet', versions: [] };

  const lireNatif = async () => { try { natif = await CT.etat(); } catch (e) {} };
  // efface les dossiers qui ne servent ni à la version active, ni à la précédente, ni à l'affichage en cours
  async function nettoyer() {
    await lireNatif();
    const garder = new Set([natif.servi, natif.retenu]);
    for (const v of [etat.actif, etat.precedent]) if (v) garder.add(nomV(v.version));
    for (const n of natif.versions || []) if (!garder.has(n)) await CT.supprimer({ version: n }).catch(() => {});
  }
  async function retourArriere(raison) {
    const mauvais = etat.actif;
    const cible = etat.precedent && (natif.versions || []).includes(nomV(etat.precedent.version)) ? etat.precedent : null;
    etat.actif = cible; etat.precedent = null; etat.essai = null;
    etat.dernierEchec = { version: mauvais && mauvais.version, raison, le: Date.now(), definitif: true }; // version défectueuse : jamais retentée
    await prefEcrire('contenu.etat', etat);
    await CT.activer({ version: cible ? nomV(cible.version) : 'paquet', maintenant: true }).catch(() => {});
  }

  const pret = (CT && PREF) ? (async () => {
    try { embarque = await (await fetch(ROOT + 'assets/contenu-manifeste.json')).json(); } catch (e) {}
    if (ESSAI) { // essai CI : l'appli se croit ancienne, et 3 fichiers sont considérés comme changés en ligne
      embarque.version = 0;
      const pris = Object.keys(embarque.fichiers || {});
      for (const t of [/^a-propos\/index\.html$/, /^data\/carte-accueil\.json$/, /^catalogue\/.+\.webp$/]) { const k = pris.find((r) => t.test(r)); if (k) delete embarque.fichiers[k]; }
    }
    etat = Object.assign(etat, await prefLire('contenu.etat'));
    await lireNatif();
    const vide = () => { etat.actif = null; etat.precedent = null; etat.essai = null; try { localStorage.removeItem('natif.retires'); } catch (e) {} };
    if (etat.actif && (etat.actif.mode !== 'dossier' || etat.actif.format !== FORMAT || etat.actif.version <= embarque.version)) {
      // nouvelle version de l'appli (store) au contenu plus récent, ou ancien format : on repart du contenu livré
      vide(); await CT.activer({ version: 'paquet' }).catch(() => {}); await prefEcrire('contenu.etat', etat); nettoyer();
    } else if (etat.actif && natif.retenu !== nomV(etat.actif.version)) {
      vide(); await prefEcrire('contenu.etat', etat); nettoyer(); // choix effacé par le système (nouvelle version de l'appli)
    }
    let nouveauDemarrage = false;
    try { nouveauDemarrage = !sessionStorage.getItem('natif.demarre'); sessionStorage.setItem('natif.demarre', '1'); } catch (e) {}
    if (nouveauDemarrage && etat.essai && natif.servi === nomV(etat.essai.version)) {
      etat.essai.demarrages = (etat.essai.demarrages || 0) + 1;
      if (etat.essai.demarrages > 2) await retourArriere('non confirmée'); else await prefEcrire('contenu.etat', etat);
    }
  })() : Promise.resolve();

  // la page s'est affichée sans erreur avec la nouvelle version : elle devient « dernière version fonctionnelle »
  let erreurs = 0;
  window.addEventListener('error', (e) => { if (!(e.target && e.target !== window)) erreurs++; });
  window.addEventListener('load', () => setTimeout(async () => {
    await pret;
    if (etat.essai && natif.servi === nomV(etat.essai.version) && !erreurs) { etat.essai = null; await prefEcrire('contenu.etat', etat); nettoyer(); }
  }, 4000));

  function valider(m) {
    if (!m || m.format !== FORMAT || !Number.isInteger(m.version) || !/^\d{14}$/.test(String(m.version)) || !(m.appMin <= FORMAT) || typeof m.code !== 'string' || !m.fichiers || typeof m.fichiers !== 'object') return false;
    for (const [rel, f] of Object.entries(m.fichiers)) {
      if (!(EST_PAGE.test(rel) || EST_DONNEE.test(rel) || EST_IMAGE.test(rel))) return false;
      if (!f || !/^[0-9a-f]{64}$/.test(f.sha256) || !Number.isInteger(f.taille) || f.taille < 0 || f.taille > MAX_FICHIER) return false;
      if (f.src !== undefined && !(EST_PAGE.test(rel) && f.src === 'appli/contenu/pages/' + rel)) return false;
      if (EST_PAGE.test(rel) && f.src === undefined) return false;
    }
    return true;
  }
  // empreinte du fichier actuellement en place (version téléchargée, sinon contenu livré)
  const courant = (rel) => (etat.actif && etat.actif.fichiers[rel]) || (embarque.fichiers[rel] || {}).sha256;
  // pages et données : vérifiées ici puis écrites par le module natif ; images : téléchargées et vérifiées par le module natif
  async function prendre(version, rel, f, regles) {
    if (EST_IMAGE.test(rel)) return CT.telecharger({ version, chemin: rel, sha256: f.sha256, taille: f.taille });
    for (const cache of ['default', 'no-store']) { // un fichier encore en cache peut être l'ancien : second essai sans cache
      const rep = await fetch(DISTANT + (f.src || rel), { cache });
      if (!rep.ok) throw new Error('téléchargement ' + rel);
      const octets = await rep.arrayBuffer();
      if (octets.byteLength !== f.taille || hex(await crypto.subtle.digest('SHA-256', octets)) !== f.sha256) continue;
      const texte = new TextDecoder().decode(octets);
      if (EST_DONNEE.test(rel)) JSON.parse(texte);
      if (EST_PAGE.test(rel)) {
        const pb = await window.natifVerif.verifierPage(texte, '/' + rel, regles, shaTexte);
        if (pb.length) throw new Error('page refusée ' + rel + ' : ' + pb[0]);
      }
      return CT.ecrire({ version, chemin: rel, texte });
    }
    throw new Error('empreinte ' + rel);
  }
  let enCours = false;
  async function chercherMiseAJour(force) {
    if (enCours || !CT || !PREF || !window.natifVerif || !crypto.subtle) return; enCours = true;
    try {
      await pret;
      if (!force && (Date.now() - (etat.verif || 0) < INTERVALLE || localStorage.getItem('gf:majauto') === '0')) return; // mises à jour automatiques désactivables (Paramètres)
      const reseau = P.Network ? await P.Network.getStatus() : { connected: true, connectionType: 'unknown' };
      if (!reseau.connected) return;
      const r = await fetch(DISTANT + 'appli/contenu/manifeste.json', { cache: 'no-store' });
      if (!r.ok) return;
      const m = await r.json();
      if (!valider(m) || m.version <= Math.max(embarque.version || 0, etat.actif ? etat.actif.version : 0)) { etat.verif = Date.now(); await prefEcrire('contenu.etat', etat); return; }
      // échec de téléchargement (coupure, fichier altéré) : nouvel essai de la même version après INTERVALLE, 3 essais au plus ;
      // version défectueuse au démarrage (retour arrière) : jamais retentée
      const ech = etat.dernierEchec;
      // vérification manuelle (Paramètres) : nouvel essai immédiat, même après 3 échecs ; la version défectueuse reste écartée
      if (ech && ech.version === m.version && (ech.definitif || (!force && ((ech.essais || 1) >= 3 || Date.now() - (ech.le || 0) < INTERVALLE)))) return;
      const memeCode = m.code === embarque.code;
      // appli fabriquée avec des illustrations originales : les images d'origine Rockstar ne sont jamais téléchargées
      const exclus = embarque.exclus ? new RegExp(embarque.exclus) : null;
      const aPrendre = Object.entries(m.fichiers).filter(([rel, f]) => rel !== 'index.html' && (memeCode || !EST_PAGE.test(rel)) && !(exclus && exclus.test(rel)) && f.sha256 !== courant(rel));
      const total = aPrendre.reduce((s, [, f]) => s + f.taille, 0);
      if (total > MAX_TOTAL) return;
      if ((total > MAX_SANS_WIFI || localStorage.getItem('gf:wifi') === '1') && reseau.connectionType !== 'wifi' && !ESSAI) return; // grosse mise à jour, ou préférence « Wi-Fi uniquement » : en Wi-Fi seulement
      etat.verif = Date.now(); await prefEcrire('contenu.etat', etat);
      // pages livrées avec l'appli mais absentes du nouveau paquet : retirées du site (ex. glitch corrigé)
      try { localStorage.setItem('natif.retires', JSON.stringify(Object.keys(embarque.fichiers || {}).filter((rel) => EST_PAGE.test(rel) && !m.fichiers[rel]).map((rel) => '/' + rel))); } catch (e) {}
      if (!aPrendre.length) return;
      const regles = await (await fetch(ROOT + 'assets/contenu-regles.json')).json();
      await lireNatif();
      const version = nomV(m.version);
      const base = etat.actif && natif.versions.includes(nomV(etat.actif.version)) ? nomV(etat.actif.version) : 'paquet';
      await CT.preparer({ version, depuis: base });
      const file = aPrendre.slice();
      let arret = false;
      const ouvrier = async () => {
        while (file.length && !arret) { const [rel, f] = file.shift(); await prendre(version, rel, f, regles); }
      };
      const fins = await Promise.allSettled([1, 2, 3, 4].map(() => ouvrier().catch((err) => { arret = true; throw err; })));
      const rate = fins.find((x) => x.status === 'rejected');
      if (rate) {
        const err = rate.reason;
        etat.dernierEchec = { version: m.version, raison: String((err && err.message) || err).slice(0, 160), le: Date.now(), essais: ech && ech.version === m.version && !ech.definitif ? (ech.essais || 1) + 1 : 1 };
        await prefEcrire('contenu.etat', etat);
        await CT.supprimer({ version }).catch(() => {});
        return;
      }
      // empreintes des fichiers qui diffèrent du contenu livré
      const fichiers = Object.assign({}, etat.actif ? etat.actif.fichiers : {});
      for (const [rel, f] of aPrendre) fichiers[rel] = f.sha256;
      for (const rel of Object.keys(fichiers)) if (embarque.fichiers[rel] && embarque.fichiers[rel].sha256 === fichiers[rel]) delete fichiers[rel];
      etat.precedent = etat.actif;
      etat.actif = { mode: 'dossier', format: FORMAT, version: m.version, fichiers };
      etat.essai = { version: m.version, demarrages: 0 };
      await prefEcrire('contenu.etat', etat);
      await CT.activer({ version }); // servie au prochain démarrage de l'appli
      await lireNatif();
    } catch (e) {
      /* réseau coupé ou paquet illisible : on garde le contenu actuel */
    } finally { enCours = false; }
  }
  // état du contenu pour l'écran « Contenu hors ligne » de l'interface (lecture seule + vérification manuelle)
  window.natifContenu = { etat: async () => { await pret; return { embarque: embarque.version || 0, actif: etat.actif ? etat.actif.version : null, precedent: etat.precedent ? etat.precedent.version : null, verif: etat.verif || 0, echec: etat.dernierEchec ? etat.dernierEchec.version : null }; },
    verifier: async () => { await chercherMiseAJour(true); return window.natifContenu.etat(); } };
  if (ESSAI) window.natifEssaiMaj = async () => { await chercherMiseAJour(true); return { etat, natif }; };

  // retour dans l'appli après une longue absence : la version téléchargée est appliquée tout de suite
  let quitte = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) quitte = Date.now(); });
  async function auRetour() {
    const absence = quitte ? Date.now() - quitte : 0;
    await pret; await lireNatif();
    if (absence > ABSENCE && etat.actif && natif.retenu === nomV(etat.actif.version) && natif.servi !== natif.retenu) {
      await CT.activer({ version: natif.retenu, maintenant: true }).catch(() => {});
      return;
    }
    chercherMiseAJour();
  }

  window.addEventListener('load', () => setTimeout(chercherMiseAJour, 3000));

  // ---------- connexion : Google (et Apple plus tard) dans le navigateur du système ----------
  let clientAuth = null;
  async function echangerCode(code) {
    if (!clientAuth) { sessionStorage.setItem('natif.code', code); location.href = ROOT + 'compte/index.html'; return; }
    const { error } = await clientAuth.auth.exchangeCodeForSession(code);
    if (error) alert('Connexion impossible : ' + (error.message || 'réessaie dans un instant.'));
  }
  function brancherAuth(c) {
    clientAuth = c;
    const so = c.auth.signInWithOAuth.bind(c.auth);
    c.auth.signInWithOAuth = async (args = {}) => {
      const r = await so(Object.assign({}, args, { options: Object.assign({}, args.options, { redirectTo: RETOUR_AUTH, skipBrowserRedirect: true }) }));
      if (r.error || !r.data || !r.data.url) return r;
      if (P.Browser) await P.Browser.open({ url: r.data.url, presentationStyle: 'popover' }); else location.href = r.data.url;
      return r;
    };
    const attente = sessionStorage.getItem('natif.code');
    if (attente) { sessionStorage.removeItem('natif.code'); setTimeout(() => echangerCode(attente), 0); }
    if (plateforme === 'ios' && P.AppleConnexion) ajouterApple(c); // obligatoire sur l'App Store (règle 4.8)
    proteger(c);
  }
  function envelopper(lib) {
    if (!lib || typeof lib.createClient !== 'function' || lib.__natif) return lib;
    const w = Object.assign({}, lib);
    w.__natif = true;
    w.createClient = (url, cle, opts = {}) => {
      const o = Object.assign({}, opts, { auth: Object.assign({}, opts.auth, { flowType: 'pkce', detectSessionInUrl: false }) });
      const c = lib.createClient(url, cle, o);
      try { brancherAuth(c); } catch (e) {}
      return c;
    };
    return w;
  }
  let libSb = window.supabase ? envelopper(window.supabase) : undefined;
  try { Object.defineProperty(window, 'supabase', { configurable: true, get: () => libSb, set: (v) => { libSb = envelopper(v); } }); } catch (e) {}
  // « Se connecter avec Apple » (iPhone) : fenêtre native d'Apple, puis session Supabase à partir du jeton Apple
  const FONCTION_APPLE = 'https://shpzxvdubrqkastpvcgz.supabase.co/functions/v1/apple'; // révocation à la suppression du compte
  const CLE_PUBLIQUE_APPLE = 'sb_publishable_F8BtniSVSlVktxL32CzckQ_Lz4j7GcW'; // clé publique du projet (déjà présente dans le site), attendue par la passerelle Supabase
  const aleatoire = () => hex(crypto.getRandomValues(new Uint8Array(32)));
  // réponse de la fonction Apple ; ok vaut true seulement si la fonction le confirme explicitement
  async function appelApple(c, action, extra) {
    try {
      const { data } = await c.auth.getSession(); const s = data && data.session;
      if (!s) return { ok: false, etape: 'session', erreur: 'non connecté' };
      const r = await fetch(FONCTION_APPLE, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: CLE_PUBLIQUE_APPLE }, body: JSON.stringify(Object.assign({ action }, extra)) });
      const corps = await r.json().catch(() => ({}));
      return Object.assign({}, corps, { ok: r.ok && corps.ok === true, statut: r.status });
    } catch (e) { return { ok: false, etape: 'reseau', erreur: String((e && e.message) || e).slice(0, 80) }; }
  }
  // révocation : avec le jeton enregistré à la connexion ; s'il manque, nouvelle autorisation Apple (fenêtre d'Apple)
  async function revoquerApple(c) {
    let r = await appelApple(c, 'revoquer');
    if (!r.ok && r.motif === 'aucun_jeton') {
      let code = '';
      try { const a = await P.AppleConnexion.connecter({ nonce: await shaTexte(aleatoire()) }); code = (a && a.code) || ''; }
      catch (e) { return { ok: false, etape: 'autorisation', erreur: /annul/i.test((e && e.message) || '') ? 'autorisation Apple annulée' : 'autorisation Apple impossible', definitif: true }; }
      if (!code) return { ok: false, etape: 'autorisation', erreur: 'aucun code Apple reçu', definitif: true };
      r = await appelApple(c, 'revoquer', { code });
      if (!r.ok) r.definitif = true; // le code Apple ne sert qu'une fois : pas de nouvel essai automatique
    }
    return Object.assign(r, { ok: r.ok && r.revoque === true });
  }
  async function connexionApple(c, bouton) {
    const nonce = aleatoire();
    let rep;
    try { rep = await P.AppleConnexion.connecter({ nonce: await shaTexte(nonce) }); }
    catch (e) { if (!/annul/i.test(e.message || '')) alert('Connexion Apple impossible : ' + (e.message || 'réessaie dans un instant.')); return; }
    const { error } = await c.auth.signInWithIdToken({ provider: 'apple', token: rep.jeton, nonce });
    if (error) { alert('Connexion Apple impossible : ' + (error.message || 'réessaie dans un instant.')); return; }
    // Apple ne donne le nom qu'à la première connexion : on le garde dans le profil
    const nom = [rep.prenom, rep.nom].filter(Boolean).join(' ');
    if (nom) c.auth.updateUser({ data: { full_name: nom } }).catch(() => {});
    if (rep.code) appelApple(c, 'enregistrer', { code: rep.code }).then((r) => { if (!r.ok) console.warn('GTA6Facile : jeton Apple non enregistré', r.statut || '', r.etape || '', r.erreur || ''); });
    if (bouton) bouton.disabled = false;
  }
  function ajouterApple(c) {
    const poser = () => {
      const g = [...document.querySelectorAll('button')].find((b) => /Google/.test(b.textContent) && !b.dataset.natifApple);
      if (!g) return false;
      g.dataset.natifApple = '1';
      const a = document.createElement('button'); a.type = 'button'; a.className = g.className;
      // présentation conforme aux règles d'Apple : logo Apple, fond noir, même taille que Google
      a.innerHTML = '<svg viewBox="0 0 17 20" width="16" height="19" aria-hidden="true" style="margin-right:8px;vertical-align:-3px"><path fill="currentColor" d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-3-4.4zM11.5 2.9c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.5z"/></svg>Continuer avec Apple';
      a.style.cssText = 'background:#000;color:#fff;border-color:#000';
      a.addEventListener('click', async () => { a.disabled = true; try { await connexionApple(c, a); } finally { a.disabled = false; } });
      g.before(a); return true; // Apple au-dessus de Google, au moins aussi visible
    };
    if (!poser()) { const mo = new MutationObserver(() => { if (poser()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
  }
  // suppression du compte : l'accès donné par Apple est d'abord révoqué (exigence d'Apple).
  // Si la révocation échoue, le compte (et donc le jeton Apple, nécessaire pour réessayer) est conservé :
  // un second essai est fait, puis la suppression n'a lieu qu'avec l'accord explicite de l'utilisateur.
  const ATTENTE_APPLE = 2000;
  const MSG_APPLE = 'L’accès « Se connecter avec Apple » n’a pas pu être retiré (réseau ou service Apple indisponible).\n\n'
    + 'OK : supprimer quand même le compte. Il faudra alors retirer l’accès toi-même : Réglages de l’iPhone > [ton nom] > Connexion et sécurité > Se connecter avec Apple > GTA 6 Facile.\n\n'
    + 'Annuler : garder le compte pour réessayer plus tard.';
  function proteger(c) {
    const rpc = c.rpc.bind(c);
    c.rpc = async (nom, ...args) => {
      if (nom === 'supprimer_mon_compte') {
        let apple = false;
        try { const { data } = await c.auth.getUser(); apple = ((data && data.user && data.user.identities) || []).some((i) => i.provider === 'apple'); } catch (e) {}
        if (apple) {
          let r = await revoquerApple(c);
          if (!r.ok && !r.definitif) { await new Promise((t) => setTimeout(t, ATTENTE_APPLE)); r = await revoquerApple(c); }
          if (!r.ok) console.warn('GTA6Facile : révocation Apple impossible', r.statut || '', r.etape || '', r.erreur || '', r.detail || '');
          if (!r.ok && !confirm(MSG_APPLE + '\n\n(Détail : ' + [r.etape, r.statut, r.erreur, r.detail].filter(Boolean).join(' · ').slice(0, 160) + ')')) return { data: null, error: { message: 'Compte conservé : l’accès Apple n’a pas pu être retiré. Réessaie dans un instant.' } };
        }
      }
      return rpc(nom, ...args);
    };
  }
  // fenêtre de connexion fermée sans aller au bout : on réactive les boutons
  try { P.Browser && P.Browser.addListener('browserFinished', () => setTimeout(() => document.querySelectorAll('.compte button[disabled], [data-form] button[disabled], button[disabled]').forEach((b) => { b.disabled = false; }), 800)); } catch (e) {}

  // ---------- liens profonds : fr.gta6facile.app://vehicules/x et https://gta6facile.fr/vehicules/x ----------
  try {
    P.App && P.App.addListener('appUrlOpen', ({ url }) => {
      let u; try { u = new URL(url); } catch (e) { return; }
      if (u.protocol === SCHEMA + ':' && u.host === 'auth') {
        try { P.Browser && P.Browser.close(); } catch (e) {}
        const code = u.searchParams.get('code');
        if (code) echangerCode(code);
        return;
      }
      const chemin = u.protocol === SCHEMA + ':' ? '/' + u.host + u.pathname : (u.protocol === 'https:' && u.host === 'gta6facile.fr' ? u.pathname : null);
      if (!chemin || !/^[a-z0-9/._-]*$/i.test(chemin) || chemin.includes('..')) return;
      // page absente de l'appli (ex. glitch retiré) : page 404 de l'appli plutôt qu'une erreur du navigateur intégré (GET : toujours servi pour un fichier existant)
      const page = versPage(chemin.replace(/\/{2,}/g, '/')), cible = page + u.search.replace(/[<>"']/g, '') + u.hash;
      fetch(page, { cache: 'no-store' }).then((r) => { location.href = r.ok ? cible : '/404.html'; }).catch(() => { location.href = '/404.html'; });
    });
  } catch (e) {}

  // ---------- hors connexion ----------
  if (P.Network) {
    const bandeau = document.createElement('div');
    bandeau.className = 'natif-reseau'; bandeau.setAttribute('role', 'status'); bandeau.hidden = true;
    bandeau.textContent = 'Hors connexion : les guides restent lisibles. Images HD et compte reviennent avec le réseau.';
    const maj = (s) => { bandeau.hidden = !!(s && s.connected); };
    const poser = () => { document.body.appendChild(bandeau); P.Network.getStatus().then(maj).catch(() => {}); };
    if (document.body) poser(); else document.addEventListener('DOMContentLoaded', poser);
    P.Network.addListener('networkStatusChange', (s) => { maj(s); if (s.connected) chercherMiseAJour(); });
  }

  // ---------- Profil : détail du 100 % et notifications (appli seulement) ----------
  const PUSH_ACTIF = false; // à activer avec Firebase (gratuit) + clé APNs (compte Apple) : voir app/README-IPHONE.md
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s = '') => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9$]+/g, ' ').trim();
  const lireListe = (k) => { try { return new Set(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) { return new Set(); } };
  const SUJETS = [['actus', 'Actualités GTA 6 confirmées'], ['vehicules', 'Nouveaux véhicules et emplacements'], ['guides', 'Nouveaux guides et astuces']];
  async function profilAppli() {
    const acc = document.querySelector('[data-account]'), grille = acc && acc.querySelector('.acc-grid');
    if (!grille) return;
    const [carte, noms] = await Promise.all([
      window.fetch(ROOT + 'data/carte.json').then((r) => r.json()).catch(() => null),
      fetch(ROOT + 'assets/appli-collections.json').then((r) => r.json()).catch(() => ({})),
    ]);
    const types = {};
    for (const f of (carte && carte.features) || []) {
      const p = f.properties || {};
      if (p.cat !== 'collection' && p.service !== 'Méditation') continue;
      const slug = norm(p.service).replace(/ /g, '-');
      (types[slug] ||= { slug, nom: noms[slug] || p.service, ids: [] }).ids.push(p.id);
    }
    const liste = Object.values(types).sort((a, b) => b.ids.length - a.ids.length);
    const bloc = document.createElement('section');
    bloc.className = 'acc-sec natif-cent';
    grille.after(bloc);
    const total = (sel) => { const s = acc.querySelector(sel); const m = s && s.parentElement.textContent.match(/\/\s*(\d+)/); return m ? +m[1] : 0; };
    const rendre = () => {
      const trouves = lireListe('lg:carte-trouves'), mis = lireListe('lg:missions'), faits = lireListe('lg:done');
      let ids = { mis: [] }; try { ids = JSON.parse(acc.querySelector('[data-acc-ids]').textContent); } catch (e) {}
      const parts = [[ids.mis.filter((i) => mis.has(i)).length, ids.mis.length], [0, 0], [Math.min(faits.size, total('[data-acc-done]')), total('[data-acc-done]')]];
      let nObj = 0, tObj = 0;
      const lignes = liste.map((c) => {
        const n = c.ids.filter((i) => trouves.has(i)).length; nObj += n; tObj += c.ids.length;
        const pc = Math.round((n / c.ids.length) * 100);
        const lien = noms[c.slug] ? `${ROOT}collection/${c.slug}/index.html` : `${ROOT}collection/index.html`;
        return `<li><a href="${lien}"><span>${esc(c.nom)}</span><b>${n} / ${c.ids.length}</b></a><i style="--p:${pc}%"></i></li>`;
      }).join('');
      parts[1] = [nObj, tObj];
      const fait = parts.reduce((s, [n]) => s + n, 0), tout = parts.reduce((s, [, t]) => s + t, 0);
      const pcG = tout ? Math.floor((fait / tout) * 1000) / 10 : 0;
      bloc.innerHTML = `<h2 class="h3">Mon 100 %</h2>
        <p class="natif-cent-g"><b>${String(pcG).replace('.', ',')} %</b> <span>${fait} / ${tout} (missions, objets et astuces)</span></p>
        <div class="natif-barre"><i style="--p:${pcG}%"></i></div>
        <details><summary>Détail des objets à collectionner (${nObj} / ${tObj})</summary><ul class="natif-cent-l">${lignes}</ul></details>
        <p class="muted small">Pour cocher un objet trouvé : ouvre-le sur la carte. Avec un compte, ta progression est sauvegardée en ligne.</p>`;
    };
    rendre();
    document.addEventListener('lg:remote', rendre);
    window.addEventListener('pageshow', rendre);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) rendre(); });

    // notifications : affichées seulement quand l'envoi fonctionne (Firebase + APNs), pour ne montrer aucune fonction inactive
    if (!PUSH_ACTIF) return;
    const notif = document.createElement('details');
    notif.className = 'acc-card acc-card--prefs natif-notif'; notif.style.setProperty('--c', '#2de2e6');
    const choix = Object.assign({ actus: false, vehicules: false, guides: false }, (PREF && await prefLire('notif.choix')) || {});
    notif.innerHTML = `<summary>Notifications</summary>
      <p class="muted small">Choisis ce que tu veux recevoir. Rien n'est envoyé sans ton accord, et tu peux tout couper ici à tout moment.</p>
      ${SUJETS.map(([k, t]) => `<p class="sheet-l">${t}</p><div class="chips" data-notif="${k}"><button class="chip" type="button" data-v="1" aria-pressed="${choix[k]}">Oui</button><button class="chip" type="button" data-v="0" aria-pressed="${!choix[k]}">Non</button></div>`).join('')}
      <p class="muted small" data-notif-etat></p>`;
    bloc.after(notif);
    notif.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-notif] .chip'); if (!b) return;
      const k = b.parentElement.dataset.notif; choix[k] = b.dataset.v === '1';
      b.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      if (PREF) await prefEcrire('notif.choix', choix);
      if (PUSH_ACTIF && choix[k] && P.PushNotifications) {
        const perm = await P.PushNotifications.requestPermissions().catch(() => ({ receive: 'denied' }));
        if (perm.receive === 'granted') P.PushNotifications.register();
        else notif.querySelector('[data-notif-etat]').textContent = 'Notifications refusées dans les réglages du téléphone : autorise-les pour GTA 6 Facile pour les recevoir.';
      }
    });
  }
  if (CHEMIN.startsWith('/compte/')) {
    const st2 = document.createElement('style');
    st2.textContent = '.natif-cent-g{display:flex;align-items:baseline;gap:10px;margin:.4em 0}.natif-cent-g b{font-size:2rem;color:#39ff88}'
      + '.natif-barre,.natif-cent-l i{display:block;height:8px;border-radius:8px;background:#ffffff1a;overflow:hidden;position:relative}'
      + '.natif-barre i,.natif-cent-l i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--p);background:linear-gradient(90deg,#ff2bd6,#39ff88);border-radius:8px}'
      + '.natif-barre i{display:block;height:100%}.natif-cent-l{list-style:none;padding:0;margin:.6em 0;display:grid;gap:10px}'
      + '.natif-cent-l a{display:flex;justify-content:space-between;gap:10px;color:inherit;text-decoration:none;margin-bottom:4px}'
      + '.natif-cent details summary{cursor:pointer;margin:.6em 0;font-weight:600}';
    document.head.appendChild(st2);
    const go = () => profilAppli().catch(() => {});
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 0)); else go();
  }

  // ---------- démarrage, barre d'état, bouton retour ----------
  const auDemarrage = () => {
    try { P.SplashScreen && P.SplashScreen.hide(); } catch (e) {}
    try { P.StatusBar && P.StatusBar.setStyle({ style: 'DARK' }); P.StatusBar && plateforme === 'android' && P.StatusBar.setBackgroundColor({ color: '#07090D' }); } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auDemarrage); else auDemarrage();
  // batterie : les animations GSAP qui tournent sans fin (texte qui s'écrit tout seul…) s'arrêtent après un tour de plus
  addEventListener('load', () => setTimeout(() => {
    try { window.gsap && window.gsap.globalTimeline.getChildren(true, true, true).forEach((x) => { if (x.repeat && x.repeat() === -1) x.repeat(1); }); } catch (e) {}
  }, 3000));
  function avisRetour() {
    let t = document.getElementById('retour-avis');
    if (!t) { t = document.createElement('div'); t.id = 'retour-avis'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px);padding:12px 18px;border-radius:14px;background:#151E29;border:1px solid #27323F;color:#F9FBFE;font:600 15px/1.3 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);transition:opacity .18s;pointer-events:none'; document.body.append(t); }
    t.textContent = 'Appuie encore sur Retour pour quitter'; t.style.opacity = '1'; clearTimeout(t._t); t._t = setTimeout(() => { t.style.opacity = '0'; }, 2000);
  }
  try {
    P.App && P.App.addListener('backButton', ({ canGoBack }) => {
      const ouvert = document.querySelector('[data-install-ios]:not([hidden]), #menu:not([hidden]), .drawer.is-open, [aria-modal="true"]:not([hidden])');
      if (ouvert) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
      // lot 6.1 : sur la carte, la visionneuse, le partage, les vues, la fiche, la liste et le plein écran se ferment un par un
      if (typeof window.__retourCarte === 'function' && window.__retourCarte()) return;
      const accueil = CHEMIN === '/index.html' && (!location.hash || location.hash === '#/'); // nouvelle interface : les écrans internes (#/…) reviennent en arrière
      if (canGoBack && !accueil) { history.back(); return; }
      // ouverte directement sur une page intérieure (lien, notification) : Retour mène à l'accueil au lieu de fermer l'appli
      if (!accueil) { location.href = ROOT + 'index.html'; return; }
      // accueil : deux appuis en moins de 2 s pour quitter, jamais de fermeture sur un appui involontaire
      if (Date.now() - (window.__retourT || 0) < 2000) { P.App.exitApp(); return; }
      window.__retourT = Date.now(); avisRetour();
    });
    P.App && P.App.addListener('resume', () => auRetour());
    // iOS : geste natif de retour (balayage depuis le bord gauche), sauf sur la carte ; sans effet sur une version antérieure du binaire
    if (P.Contenu && typeof P.Contenu.gesteRetour === 'function') P.Contenu.gesteRetour({ actif: !/^\/carte(-mini)?\//.test(CHEMIN) }).catch(() => {});
  } catch (e) {}
})();

/* Demande d'avis App Store (iOS) : fenêtre native d'Apple (AppStore.requestReview), jamais au premier lancement ni sur un
   bouton « Noter ». Proposée juste après un succès (mission marquée faite, objet de collection trouvé), seulement si
   l'appli a déjà servi : 4 lancements, 2 jours d'utilisation distincts, 3 jours depuis la première ouverture, 3 succès.
   Au plus une demande tous les 120 jours et 3 par an (Apple limite de toute façon à 3 affichages par an, et peut n'en
   montrer aucun). Rien n'est envoyé ailleurs : compteurs locaux (gf:avis). Sans effet sur une version antérieure du binaire. */
(() => {
  try {
    const C = window.Capacitor, P = C && C.Plugins;
    if (!C || !C.isNativePlatform || !C.isNativePlatform() || C.getPlatform() !== 'ios' || !P.Contenu || typeof P.Contenu.demanderAvis !== 'function') return;
    const K = 'gf:avis', J = 864e5, auj = () => new Date().toISOString().slice(0, 10);
    const lire = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
    const ecrire = (a) => { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} };
    const a = lire(); a.debut = a.debut || Date.now(); a.jours = a.jours || [];
    try { if (!sessionStorage.getItem('gf:avis-ouv')) { sessionStorage.setItem('gf:avis-ouv', '1'); a.lancements = (a.lancements || 0) + 1; if (!a.jours.includes(auj())) a.jours = [...a.jours, auj()].slice(-10); } } catch (e) {}
    ecrire(a);
    let attente = null;
    window.gfAvisSucces = () => {
      const b = lire(); b.succes = (b.succes || 0) + 1; ecrire(b);
      const maintenant = Date.now(), demandes = (b.demandes || []).filter((t) => maintenant - t < 365 * J);
      if ((b.lancements || 0) < 4 || (b.jours || []).length < 2 || maintenant - (b.debut || maintenant) < 3 * J || b.succes < 3) return;
      if (demandes.length >= 3 || (demandes.length && maintenant - demandes[demandes.length - 1] < 120 * J) || attente) return;
      attente = setTimeout(() => { // laisse le message de confirmation s'afficher d'abord
        attente = null; if (document.hidden) return;
        P.Contenu.demanderAvis().then(() => { const c = lire(); c.demandes = [...(c.demandes || []), Date.now()].slice(-3); ecrire(c); }).catch(() => {});
      }, 1800);
    };
  } catch (e) {}
})();
