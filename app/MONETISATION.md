# Publicités, Premium et statistiques de l'appli

État au 03/12/2026 : **tout est en mode test**. Aucune vraie annonce n'est affichée et aucun vrai paiement n'est possible. Rien ne passera en réel avant que les droits d'exploitation commerciale des contenus Rockstar soient validés.

Code : `app/commerce.js`, chargé uniquement dans l'appli, jamais sur le site. Modules natifs :
- `ios/App/App/AchatsPlugin.swift` (StoreKit 2) ;
- `android/…/AchatsPlugin.java` (Google Play Billing 8) ;
- module AdMob `@capacitor-community/admob` 8.4.2.

## 0. État au 12/12/2026 : version 1.0.0 des stores SANS monétisation
Décision du propriétaire (12/12/2026) : la première version envoyée aux stores ne contient **ni publicité, ni achat, ni mode testeur**.
- Retirés : module AdMob (`@capacitor-community/admob`, identifiants, SKAdNetwork, ATT), Google Play Billing, StoreKit (`AchatsPlugin`), `commerce.js` du paquet, `assets/natif-admob.js`.
- Livré à la place : `app/sans-commerce.js` (version affichée dans le profil + statistiques anonymes).
- Contrôle automatique : `scripts/app-verifier.mjs` refuse toute trace de publicité ou d'achat.

### Réintégrer la monétisation (plus tard, avec ton accord)
1. Sauvegardes : branche `claude/sauvegarde-monetisation-12-12` et release `sauvegarde-2026-12-12-1550` (état complet avec AdMob et Premium en mode test).
2. Sur une nouvelle branche, restaurer les fichiers natifs depuis la sauvegarde :
   `git checkout claude/sauvegarde-monetisation-12-12 -- app/package.json app/package-lock.json app/android/app/build.gradle app/android/app/capacitor.build.gradle app/android/capacitor.settings.gradle app/android/variables.gradle app/android/app/src/main/AndroidManifest.xml app/android/app/src/main/res/values/strings.xml app/android/app/src/main/java/fr/gta6facile/app/MainActivity.java app/android/app/src/main/java/fr/gta6facile/app/AchatsPlugin.java app/ios/App/App/Info.plist app/ios/App/App/AchatsPlugin.swift app/ios/App/App/ContenuPlugin.swift app/ios/App/App.xcodeproj/project.pbxproj app/ios/App/CapApp-SPM/Package.swift app/scripts-ci/essai-android.cjs`
   puis remettre la version 1.0.x dans `package.json`, `build.gradle` et `project.pbxproj`, livrer `commerce.js` et `assets/natif-admob.js` dans `scripts/app-bundle.mjs`, et rétablir le bloc « monétisation » de `scripts/app-verifier.mjs` (même sauvegarde).
3. Relancer les essais, puis mettre à jour les étiquettes de confidentialité (§ 6) et la fiche des stores.
4. Ne jamais livrer en vérification une version avec un mode testeur caché (règle Apple 2.3.1).

## 1. Principes
- **Tout le guide reste gratuit** : carte, missions, astuces, codes, collections, favoris, compte, hors connexion. Premium retire **seulement** les publicités.
- **Pas de publicité** sur :
  - la carte interactive ;
  - le Profil / compte ;
  - la recherche ;
  - les favoris ;
  - l'accueil ;
  - les mentions légales et « À propos ».
- **Où sont les publicités** :
  - une **bannière adaptative** en bas des pages de guides, missions, fiches et codes. La barre d'onglets remonte au-dessus, rien n'est caché ;
  - **dans les listes** de véhicules et de guides, une annonce native discrète marquée « Publicité ». Elle est placée **entre** deux rubriques ou après la liste, jamais au milieu des cartes ni des filtres :
    - véhicules : 3 annonces entre les catégories ;
    - astuces : 1 annonce ;
    - guides : 1 annonce.
  - **une seule forme par page** : bannière ou annonces de liste, jamais les deux.
- **Jamais** d'annonce plein écran, ni d'annonce vidéo qui démarre seule, ni d'annonce à l'ouverture.
- Les annonces s'effacent quand le menu ou la recherche s'ouvrent.

## 2. Consentement (RGPD, Apple, Google)
Ordre, avant toute demande d'annonce :
1. Le **formulaire de consentement de Google (UMP, certifié TCF)** s'affiche quand il est requis (Europe), avec les choix « Accepter » et « Gérer les options ». Il est configuré dans AdMob : `PUBLIER-DEPUIS-IPHONE.md`, étape 8.
2. Sur iPhone, la **demande d'Apple (ATT)** vient ensuite. Le texte est dans `Info.plist` : « Ton choix sert seulement à adapter les publicités de l'appli gratuite. Tu peux refuser : l'appli fonctionne pareil. »
3. Le SDK publicitaire n'est démarré **qu'après** : pas d'annonce sans consentement valable, et un refus ne bloque rien.

Le bouton **Profil → Mes choix publicitaires** rouvre le formulaire de Google pour modifier son choix à tout moment (exigence du RGPD). Classification des annonces : « Teen » au maximum.

## 3. Premium (2,99 €, achat unique, sans abonnement)
- Identifiants des produits :
  - Apple : `fr.gta6facile.app.premium` (non consommable) ;
  - Google : `premium` (produit intégré).
- **Le droit est relu auprès d'Apple ou de Google à chaque lancement**, avant toute publicité :
  - après une **réinstallation**, ou sur un autre appareil du même compte, Premium revient tout seul, sans publicité ;
  - le bouton **Restaurer mes achats** force cette vérification ;
  - si Apple ou Google ne répond pas (hors connexion), le dernier état connu est gardé : un client Premium ne voit pas de publicité dans le métro. Cet état est aussi enregistré dans le stockage natif, que l'iPhone n'efface pas seul ;
  - aucune publicité n'est demandée pendant la vérification ; une réponse arrivée après 4 s est quand même prise en compte.
- Achat en attente (approbation parentale, paiement différé) : Premium s'active tout seul une fois l'achat confirmé.
- Android : chaque achat est **confirmé** (« acknowledge ») ; sinon Google le rembourse au bout de 3 jours.
- Remboursement : Apple et Google retirent l'achat de leur réponse, et Premium disparaît au lancement suivant. Sur iPhone, il disparaît aussitôt si le remboursement arrive pendant l'utilisation. Une annulation d'achat ne retire jamais un Premium déjà acquis.

## 4. Mode test et mode commercial
Réglages en haut de `app/commerce.js` (`REGLAGES`). Ils ne peuvent changer qu'avec une nouvelle version de l'appli : les mises à jour à distance refusent tout fichier de code.

| Mode | Publicités | Premium |
|---|---|---|
| `off` | aucune | offre masquée |
| **`test` (actuel)** | annonces **de démonstration de Google**, seulement en **mode testeur** | offre visible seulement en mode testeur, achats du **bac à sable** (jamais facturés) |
| `prod` | vrais blocs d'annonces, pour tous | offre pour tous |

- **Mode testeur** : Profil → toucher **5 fois** la ligne « Version ».
- **Garde-fous automatiques** (`scripts/app-verifier.mjs`, à chaque compilation) :
  - le mode `prod` est **refusé** sans la variable `MONETISATION_VALIDEE=oui` ;
  - en mode test, tout identifiant AdMob qui n'est pas celui de démonstration de Google est refusé ;
  - en mode test, l'appli n'utilise **que** les blocs de démonstration publiés par Google.

### Passer en mode commercial (après validation des droits, et seulement avec ton accord écrit)
1. Rockstar/Take-Two a donné son accord écrit, ou l'appli est passée en **illustrations originales** (`ILLUSTRATIONS.md`) et ne contient plus d'image Rockstar.
2. Je remplace :
   - les ID d'appli AdMob dans `strings.xml` (Android) et `Info.plist` (iOS) ;
   - les ID des blocs dans `commerce.js` ;
   - `mode: 'prod'` pour la publicité et pour l'achat.
3. Je complète `SKAdNetworkItems` dans `Info.plist` avec la liste complète donnée par Google. Aujourd'hui, seul l'identifiant de Google y est.
4. `app-ads.txt` sur le site (`https://gta6facile.fr/app-ads.txt`, avec ton ID d'éditeur AdMob). C'est une modification de **main**, donc avec ton autorisation.
5. Je mets à jour les questionnaires de confidentialité des stores (§ 6) et la page de confidentialité du site (partie « Publicité » de l'appli).
6. Nouvelle version, envoyée aux stores.

## 5. Statistiques (dans le respect du RGPD)
| Chiffre | Où le lire (depuis l'iPhone) | Données personnelles |
|---|---|---|
| **Téléchargements** | App Store Connect (appli) → Analytics → Téléchargements ; Play Console → Statistiques → Installations | aucune de notre côté (chiffres agrégés d'Apple et de Google) |
| **Utilisateurs actifs** | Play Console → Statistiques → Utilisateurs actifs ; App Store Connect → Analytics → Sessions / appareils actifs (utilisateurs qui ont accepté le partage avec les développeurs) | aucune de notre côté |
| **Ouvertures de l'appli** (nos chiffres) | GoatCounter, compte `gta6facile` → pages `appli/ouverture/ios/…` et `appli/ouverture/android/…` | **aucune** : au plus une fois par jour, seulement le système et la version de l'appli. Pas de cookie, pas d'identifiant. Même bouton de refus que le site |
| **Revenus publicitaires** | appli **AdMob** (iPhone) ou admob.google.com → Rapports | gérées par Google, selon le consentement |
| **Achats Premium** | App Store Connect → Ventes et tendances / Paiements ; Play Console → Rapports financiers / Gestion des commandes | gérées par Apple et Google |

Ce qui n'est **pas** collecté : aucun outil d'analyse tiers (pas de Firebase Analytics), aucun suivi des pages vues dans l'appli, aucun identifiant publicitaire de notre côté.

## 6. Questionnaires des stores
**Aujourd'hui (mode test)** : les publicités ne sont visibles que des testeurs. Les réponses de `store/FICHE-STORES.md` restent justes, avec ces ajouts :
- Google Play, « Contient des annonces » : **Non** tant que le mode est `test`. Passe à **Oui** avec le mode `prod`.
- Apple, note pour la vérification : le paragraphe « Publicités et Premium (mode test) » est ajouté dans la fiche.

**Au passage en mode commercial**, à ajouter selon les pages officielles de Google (« Data disclosure » pour Apple et « Data safety » pour Google Play, pour le SDK Google Mobile Ads) :
- **Apple** :
  - Identifiants → identifiant de l'appareil (publicité tierce, **pistage** si l'utilisateur accepte l'ATT) ;
  - Données d'utilisation → données publicitaires ;
  - Diagnostics ;
  - Localisation approximative (déduite de l'adresse IP).
- **Google Play** :
  - Appareil ou autres ID ;
  - Activité dans l'appli (interactions) ;
  - Infos et performances de l'appli ;
  - Position approximative.
  - Partagées avec un tiers (Google) pour la **publicité**.
- Compte non concerné : Premium ne dépend pas du compte du site. L'achat est lié au compte Apple ou Google.

## 7. Résultats des essais (03/12/2026)
- ✅ **Simulation iPhone et Android : 88 essais sur 88** :
  - Premium validé puis hors connexion, stockage de la page effacé, vérification lente sans publicité, remboursement ;
  - consentement avant toute annonce, ATT seulement sur iPhone ;
  - bannière adaptative de démonstration ;
  - aucune publicité sur la carte, le profil, la recherche, les favoris et l'accueil ;
  - annonces des listes placées hors des listes, filtres intacts, menu qui suspend les annonces ;
  - achat, annulation, réinstallation (Premium relu avant toute annonce), restauration avec et sans achat ;
  - consentement refusé (aucune annonce) ;
  - statistique une fois par jour et refus respecté ;
  - 0 erreur JavaScript.
- ✅ **Téléphone Android virtuel (CI)** :
  - **vraie bannière de démonstration de Google chargée** (411 × 64), consentement « non requis » (serveur hors d'Europe) ;
  - carte sans publicité ;
  - Premium simulé : aucune annonce ;
  - module d'achat présent (Play Store absent de l'émulateur : réponse « indisponible », gérée proprement) ;
  - 0 erreur JavaScript.
- ⬜ **Annonces natives dans les listes** : le serveur de Google a répondu « Internal error » sur l'émulateur. Les emplacements et leur gestion sont en place. Le chargement réel est **à vérifier sur un vrai téléphone**.
- ✅ **Compilation iOS** (Xcode 26) avec AdMob, StoreKit 2 et le consentement.
- ⬜ À faire sur un vrai téléphone avec les comptes :
  - formulaire RGPD en français (message publié dans AdMob) ;
  - demande ATT ;
  - achat dans le bac à sable ou par un testeur de licence ;
  - réinstallation, puis restauration.
