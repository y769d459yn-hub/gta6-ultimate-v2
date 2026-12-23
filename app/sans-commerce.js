/* GTA 6 Facile, appli seulement : version 1.0.0 destinée aux stores, SANS publicité NI achat intégré.
   Remplace commerce.js dans assets/natif.js (voir scripts/app-bundle.mjs). Aucun mode testeur, aucune fonction cachée.
   Réintégrer la monétisation plus tard : app/MONETISATION.md § « Réintégrer la monétisation ».
   Contient seulement :
   - l'affichage de la version dans le profil ;
   - les statistiques anonymes (une ouverture par jour au plus : système et version, sans cookie ni identifiant),
     DÉSACTIVÉES PAR DÉFAUT : envoyées seulement si l'utilisateur les active (Profil > Préférences, clé lg:stats-appli = 1),
     désactivables au même endroit ; le refus du site (lg:sans-mesure) les bloque aussi ;
   - le texte « Statistiques » de la politique de confidentialité affichée dans l'appli (appliqué ici, dans assets/,
     pour qu'une mise à jour du contenu venue du site ne le remplace pas). */
(() => {
  'use strict';
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const OS = C.getPlatform();
  const CHEMIN = location.pathname === '/' ? '/index.html' : location.pathname;
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } },
  };
  const pret = (f) => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f, { once: true }); else f(); };

  async function version() {
    const main = document.querySelector('main');
    if (!main) return;
    let info = {};
    try { info = await P.App.getInfo(); } catch (e) {}
    const sec = document.createElement('section');
    sec.className = 'wrap acc-sec';
    const p = document.createElement('p');
    p.className = 'muted small';
    p.textContent = `Version ${info.version || ''}${info.build ? ' (' + info.build + ')' : ''}`;
    sec.appendChild(p);
    main.appendChild(sec);
  }

  async function compterOuverture() {
    const jour = new Date().toISOString().slice(0, 10);
    if (ls.get('lg:stats-appli') !== '1' || ls.get('lg:sans-mesure') === '1' || ls.get('natif.stat.jour') === jour || ls.get('natif.essai') === '1') return;
    ls.set('natif.stat.jour', jour);
    let v = ''; try { v = (await P.App.getInfo()).version || ''; } catch (e) {}
    const p = `appli/ouverture/${OS}/${String(v).replace(/[^0-9.]/g, '').slice(0, 12) || 'inconnue'}`;
    const u = `https://gta6facile-appli.goatcounter.com/count?${new URLSearchParams({ p, t: p, e: 'true', rnd: Math.random().toString(36).slice(2) })}`;
    try { await fetch(u, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' }); } catch (e) { ls.set('natif.stat.jour', null); }
  }

  const TEXTE_STATS = "l'application peut compter ses ouvertures (au plus une par jour) avec GoatCounter, uniquement si tu l'actives dans Profil, puis Préférences, « Statistiques anonymes » : elles sont désactivées par défaut et tu peux les désactiver à tout moment au même endroit. Aucun cookie, aucun identifiant de l'appareil ou de la personne ; sont enregistrés seulement le système (iPhone ou Android), la version de l'application et le type de navigateur intégré (User-Agent), sur un compteur réservé à l'application, distinct de celui du site : aucune localisation (ni pays, ni région) et aucune session ne sont enregistrées. Les téléchargements et les achats sont comptés par l'App Store et Google Play.";
  function politiqueAppli() {
    const p = [...document.querySelectorAll('#appli p')].find((x) => /^\s*Statistiques/.test(x.textContent));
    if (!p) return;
    p.textContent = '';
    const b = document.createElement('b'); b.textContent = 'Statistiques (désactivées par défaut) :';
    p.append(b, ' ' + TEXTE_STATS);
  }

  pret(() => {
    if (CHEMIN.startsWith('/compte/')) version().catch(() => {});
    if (CHEMIN.startsWith('/mentions-legales/')) politiqueAppli();
    setTimeout(() => compterOuverture().catch(() => {}), 3000);
  });
})();
