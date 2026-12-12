# Audit de préparation à la publication — App Store et Google Play (12/12/2026)

Branche de travail : `claude/app-publication` (créée depuis `app-mobile`). Rien n'a été fusionné, publié ni payé. Le site en production n'a pas été touché.
Sauvegarde préalable : release « Sauvegarde complète du 2026-12-12-1136 » (tag `sauvegarde-2026-12-12-1136`, `app-mobile` à 828fc48).

Légende des preuves : **[CI-émulateur]** émulateur Android ou simulateur iOS dans GitHub Actions ; **[navigateur]** simulation iPhone 15 / Pixel 7 dans Chromium ; **[code]** lecture du code ou de la configuration ; **[non testé]** aucune preuve. Aucun test n'a été fait sur un appareil physique : **aucune fonction n'est déclarée validée sur appareil.**

---

## 0. Constat important : deux lignes d'appli

- `app-mobile` est la vraie appli des stores : Capacitor 8, AdMob, Premium, Sign in with Apple, mises à jour à distance. Elle avait **81 commits de retard** sur le site.
- Mes synchronisations « applis » des 10, 11 et 12/12 ont été faites sur `claude/appli-images-1280` (PR brouillon #223). C'est une branche d'optimisation des images, en Capacitor 7, sans AdMob ni Premium. **L'appli des stores n'avait donc pas les nouveautés.**
- Correction faite sur `claude/app-publication` : fusion de `main` (81 commits) puis de `claude/appli-images-1280`, avec un seul conflit, résolu dans `app.yml`.
- Résultat : 758 pages, 1 198 fichiers, **121,5 Mo**, vérificateur : 0 erreur. Sans les images 1280 px, l'appli pesait 145,7 Mo, au-dessus de la limite de 150 Mo de Google Play.

## 1. Ce qui est PRÊT (avec preuve)

| Sujet | État | Preuve |
|---|---|---|
| Contenu à jour (Penumbra/Port Gellhorn, Enquête de solvabilité, « Fiche du jeu », coffre 907/hôtel Akio, crédits Rockstar via GTA Wiki, carte 8 107 repères) | ✅ | [code] recherche dans `app/www` ; [navigateur] |
| 20 pages clés hors ligne (carte, véhicules, missions, astuces, codes, collection, encyclopédie, garages, favoris, compte, recherche, glitchs, lieux, mentions légales…) | ✅ en simulation | [navigateur] iPhone 15 + Pixel 7 : 200, bon H1, **0 erreur JS, 0 requête externe**, chargement ~1–1,3 s |
| Compilation Android + essai émulateur (run 48969876178) | ✅ | [CI-émulateur] APK de test compilé, essai émulateur réussi |
| Compilation iOS sans signature (Xcode 26) + essai simulateur | ✅ | [CI-émulateur] runs 48969876178 et 48971309289 |
| Exigences techniques 2026 : Android cible API 36, iOS SDK 26 / Xcode 26, `PrivacyInfo.xcprivacy`, `ITSAppUsesNonExemptEncryption=false`, `allowBackup=false` | ✅ | [code] |
| Mises à jour à distance conformes (Apple 2.5.2 / Google « Device and Network Abuse ») : HTML, JSON et images uniquement, empreinte SHA-256, aucun script nouveau accepté | ✅ conception | [code] ContenuPlugin ; [CI-émulateur] chaîne testée le 03/12 |
| Monétisation verrouillée : publicités et Premium en mode `test` ; le vérificateur interdit `prod` sans `MONETISATION_VALIDEE=oui`, et interdit les vrais identifiants AdMob en mode test | ✅ | [code] |
| **Nouveau** : version de vérification sans monétisation `APP_COMMERCE=off`, avec un choix « commerce : off » dans le workflow. Publicités et Premium sont masqués et le mode testeur caché est neutralisé | ✅ | [code] + construction locale : `mode: 'off'` ×2, 121,1 Mo, 0 erreur |
| Suppression de compte dans l'appli, révocation Apple prévue (fonction Supabase `apple`) | ✅ code | [code] — [non testé] sur appareil |
| Captures stores brutes (6 × iPhone 6,9″ 1320×2868, 6 × iPad 13″ 2064×2752, 6 × Android 1080×1920) | ✅ | `app/store/captures/` |
| **Nouveau** : captures encadrées « pro » avec titres français, sans image Rockstar ni affirmation invérifiable | ✅ | `app/store/captures-pro/` (18 fichiers) |
| Icônes 1024 (App Store), 512 (Play), bannière 1024×500 | ✅ | `app/store/` |
| Fiche stores : nom, textes, mots-clés, catégories, classification, note Apple | ✅ corrigée le 12/12 | `app/store/FICHE-STORES.md` |
| Vulnérabilités npm livrées | ✅ 0 (03/12) | [code] |

## 2. Ce qui RESTE À FAIRE (technique, de mon côté, après tes décisions)

1. **Données de confidentialité si le SDK AdMob reste dans le binaire.** Même en mode `off`, le SDK Google Mobile Ads est inclus. Deux options :
   - (a) **Recommandé pour la 1re version** : retirer le plugin AdMob de la version de vérification. Le plugin Achats peut rester, ou être retiré aussi. Les étiquettes « aucune donnée publicitaire » sont alors exactes.
   - (b) Garder le SDK et déclarer dès maintenant les données AdMob : identifiant d'appareil, usage, diagnostics ; et sur iOS, « Pistage : Oui » si l'ATT est demandé.
2. **Numéros de version** : Android `versionName "1.0"` est en dur ; `versionCode` = numéro de run + 100. iOS `MARKETING_VERSION` est une variable. Il faut les aligner (1.0.0 / build 1) avant le premier envoi.
3. **Clé d'envoi Android.** Le job `cle-android` dépose le keystore en artefact téléchargeable (rétention 1 jour), alors que **le dépôt est public**. N'importe qui ayant accès aux artefacts pendant ce délai peut la récupérer.
   - Je recommande de ne pas utiliser ce job : génère la clé hors dépôt et active Play App Signing (Google garde la clé de signature). Je peux supprimer le job sur ta demande.
4. **Pages 16 Ko (Google, obligatoire au 01/02/2027).** Il faut vérifier l'alignement des bibliothèques natives de l'AAB signé (AdMob, Billing), une fois le premier AAB produit.
5. **Tests sur appareils physiques** : tous restent à faire (liste au § 4, étape 9).
6. **Fusion de `claude/app-publication` dans `app-mobile`** : seulement avec ton accord.

## 3. Droits (images, logos, cartes, contenus tiers)

| Élément | Volume dans l'appli | Statut | Risque |
|---|---|---|---|
| Icône, logo « soleil néon », captures stores | — | création originale, sans élément Rockstar | aucun |
| Images du catalogue véhicules (captures Rockstar via GTA Wiki, GTABase, site officiel…) | **328 images** (254 au 03/12) + 271 miniatures | droits Rockstar/Take-Two ; les sites relais ne peuvent pas accorder l'usage | **élevé** (Apple 5.2.1, Google « Propriété intellectuelle ») |
| Photos de lieux | 31 + 12, plus 100 vignettes | idem, plus 1 capture PC Gamer | élevé |
| 3 images créditées gta6guide.fr | 3 | risque accepté le 03/12 | moyen |
| Tuiles de la carte (GTADB, CC BY 4.0) et données OGM (CC BY 4.0) | 359 tuiles | licence libre, crédit requis : il est affiché (bouton « Sources » de la carte, à revérifier sur appareil) | faible |
| Nom « GTA » dans le titre | — | marque Take-Two ; le nom store retenu est « Guide Facile : Carte & Astuces » (sans GTA) | moyen sur le sous-titre et les mots-clés |

Solutions :
- un mode « illustrations originales » existe déjà (images Rockstar remplacées) ;
- autre voie : afficher les captures depuis le site à la demande plutôt que les embarquer ;
- seule voie sûre : une autorisation écrite de Take-Two (copyright@take2games.com).

## 4. CE QUI NÉCESSITE TON INTERVENTION (pas à pas)

**Étape 1 — Comptes (dépenses à valider)**
1. Apple Developer Program : **99 $/an**, sur developer.apple.com/programs. Inscription « Individuel » (ton nom apparaîtra sur le store) ou « Organisation » (D-U-N-S nécessaire).
2. Google Play Console : **25 $ une fois**, avec vérification d'identité.
   - Si ton compte personnel a été créé après le 13/11/2023 : **test fermé obligatoire de 12 testeurs inscrits pendant 14 jours d'affilée** avant la production.
3. Statut de « commerçant » UE (DSA) : à déclarer dans les deux consoles. Ton adresse et ton téléphone seront publics si tu vends (Premium) ou monétises.

**Étape 2 — App Store Connect**
1. Identifiant `fr.gta6facile.app` (Certificates, IDs & Profiles), avec la capacité « Sign in with Apple ».
2. Créer l'appli « Guide Facile : Carte & Astuces », langue principale français.
3. Clé API App Store Connect (rôle App Manager). Ensuite, ajouter dans GitHub (Settings → Secrets → Actions) : `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`. **Ne jamais coller ces valeurs dans le chat ni dans le dépôt.**
4. Sign in with Apple : créer le Services ID et la clé, puis les renseigner dans Supabase (Authentication → Providers → Apple). Procédure dans `app/CONNEXION-APPLE.md`.
5. Plus tard, seulement si tu valides la monétisation : produit non consommable `fr.gta6facile.app.premium` à 2,99 €, et accord « Paid Apps » (coordonnées bancaires et fiscales).

**Étape 3 — Google Play Console**
1. Créer l'appli, package `fr.gta6facile.app`.
2. Clé d'envoi :
   - la générer sur un ordinateur (pas avec le job CI, voir § 2.3) ;
   - activer Play App Signing ;
   - mettre `ANDROID_KEYSTORE_B64` et `ANDROID_KEYSTORE_PASSWORD` dans les secrets GitHub.
3. Remplir : Sécurité des données, classification IARC, public cible (13+ ou 16+, pas « enfants »), accès à l'appli (sans compte), publicité (Non pour la version `off`).

**Étape 4 — TestFlight (iOS)**
1. Lancer le workflow « Application mobile » avec tâche = testflight et commerce = off.
2. Testeurs internes : jusqu'à 100, sans vérification Apple. Testeurs externes : vérification bêta Apple.

**Étape 5 — Test fermé Android**
1. Lancer le workflow avec tâche = play et commerce = off.
2. Envoyer l'AAB sur la piste « Test fermé ».
3. Inviter au moins 12 testeurs (liste d'adresses Gmail ou groupe Google). Ils doivent rester inscrits **14 jours**.

**Étape 6 — Compte de démonstration** : créer sur le site un compte avec une adresse dédiée, puis l'indiquer dans la note Apple (FICHE-STORES § 9).

**Étape 7 — AdMob (seulement si tu décides de monétiser)**
- Compte AdMob, création de l'appli, vrais blocs d'annonces, message UMP (RGPD) et message ATT dans AdMob.
- Fichier `app-ads.txt` sur gta6facile.fr : c'est une modification du site, à autoriser.
- Puis `MONETISATION_VALIDEE=oui` et mise à jour des étiquettes de confidentialité.

**Étape 8 — Décisions** (voir la question finale) : option AdMob (§ 2.1), images Rockstar, sous-titre et mots-clés contenant « GTA ».

**Étape 9 — Tests sur appareils physiques** (iPhone via TestFlight, Android via test fermé). À cocher avec une capture ou une vidéo comme preuve :
- [ ] installation et premier lancement hors ligne (mode avion) ;
- [ ] carte, recherche, favoris, progression ;
- [ ] connexion Google (iOS et Android) ;
- [ ] connexion Apple (iOS) ;
- [ ] connexion e-mail ;
- [ ] synchronisation site ↔ appli (ajouter un favori sur le site, le retrouver dans l'appli) ;
- [ ] suppression de compte (et révocation Apple) ;
- [ ] mise à jour du contenu à distance (modification publiée sur le site puis reçue par l'appli) ;
- [ ] démarrage à froid, mémoire et batterie sur un appareil ancien ;
- [ ] (si monétisation) achat bac à sable, restauration, annonces de test, formulaire UMP, ATT.

## 5. Risques de refus et solutions

| Règle | Risque | Solution |
|---|---|---|
| Apple 2.3.1 (fonctions cachées) | mode testeur caché (toucher 5 fois « Version ») avec annonces et achats | **version `APP_COMMERCE=off`** ; mention retirée de la note Apple ✅ |
| Apple 5.2.1 / Google PI | images Rockstar, nom « GTA » | mode « illustrations originales », nom sans GTA ✅, mention « non affilié » ✅, autorisation Take-Two |
| Apple 4.2 (fonctionnalité minimale, « site dans une appli ») | appli vue comme un simple site emballé | mettre en avant : fonctionnement hors ligne complet, favoris et progression, connexion native, carte native ; captures « pro » orientées fonctions ✅ |
| Apple 4.8 (Sign in with Apple obligatoire si Google est proposé) | absent ou non configuré | bouton Apple présent dans le code ; configuration Supabase à faire (étape 2.4) ; à tester sur iPhone |
| Apple 5.1.1(v) (suppression de compte) | — | présente ✅ (à tester) |
| Étiquettes de confidentialité / Sécurité des données | incohérence si le SDK AdMob est présent | option (a) ou (b) du § 2.1 |
| Google : test fermé 12 × 14 jours | délai minimal d'environ 2 semaines | recruter les testeurs dès maintenant |
| Google : pages 16 Ko (01/02/2027) | refus des mises à jour | vérification sur l'AAB signé |
| Apple : nouveau questionnaire d'âge (2026) | blocage à l'envoi | réponses dans FICHE-STORES § 7 (13+ attendu) |
| Métadonnées | mots-clés de marques tierces | pas de « Rockstar », « GTA V », etc. dans les mots-clés ✅ |

## 6. RGPD et consentements

- **Sans monétisation** : statistiques d'ouverture GoatCounter anonymes, une fois par jour, sans identifiant. Compte facultatif (Supabase, données chiffrées en transit). Suppression dans l'appli, sur le site et par e-mail. Pas de bandeau requis.
- **Avec AdMob** : formulaire UMP (TCF v2.2) avant toute requête, puis ATT sur iOS. Le code est prêt ([code]) mais **non testé sur appareil**. La politique de confidentialité du site devra citer AdMob comme destinataire : c'est une modification du site, à autoriser.

## 7. Résultats CI du 12/12

- Run 48969876178 (mode test), Android et iOS : ✅.
- Run **48971309289**, version de vérification `commerce : off`, commit 9e9a7e9 : ✅ sur toute la ligne.
  - Contenu : 758 pages, 121,5 Mo, 0 erreur, « monétisation retirée » confirmé dans le journal.
  - Site intact.
  - APK + émulateur Android.
  - Compilation iOS (Xcode 26) + simulateur iPhone, avec un .zip Appetize disponible.

Rappel : émulateur et simulateur ≠ appareil physique. Aucune fonction n'est validée sur appareil.
