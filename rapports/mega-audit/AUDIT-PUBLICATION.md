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

## Approfondissement Apple 4.1, 4.2 et 5.2 (texte officiel complet, mise à jour du 16/10/2026, lu le 23/12)
### Obligations explicites (texte)
- **4.1(c)** : « You cannot use another developer's icon, brand, or product name in your app's icon or name, without approval from the developer. »
  - Le nom affiché de l'appli est « GTA 6 Facile » : `appName`, `CFBundleDisplayName` et `app_name` Android.
  - Il contient le nom de produit « GTA 6 » de Rockstar/Take-Two. **Contraire au texte sans accord de Take-Two.** C'est le risque le plus direct, plus net que 4.2.
- **5.2.1** : pas de marques ni d'œuvres protégées sans permission. L'appli doit être soumise par le titulaire des droits ou par un licencié.
  - Concerne : le nom, les visuels d'origine Rockstar (photos de véhicules et d'armes « via GTABase » ou « GTA Wiki »), les logos éventuels et le fond de carte.
- **5.2.2** : contenu de services tiers (fond de carte Yanis v18/GTADB sous CC BY 4.0, données OGM, images GTA Wiki sous CC BY-SA, GTABase) : il faut être autorisé par leurs conditions et pouvoir le prouver sur demande.
  - CC BY et CC BY-SA autorisent la réutilisation avec attribution.
  - Les images GTABase et Rockstar n'ont pas de licence connue.
- **4.2** : l'appli doit dépasser le « site reconditionné ». « Apps that are simply a book or game guide should be submitted to the Apple Books Store. »
- **4.2.2** : pas principalement un agrégateur de contenus ni une collection de liens.
- **4.2.3(ii)** : si des ressources doivent être téléchargées pour fonctionner au premier lancement, indiquer leur taille et demander l'accord.
  - Ici, le contenu (127,5 Mo) est embarqué et l'appli fonctionne hors ligne dès l'installation.
  - Le paquet distant (48,8 Mo) n'est qu'une mise à jour : la règle ne s'applique pas au premier lancement. Afficher la taille avant une grosse mise à jour serait une précaution utile.

### Interprétations (non écrites, appréciation de l'examinateur)
- Ce qui place l'appli au-delà du « simple guide » (constaté dans le code) :
  - suivi de progression : garage, arsenal, collections, missions avec cases à cocher ;
  - carte interactive avec repères personnels, filtres, position mémorisée et liens profonds ;
  - profil, badges, favoris, comparateur de véhicules, mode anti-spoiler ;
  - fonctionnement hors ligne complet ; compte facultatif avec synchronisation et suppression.
  - L'examinateur jugera si ces fonctions dominent ou si l'appli reste « un guide ». Rien ne garantit l'issue.
- L'interface iPad en écran large (liste et fiche côte à côte) et le paysage corrigé améliorent l'aspect « app-like ».

### Précautions recommandées (aucune appliquée : identité et fonctions inchangées sans ton accord)
1. Obtenir l'accord écrit de Take-Two (déjà prévu pour les images) **couvrant aussi le nom et l'icône**. Sans cet accord, envisager un nom sans « GTA 6 » (ex. « Facile : guide Leonida »), à décider par toi. C'est une modification d'identité.
2. Captures et texte de la fiche App Store centrés sur les outils (progression, carte, repères, hors ligne) plutôt que sur le contenu encyclopédique.
3. Notes pour l'examinateur :
   - expliquer les fonctions interactives ;
   - fournir un compte de démonstration ;
   - préciser que l'appli n'est pas affiliée à Rockstar.
4. Retirer de l'appli les images sans licence connue (Rockstar, GTABase) ou les remplacer par des pictogrammes tant que l'accord n'est pas obtenu.
5. Afficher la mention « non officiel, non affilié à Rockstar Games ni à Take-Two » dans l'appli et dans la fiche.
