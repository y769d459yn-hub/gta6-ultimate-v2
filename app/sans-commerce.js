/* GTA 6 Facile, appli seulement : version 1.0.0 destinée aux stores, SANS publicité NI achat intégré.
   Remplace commerce.js dans assets/natif.js (voir scripts/app-bundle.mjs). Aucun mode testeur, aucune fonction cachée.
   Réintégrer la monétisation plus tard : app/MONETISATION.md § « Réintégrer la monétisation ».
   Contient seulement :
   - l'affichage de la version dans le profil ;
   - les statistiques anonymes (une ouverture par jour au plus : système et version, sans cookie ni identifiant),
     avec le même refus que le site (bouton des mentions légales). */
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
    if (ls.get('lg:sans-mesure') === '1' || ls.get('natif.stat.jour') === jour || ls.get('natif.essai') === '1') return;
    ls.set('natif.stat.jour', jour);
    let v = ''; try { v = (await P.App.getInfo()).version || ''; } catch (e) {}
    const p = `appli/ouverture/${OS}/${String(v).replace(/[^0-9.]/g, '').slice(0, 12) || 'inconnue'}`;
    const u = `https://gta6facile.goatcounter.com/count?${new URLSearchParams({ p, t: p, e: 'true', rnd: Math.random().toString(36).slice(2) })}`;
    try { await fetch(u, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' }); } catch (e) { ls.set('natif.stat.jour', null); }
  }

  pret(() => {
    if (CHEMIN.startsWith('/compte/')) version().catch(() => {});
    setTimeout(() => compterOuverture().catch(() => {}), 3000);
  });
})();
