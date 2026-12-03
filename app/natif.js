/* GTA6Facile, couche appli (ajoutée seulement dans l'application mobile, jamais sur le site).
   Phase 1 : liens de dossier, bouton retour Android, barre d'état, écran de démarrage. */
(() => {
  'use strict';
  const C = window.Capacitor;
  document.documentElement.classList.add('est-appli');
  // l'installation « appli web » n'a pas de sens dans l'appli
  const st = document.createElement('style'); st.textContent = '[data-install-zone],[data-install-ios]{display:none!important}'; document.head.appendChild(st);
  // liens fabriqués par les scripts (recherche, carte…) : « dossier/ » → « dossier/index.html »
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    if (!/\.[a-z0-9]+$/i.test(u.pathname)) { e.preventDefault(); location.href = u.pathname.replace(/\/?$/, '/index.html') + u.search + u.hash; }
  }, true);
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  try { P.SplashScreen && P.SplashScreen.hide(); } catch (e) {}
  try { P.StatusBar && P.StatusBar.setStyle({ style: 'DARK' }); P.StatusBar && C.getPlatform() === 'android' && P.StatusBar.setBackgroundColor({ color: '#140a22' }); } catch (e) {}
  // retour Android : page précédente, sinon quitter depuis l'accueil
  try {
    P.App && P.App.addListener('backButton', ({ canGoBack }) => {
      const ouvert = document.querySelector('[data-install-ios]:not([hidden]), .drawer.is-open, [aria-modal="true"]:not([hidden])');
      if (ouvert) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
      const accueil = location.pathname === '/' || location.pathname === '/index.html';
      if (canGoBack && !accueil) history.back();
      else P.App.exitApp();
    });
  } catch (e) {}
})();
