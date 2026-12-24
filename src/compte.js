/* GTA 6 Facile — comptes visiteurs (Supabase) : connexion, inscription et synchronisation des favoris.
   La configuration (window.LG_SB = { url, cle }) est ajoutée en tête de ce fichier au build.
   Sans compte, rien ne change : tout reste dans le navigateur. La bibliothèque Supabase n'est chargée
   que sur la page « Mon espace » ou quand une session existe déjà. */
(() => {
  'use strict';
  // les autres scripts (administration) attendent cette promesse : { sb, user } ou null sans compte
  let pret; window.LG_COMPTE = new Promise((ok) => { pret = ok; });
  const CFG = window.LG_SB; if (!CFG || !CFG.url || !CFG.cle) return pret(null);
  const ROOT = document.body.dataset.root || './';
  const REF = CFG.url.replace(/^https:\/\//, '').split('.')[0];
  const SESSION = `sb-${REF}-auth-token`;
  const CLES = { favs: 'lg:favs', done: 'lg:done', missions: 'lg:missions', trouves: 'lg:carte-trouves' };
  const ATTENTE = 'lg:sync-attente'; // modification locale pas encore arrivée sur le compte (hors connexion)
  const UID = 'lg:sb-uid';
  const ANCIEN = 'lg:sb-ancien'; // dernier compte déconnecté sur ce navigateur : ses données ne vont jamais dans un autre compte
  const BASE = 'lg:sync-base'; // dernier état commun navigateur / compte : sert à reconnaître une suppression lors d'une fusion
  const page = document.querySelector('[data-auth]');
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* */ } } };
  // Invitation facultative : les sauvegardes restent locales sans compte.
  if (!page && !ls.get(SESSION)) {
    // V2 : observe les actions utilisateur après les gestionnaires existants,
    // sans remplacer Storage.prototype pour les visiteurs anonymes.
    const countKey = 'lg:invite-v2-count', timeKey = 'lg:invite-v2-last';
    const size = (v) => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.length : 0; } catch (_) { return 0; } };
    const snapshot = () => Object.values(CLES).map(k => size(ls.get(k)));
    const eligible = () => !ls.get(SESSION) && Date.now() - (Number(ls.get(timeKey)) || 0) >= 72 * 3600000;
    let pending = false;
    const messages = {
      favs: ['Conserve tes favoris', 'Retrouve ta collection sur tous tes appareils.'],
      done: ['Sauvegarde tes astuces', 'Retrouve les astuces que tu as déjà réalisées.'],
      missions: ['Sauvegarde ton aventure', 'Retrouve tes missions terminées sur tous tes appareils.'],
      trouves: ['Conserve tes découvertes', 'Retrouve les objets que tu as déjà collectés sur Leonida.']
    };
    function showInvite(categorie) {
      if (!eligible() || document.querySelector('[data-player-invite]')) return;
      const box = document.createElement('aside');
      box.dataset.playerInvite = '1';
      box.setAttribute('aria-label', 'Sauvegarder ta progression');
      box.setAttribute('aria-live', 'polite');
      box.style.cssText = 'position:fixed;z-index:2147483000;bottom:calc(115px + env(safe-area-inset-bottom, 0px));right:12px;left:12px;max-width:360px;margin-left:auto;padding:12px;border:1px solid #77405e;border-radius:14px;background:#191223;color:#fff;box-shadow:0 6px 24px #0008;font:inherit;box-sizing:border-box';
      box.innerHTML = '<div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1"><strong>Conserve ta progression</strong><div style="font-size:13px;color:#d5c9df;margin-top:4px">Retrouve tes découvertes sur tous tes appareils.</div></div><button type="button" aria-label="Fermer l’invitation" style="background:transparent;color:inherit;border:0;font-size:24px;min-width:44px;min-height:44px;cursor:pointer">×</button></div>';
      const [titre, description] = messages[categorie] || messages.favs;
      box.querySelector('strong').textContent = titre;
      box.querySelector('strong').nextElementSibling.textContent = description;
      const link = document.createElement('a');
      link.href = ROOT + 'compte/?vue=inscription';
      link.textContent = 'Créer mon compte gratuit';
      link.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:44px;background:#a91d78;color:white;border-radius:9px;margin-top:8px;text-decoration:none;font-weight:700';
      box.append(link);
      box.querySelector('button').addEventListener('click', () => box.remove());
      document.body.append(box);
      // Mesure facultative : aucune donnée de compte ni adresse IP envoyée par le navigateur.
      try {
        const invitation_id = crypto.randomUUID();
        const source = ({favs:'favoris', done:'astuces', missions:'missions', trouves:'carte'})[categorie] || 'autre';
        const envoyer = async evenement => {
          try {
            const r = await fetch(CFG.url.replace(/\/$/, '') + '/functions/v1/conversion-invitations', {
              method: 'POST', headers: {'Content-Type':'application/json'},
              body: JSON.stringify({p_id: invitation_id, p_evenement: evenement, p_source: source}),
              keepalive: true, credentials: 'omit'
            });
            return r.ok;
          } catch (_) { return false; }
        };
        const vue = envoyer('invitation_vue');
        link.addEventListener('click', () => {
          // Attendre la vue avant le clic : la base exige cet ordre.
          vue.then(ok => { if (ok) return envoyer('invitation_clic'); });
        }, {once:true});
      } catch (_) { /* Les statistiques ne doivent jamais bloquer le joueur. */ }
      ls.set(timeKey, String(Date.now()));
      ls.set(countKey, '0');
    }
    function enregistrerInvitation(categorie) {
      if (!eligible()) return;
      const n = Math.min(2, (Number(ls.get(countKey)) || 0) + 1);
      ls.set(countKey, String(n));
      if (n >= 2 && !pending) {
        pending = true;
        setTimeout(() => { pending = false; showInvite(categorie); }, 300);
      }
    }
    // La carte signale explicitement un nouveau repère enregistré.
    document.addEventListener('lg:carte-sauvegarde', () => enregistrerInvitation('trouves'));
    document.addEventListener('click', () => {
      if (!eligible()) return;
      const before = snapshot();
      setTimeout(() => {
        if (!eligible()) return;
        const apres = snapshot();
        // Les repères de carte sont comptés uniquement par leur événement dédié.
        const index = apres.findIndex((n, i) => Object.keys(CLES)[i] !== 'trouves' && n > before[i]);
        if (index >= 0) enregistrerInvitation(Object.keys(CLES)[index]);
      }, 0);
    }, true);
  }
  if (!page && !ls.get(SESSION)) return pret(null); // pas de compte sur cet appareil : rien à faire

  const $ = (s, c = document) => c.querySelector(s);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (t) => (window.LG && window.LG.toast ? window.LG.toast(t, 'user') : null);
  let sb = null, user = null, pousse = null, applique = false;

  function charger() {
    return new Promise((ok, ko) => {
      if (window.supabase) return ok();
      const s = document.createElement('script'); s.src = ROOT + 'assets/supabase.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
    });
  }

  // ---------- données locales <-> distantes ----------
  const lire = (k, d) => { try { const v = ls.get(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const local = () => Object.fromEntries(Object.entries(CLES).map(([n, k]) => [n, lire(k, [])]));
  const cleFav = (x) => x.type + ':' + x.id;
  // réunion des deux côtés ; avec un état commun (base), un élément présent dans la base mais retiré d'un côté
  // reste retiré (une suppression faite sur un appareil ne réapparaît pas après une fusion)
  function fusion(a, b, base) {
    const out = {};
    for (const n of Object.keys(CLES)) {
      const k = n === 'favs' ? cleFav : (x) => String(x);
      const A = a[n] || [], B = b[n] || [], Z = base ? new Set((base[n] || []).map(k)) : null;
      const dansA = new Set(A.map(k)), dansB = new Set(B.map(k)), vus = new Set(), r = [];
      for (const x of [...A, ...B]) { const c = k(x); if (vus.has(c)) continue; vus.add(c); if (Z && Z.has(c) && !(dansA.has(c) && dansB.has(c))) continue; r.push(x); }
      out[n] = r;
    }
    out.favs.sort((x, y) => (y.ts || 0) - (x.ts || 0));
    return out;
  }
  // première connexion d'un compte sur ce navigateur : les données d'un autre compte sont mises de côté pour lui
  // (jamais versées dans ce compte) ; celles d'un invité sont reprises ; celles mises de côté pour ce compte reviennent
  function baseCompte() {
    const ancien = ls.get(UID) || ls.get(ANCIEN);
    let d = local();
    if (ancien && ancien !== user.id) { ls.set('lg:sauve:' + ancien, JSON.stringify(d)); d = {}; }
    // progression sans propriétaire connu (invité, ou compte déconnecté avant ce correctif, qui ne laissait aucune trace) :
    // jamais versée d'office dans un compte ; refusée, elle reste de côté sur ce navigateur, rien n'est effacé
    else if (!ancien && Object.values(d).some((l) => l && l.length) && !window.confirm('Ce navigateur contient une progression qui n’est rattachée à aucun compte (favoris, missions, collections…).\n\nOK : l’ajouter à ton compte.\nAnnuler : la laisser de côté sur ce navigateur, sans l’ajouter.')) {
      ls.set('lg:sauve:sans-compte', JSON.stringify(fusion(d, lire('lg:sauve:sans-compte', null) || {}))); d = {};
    }
    const sv = lire('lg:sauve:' + user.id, null); if (sv) { d = fusion(d, sv); ls.del('lg:sauve:' + user.id); }
    ls.del(ANCIEN); ls.del(BASE);
    return d;
  }
  function ecrireLocal(d) {
    applique = true;
    const avant = local();
    Object.entries(CLES).forEach(([n, k]) => ls.set(k, JSON.stringify(d[n] || [])));
    applique = false;
    if (window.LG) { window.LG.syncFavs && window.LG.syncFavs(); window.LG.syncDone && window.LG.syncDone(); }
    document.dispatchEvent(new CustomEvent('lg:remote'));
    // pages qui lisent ces données au chargement : on recharge une fois si elles ont changé
    const change = (n) => JSON.stringify(avant[n]) !== JSON.stringify(d[n] || []);
    if (((change('missions') && document.querySelector('[data-missions]')) || (change('trouves') && document.querySelector('[data-atlas-page]'))) && !sessionStorage.getItem('lg:rechargé')) {
      sessionStorage.setItem('lg:rechargé', '1'); location.reload();
    }
  }
  async function envoyer() {
    if (!sb || !user) return;
    const { error } = await sb.from('espace').upsert({ user_id: user.id, donnees: local(), maj: new Date().toISOString() });
    if (!error) { ls.del(ATTENTE); ls.set(BASE, JSON.stringify(local())); } // tout est bien arrivé sur le compte
    etat(error ? 'erreur' : 'ok');
  }
  const plusTard = () => { clearTimeout(pousse); pousse = setTimeout(envoyer, 800); };
  // toute modification des favoris ou de la progression part vers le compte
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { setItem.call(this, k, v); if (!applique && user && this === window.localStorage && Object.values(CLES).includes(k)) { setItem.call(this, ATTENTE, '1'); plusTard(); } };

  async function synchroniser() {
    const { data, error } = await sb.from('espace').select('donnees').eq('user_id', user.id).maybeSingle();
    if (error) { etat('erreur'); return; }
    const distant = (data && data.donnees) || {};
    if (ls.get(UID) !== user.id) { // première connexion de ce compte sur cet appareil
      ecrireLocal(fusion(baseCompte(), distant)); ls.set(UID, user.id); await envoyer();
      const n = (local().favs || []).length; if (n) toast(`${n} favori${n > 1 ? 's' : ''} sur ton compte`);
    } else if (data && ls.get(ATTENTE)) { // modifications faites ici sans réseau, pas encore envoyées : on fusionne au lieu d'écraser
      ecrireLocal(fusion(local(), distant, lire(BASE, null))); await envoyer();
    } else if (data) { ecrireLocal({ ...local(), ...distant }); ls.set(BASE, JSON.stringify(local())); etat('ok'); } else await envoyer();
    sessionStorage.removeItem('lg:rechargé');
  }

  // ---------- page « Mon espace » ----------
  function etat(t) {
    const e = page && $('[data-auth-sync]', page); if (!e) return;
    e.textContent = t === 'ok' ? 'Favoris et progression synchronisés' : t === 'erreur' ? 'Synchronisation impossible pour l’instant, réessaie plus tard.' : 'Synchronisation…';
    e.dataset.state = t;
  }
  function msg(t, ok = false) { const m = $('[data-auth-msg]', page); m.hidden = !t; m.textContent = t || ''; m.dataset.ok = ok ? '1' : ''; }
  const FR = (e) => {
    const t = (e && e.message) || '';
    if (/Invalid login credentials/i.test(t)) return 'E-mail ou mot de passe incorrect.';
    if (/Email not confirmed/i.test(t)) return 'Confirme d’abord ton adresse : ouvre le lien reçu par e-mail.';
    if (/already registered|already been registered/i.test(t)) return 'Un compte existe déjà avec cette adresse. Connecte-toi.';
    if (/at least 6|Password should/i.test(t)) return 'Le mot de passe doit faire au moins 8 caractères.';
    if (/rate limit|too many/i.test(t)) return 'Trop de tentatives. Patiente quelques minutes.';
    if (/valid email|invalid email/i.test(t)) return 'Adresse e-mail invalide.';
    if (/fetch|network/i.test(t)) return 'Connexion impossible. Vérifie ta connexion internet.';
    return 'Une erreur est survenue. Réessaie.';
  };
  function vue(nom) {
    page.dataset.vue = nom;
    page.querySelectorAll('[data-auth-view]').forEach((v) => { v.hidden = v.dataset.authView !== nom; });
    page.querySelectorAll('[data-auth-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.authTab === nom)));
    msg('');
  }
  function afficher() {
    if (!page) return;
    $('[data-auth-off]', page).hidden = !!user; $('[data-auth-on]', page).hidden = !user;
    if (user) { $('[data-auth-email]', page).textContent = user.email || ''; }
    const adm = $('[data-auth-admin]', page);
    if (adm) { adm.hidden = true; if (user) sb.rpc('est_admin').then(({ data }) => { adm.hidden = data !== true; }); }
    document.querySelectorAll('[data-auth-label]').forEach((e) => { e.textContent = user ? 'Mon compte' : 'Mon espace'; });
  }
  function brancherPage() {
    const lien = location.href.split('#')[0].split('?')[0];
    page.querySelectorAll('[data-auth-tab]').forEach((b) => b.addEventListener('click', () => vue(b.dataset.authTab)));
    page.querySelectorAll('[data-auth-go]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); vue(b.dataset.authGo); }));
    const occupe = (f, on) => { const b = f.querySelector('button[type=submit]'); if (b) { b.disabled = on; b.classList.toggle('is-busy', on); } };
    $('[data-form=connexion]', page).addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; occupe(f, true); msg('');
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.mdp.value });
      occupe(f, false); if (error) msg(FR(error)); else f.reset();
    });
    // Inscription compacte : amélioration progressive du formulaire existant.
    const inscription = $('[data-form=inscription]', page);
    const confirmation = inscription.querySelector('input[name="mdp2"]');
    const mdp = inscription.querySelector('input[name="mdp"]');
    if (mdp) {
      const style = document.createElement('style');
      style.textContent = `[data-auth][data-vue="inscription"] .auth-why{display:none!important}
        [data-form="inscription"] .lg-password{position:relative;display:block;width:100%}
        [data-form="inscription"] .lg-password input{width:100%;box-sizing:border-box;padding-right:52px!important}
        [data-form="inscription"] .lg-password button{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:44px;min-height:44px;display:grid;place-items:center;background:transparent;color:inherit;border:0;cursor:pointer;padding:0;border-radius:8px}
        [data-form="inscription"] .lg-password button:focus-visible{outline:2px solid #f51db4}
        [data-form="inscription"] .lg-register{background:#f51db4!important;color:#160916!important;border:0!important;font-weight:800;min-height:48px}
        [data-form="inscription"] .lg-register:disabled{opacity:.65}
        [data-form="inscription"] .lg-benefits{display:grid;gap:4px;font-size:13px;line-height:1.4;padding:10px 12px;background:#201724;border-radius:12px;color:#f5edf8}
        [data-form="inscription"] .lg-benefits strong{font-size:15px}`;
      document.head.append(style);
      const bouton = document.createElement('button');
      bouton.type = 'button';
      const oeil = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
      const etatMdp = (visible) => {
        mdp.type = visible ? 'text' : 'password';
        bouton.setAttribute('aria-label', visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
        bouton.setAttribute('aria-pressed', String(visible));
        bouton.innerHTML = visible ? oeil.replace('</svg>', '<path d="M3 3l18 18"/></svg>') : oeil;
      };
      const masquer = () => etatMdp(false);
      masquer();
      bouton.addEventListener('click', () => etatMdp(mdp.type !== 'text'));
      const champ = document.createElement('span'); champ.className = 'lg-password';
      mdp.before(champ); champ.append(mdp, bouton);
      mdp.placeholder = '8 caractères minimum';
      const aide = mdp.closest('label').querySelector('small'); if (aide) aide.remove();
      const email = inscription.querySelector('input[name="email"]'); if (email) email.placeholder = 'ton@email.fr';
      inscription.addEventListener('reset', masquer);
      page.querySelectorAll('[data-auth-tab], [data-auth-go]').forEach(b => b.addEventListener('click', masquer));
      if (confirmation) confirmation.closest('label').remove();
      const avantages = document.createElement('div'); avantages.className = 'lg-benefits';
      ['100 % gratuit · Sans abonnement', '✓ Tes véhicules et guides favoris', '✓ Tes missions et découvertes', '✓ Ta progression sur tous tes appareils'].forEach((texte, i) => {
        const ligne = document.createElement(i === 0 ? 'strong' : 'span'); ligne.textContent = texte; avantages.append(ligne);
      });
      inscription.prepend(avantages);
      const consentement = inscription.querySelector('.auth-check span');
      const confidentialite = consentement && consentement.querySelector('a');
      if (confidentialite) {
        confidentialite.textContent = 'Confidentialité';
        consentement.replaceChildren(document.createTextNode('J’accepte que mon e-mail serve uniquement à mon compte. '), confidentialite);
      }
      const submit = inscription.querySelector('button[type="submit"]');
      if (submit) { submit.textContent = 'Créer mon compte gratuit'; submit.classList.add('lg-register'); }

    }
    // Connexion et inscription Google via Supabase.
    for (const mode of ['connexion', 'inscription']) {
      const form = $('[data-form=' + mode + ']', page);
      const bloc = document.createElement('div');
      bloc.style.cssText = 'display:grid;gap:10px;margin-bottom:8px';
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:12px;background:#fff;color:#202124;border:1px solid #dadce0;border-radius:12px;min-height:48px;font:inherit;font-weight:700;cursor:pointer;width:100%';
      bouton.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.5a12 12 0 0 1 0-7V15.2H5.8a20 20 0 0 0 0 17.6z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15.2l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"/></svg><span>Continuer avec Google</span>';
      const sep = document.createElement('div');
      sep.textContent = 'ou avec ton e-mail';
      sep.style.cssText = 'text-align:center;font-size:13px;opacity:.8';
      const info = document.createElement('small');
      info.textContent = 'Ton adresse e-mail sert uniquement à ton compte. ';
      const privacy = $('[data-form=inscription] .auth-check a', page);
      if (privacy) info.append(privacy.cloneNode(true));
      bloc.append(bouton, info, sep);
      const avantages = form.querySelector('.lg-benefits');
      if (avantages) avantages.after(bloc); else form.prepend(bloc);
      bouton.addEventListener('click', async () => {
        bouton.disabled = true; msg('');
        try {
          const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: lien } });
          if (error) { msg(FR(error)); bouton.disabled = false; }
        } catch (e) { msg(FR(e)); bouton.disabled = false; }
      });
    }
    $('[data-form=inscription]', page).addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; msg('');
      if (f.mdp.value.length < 8) return msg('Le mot de passe doit faire au moins 8 caractères.');
      if (f.mdp2 && f.mdp.value !== f.mdp2.value) return msg('Les deux mots de passe ne sont pas identiques.');
      if (!f.ok.checked) return msg('Coche la case pour accepter l’utilisation de ton e-mail.');
      occupe(f, true);
      const { data, error } = await sb.auth.signUp({ email: f.email.value.trim(), password: f.mdp.value, options: { emailRedirectTo: lien } });
      occupe(f, false);
      if (error) return msg(FR(error));
      if (data && data.session) { f.reset(); return; }
      f.reset(); vue('connexion'); msg('Vérifie ta boîte e-mail (et tes courriers indésirables). Si tu reçois un lien de confirmation, ouvre-le pour activer ton compte, puis connecte-toi.', true);
    });
    $('[data-form=oubli]', page).addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; occupe(f, true);
      const { error } = await sb.auth.resetPasswordForEmail(f.email.value.trim(), { redirectTo: lien });
      occupe(f, false); if (error) msg(FR(error)); else msg('Si un compte existe avec cette adresse, tu vas recevoir un e-mail pour choisir un nouveau mot de passe.', true);
    });
    $('[data-form=nouveau]', page).addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target;
      if (f.mdp.value.length < 8) return msg('Le mot de passe doit faire au moins 8 caractères.');
      occupe(f, true); const { error } = await sb.auth.updateUser({ password: f.mdp.value }); occupe(f, false);
      if (error) msg(FR(error)); else { f.reset(); toast('Mot de passe modifié'); afficher(); }
    });
    $('[data-auth-out]', page).addEventListener('click', async () => { if (ls.get(ATTENTE)) await envoyer().catch(() => {}); await sb.auth.signOut(); ls.set(ANCIEN, ls.get(UID) || ''); ls.del(UID); ls.del(ATTENTE); ls.del(BASE); user = null; afficher(); vue('connexion'); toast('Tu es déconnecté'); });
    $('[data-auth-del]', page).addEventListener('click', async () => {
      if (!confirm('Supprimer ton compte ? Tes favoris restent sur cet appareil, mais ne seront plus sauvegardés en ligne. Cette action est définitive.')) return;
      const { error } = await sb.rpc('supprimer_mon_compte');
      if (error) return msg(FR(error));
      await sb.auth.signOut(); ls.del(UID); ls.del(ATTENTE); ls.del(BASE); ls.del(ANCIEN); user = null; afficher(); vue('connexion'); toast('Compte supprimé');
    });
    vue('connexion');
  }

  // ---------- démarrage ----------
  if (page) page.classList.add('is-loading');
  charger().then(async () => {
    sb = window.supabase.createClient(CFG.url, CFG.cle, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    if (page) brancherPage();
    sb.auth.onAuthStateChange((ev, session) => {
      const avant = user && user.id; user = session ? session.user : null; afficher();
      if (ev === 'PASSWORD_RECOVERY' && page) { $('[data-auth-off]', page).hidden = true; $('[data-auth-on]', page).hidden = false; $('[data-auth-new]', page).hidden = false; $('[data-auth-new] input', page).focus(); }
      if (user && user.id !== avant) { etat('…'); setTimeout(synchroniser, 0); }
    });
    const { data } = await sb.auth.getSession();
    user = data.session ? data.session.user : null; afficher();
    if (page) page.classList.remove('is-loading');
    pret({ sb, get user() { return user; } });
  }).catch(() => { pret(null); if (page) { page.classList.remove('is-loading'); msg('Le service de comptes est momentanément indisponible.'); } });
})();
