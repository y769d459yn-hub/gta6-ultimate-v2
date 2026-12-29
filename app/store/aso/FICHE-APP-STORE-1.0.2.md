# Fiche App Store 1.0.2 : textes prêts à copier-coller (fr-FR)

État au 29/12/2026. Rien n'est envoyé à Apple sans l'accord du propriétaire. Le nom et le logo ne changent pas.
Le nom, le sous-titre, les mots-clés, la description, les captures et l'aperçu vidéo se modifient **avec la version 1.0.2**, dans la page de la version, avant sa soumission. Le texte promotionnel et les ressources d'en-tête se modifient à tout moment.

## 1. Champs

| Champ | Limite | Valeur proposée | Caractères |
|---|---|---|---|
| Nom | 30 | `GTA 6 Facile` (inchangé) | 12 |
| Sous-titre | 30 | `Carte, astuces – Non officiel` | 29 |
| Mots-clés | 100 | `missions,véhicules,armes,codes,triche,coffres,secrets,collections,guide,soluce,argent,hors ligne` | 96 |
| Texte promotionnel | 170 | voir ci-dessous | 158 |
| Catégories | — | principale **Référence**, secondaire **Divertissement** (inchangées) | — |
| URL d'assistance | — | `https://gta6facile.fr/a-propos/#contact` (inchangée, répond 200) | — |
| URL marketing | — | `https://gta6facile.fr/` (inchangée, répond 200) | — |
| Confidentialité | — | `https://gta6facile.fr/mentions-legales/#confidentialite` (inchangée) | — |

Règles appliquées :
- Aucun mot répété entre le nom, le sous-titre et les mots-clés : Apple les indexe ensemble.
  - « carte » et « astuces » sont dans le sous-titre ; « GTA » et « 6 » dans le nom.
- Virgules sans espace. Pas de marque d'autrui dans les mots-clés (règle 2.3.7) : ni « Rockstar », ni « Vice City », ni « Leonida », ni le nom d'une appli concurrente.
- Le caractère non officiel figure dans le sous-titre, en tête et en fin de description.

Variantes du sous-titre (29 et 27 caractères), si le propriétaire préfère :
- `Carte, codes – Non officiel` (27) : « astuces » passe alors dans les mots-clés, à la place de « triche ».
- `Guide de fan non officiel` (25) : sous-titre actuel, sans mot recherché.

**Texte promotionnel** (modifiable sans nouvelle version) :
```
Nouveau : la carte repart de la vue de tout Leonida à chaque lancement et ses regroupements se recalculent en direct pendant le zoom. Gratuit, sans publicité.
```

## 2. Description (remplace celle de la 1.0)

```
Guide de fan non officiel de GTA 6, entièrement en français, gratuit et sans publicité.

CARTE INTERACTIVE
• Plus de 9 000 repères à Leonida : coffres, objets à collectionner, secrets, activités, missions.
• Filtres par catégorie, recherche, objets trouvés cochés directement sur la carte.
• Fonctionne sans connexion.

MISSIONS
• Les 109 étapes de l'histoire et les 29 missions facultatives, dans l'ordre.
• Mode anti-spoiler, missions manquables signalées, progression en pourcentage.

VÉHICULES ET ARMES
• 362 fiches de véhicules : où les trouver, comment les obtenir, caractéristiques.
• 99 armes : statistiques, prix, boutiques et emplacements.
• Garage, arsenal et favoris.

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
- secrets et collections : 96 secrets, 3 615 emplacements sur 21 types.

« Plus de 9 000 » reste vrai si quelques repères sont retirés. Les autres chiffres sont à revoir à chaque mise à jour du contenu (voir `AUDIT-ASO-1.0.2.md`, § 4).

## 3. Notes de la version 1.0.2 (« Nouveautés »)

App Store (limite 4 000 caractères ; 535 ici) :
```
Navigation plus simple :
• La flèche retour ramène à l'écran d'origine, carte comprise.
• Défilement, filtres et chapitres ouverts conservés au retour.
• En-tête compact sur les longues listes et les fiches.
Carte :
• Vue de tout Leonida à chaque lancement, position gardée pendant l'utilisation.
• Regroupements de repères recalculés en direct pendant le zoom.
Contenus :
• Progression jamais affichée à 0 % à tort.
• Tri des collections, recherche des missions, « Masquer les faites ».
Favoris, progression et repères sont conservés.
```
Google Play (limite 500) : même texte, sans la ligne « En-tête compact… » (479 caractères).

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

Contrôles faits sur les 16 visuels :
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
- **Format** : 29,07 s, 30 i/s, H.264 à 11 Mb/s constant, piste AAC stéréo 48 kHz muette, dans les plages d'Apple (15 à 30 s, au plus 30 i/s).
- **Tournage** : parcours de la vraie interface 1.0.2, filmé dans Chromium aux dimensions exactes, pas sur un iPhone.
  - Apple demande des images de l'appli elle-même : c'est le cas, mais l'interface est filmée hors appareil.
  - Si un refus survenait, il suffirait de remplacer la vidéo par un enregistrement d'écran fait sur ton iPhone. Le même parcours prend 25 à 30 s.

En-tête : le logo et le texte sont dans la zone sûre d'Apple. Les fichiers `*-zone-sure.jpg` montrent cette zone en pointillés. Les écrans en décor peuvent être rognés selon l'appareil.

## 7. Import depuis l'iPhone (aucune soumission)
1. Sur GitHub (Safari), ouvre chaque fichier de `app/store/aso/visuels/…`, puis **Download** → Enregistrer dans Fichiers. Les vidéos sont dans les fichiers envoyés dans la conversation : enregistre-les aussi dans Fichiers.
2. App Store Connect dans Safari, en **version pour ordinateur** (comme dans `app/PUBLIER-DEPUIS-IPHONE.md`) → Apps → GTA 6 Facile → version **1.0.2**, encore « Préparation pour la soumission ».
3. **Aperçus et captures d'écran** :
   - onglet iPhone 6,9" : supprime les 6 anciennes captures, ajoute les 8 dans l'ordre 01 → 08, puis l'aperçu vidéo en premier ;
   - fais de même pour l'onglet iPad 13".
4. Colle les textes du § 1 à 3 : sous-titre, mots-clés, description, nouveautés. Le texte promotionnel peut aussi être collé tout de suite sur la version en ligne.
5. **Enregistrer**, sans « Ajouter pour vérification ». La soumission attend ton accord et le build qui contient la langue française.
6. En-tête et résultats de recherche : onglet de la fiche « Ressources » (Asset Library), à ajouter quand tu le décides ; aucune nouvelle version n'est nécessaire.

## 8. Régénérer les visuels (aucune compilation de l'appli)
Depuis la racine du dépôt, avec une copie construite de l'appli (`app/www`, produite par `scripts/app-bundle.mjs`) :
```
node app/store/aso/captures-brutes.cjs app/www /tmp/brut          # écrans réels iPhone et iPad + fragments
node app/store/aso/composer.cjs /tmp/brut app/www /tmp/visuels     # 8 visuels iPhone 6,9" et iPad 13" (PNG → JPEG sans transparence)
node app/store/aso/composer-entete.cjs /tmp/brut app/www /tmp/ent  # en-tête, recherche, universel (+ contrôle des zones sûres)
node app/store/aso/video-apercu.cjs app/www /tmp/video             # aperçus vidéo iPhone et iPad
```
