# Préparation à la publication (App Store, Google Play)
Sources officielles consultées le 23/12/2026 : App Review Guidelines d’Apple (dernière mise à jour du 16/10/2026). La page d’aide Play Console n’est pas joignable depuis cet environnement : je me fonde sur l’extrait officiel donné par la recherche.

## Exigences certaines
- Apple 5.1.1(v) : la suppression du compte dans l’appli est obligatoire si l’appli permet de créer un compte. **Présente** (avec révocation Apple).
- Apple 4.8 : si l’appli propose une connexion Google, elle doit aussi offrir un service équivalent qui limite les données collectées (nom et e-mail) et permet de masquer l’e-mail. **« Se connecter avec Apple » est présent.**
- Manifeste de confidentialité : présent (e-mail, nom, identifiant, contenu utilisateur, interactions ; aucun suivi).
- Google Play :
  - pour un compte personnel créé après le 13/11/2023, test fermé avec au moins 12 testeurs inscrits pendant 14 jours d’affilée ;
  - cible API 35 minimum au 31/08/2026 : l’appli cible 36, conforme ;
  - AAB signé obligatoire : **en attente** (consigne).

## Risques majeurs
- **Apple 4.2 (fonctionnalité minimale)** :
  - texte officiel : « Apps that are simply a book or game guide should be submitted to the Apple Books Store » ;
  - l’appli doit aussi dépasser le stade du « site web reconditionné ».
  - Points en faveur de l’appli : mode hors ligne, suivi de progression (garage, arsenal, collections, missions), carte avec repères personnels, badges, navigation native.
  - Ces fonctions doivent apparaître clairement dans la fiche de l’App Store et dans les notes destinées à l’équipe d’Apple.
- **Apple 5.2.1 (propriété intellectuelle)** :
  - interdiction d’utiliser des marques et contenus protégés sans autorisation : nom « GTA », visuels Rockstar ;
  - l’appli doit être soumise par le titulaire des droits ou par une personne autorisée.
  - Il faut l’accord écrit de Take-Two avant toute soumission. L’icône et le nom ne doivent pas laisser croire à une appli officielle.
- Google Play : la politique sur l’usurpation et la propriété intellectuelle pose un risque similaire (non relue ici, page non joignable).

## À faire valider par un juriste
- Usage du nom « GTA 6 » dans le nom de l’appli et sur les captures de la fiche.
- Images d’origine Rockstar (crédits affichés, mais pas d’autorisation écrite).
- Conformité RGPD de la politique de confidentialité (hébergeur Supabase, durée de conservation, droits).
- Classification d’âge : le contenu du jeu (violence, drogue) apparaît dans les textes et les images. À déclarer honnêtement dans les questionnaires (probablement 17+ chez Apple).
