# Publication App Store et Google Play : rapport final (12/12/2026, v2)

Branche : `claude/app-publication`. Rien n'a été fusionné, publié ni payé. Le site en production, le SEO, les titres, descriptions, H1 et URL n'ont pas été touchés.

Sauvegardes :
- release `sauvegarde-2026-12-12-1136` : `app-mobile` avant tout travail ;
- release `sauvegarde-2026-12-12-1550` et branche `claude/sauvegarde-monetisation-12-12` : version complète avec AdMob et Premium (mode test), avant leur retrait.

Niveaux de preuve :
- **[téléphone]** : appareil physique. **Aucun essai de ce type n'a encore été fait.**
- **[CI]** : émulateur Android ou simulateur iPhone dans GitHub Actions.
- **[navigateur]** : simulation iPhone 15 et Pixel 7 dans Chromium, réseau coupé.
- **[code]** : lecture de la configuration ou contrôle automatique.

---

## 1. Tableau de synthèse

### 1.1 Validé (avec preuve)
| Élément | Preuve |
|---|---|
| Module publicitaire Google (AdMob, UMP, ATT, SKAdNetwork) **entièrement retiré** d'iOS et d'Android | [code] dépendance, manifeste, Info.plist, Package.swift, Gradle ; le vérificateur refuse toute trace (essai de réintroduction détecté) |
| Achats Premium retirés (Google Play Billing, StoreKit) ; **aucun mode testeur caché** | [code] AchatsPlugin supprimé ; `natif.js` livré sans code d'achat ni « mode testeur » |
| Monétisation réintégrable proprement | [code] sauvegardes ci-dessus + marche à suivre dans `app/MONETISATION.md` § 0 |
| Job CI qui générait la clé Android supprimé | [code] `app.yml` ; aucun artefact `cle-android-a-copier` n'existe sur le dépôt (0) |
| Aucune clé privée ni secret dans le dépôt | [code] recherche : aucun .p12/.jks/.p8/.pem/.keystore dans le dépôt ni dans l'historique, aucun jeton privé ; seule la clé Supabase **publique** (prévue pour être publique, protégée par les règles d'accès) |
| Outil d'administration (`admin.js`) plus livré dans l'appli | [code] |
| Versions alignées 1.0.0 (iOS `MARKETING_VERSION`, Android `versionName`, `package.json`) | [code] + contrôle automatique |
| Appli à jour avec le site : 0 mise à jour en retard, 758 pages, 5/5 fichiers de données identiques (seule la page admin est exclue, volontairement) | [code] comparaison site/appli ; [CI] contrôle « L'appli contient toutes les mises à jour du site » |
| Contrôle automatique contre un nouveau retard | [CI] avertissement à chaque exécution, **blocage** des tâches TestFlight et Play si `main` a des mises à jour absentes |
| Compilation Android + essai sur émulateur | [CI] voir § 6 |
| Compilation iOS (Xcode 26) + lancement sur simulateur iPhone 16 Pro | [CI] run 48994866529 : succès (lancement et capture seulement) |
| Hors connexion : 20 pages clés, 0 erreur JavaScript, 0 requête externe | [navigateur] iPhone 15 + Pixel 7 |
| Favoris : ajout depuis une fiche, visibles dans « Mes favoris » | [navigateur] ✓ ✓ |
| Garage virtuel : ajout d'un véhicule, conservé après rechargement | [navigateur] ✓ ✓ |
| Comparateur de garages : garage marqué possédé, conservé | [navigateur] ✓ ✓ |
| Carte : 8 107 repères, tuiles affichées hors ligne | [navigateur] ✓ ✓ |
| Images embarquées des fiches (ex. Canis Mesa : 8 affichées, 0 cassée) | [navigateur] ✓ ✓ |
| Mises à jour à distance conformes (Apple 2.5.2 ; Google « Device and Network Abuse ») : seulement HTML, JSON et images, empreinte SHA-256, aucun script accepté, `assets/` intouchable | [code] ; [CI] essai Android « refus empreinte/chemin/code » (§ 6) |
| Politique de confidentialité en ligne : décrit déjà l'appli sans publicité (comptes, GoatCounter anonyme, suppression) | lecture de gta6facile.fr/mentions-legales (aucune modification nécessaire) |
| Déclarations de confidentialité cohérentes avec les modules réellement présents | [code] § 4 |

### 1.2 Restant à tester (sur vrais téléphones, procédure : `app/ESSAIS-SUR-TELEPHONE.md`)
Lancement hors ligne ; carte ; garage virtuel ; favoris ; images HD (en ligne) ; connexion e-mail, Google et Apple ; synchronisation site ↔ appli ; suppression du compte et révocation Apple ; mise à jour à distance réelle ; absence de pub et d'achat ; performances et batterie ; rotation et iPad ; liens externes.

### 1.3 Risques de refus
| Risque | Niveau | Solution |
|---|---|---|
| Images Rockstar (328 images de véhicules et autres photos) : Apple 5.2.1 et 5.2.2, Google « Propriété intellectuelle » | **élevé** | § 3 (options A à E) |
| Nom sous l'icône « GTA 6 Facile » et logo-texte « GTA 6 FACILE » dans l'en-tête de l'appli et sur les captures | **moyen à élevé** | renommer l'appli « Guide Facile » (§ 3.3) |
| Apple 4.2 (fonctionnalité minimale : « site emballé ») | moyen | mettre en avant le hors-ligne, la carte, le garage virtuel, les favoris et la connexion native ; captures orientées fonctions ✅ |
| Apple 4.8 : Sign in with Apple à configurer (Google étant proposé) | moyen | étape 2.4 du § 5 |
| Apple 2.1 (plantage ou connexion impossible pendant la vérification) | moyen | compte de démonstration + essais sur téléphone |
| Google : test fermé obligatoire (12 testeurs × 14 jours) pour un compte personnel récent | certain (délai) | recruter les testeurs tôt |
| Google : pages 16 Ko (01/02/2027) | faible | contrôle CI (§ 6) |
| Déclarations de confidentialité | faible | réponses du § 4 |

### 1.4 Démarches personnelles : voir § 5 (ordre exact).

---

## 2. Pourquoi `app-mobile` avait 81 mises à jour de retard
- **Faits constatés** :
  - `app-mobile` n'est mise à jour que par une fusion manuelle de `main` ; aucun automatisme ne le faisait ni ne le signalait.
  - Mes synchronisations « applis » des 10 au 12/12 ont été faites sur `claude/appli-images-1280` (PR brouillon #223, Capacitor 7, sans AdMob ni Premium). Elles ont été reconstruites et contrôlées là-bas, ce qui donnait l'impression que « les applis » étaient à jour.
  - La CI de l'appli ne compare que les fichiers modifiés, pas les mises à jour manquantes.
- **Correction** :
  - fusion de `main` et de la branche images dans `claude/app-publication` ;
  - nouveau contrôle CI « L'appli contient toutes les mises à jour du site (main) » : avertissement à chaque exécution, **échec bloquant** pour les tâches TestFlight et Play.
- **À faire avec ton accord** : fusionner `claude/app-publication` dans `app-mobile` (ou faire d'elle la branche de référence), puis fermer #223, devenu redondant.

## 3. Droits d'auteur : images, nom, logo, captures

### 3.1 Inventaire (données internes `data/catalogue.json`, 12/12)
| Élément | Nombre | Origine | Droits |
|---|---|---|---|
| Images de véhicules (catalogue, + 271 miniatures dérivées) | **328** fichiers (326 fiches illustrées) | Rockstar Games, via GTA Wiki : 264 ; via GTABase : 54 ; site officiel : 7 ; via Fandom : 1 | Rockstar / Take-Two. GTA Wiki et GTABase n'ont **aucun** droit à céder : ils hébergent des captures de Rockstar |
| Photos (31), photos de lieux (12), vignettes (100) | 143 | captures Rockstar via GTA Wiki ; vignettes dérivées de la carte communautaire | Rockstar ; vignettes : CC BY 4.0 (GTADB) |
| Images créditées gta6guide.fr | **0** | les 3 images signalées le 03/12 ne figurent plus dans les crédits | — |
| Tuiles de la carte | 359 | « Yanis v18 », GTADB, **CC BY 4.0**, recolorées | licence libre, crédit affiché (bouton « Sources ») ; la géographie représente toutefois le monde de Rockstar |
| Données de repères OGM | — | CC BY 4.0, crédit affiché | faible |
| Icône, logo « palmier néon », pictogrammes, textes | — | créations du site | à nous |
| Captures stores (`app/store/captures*`) | 36 | écrans de l'appli ; carte communautaire visible ; **aucune** photo Rockstar | faible, mais « GTA 6 » est lisible dans l'en-tête |

### 3.2 Ce que disent les règles (faits)
- Rockstar autorise un usage **occasionnel et non commercial** de ses contenus par les fans (« Policy on posting copyrighted Rockstar Games material ») ; ce n'est pas une licence.
- Apple 5.2.1 et 5.2.2 : ne pas utiliser de contenus protégés de tiers sans autorisation. Apple peut demander une preuve d'autorisation.
- Google : règle « Propriété intellectuelle » et règle « Usurpation d'identité » (nom ou icône pouvant laisser croire à une appli officielle).
- Hypothèse (non prouvée) : l'appli étant désormais **gratuite, sans publicité ni achat**, elle se rapproche de l'usage « non commercial » toléré par Rockstar. Cela réduit le risque d'une réclamation de Take-Two, mais **ne garantit pas** l'acceptation par Apple ou Google.

### 3.3 Solutions proposées (aucune image supprimée pour l'instant)
| Option | Effet sur le risque | Attractivité | Travail |
|---|---|---|---|
| **A. Statu quo** (328 images embarquées, crédits affichés) | élevé | maximale | aucun |
| **B. Images à la demande** : l'appli n'embarque plus les captures Rockstar ; elle les affiche depuis gta6facile.fr quand le réseau est là, comme le site, avec une illustration neutre hors ligne | moyen (l'appli ne « distribue » plus les fichiers) | très bonne en ligne | 1 jour ; appli ~70 Mo plus légère |
| **C. Mode « illustrations originales »** (déjà codé) : pictogrammes et visuels neutres à la place des images Rockstar, partout | faible | correcte, moins spectaculaire | quelques heures ; visuels à améliorer (silhouettes vectorielles dessinées par catégorie, **jamais d'IA**) |
| **D. Mixte (recommandé pour la 1re vérification)** : C dans le binaire envoyé aux stores + B en ligne seulement après acceptation | faible au départ | bonne | B + C |
| **E. Autorisation écrite** de Take-Two (copyright@take2games.com) | nul si accordée | maximale | demande à faire par toi ; réponse incertaine et lente |

**Nom et logo** :
- Nom sous l'icône : passer de « GTA 6 Facile » à **« Guide Facile »**. C'est une modification d'une ligne dans 3 fichiers de l'appli, sans effet sur le site.
- En-tête de l'appli : remplacer le texte « GTA 6 FACILE » par « GUIDE FACILE », seulement dans l'appli. Ensuite, régénérer les captures.
- Le site reste inchangé, et « GTA 6 » reste dans la description, comme référence, avec la mention de non-affiliation.

## 4. Confidentialité : déclarations conformes aux modules présents
Modules natifs réellement présents :
- Capacitor : App, Browser, Filesystem, Network, Preferences, Share, SplashScreen, StatusBar ;
- `ContenuPlugin` (mises à jour) ;
- `ApplePlugin` (Sign in with Apple).

Services en ligne :
- Supabase (compte, synchronisation) ;
- GoatCounter (une ouverture par jour, anonyme) ;
- gta6facile.fr (contenu).

**Aucun SDK publicitaire ni d'analyse tiers.**

**Apple (« Confidentialité de l'app »)**
- Pistage : **Non**.
- Données **liées** à l'utilisateur, pour la fonctionnalité de l'app : adresse e-mail, nom (si fourni par Google ou Apple), identifiant utilisateur, autre contenu (favoris, progression, garage).
- Prudence recommandée : « Interaction avec le produit », **non liée**, Analytique (GoatCounter).
- Identique à `PrivacyInfo.xcprivacy` (NSPrivacyTracking = false).

**Google Play (« Sécurité des données »)**
- Collectées :
  - Informations personnelles : e-mail, nom, identifiants utilisateur (facultatif, compte) ;
  - Activité dans l'appli : autre contenu généré par l'utilisateur ;
  - prudence recommandée : « Interactions avec l'appli », pour l'analyse (GoatCounter).
- Partagées : **Non** (Supabase et GoatCounter sont des sous-traitants).
- Chiffrées en transit : Oui.
- Suppression : Oui, dans l'appli, sur `https://gta6facile.fr/compte/` et par e-mail.
- Identifiant publicitaire : **Non** (permission AD_ID absente).
- Publicité : **Non**. Achats intégrés : **Non**.

`app/store/FICHE-STORES.md` reste à aligner sur ces réponses au moment du remplissage. Elles l'emportent sur les mentions « AdMob » de la fiche.

## 5. Tes démarches, dans l'ordre exact
1. **Décisions** (sans dépense) : option d'images (§ 3.3) et nom « Guide Facile ». Puis autoriser la fusion de `claude/app-publication` dans `app-mobile`.
2. **Apple Developer Program** (**99 $/an**, ta dépense) :
   - inscription « Individuel » ou « Organisation » (D-U-N-S) ;
   - activer la double authentification.
3. **App Store Connect** :
   1. créer l'identifiant `fr.gta6facile.app` avec « Sign in with Apple » ;
   2. créer l'appli « Guide Facile : Carte & Astuces » ;
   3. créer la clé API App Store Connect ;
   4. ajouter les secrets GitHub `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID` (jamais dans le chat) ;
   5. configurer le Services ID et la clé Apple dans Supabase (`app/CONNEXION-APPLE.md`).
4. **TestFlight** : me demander la tâche « testflight », installer TestFlight sur ton iPhone, faire les essais de `app/ESSAIS-SUR-TELEPHONE.md` et m'envoyer les preuves.
5. **Google Play Console** (**25 $**, ta dépense) :
   - vérification d'identité, plus un téléphone Android pour la vérification de l'appli Play Console ;
   - créer l'appli.
6. **Clé d'envoi Android** sur un ordinateur (`app/PUBLIER-DEPUIS-IPHONE.md`, étape 6) ; secrets `ANDROID_KEYSTORE_B64` et `ANDROID_KEYSTORE_PASSWORD` ; Play App Signing activé.
7. **Essai Android sur téléphone** : APK de test (`app/ESSAIS-SUR-TELEPHONE.md` § A), avec les preuves.
8. **Test fermé Google Play** : tâche « play », import de l'AAB, **12 testeurs pendant 14 jours d'affilée**.
9. **Fiches des stores** :
   - textes, captures (`app/store/captures-pro/`), confidentialité (§ 4) ;
   - classification d'âge (13+ / PEGI 12-16), public cible (pas « enfants ») ;
   - statut de commerçant UE (DSA) : « non commerçant » est possible pour une appli gratuite sans revenus. **Vérifie ta situation**, car si tu es commerçant, ton adresse sera publique.
10. **Compte de démonstration** sur le site, indiqué dans la note pour Apple.
11. **Envoi en vérification** (Apple), puis demande d'accès à la production (Google, après les 14 jours) : **avec ton accord explicite**, publication manuelle.
12. Plus tard, si tu le décides : réintégrer la monétisation (`app/MONETISATION.md` § 0). Cela demande une nouvelle version, de nouvelles déclarations et la mise à jour de la politique de confidentialité.

## 6. Résultats CI de la version 1.0.0 sans monétisation
| Run (commit) | Contenu | Site intact + retard sur le site | Android | iOS |
|---|---|---|---|---|
| 48996310626 (780975a) | ✅ 758 pages, 121 Mo, 0 erreur | ✅ 0 mise à jour en retard | ✅ (1er passage : 2 ✗ dus à mon script d'essai, corrigé ; 2e passage automatique ✅) | ✅ compilation Xcode 26 + lancement simulateur |
| **48998441802 (9de5f8f, dernier)** | ✅ | ✅ | ✅ **dès le 1er passage** | annulé par GitHub (« job not acquired » : aucune machine macOS disponible). Le code iOS est identique au run précédent, réussi |

Détail Android (dernier run, émulateur) :
- 8 pages clés ✓ ; barre d'état dégagée ✓.
- **Sans publicité ni achat** ✓ : module AdMob absent, module Achats absent, aucun bouton Premium, version affichée.
- **Mise à jour à distance** ✓ :
  - page mise à jour affichée, image téléchargée ;
  - **refus d'une empreinte fausse, d'un chemin interdit et de code** ;
  - retour au contenu livré ; 108 Ko utilisés.

Tailles réelles :
- **paquet Google Play (.aab, non signé) : 86,2 Mo** ;
- APK de test : 89,4 Mo ;
- appli iOS pour simulateur (zip) : 84,7 Mo ;
- limites des stores : 200 Mo pour le module de base Google Play ; 200 Mo pour un téléchargement iPhone en données mobiles sans confirmation.

Pages mémoire de 16 Ko : **conforme**. Le paquet ne contient aucune bibliothèque native (.so) depuis le retrait d'AdMob. Le contrôle est automatique à chaque exécution.

Rappel : émulateur, simulateur et navigateur ≠ téléphone. Aucune fonction n'est déclarée validée sur appareil.
