# Fiche App Store 1.0.2 : textes prêts à copier-coller (fr-FR)

État au 29/12/2026. Rien n'est envoyé à Apple sans l'accord du propriétaire. Le nom et le logo ne changent pas.
Le nom, le sous-titre, les mots-clés, la description, les captures et l'aperçu vidéo se modifient **avec la version 1.0.2**, dans la page de la version, avant sa soumission. Le texte promotionnel et les ressources d'en-tête se modifient à tout moment.

## 1. Champs

| Champ | Limite | Valeur proposée | Caractères |
|---|---|---|---|
| Nom | 30 | `GTA 6 Facile` (inchangé) | 12 |
| Sous-titre | 30 | `Carte, astuces – Non officiel` | 29 |
| Mots-clés | 100 | `missions,véhicules,garages,armes,codes,triche,coffres,secrets,collections,guide,soluce,argent` | 93 |
| Texte promotionnel | 170 | voir ci-dessous | 140 |
| Catégories | — | principale **Référence**, secondaire **Divertissement** (inchangées) | — |
| URL d'assistance | — | `https://gta6facile.fr/a-propos/#contact` (inchangée, répond 200) | — |
| URL marketing | — | `https://gta6facile.fr/` (inchangée, répond 200) | — |
| Confidentialité | — | `https://gta6facile.fr/mentions-legales/#confidentialite` (inchangée) | — |

Règles appliquées :
- Mots-clés (29/12, rubrique Garages) : « garages » entre, nom de la nouvelle rubrique ; « hors ligne » sort, l'argument restant dans la description. Hypothèse à vérifier 14 jours après la mise en ligne (impressions par mot-clé dans App Store Connect) : aucun volume de recherche n'est connu.
- Aucun mot répété entre le nom, le sous-titre et les mots-clés : Apple les indexe ensemble.
  - « carte » et « astuces » sont dans le sous-titre ; « GTA » et « 6 » dans le nom.
- Virgules sans espace. Pas de marque d'autrui dans les mots-clés (règle 2.3.7) : ni « Rockstar », ni « Vice City », ni « Leonida », ni le nom d'une appli concurrente.
- Le caractère non officiel figure dans le sous-titre, en tête et en fin de description.

Variantes du sous-titre (29 et 27 caractères), si le propriétaire préfère :
- `Carte, codes – Non officiel` (27) : « astuces » passe alors dans les mots-clés, à la place de « triche ».
- `Guide de fan non officiel` (25) : sous-titre actuel, sans mot recherché.

**Texte promotionnel** (modifiable sans nouvelle version) :
```
Nouveau : les 21 garages vérifiés et ton tableau de bord, plus la réinitialisation des repères trouvés de la carte. Gratuit, sans publicité.
```

## 2. Description (remplace celle de la 1.0)

```
Guide de fan non officiel de GTA 6, entièrement en français, gratuit et sans publicité.

CARTE INTERACTIVE
• Plus de 9 000 repères à Leonida : coffres, objets à collectionner, secrets, activités, missions.
• Filtres par catégorie, recherche, objets trouvés cochés directement sur la carte.
• Réinitialisation des repères trouvés, tous ou par catégorie, avec annulation (collections protégées).
• Fonctionne sans connexion.

MISSIONS
• Les 109 étapes de l'histoire et les 29 missions facultatives, dans l'ordre.
• Mode anti-spoiler, missions manquables signalées, progression en pourcentage.

VÉHICULES ET ARMES
• 362 fiches de véhicules : où les trouver, comment les obtenir, caractéristiques.
• 99 armes recensées : statistiques, prix, boutiques et emplacements.
• Garage, arsenal et favoris.

GARAGES ET PROPRIÉTÉS
• Les 21 garages vérifiés et leurs 25 places : prix, emplacement, conditions d'obtention, véhicule offert.
• Tableau de bord, comparateur, liste « Acheter plus tard » et rangement de tes véhicules. Tout se coche à la main : l'appli ne lit pas ta partie.

CODES, ASTUCES ET SECRETS
• 61 codes de triche avec les commandes PS5 et Xbox.
• 65 astuces expliquées pas à pas.
• 96 secrets et easter eggs, 3 615 objets à collectionner sur 21 types.

TA PROGRESSION
• Profil, badges, favoris, historique et lecture différée.
• Compte facultatif pour retrouver ta progression sur tes appareils ; sans compte, tout reste sur ton téléphone.

PARTOUT AVEC TOI
• Tout le guide est intégré à l'application : consultation hors connexion.
• Contenu mis à jour automatiquement, sans nouvelle version.
• iPhone et iPad.

Retrouve aussi nos guides sur gta6facile.fr.

GTA 6 Facile est un guide de fan indépendant et non officiel. Il n'est ni affilié, ni approuvé, ni sponsorisé par Rockstar Games ou Take-Two Interactive. Les marques citées appartiennent à leurs propriétaires respectifs.
```

Chiffres vérifiés le 29/12 dans le contenu de la 1.0.2 (`data/ui-donnees.json`, `data/carte.json`, écrans de l'appli) :
- 9 199 repères ;
- histoire : 109 étapes et 29 facultatives ;
- véhicules : 362 fiches ;
- armes : 99 modèles, dont 98 confirmés ;
- codes et astuces : 61 codes, 65 astuces ;
- secrets et collections : 96 secrets, 3 615 emplacements sur 21 types ;
- garages : 21 garages vérifiés, 25 places (`data/garages.json`, sources détaillées dans `rapports/garages-1.0.2/FIABILITE.md`).

« Plus de 9 000 » reste vrai si quelques repères sont retirés. Les autres chiffres sont à revoir à chaque mise à jour du contenu (voir `AUDIT-ASO-1.0.2.md`, § 4).

## 3. Notes de la version 1.0.2 (« Nouveautés »)

App Store (limite 4 000 caractères ; 999 ici) :
```
Nouveau : Garages et propriétés
• Les 21 garages vérifiés : prix, places, emplacement, conditions d'obtention.
• Tableau de bord : capacité, places libres, argent investi, budget restant.
• Comparateur, liste « Acheter plus tard », rangement manuel de tes véhicules.
• Sur la carte : garages possédés et manquants, accès direct aux fiches.
Carte :
• Réinitialise les repères trouvés, tous ou par catégorie, avec annulation et restauration. Les collections sont protégées.
• Vue de tout Leonida à chaque lancement, position gardée pendant l'utilisation.
• Regroupements de repères recalculés en direct pendant le zoom.
Navigation plus simple :
• La flèche retour ramène à l'écran d'origine, carte comprise.
• Défilement, filtres et chapitres ouverts conservés au retour.
• En-tête compact sur les longues listes et les fiches.
Contenus :
• Progression jamais affichée à 0 % à tort.
• Tri des collections, recherche des missions, « Masquer les faites ».
Favoris, progression et repères sont conservés.
```
Google Play (limite 500 ; 492 ici) : texte de `app/store/NOTES-1.0.2.md`.

## 4. Avant / après

| Élément | En ligne (1.0) | Proposé (1.0.2) |
|---|---|---|
| Sous-titre | Guide de fan non officiel (aucun mot recherché) | Carte, astuces – Non officiel |
| Mots-clés | guide, soluce, carte, missions, astuces, codes, triche, véhicules, trophées, collection, hors ligne, 100% | « carte » et « astuces » passent dans le sous-titre ; ajout d'armes, coffres, secrets, argent ; retrait de « trophées » et « 100% » (peu pertinents) |
| Langue affichée par l'App Store | **EN** seulement (l'appli ne déclare pas le français) | **FR** : déclaration ajoutée sur la branche ; s'applique au prochain build |
| Description | « Des milliers d'emplacements », « Statistiques et performances vérifiées » (non vérifiable) | Chiffres exacts et vérifiés ; aucune promesse invérifiable |
| Captures | 6 iPhone, 6 iPad (captures 1.0) | 8 iPhone 6,9", 8 iPad 13", dans l'ordre demandé |
| Aperçu vidéo | aucun | iPhone et iPad, 29 s, la carte d'abord |
| En-tête et résultats de recherche (iOS 27) | aucun | en-tête 21:9, visuel 3:2, visuel universel 16:9 |
| Demande d'avis | aucune | fenêtre native d'Apple après des succès, jamais au premier lancement (prochain build) |

## 5. Visuels : ordre d'import (dossier `app/store/aso/visuels/`)

| # | Titre | iPhone 6,9" (1320 × 2868) | iPad 13" (2064 × 2752) |
|---|---|---|---|
| 1 | Explore la carte interactive | iphone-01-carte.jpg | ipad-01-carte.jpg |
| 2 | Découvre tous les véhicules | iphone-02-vehicules.jpg | ipad-02-vehicules.jpg |
| 3 | Maîtrise les codes et astuces | iphone-03-codes.jpg | ipad-03-codes.jpg |
| 4 | Complète ton arsenal | iphone-04-armes.jpg | ipad-04-armes.jpg |
| 5 | Ne manque aucune mission | iphone-05-missions.jpg | ipad-05-missions.jpg |
| 6 | Découvre tous les secrets | iphone-06-collections.jpg | ipad-06-collections.jpg |
| 7 | Garde ta progression | iphone-07-profil.jpg | ipad-07-profil.jpg |
| 8 | Ton guide partout avec toi | iphone-08-horsligne.jpg | ipad-08-horsligne.jpg |
| 10 | Gère tes garages | iphone-10-garages.jpg | ipad-10-garages.jpg |

Le visuel « Garages » est numéroté 10 à la demande du propriétaire (29/12). L'App Store affiche les captures dans l'ordre d'import et non selon leur numéro : sans 9ᵉ visuel, il apparaît en 9ᵉ position. Il est refait par `app/store/aso/garages/captures-garages.cjs` puis `composer-garages.cjs`, avec le même gabarit que les autres visuels.

Contrôles faits sur les 18 visuels :
- **Format** : JPEG, RVB sans transparence, dimensions exactes d'Apple. Apple réduit seul les captures 6,9" pour les autres tailles d'iPhone.
- **Contenu** : vrais écrans de l'appli 1.0.2, avec des données de démonstration, sans compte, sans adresse e-mail et sans donnée personnelle.
- **Images** : aucune photo de véhicule ou d'arme d'origine Rockstar. Fiches cadrées sous la photo ; carte sans les catégories à photos. Seules les illustrations propres à l'appli apparaissent.
- **Mise en page** : titres dans la zone sûre, marges ≥ 7 %, logo GF, polices de l'appli (licence OFL).
- **Mentions** : aucune fonction inexistante. « Gratuit », « Sans publicité » et « Hors connexion » sont vrais pour la 1.0.2.

## 6. Ressources facultatives

| Ressource | Fichier | Obligatoire ? |
|---|---|---|
| Captures iPhone 6,9" et iPad 13" | `visuels/` | **Oui** (au moins 1 par taille ; 8 fournies) |
| Aperçu vidéo iPhone 886 × 1920 | `apercu-iphone-886x1920.mp4` (hors dépôt, envoyé à part : 38 Mo) | Non |
| Aperçu vidéo iPad 1200 × 1600 | `apercu-ipad-1200x1600.mp4` (hors dépôt) | Non |
| En-tête 3840 × 1646 (21:9) | `entete/entete-3840x1646.png` | Non (iOS 27 et plus) |
| Résultats de recherche 3840 × 2560 (3:2) | `entete/recherche-3840x2560.png` | Non |
| Visuel universel 5244 × 2950 (16:9) | `entete/universel-5244x2950.png` | Non |

Vidéos :
- **Format** : 29,4 s, 30 i/s, H.264 à 11 Mb/s constant, piste AAC stéréo 48 kHz muette, dans les plages d'Apple (15 à 30 s, au plus 30 i/s).
- **Ordre** : accueil (2,5 s), carte, véhicules, missions, codes, collections, secrets, profil, hors ligne.
- **Règles d'Apple** (relues le 29/12) :
  - règle 2.3.4 : « previews may only use video screen captures of the app itself » ; texte et narration ajoutés autorisés ;
  - page App Previews : « footage captured on device » ; uniquement le contenu de l'appli ; ni mains, ni personnes filmées.
- **Conformité** : nos vidéos montrent uniquement l'interface réelle de l'appli, mais elles sont filmées dans Chromium et non sur l'appareil. **Elles ne remplissent donc pas à la lettre « captured on device »**.
  - Elles servent de maquette du parcours et de solution de secours.
  - **Version finale recommandée** : enregistrement d'écran natif sur ton iPhone (Centre de contrôle → Enregistrement de l'écran), avec le build 1.0.2, en suivant le même ordre, sans notification (mode Concentration).
  - Envoie-moi le fichier : je le recadre en 886 × 1920, 30 i/s, H.264, avec la piste audio exigée, sans retoucher l'image. Le format natif d'un iPhone 6,9" (1320 × 2868) a presque les mêmes proportions.

En-tête : le logo et le texte sont dans la zone sûre d'Apple. Les fichiers `*-zone-sure.jpg` montrent cette zone en pointillés. Les écrans en décor peuvent être rognés selon l'appareil.

## 7. Import depuis l'iPhone (aucune soumission)
1. Sur GitHub (Safari), ouvre chaque fichier de `app/store/aso/visuels/…`, puis **Download** → Enregistrer dans Fichiers. Les vidéos sont dans les fichiers envoyés dans la conversation : enregistre-les aussi dans Fichiers.
2. App Store Connect dans Safari, en **version pour ordinateur** (comme dans `app/PUBLIER-DEPUIS-IPHONE.md`) → Apps → GTA 6 Facile → version **1.0.2**, encore « Préparation pour la soumission ».
3. **Aperçus et captures d'écran** :
   - **29/12 : les captures ont déjà été changées par le propriétaire dans App Store Connect ; elles apparaîtront avec la prochaine mise à jour. Ne rien remplacer ni supprimer.**
   - Le visuel n° 10 « Garages » (`iphone-10-garages.jpg`, `ipad-10-garages.jpg`) est seulement fourni : à ajouter par le propriétaire s'il le souhaite. Aucune image n'est envoyée sur Apple par Claude.
4. Colle les textes du § 1 à 3 : sous-titre, mots-clés, description, nouveautés. Le texte promotionnel peut aussi être collé tout de suite sur la version en ligne.
5. **Enregistrer**, sans « Ajouter pour vérification ». La soumission attend ton accord et le build qui contient la langue française.
6. En-tête et résultats de recherche : onglet de la fiche « Ressources » (Asset Library), à ajouter quand tu le décides ; aucune nouvelle version n'est nécessaire.

## 8. Régénérer les visuels (aucune compilation de l'appli)
Depuis la racine du dépôt, avec une copie construite de l'appli (`app/www`, produite par `scripts/app-bundle.mjs`) :
```
node app/store/aso/captures-brutes.cjs app/www /tmp/brut          # écrans réels iPhone et iPad + fragments
node app/store/aso/composer.cjs /tmp/brut app/www /tmp/visuels     # 8 visuels iPhone 6,9" et iPad 13" (PNG → JPEG sans transparence)
node app/store/aso/garages/captures-garages.cjs app/www /tmp/brut-g && node app/store/aso/garages/composer-garages.cjs /tmp/brut-g app/www /tmp/visuels-g   # visuel 10 (Garages)
node app/store/aso/composer-entete.cjs /tmp/brut app/www /tmp/ent  # en-tête, recherche, universel (+ contrôle des zones sûres)
node app/store/aso/video-apercu.cjs app/www /tmp/video             # aperçus vidéo iPhone et iPad
```

## 9. Langue française : binaire et métadonnées
- **Binaire** (branche, prochain build) :
  - `CFBundleDevelopmentRegion = fr` et `CFBundleLocalizations = [fr]` ;
  - dossier `fr.lproj/InfoPlist.strings` (nom « GTA 6 Facile »), déclaré dans le projet Xcode.
  - L'App Store déduit les langues affichées des dossiers `*.lproj` du binaire. Sans ce dossier, il affichait « Anglais ».
  - La CI contrôle ces trois points dans l'appli compilée (étape « Langue française déclarée dans l'appli compilée »).
- **Métadonnées** (à vérifier dans App Store Connect, je n'y ai pas accès) :
  1. Apps → GTA 6 Facile → **Informations sur l'app** (App Information) → **Langue principale** = **Français (France)**.
  2. Page de la version 1.0.2 : menu des langues en haut à droite → la fiche remplie doit être **Français (France)**. S'il existe une fiche « English (U.S.) » contenant du texte français, ne pas la garder comme seule langue.
  3. Les textes des § 1 à 3 se collent dans la fiche **Français (France)**.

## 10. Demande d'avis : comment la vérifier
- **Ce qu'on ne peut pas voir** : la fenêtre native d'Apple ne s'affiche jamais dans une version TestFlight. La documentation StoreKit indique que l'appel est ignoré en bêta. Je n'ai pas pu relire cette page ici (elle n'est pas lisible par l'outil) ; c'est un comportement connu et constant d'Apple. En production, iOS décide seul de l'afficher (3 fois par an au plus).
- **Ce qui est vérifié** :
  - logique et plafonds : `app/scripts-ci/essai-avis.cjs`, 13/13 ;
  - compilation du code natif (StoreKit) : CI iOS sur simulateur.
- **Sur ton iPhone (TestFlight)** :
  - Paramètres → « **Évaluer l'application** » ouvre la fiche App Store sur l'écriture d'un avis. C'est un lien manuel, autorisé par Apple. Il ne s'affiche que dans l'appli iOS.
  - Marquer des missions comme faites ne doit provoquer **aucune** fenêtre ni aucun ralentissement.
- **Après publication** : on suit seulement le nombre d'avis (voir `SUIVI-ASO-J7-J14-J30.md`). Apple ne dit jamais si la fenêtre s'est affichée.
