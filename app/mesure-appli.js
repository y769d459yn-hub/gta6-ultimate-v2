/* GTA 6 Facile, appli seulement : remplace assets/mesure.js (script de mesure du SITE) dans l'appli.
   L'appli n'envoie RIEN au compteur du site (gta6facile.goatcounter.com) : aucune visite, aucun événement.
   Seules les ouvertures sont comptées, et seulement si l'utilisateur l'a activé (sans-commerce.js, compteur gta6facile-appli).
   assets/ n'est jamais remplacé par les mises à jour distantes du contenu : ce fichier reste en place même si une page
   mise à jour charge encore assets/mesure.js. Le bouton « Ne pas compter mes visites » des mentions légales reste
   fonctionnel : il bloque aussi les statistiques de l'appli (clé lg:sans-mesure). */
(() => {
  'use strict';
  const REFUS = 'lg:sans-mesure';
  const refuse = () => { try { return localStorage.getItem(REFUS) === '1'; } catch (e) { return false; } };
  window.LG_EVT = () => {}; // événements du site : jamais envoyés depuis l'appli
  const brancher = () => document.querySelectorAll('[data-mesure-refus]').forEach((b) => {
    const maj = () => { const on = refuse(); b.setAttribute('aria-pressed', String(on)); const sp = b.querySelector('[data-on]'); if (sp) sp.textContent = on ? sp.dataset.on : sp.dataset.off; };
    b.addEventListener('click', () => { try { if (refuse()) localStorage.removeItem(REFUS); else localStorage.setItem(REFUS, '1'); } catch (e) { /* stockage bloqué */ } maj(); });
    maj();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancher, { once: true }); else brancher();
})();
