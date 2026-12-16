/* GTA 6 Facile — pages du guide dans l'appli : bouton Retour de l'en-tête (l'appli n'a pas de barre de navigateur).
   Retour à la page précédente ; sans historique (page ouverte directement), retour aux Guides de l'appli. */
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('[data-retour]');
  if (!b) return;
  e.preventDefault();
  if (history.length > 1 && document.referrer !== '') history.back();
  else location.href = b.getAttribute('data-retour');
});
