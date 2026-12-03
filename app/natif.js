/* GTA6Facile, couche appli (ajoutée seulement dans l'application mobile, jamais sur le site).
   Chargée en tête de chaque page, avant les scripts du site.
   Phase 1 : liens de dossier, bouton retour Android, barre d'état, écran de démarrage.
   Phase 3 : détail du 100 % dans le Profil, choix des notifications.
   Phase 2 : partage natif, hors connexion, images de secours, connexion Google (Apple prête),
             liens profonds, mises à jour du contenu (données seulement, vérifiées, avec retour arrière). */
(() => {
  'use strict';
  const C = window.Capacitor;
  const SITE = 'https://gta6facile.fr';
  const SCHEMA = 'fr.gta6facile.app';
  const RETOUR_AUTH = SCHEMA + '://auth';
  const APPLE_ACTIF = false; // à passer à true quand « Se connecter avec Apple » sera configuré (compte Apple Developer + Supabase)
  const ROOT = location.origin + '/';
  const html = document.documentElement;
  html.classList.add('est-appli');

  // ---------- styles propres à l'appli ----------
  const st = document.createElement('style');
  st.textContent = '[data-install-zone],[data-install-ios]{display:none!important}'
    + '.natif-reseau{position:fixed;left:0;right:0;top:0;z-index:9999;padding:calc(env(safe-area-inset-top) + 6px) 14px 6px;'
    + 'background:#2a1240;color:#ffd23f;font:600 13px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 2px 10px #0008}'
    + '.natif-reseau[hidden]{display:none}';
  document.head.appendChild(st);

  // ---------- liens « dossier/ » → « dossier/index.html » (liens fabriqués par les scripts) ----------
  const versPage = (p) => (/\.[a-z0-9]+$/i.test(p) ? p : p.replace(/\/?$/, '/index.html'));
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    if (!/\.[a-z0-9]+$/i.test(u.pathname)) { e.preventDefault(); location.href = versPage(u.pathname) + u.search + u.hash; }
  }, true);

  // ---------- images HD absentes (hors connexion) : version locale ----------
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

  // ---------- mises à jour du contenu : données seulement ----------
  // Le paquet distant ne contient que des fichiers data/*.json (jamais de HTML, CSS ni JS).
  // Chaque fichier est vérifié (taille, sha256, JSON lisible) avant usage ; la version précédente est gardée
  // et l'appli y revient d'elle-même si la nouvelle échoue (lecture impossible ou erreurs au démarrage).
  const DISTANT = SITE + '/appli/contenu/';
  const FORMAT = 1, NOM = /^data\/[a-z0-9-]+\.json$/, MAX_FICHIER = 8e6, MAX_TOTAL = 20e6;
  const fetchOrig = window.fetch.bind(window);
  const FS = P.Filesystem, PREF = P.Preferences, DIR = 'DATA';
  const prefLire = async (k) => { try { const { value } = await PREF.get({ key: k }); return value ? JSON.parse(value) : null; } catch (e) { return null; } };
  const prefEcrire = (k, v) => PREF.set({ key: k, value: JSON.stringify(v) }).catch(() => {});
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  let etat = { actif: null, precedent: null, essai: null, verif: 0 };
  let embarque = { version: 0 };

  const effacer = (dossier) => FS.rmdir({ path: dossier, directory: DIR, recursive: true }).catch(() => {});
  async function retourArriere(raison) {
    const mauvais = etat.actif;
    etat.actif = etat.precedent; etat.precedent = null; etat.essai = null; etat.dernierEchec = { version: mauvais && mauvais.version, raison, le: Date.now() };
    await prefEcrire('contenu.etat', etat);
    if (mauvais) effacer(mauvais.dossier);
  }

  const pret = (FS && PREF) ? (async () => {
    try { embarque = await (await fetchOrig(ROOT + 'assets/contenu-manifeste.json')).json(); } catch (e) {}
    etat = Object.assign(etat, await prefLire('contenu.etat'));
    // une mise à jour de l'appli apporte un contenu plus récent : on oublie les anciennes données téléchargées
    if (etat.actif && etat.actif.version <= embarque.version) { const v = etat.actif; etat.actif = null; etat.precedent = null; etat.essai = null; effacer(v.dossier); await prefEcrire('contenu.etat', etat); }
    // nouvelle version en essai : si elle n'a pas été confirmée après 2 démarrages, retour à la précédente
    if (etat.actif && etat.essai && etat.essai.version === etat.actif.version) {
      etat.essai.demarrages = (etat.essai.demarrages || 0) + 1;
      if (etat.essai.demarrages > 2) await retourArriere('non confirmée'); else await prefEcrire('contenu.etat', etat);
    }
  })() : Promise.resolve();

  async function lireLocal(rel) {
    await pret;
    const a = etat.actif;
    if (!a || !a.fichiers || !a.fichiers[rel]) return null;
    try {
      const { data } = await FS.readFile({ path: `${a.dossier}/${rel}`, directory: DIR, encoding: 'utf8' });
      JSON.parse(data);
      return new Response(data, { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (e) { await retourArriere('lecture'); return null; }
  }
  window.fetch = async function (entree, init) {
    try {
      const u = new URL(typeof entree === 'string' ? entree : entree.url, location.href);
      const m = u.origin === location.origin && u.pathname.match(/\/(data\/[a-z0-9-]+\.json)$/);
      if (m) { const r = await lireLocal(m[1]); if (r) return r; }
    } catch (e) {}
    return fetchOrig(entree, init);
  };

  // la page s'est affichée sans erreur avec la nouvelle version : elle devient « dernière version fonctionnelle »
  let erreurs = 0;
  window.addEventListener('error', (e) => { if (!(e.target && e.target !== window)) erreurs++; });
  window.addEventListener('load', () => setTimeout(async () => {
    await pret;
    if (etat.essai && etat.actif && etat.essai.version === etat.actif.version && !erreurs) { etat.essai = null; await prefEcrire('contenu.etat', etat); }
  }, 4000));

  function valider(m) {
    if (!m || m.format !== FORMAT || !Number.isInteger(m.version) || !(m.appMin <= FORMAT) || typeof m.fichiers !== 'object') return false;
    let total = 0;
    for (const [rel, f] of Object.entries(m.fichiers)) {
      if (!NOM.test(rel) || !f || !/^[0-9a-f]{64}$/.test(f.sha256) || !Number.isInteger(f.taille) || f.taille > MAX_FICHIER) return false;
      total += f.taille;
    }
    return total <= MAX_TOTAL;
  }
  let enCours = false;
  async function chercherMiseAJour() {
    if (enCours || !FS || !PREF) return; enCours = true;
    try {
      await pret;
      if (Date.now() - (etat.verif || 0) < 6 * 3600e3) return;
      if (P.Network && !(await P.Network.getStatus()).connected) return;
      etat.verif = Date.now(); await prefEcrire('contenu.etat', etat);
      const r = await fetchOrig(DISTANT + 'manifeste.json', { cache: 'no-store' });
      if (!r.ok) return;
      const m = await r.json();
      const courant = etat.actif ? etat.actif.version : 0;
      if (!valider(m) || m.version <= Math.max(embarque.version || 0, courant)) return;
      if (etat.dernierEchec && etat.dernierEchec.version === m.version) return; // déjà refusée
      // seuls les fichiers différents du contenu embarqué sont téléchargés
      const aPrendre = Object.entries(m.fichiers).filter(([rel, f]) => !(embarque.fichiers && embarque.fichiers[rel] && embarque.fichiers[rel].sha256 === f.sha256));
      const dossier = `contenu/v${m.version}`, fichiers = {};
      for (const [rel, f] of aPrendre) {
        const rep = await fetchOrig(DISTANT + rel, { cache: 'no-store' });
        if (!rep.ok) throw new Error('téléchargement');
        const octets = await rep.arrayBuffer();
        if (octets.byteLength !== f.taille || hex(await crypto.subtle.digest('SHA-256', octets)) !== f.sha256) throw new Error('empreinte');
        const texte = new TextDecoder().decode(octets);
        JSON.parse(texte);
        await FS.writeFile({ path: `${dossier}/${rel}`, directory: DIR, data: texte, encoding: 'utf8', recursive: true });
        fichiers[rel] = f.sha256;
      }
      if (!Object.keys(fichiers).length) return;
      if (etat.precedent) effacer(etat.precedent.dossier);
      etat.precedent = etat.actif;
      etat.actif = { version: m.version, dossier, fichiers };
      etat.essai = { version: m.version, demarrages: 0 };
      await prefEcrire('contenu.etat', etat); // utilisée à partir de la page suivante
    } catch (e) {
      /* paquet refusé ou réseau coupé : on garde le contenu actuel */
    } finally { enCours = false; }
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
    if (APPLE_ACTIF) ajouterApple(c);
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
  function ajouterApple(c) {
    const poser = () => {
      const g = [...document.querySelectorAll('button')].find((b) => /Google/.test(b.textContent) && !b.dataset.natifApple);
      if (!g) return false;
      g.dataset.natifApple = '1';
      const a = document.createElement('button'); a.type = 'button'; a.className = g.className; a.textContent = 'Continuer avec Apple';
      a.style.cssText = 'background:#000;color:#fff';
      a.addEventListener('click', async () => { a.disabled = true; const { error } = await c.auth.signInWithOAuth({ provider: 'apple' }); if (error) a.disabled = false; });
      g.after(a); return true;
    };
    if (!poser()) { const mo = new MutationObserver(() => { if (poser()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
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
      location.href = versPage(chemin.replace(/\/{2,}/g, '/')) + u.search.replace(/[<>"']/g, '') + u.hash;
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
      fetchOrig(ROOT + 'assets/appli-collections.json').then((r) => r.json()).catch(() => ({})),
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

    // notifications : choix enregistrés sur l'appareil ; l'envoi sera branché quand les comptes des stores existeront
    const notif = document.createElement('details');
    notif.className = 'acc-card acc-card--prefs natif-notif'; notif.style.setProperty('--c', '#2de2e6');
    const choix = Object.assign({ actus: false, vehicules: false, guides: false }, (PREF && await prefLire('notif.choix')) || {});
    notif.innerHTML = `<summary>Notifications</summary>
      <p class="muted small">Choisis ce que tu veux recevoir. Rien n'est envoyé sans ton accord, et tu peux tout couper ici à tout moment.</p>
      ${SUJETS.map(([k, t]) => `<p class="sheet-l">${t}</p><div class="chips" data-notif="${k}"><button class="chip" type="button" data-v="1" aria-pressed="${choix[k]}">Oui</button><button class="chip" type="button" data-v="0" aria-pressed="${!choix[k]}">Non</button></div>`).join('')}
      <p class="muted small" data-notif-etat>${PUSH_ACTIF ? '' : 'Tes choix sont enregistrés. Les notifications arriveront avec la version de l’appli publiée sur l’App Store et Google Play.'}</p>`;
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
  if (location.pathname.startsWith('/compte/')) {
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
    try { P.StatusBar && P.StatusBar.setStyle({ style: 'DARK' }); P.StatusBar && plateforme === 'android' && P.StatusBar.setBackgroundColor({ color: '#140a22' }); } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auDemarrage); else auDemarrage();
  try {
    P.App && P.App.addListener('backButton', ({ canGoBack }) => {
      const ouvert = document.querySelector('[data-install-ios]:not([hidden]), .drawer.is-open, [aria-modal="true"]:not([hidden])');
      if (ouvert) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
      const accueil = location.pathname === '/' || location.pathname === '/index.html';
      if (canGoBack && !accueil) history.back();
      else P.App.exitApp();
    });
    P.App && P.App.addListener('resume', () => chercherMiseAJour());
  } catch (e) {}
})();
