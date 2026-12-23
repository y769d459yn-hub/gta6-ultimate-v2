/* GTA 6 Facile, appli seulement : Premium, publicités, statistiques anonymes.
   Ajouté après natif.js par scripts/app-bundle.mjs, dans assets/natif.js (jamais modifiable à distance :
   les mises à jour de contenu refusent tout fichier de assets/).

   RÈGLES (voir app/MONETISATION.md)
   - Toutes les fonctions du guide restent gratuites. Premium retire seulement les publicités.
   - Mode « test » (actuel) : annonces de démonstration de Google et offre Premium visibles seulement en mode testeur
     (Profil → toucher 5 fois « Version »). Aucun vrai bloc d'annonces n'existe dans le code.
   - Mode « prod » : seulement après la validation des droits d'exploitation commerciale des contenus Rockstar.
   - Jamais de publicité : carte, profil/compte, recherche, favoris, accueil, pages légales.
   - Consentement : formulaire Google (UMP, conforme RGPD/TCF) avant toute demande d'annonce, puis, sur iPhone,
     la demande d'Apple (ATT). Un refus ne bloque rien.
   - Premium vérifié auprès d'Apple ou de Google à chaque lancement : il revient seul après une réinstallation. */
(() => {
  'use strict';
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const OS = C.getPlatform();
  const CHEMIN = location.pathname === '/' ? '/index.html' : location.pathname;
  const ROOT = location.origin + '/';
  const html = document.documentElement;
  const sto = (s) => ({
    get(k) { try { return s.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) s.removeItem(k); else s.setItem(k, v); } catch (e) { /* stockage bloqué */ } },
  });
  const ls = sto(window.localStorage), ss = sto(window.sessionStorage);

  // ---------- réglages (changés seulement par une nouvelle version de l'appli) ----------
  const REGLAGES = {
    pub: {
      mode: 'test', // 'off' : aucune publicité ; 'test' : annonces de démonstration (testeurs) ; 'prod' : vrais blocs
      // vrais identifiants de blocs AdMob : à remplir seulement au passage en 'prod'
      ids: { ios: { banniere: '', natif: '' }, android: { banniere: '', natif: '' } },
    },
    achat: { mode: 'test' }, // 'off' : offre masquée ; 'test' : testeurs (bac à sable Apple, testeurs Google) ; 'prod' : tout le monde
    prix: '2,99 €', // affiché seulement si le store ne répond pas ; sinon le prix réel du store (devise locale)
  };
  // blocs de démonstration publiés par Google (https://developers.google.com/admob) : jamais facturés
  const DEMO = { ios: { banniere: 'ca-app-pub-3940256099942544/2934735716' }, android: { banniere: 'ca-app-pub-3940256099942544/6300978111' } };
  const GOOGLE_DEMO = '3940256099942544';

  const testeur = () => ls.get('natif.testeur') === '1';
  const enProd = () => {
    const i = REGLAGES.pub.ids[OS] || {};
    return REGLAGES.pub.mode === 'prod' && /^ca-app-pub-\d+\/\d+$/.test(i.banniere || '') && !i.banniere.includes(GOOGLE_DEMO);
  };
  const pubPossible = () => !!P.AdMob && (enProd() || (REGLAGES.pub.mode === 'test' && testeur()));
  const offreVisible = () => !!P.Achats && (REGLAGES.achat.mode === 'prod' || (REGLAGES.achat.mode === 'test' && testeur()));
  const avecDelai = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('délai')), ms))]);
  const pret = (f) => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f, { once: true }); else f(); };

  // ======================= PREMIUM =======================
  const CLE_P = 'natif.premium';
  let premium = ls.get(CLE_P) === '1';
  const ecouteurs = new Set();
  // l'état Premium est gardé à deux endroits : stockage de la page (lecture immédiate) et stockage natif
  // (Preferences), que l'iPhone n'efface jamais seul ; ainsi Premium reste actif hors connexion
  const PREF = P.Preferences;
  function majPremium(v) {
    v = !!v;
    if (PREF) PREF.set({ key: 'natif.premium', value: v ? '1' : '0' }).catch(() => {});
    if (v === premium) return;
    premium = v;
    ls.set(CLE_P, v ? '1' : null);
    if (v) arreterPubs();
    ecouteurs.forEach((f) => { try { f(v); } catch (e) {} });
  }
  // Avant toute publicité : 1) dernier état connu (page, puis stockage natif) ; 2) vérification auprès d'Apple ou
  // de Google, une fois par lancement. Hors connexion ou sans réponse, le dernier état connu est gardé.
  // Un achat remboursé ou annulé par le store disparaît de la réponse : Premium est alors retiré.
  const verification = (async () => {
    if (!premium && PREF) {
      try { const r = await avecDelai(PREF.get({ key: 'natif.premium' }), 1500); if (r && r.value === '1') { premium = true; ls.set(CLE_P, '1'); } } catch (e) {}
    }
    if (!P.Achats || ss.get('natif.premium.lu') === '1') return premium;
    const lecture = P.Achats.droits();
    try {
      const r = await avecDelai(lecture, 4000);
      majPremium(r && r.premium);
      ss.set('natif.premium.lu', '1');
    } catch (e) {
      // réponse trop lente : on n'attend plus, mais une réponse tardive est quand même prise en compte
      lecture.then((r) => { majPremium(r && r.premium); ss.set('natif.premium.lu', '1'); }, () => {});
    }
    return premium;
  })();
  // achat confirmé hors de l'appli (achat en attente, approbation parentale) ou, sur iPhone, remboursement
  try { P.Achats && P.Achats.addListener('premium', (e) => { if (e && typeof e.premium === 'boolean') majPremium(e.premium); }); } catch (e) {}

  async function acheter(btn, etat) {
    btn.disabled = true; etat.textContent = 'Ouverture du paiement…';
    try {
      const r = await P.Achats.acheter();
      if (r && r.premium) { majPremium(true); etat.textContent = 'Merci ! Premium est activé : plus aucune publicité.'; }
      else if (r && r.enAttente) etat.textContent = 'Achat en attente de validation. Premium s\'activera tout seul.';
    } catch (e) {
      etat.textContent = e && e.code === 'ANNULE' ? 'Achat annulé. Rien n\'a été payé.' : 'Achat impossible pour le moment. Réessaie plus tard.';
    }
    btn.disabled = false;
  }
  async function restaurer(btn, etat) {
    btn.disabled = true; etat.textContent = 'Recherche de tes achats…';
    try {
      const r = await P.Achats.restaurer();
      majPremium(r && r.premium);
      etat.textContent = r && r.premium ? 'Achat retrouvé : Premium est activé.' : 'Aucun achat Premium trouvé sur ce compte ' + (OS === 'ios' ? 'Apple.' : 'Google.');
    } catch (e) { etat.textContent = 'Vérification impossible. Vérifie ta connexion et réessaie.'; }
    btn.disabled = false;
  }

  // ======================= PUBLICITÉS =======================
  // pages sans aucune publicité
  const SANS_PUB = /^\/(index\.html|carte\/|compte\/|recherche\/|favoris\/|mentions-legales\/|a-propos\/|catalogue-mini\/|hors-ligne\.html|404\.html)/;
  // listes avec annonces intégrées (à la place de la bannière) : emplacements hors des listes, jamais au milieu des filtres
  const LISTES = {
    '/vehicules/index.html': () => [...document.querySelectorAll('[data-vlist] > .vgrp')].filter((_, i) => i === 1 || i === 5 || i === 10),
    '/dossiers/index.html': () => [document.querySelector('[data-tg]')].filter(Boolean),
    '/astuces/index.html': () => [document.querySelector('[data-more]')].filter(Boolean),
  };
  const pagePub = () => !SANS_PUB.test(CHEMIN);
  const destinationPub = (u) => { try { const x = new URL(u, location.href); return x.origin === location.origin && !SANS_PUB.test(x.pathname === '/' ? '/index.html' : x.pathname); } catch (e) { return false; } };

  const st = document.createElement('style');
  st.textContent = 'html.pub-b{--pub-h:0px}'
    + 'html.pub-b body{padding-bottom:calc(var(--tab-h,72px) + var(--pub-h) + env(safe-area-inset-bottom))}'
    + 'html.pub-b .tabbar{bottom:calc(10px + env(safe-area-inset-bottom) + var(--pub-h))}'
    + '.natif-pub{display:block;margin:18px auto;max-width:640px}'
    + '.natif-pub[hidden]{display:none}'
    + '.natif-pub small{display:block;font:600 11px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#a99bbd;margin:0 4px 6px}'
    + '.natif-pub capacitor-admob-native{display:block;height:132px;border-radius:14px;background:#ffffff0a;border:1px solid #ffffff14}'
    + '.natif-prem{margin:22px auto;max-width:720px}.natif-prem .row{display:flex;flex-wrap:wrap;gap:10px;margin:.6em 0}'
    + '.natif-prem .etat{min-height:1.4em}.natif-prem .ver{opacity:.55;font-size:12px;user-select:none;-webkit-user-select:none}';
  document.head.appendChild(st);

  let banniere = false; // bannière affichée par cette page
  const feeds = [];
  let consentInfo = null;
  const ESSAI = ls.get('natif.essai') === '1', evts = [];
  if (ESSAI && P.AdMob) ['bannerAdLoaded', 'bannerAdFailedToLoad', 'bannerAdSizeChanged'].forEach((n) => { try { P.AdMob.addListener(n, (e) => evts.push(n + ':' + JSON.stringify(e || {}).slice(0, 120))); } catch (e) {} });

  async function consentir() {
    if (consentInfo) return consentInfo;
    const opts = {};
    let info = await P.AdMob.requestConsentInfo(opts);
    if (info.isConsentFormAvailable && info.status === 'REQUIRED') info = await P.AdMob.showConsentForm();
    if (OS === 'ios' && info.canRequestAds) {
      try {
        const t = await P.AdMob.trackingAuthorizationStatus();
        if (t && t.status === 'notDetermined') await P.AdMob.requestTrackingAuthorization();
      } catch (e) {}
    }
    if (info.canRequestAds && ss.get('natif.pub.init') !== '1') {
      await P.AdMob.initialize({ initializeForTesting: !enProd(), maxAdContentRating: 'Teen' });
      ss.set('natif.pub.init', '1');
    }
    consentInfo = info;
    ss.set('natif.pub.choix', info.privacyOptionsRequirementStatus || '');
    return info;
  }

  function hauteur(h) {
    html.style.setProperty('--pub-h', (h > 0 ? h + 8 : 0) + 'px');
    html.classList.toggle('pub-b', h > 0);
    ss.set('natif.pub.h', String(h || 0));
  }

  async function afficherBanniere() {
    const h0 = +ss.get('natif.pub.h') || 0;
    if (h0) hauteur(h0); // pas de saut de mise en page d'une page à l'autre
    try { P.AdMob.addListener('bannerAdSizeChanged', (s) => hauteur(Math.round((s && s.height) || 0))); } catch (e) {}
    try { P.AdMob.addListener('bannerAdFailedToLoad', () => hauteur(0)); } catch (e) {}
    const id = enProd() ? REGLAGES.pub.ids[OS].banniere : DEMO[OS] && DEMO[OS].banniere;
    if (!id) return;
    banniere = true;
    if (ss.get('natif.pub.b') === '1') { await P.AdMob.resumeBanner(); return; }
    await P.AdMob.showBanner({ adId: id, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: !enProd() });
    ss.set('natif.pub.b', '1');
  }
  function cacherBanniere() {
    if (ss.get('natif.pub.b') === '1') { try { P.AdMob.hideBanner(); } catch (e) {} }
    hauteur(0);
  }

  // module JavaScript des annonces natives (Capacitor + AdMob, copiés dans l'appli), chargé seulement sur ces pages
  const chargerModule = () => window.natifAdMob ? Promise.resolve(window.natifAdMob) : new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = ROOT + 'assets/natif-admob.js';
    s.onload = () => (window.natifAdMob ? ok(window.natifAdMob) : ko(new Error('module absent')));
    s.onerror = ko;
    document.head.appendChild(s);
  });

  async function annoncesListe(cibles) {
    const M = await chargerModule();
    const feed = await M.NativeAdFeed.create({
      feedId: 'liste',
      template: 'small',
      isTesting: !enProd(),
      adId: enProd() ? REGLAGES.pub.ids[OS].natif || undefined : undefined,
      style: { backgroundColor: '#1a1026', borderColor: '#3a2a4f', borderWidth: 1, cornerRadius: 14, headlineColor: '#ffffff', bodyColor: '#c9bfd8', callToActionBackgroundColor: '#ff2bd6', callToActionTextColor: '#ffffff' },
    });
    feeds.push(feed);
    if (ESSAI) ['nativeAdLoaded', 'nativeAdFailedToLoad', 'nativeAdImpression'].forEach((n) => feed.addListener(n, (e) => evts.push(n + ':' + (e && (e.code || e.message || e.slotKey) || ''))).catch(() => {}));
    cibles.forEach((c, i) => {
      const w = document.createElement('div');
      w.className = 'natif-pub';
      w.innerHTML = `<small>Publicité</small><capacitor-admob-native feed-id="liste" slot-key="${CHEMIN.split('/')[1]}-${i}"></capacitor-admob-native>`;
      c.after(w);
      // une rubrique masquée par un filtre emporte l'annonce qui la suit
      if (c.matches('.vgrp')) {
        const maj = () => { w.hidden = c.hidden || getComputedStyle(c).display === 'none'; };
        new MutationObserver(() => { maj(); feed.invalidateLayout().catch(() => {}); }).observe(c, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
        maj();
      }
    });
  }

  // menu, recherche, fenêtres : les annonces (posées au-dessus de la page) s'effacent pendant qu'ils sont ouverts
  function surveillerFenetres() {
    let ouvert = false;
    const test = () => !!document.querySelector('#menu:not([hidden]), .drawer.is-open, [aria-modal="true"]:not([hidden]), dialog[open]');
    new MutationObserver(() => {
      const o = test();
      if (o === ouvert) return;
      ouvert = o;
      feeds.forEach((f) => (o ? f.pause().catch(() => {}) : f.resume()));
      if (banniere) { try { o ? P.AdMob.hideBanner() : P.AdMob.resumeBanner(); } catch (e) {} }
    }).observe(html, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open'] });
  }

  function arreterPubs() {
    feeds.splice(0).forEach((f) => f.destroy().catch(() => {}));
    document.querySelectorAll('.natif-pub').forEach((e) => e.remove());
    if (P.AdMob) { try { P.AdMob.removeBanner(); } catch (e) {} }
    ss.set('natif.pub.b', null);
    banniere = false;
    hauteur(0);
  }

  async function demarrerPubs() {
    await verification;
    if (premium || !pubPossible()) { cacherBanniere(); return; }
    if (!pagePub()) { cacherBanniere(); return; }
    const info = await consentir();
    if (!info.canRequestAds || premium) return;
    const liste = LISTES[CHEMIN];
    if (liste) {
      cacherBanniere(); // une seule forme de publicité par page
      const cibles = liste();
      if (cibles.length) await annoncesListe(cibles);
    } else await afficherBanniere();
    surveillerFenetres();
  }

  // en quittant la page : rien ne doit rester affiché au-dessus de la suivante
  addEventListener('pagehide', () => {
    feeds.splice(0).forEach((f) => f.destroy().catch(() => {}));
  });
  // lien vers une page sans publicité : la bannière disparaît avant le changement de page
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && banniere && !destinationPub(a.href)) cacherBanniere();
  }, true);

  // ======================= PROFIL : Premium, choix publicitaires, version =======================
  async function blocProfil() {
    const main = document.querySelector('main');
    if (!main) return;
    let info = {};
    try { info = await P.App.getInfo(); } catch (e) {}
    const sec = document.createElement('section');
    sec.className = 'wrap natif-prem acc-sec';
    main.appendChild(sec);
    let produit = null, message = '';
    // état du consentement (bouton « Mes choix publicitaires »), sans afficher de formulaire
    if (!premium && pubPossible() && !ss.get('natif.pub.choix')) {
      try { const i = await avecDelai(P.AdMob.requestConsentInfo({}), 4000); ss.set('natif.pub.choix', i.privacyOptionsRequirementStatus || ''); } catch (e) {}
    }
    const rendre = async () => {
      const offre = offreVisible() && !premium;
      if (offre && !produit) { try { produit = await avecDelai(P.Achats.produit(), 5000); } catch (e) { produit = null; } }
      const prix = (produit && produit.prix) || REGLAGES.prix;
      const choixPub = !premium && pubPossible() && (ss.get('natif.pub.choix') === 'REQUIRED');
      sec.innerHTML = `<h2 class="h3">Premium</h2>
        ${premium ? '<p><b>Premium est activé.</b> Merci pour ton soutien : l\'appli n\'affiche aucune publicité.</p>'
          : `<p>Toutes les fonctions du guide sont gratuites. Premium retire seulement les publicités, pour toujours : achat unique de <b>${prix}</b>, sans abonnement.</p>`}
        ${REGLAGES.achat.mode === 'test' && offreVisible() ? '<p class="muted small">Mode test : paiements du bac à sable Apple ou des testeurs Google, jamais facturés.</p>' : ''}
        <div class="row">
          ${offre ? `<button class="btn" type="button" data-prem-achat>Passer à Premium · ${prix}</button>` : ''}
          ${P.Achats && (offreVisible() || premium) ? '<button class="btn btn--ghost" type="button" data-prem-rest>Restaurer mes achats</button>' : ''}
          ${choixPub ? '<button class="btn btn--ghost" type="button" data-pub-choix>Mes choix publicitaires</button>' : ''}
        </div>
        <p class="muted small etat" data-prem-etat aria-live="polite">${message}</p>
        <p class="ver" data-ver>Version ${info.version || ''}${info.build ? ' (' + info.build + ')' : ''}${testeur() ? ' · mode testeur' : ''}</p>`;
      // sans offre ni bouton : on n'affiche que la version (le titre et le texte restent cachés)
      if (!offreVisible() && !premium && !choixPub) sec.querySelectorAll('h2, h2 + p').forEach((x) => { x.hidden = true; });
    };
    sec.addEventListener('click', async (e) => {
      // message conservé quand le bloc se redessine (changement d'état Premium)
      const etat = { set textContent(v) { message = v; const x = sec.querySelector('[data-prem-etat]'); if (x) x.textContent = v; } };
      const b = e.target.closest('button, [data-ver]');
      if (!b) return;
      if (b.matches('[data-prem-achat]')) acheter(b, etat);
      else if (b.matches('[data-prem-rest]')) restaurer(b, etat);
      else if (b.matches('[data-pub-choix]')) { try { await P.AdMob.showPrivacyOptionsForm(); } catch (x) {} }
      else if (b.matches('[data-ver]')) {
        const n = (+b.dataset.n || 0) + 1; b.dataset.n = n;
        if (n >= 5) { ls.set('natif.testeur', testeur() ? null : '1'); ss.set('natif.premium.lu', null); b.dataset.n = 0; await rendre(); }
      }
    });
    ecouteurs.add(() => rendre());
    await rendre();
  }

  // ======================= STATISTIQUES ANONYMES =======================
  // Une ouverture de l'appli par jour au plus, avec seulement le système (iOS/Android) et la version de l'appli.
  // Pas de cookie, pas d'identifiant, rien sur les pages vues. Même refus que le site (bouton des mentions légales).
  async function compterOuverture() {
    const jour = new Date().toISOString().slice(0, 10);
    if (ls.get('lg:sans-mesure') === '1' || ls.get('natif.stat.jour') === jour || ls.get('natif.essai') === '1') return;
    ls.set('natif.stat.jour', jour);
    let v = ''; try { v = (await P.App.getInfo()).version || ''; } catch (e) {}
    const p = `appli/ouverture/${OS}/${String(v).replace(/[^0-9.]/g, '').slice(0, 12) || 'inconnue'}`;
    const u = `https://gta6facile-appli.goatcounter.com/count?${new URLSearchParams({ p, t: p, e: 'true', rnd: Math.random().toString(36).slice(2) })}`;
    try { await fetch(u, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' }); } catch (e) { ls.set('natif.stat.jour', null); }
  }

  // essais automatiques (CI) : état Premium simulé
  if (ESSAI) {
    window.natifEssaiPremium = (v) => majPremium(v);
    window.natifEssaiPub = () => ({ premium, banniere, feeds: feeds.length, slots: document.querySelectorAll('.natif-pub').length, consent: consentInfo, evts, h: getComputedStyle(html).getPropertyValue('--pub-h') });
  }

  pret(() => {
    demarrerPubs().catch(() => {});
    if (CHEMIN.startsWith('/compte/')) blocProfil().catch(() => {});
    setTimeout(() => compterOuverture().catch(() => {}), 3000);
  });
})();
