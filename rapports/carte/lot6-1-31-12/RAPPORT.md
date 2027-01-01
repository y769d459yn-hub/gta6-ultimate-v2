# Lot 6.1 — finalisation et fiabilisation (31/12/2026, passe finale du 01/01/2027)

Branche `claude/carte-fiches-lot6-1`, construite sur le lot 6 (PR #317, inchangée). Rien n'est fusionné, publié ni envoyé aux stores. La version 1.0.2 distribuée n'est pas touchée.

## 1. Corrections obligatoires

| Problème | Cause | Correction | Contrôle |
|---|---|---|---|
| Gestes tactiles du site en paysage (glisser de 8 px, groupes, 4 touchers rapides, groupe en plein écran) | Le site gardait une fiche à droite et n'avait pas les réglages tactiles de l'appli (tolérance de 10 px, doigts « oubliés » après un geste interrompu, pincement) | Les réglages tactiles sont désormais dans `src/atlas.js`, communs au site et à l'appli ; en paysage, la fiche du site passe à gauche comme dans l'appli | essai-carte 30/30 site en paysage (4 échecs avant) |
| Bouton Annuler après validation d'un objet | Même cause : la fiche à droite recouvrait la zone de l'avis d'annulation | Disposition paysage commune | essai-fiches 32/32 en paysage, dont Annuler |
| Bouton Retour Android | Les panneaux de la carte (fiche, vue de zone, visionneuse…) n'étaient pas fermés par Retour ; sans historique ou sur l'accueil, l'appli se fermait au premier appui | Retour ferme d'abord, dans l'ordre : visionneuse, partage, vue de zone, fiche, liste, plein écran ; puis page précédente ou accueil ; sur l'accueil, un premier appui affiche « Appuie encore sur Retour pour quitter » et seul un second appui dans les 2 s quitte | essai-retour 12/12 (portrait, paysage, tablette) |
| Débordement de 99 px à 1024 px | L'en-tête (menu de 7 liens + recherche + 6 icônes) dépassait entre 900 et 1 239 px | En-tête compact entre 900 et 1 239 px (liens resserrés, recherche réduite à l'icône sous 1 100 px, nom du site masqué sous 1 024 px) | Aucun débordement de 900 à 1 440 px sur 8 rubriques |
| Retour vers la version 1.0.2 | Le test vérifiait seulement le sens 1.0.2 → nouvelle version | Nouveau test aller-retour nouvelle version → 1.0.2 → nouvelle version | essai-migration-retour 9/9 : 10 clés conservées, 201/201 repères trouvés, repère personnel visible en 1.0.2, « Mes vues » relues au retour |
| Illustration IA du Paradise Garage | Aucune photo authentique dont l'utilisation est autorisée (captures Rockstar en attente de l'accord de Take-Two) | Illustration retirée (`data/illustrations-garages.json`, motif et date conservés) : pictogramme des garages sur la carte, page sans visuel comme les autres garages sans photo | Plus aucune référence au fichier dans la page, la liste ni `carte.json` |

Deux défauts supplémentaires trouvés pendant la revue, déjà présents au lot 6 et corrigés :
- **Site à partir de 900 px : liste « Au même endroit » cachée.** Le clic sur un regroupement ouvrait la liste, mais la feuille de catégorie revenait par-dessus 50 ms plus tard : la vue de zone, en se refermant, la redemandait avec un délai. Désormais, la feuille ne revient pas si une liste est ouverte entre-temps (`src/appli-carte.js`). Résultat : essai-carte de 20/30 à 26/30 sur le site à 900, 1 024 et 1 440 px ; les 4 restants sont expliqués au § 4.
- **Site à 320 × 568 : choix du point de départ impossible.** La vue « Préparer ma collecte » couvrait toute la carte sous l'en-tête. Pendant ce choix, elle se réduit à 34 % de la hauteur, en portrait, sur le site et dans l'appli. essai-l5 passe de 35/36 à 36/36.

Finition supplémentaire : zone tactile des liens du fil d'Ariane portée de 13 à 25 px de haut, sans déplacer la page (titre à la même position, vérifié).

## 2. Audit des données entre les lots

### Méthode identique sur chaque version

Chaque version (main, lots 1 à 6, lot 6.1) a été reconstruite depuis son commit. Les **mêmes outils actuels** ont été appliqués à chacune :
- `tools/carte-visibles.cjs` : les repères affichés avec « Tout afficher » et les options par défaut, avec le filtre réel de l'appli ;
- `tools/carte_audit.py` : la classification des médias et des descriptions ;
- `tools/carte_comparer_lots.py` (nouveau) : les totaux et la comparaison repère par repère.

Le résultat complet est dans `comparaison-lots.json`.

| Mesure | main | lot 1 | lot 2 | lot 3 | lot 4 | lot 5 | lot 6 | lot 6.1 final |
|---|---|---|---|---|---|---|---|---|
| Repères (hors étiquettes) | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 |
| **Visibles par défaut** | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 |
| Ensemble compté par l'audit du lot 6 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 |
| Visibles sans image intégrée | 8 138 | 8 138 | 8 123 | 8 123 | 8 123 | 8 123 | 8 123 | **8 144** |
| Visibles à position non exacte | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 |
| Visibles avec « Secteur estimé » affiché | 0 | 0 | 0 | 242 | 242 | 242 | 242 | 242 |
| **Prioritaires P1 (règle des lots 1 à 3)** | 2 432 | 2 432 | 1 303 | 1 311 | 1 311 | 1 311 | 1 311 | **1 286** |
| Descriptions utiles | 6 320 | 6 320 | 7 447 | 7 439 | 7 439 | 7 439 | 7 439 | **7 464** |

### Explication des quatre écarts

**8 940 contre 9 094 repères visibles.** Le nombre de repères visibles n'a pas changé depuis le lot 1 : il est de 8 940 sur toutes les versions. L'audit du lot 6 comptait un autre ensemble : tous les repères sauf les doublons et les « non vérifiés ». Il incluait à tort **154 repères hors de la version actuelle du jeu**, qui sont masqués sur la carte. 9 094 − 154 = 8 940.

**1 311 contre 2 349 prioritaires.** Ce sont deux définitions différentes, pas une hausse.
- 1 311 (lots 1 à 3) : repère visible, sans image, et dont la description n'est pas jugée utile.
- 2 349 (lot 6) : indice de moins de 30 caractères et repère non vérifié en jeu, calculé sur l'ensemble de 9 094.

Avec la règle des lots 1 à 3, le lot 6 donne toujours 1 311 : le chiffre est stable du lot 3 au lot 6. Le lot 6.1 final descend à 1 286 grâce aux 25 indices ajoutés (§ 2 bis). La baisse de 2 432 à 1 303 au lot 2 vient des descriptions ajoutées par ce lot.

**242 contre 7 648 secteurs estimés.** Le libellé « secteur estimé » du rapport du lot 6 était inexact : il comptait les **positions non exactes**, c'est-à-dire connues à l'échelle d'une zone. Il y en a 7 653 sur l'ensemble de 9 094, et 7 647 parmi les visibles ; l'écart de 5 avec 7 648 vient de la règle textuelle de l'outil du lot 6. Les 242 sont les repères qui affichent réellement « Secteur estimé » : leur secteur a été déduit de leurs voisins au lot 3. Ce nombre est stable depuis le lot 3. Le rapport du lot 6 est corrigé ici et non réécrit.

**8 147 repères sans image.** Le chiffre est exact pour l'ensemble de 9 094, mais il ne distinguait pas les types de visuels. Parmi les 8 940 visibles, 8 123 n'avaient pas d'image intégrée au lot 6 ; ils sont **8 144** dans la version finale, parce que les 21 illustrations IA des garages ont quitté la carte (8 123 + 21 = 8 144). Sur ces 8 144, 4 435 ont une capture externe non reprise : il reste **3 709** repères visibles sans aucun visuel.

### Types de photos (repères visibles, version finale)

| Type | Nombre | Affichage |
|---|---|---|
| Photo intégrée de l'objet exact | 409 | Photo dans la fiche |
| Photo intégrée représentative (modèle standard, mention « Visuel représentatif ») | 381 | Photo et mention |
| Photo intégrée du lieu | 6 | Photo dans la fiche |
| Illustration | 0 | Les 21 illustrations IA des garages sont retirées des fiches de la carte (pictogramme) ; elles restent un visuel décoratif signalé sur les pages des garages |
| Capture externe d'origine communautaire, non intégrée (droits non accordés) | 4 435 | Pictogramme ; la capture n'est pas reprise |
| Aucun visuel | 3 709 | Pictogramme |
| Fichier indisponible dans le paquet | 0 | — |

**Priorité photographique (validée le 01/01/2027, remplace la règle par catégorie du premier bilan).** Le niveau dépend de la difficulté réelle de localisation, calculée uniquement à partir des données publiées (`tools/carte_priorite_photo.py`). La justification de chaque repère est dans `priorite-photo.csv`.

| Niveau | Règle | Repères visibles sans image intégrée |
|---|---|---|
| **P1 — photo indispensable** | Objet à trouver dont ni la position (pas « exacte ») ni le texte (aucun repère spatial) ne suffisent ; ou accès difficile signalé (toit, étage, sous-sol, intérieur, caché, sous l'eau…) sans indication précise | **1 819** |
| **P2 — photo utile** | Objet à trouver localisé en partie (position exacte sans texte précis, ou texte précis sans position exacte) ; ou lieu reconnaissable dont le texte signale un accès difficile | **2 802** |
| **P3 — pictogramme suffisant** | Commerce, service, propriété, activité, départ de mission, magasin ou banque à braquer sans accès difficile signalé ; ou objet parfaitement identifiable (position exacte et texte précis) | **3 523** |
| Total | | 8 144 |

Exemples : un commerce dont le texte signale une entrée « derrière » ou « à l'étage » quitte P3 ; une carte à collectionner à position exacte avec un texte précis passe en P3.

Premier bilan corrigé : le fichier du lot 6.1 donnait 8 124 repères sans image et 5 126 « photo utile ». Il datait d'avant le retrait des 20 dernières illustrations ; les chiffres de mon message précédent (8 123 et 5 125) venaient d'un calcul antérieur au retrait de Paradise Garage. Les chiffres définitifs sont ceux de cette section.

### Vérification « aucune perte »

Chaque repère a été comparé d'une version à la suivante sur six points : présence, image, description, indice, précision et coordonnées.

| Passage | Repères disparus | Photo retirée | Description vidée | Indice vidé | Précision dégradée | Position déplacée |
|---|---|---|---|---|---|---|
| main → lot 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 1 → lot 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 2 → lot 3 | 0 | 0 | 308 | 308 | 0 | 0 |
| lot 3 → lot 4, 4 → 5, 5 → 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 6 → lot 6.1 final | 0 | 21 | 0 | 0 | 0 | 0 |

**Les 308 du lot 3 sont des retraits voulus (décision du lot 3), sans perte d'information :**
- 277 indices « Secteur : X » répétaient le secteur déjà affiché sous le titre de la fiche.
- 31 indices citaient comme point de repère un lieu porté par plusieurs endroits (« Vendeur de rue » 55 fois, « Café » 15 fois…). Ils ne permettaient pas de se repérer.
- 7 de ces 31 repères n'avaient ni texte ni secteur : ils sont traités au § 2 bis.

**Les 21 « photos » retirées au lot 6.1** sont les illustrations IA des garages (Paradise Garage puis les 20 autres), retirées des fiches de localisation à votre demande. Aucune photographie authentique n'a été retirée.

Aucune photographie, description utile ni précision géographique n'a été perdue entre les versions.

## 2 bis. Qualité des fiches (passe finale)

**Les 7 repères sans texte ni secteur**, examinés un par un. Chaque indice provient des données de la carte (description et position des repères voisins du même relevé, ou secteur cité dans le nom du repère). La source de chacun est dans `data/carte-indices.json` (`auto: lot61-revue`).

| Repère | Indice ajouté |
|---|---|
| Gator Shack (`o-cafe-takeout-045`) | À côté de l'armurerie « Richardson Hunting Supplies » ; une Vapid Sandking XT est garée sur place. |
| Black Bear Cafe (`o-cafe-takeout-080`) | Près de l'easter egg « Locked-up Bear » (porte sur le côté d'un bâtiment) et d'une caisse jaune posée sur un toit. |
| Tucker's Citrus Farms (`o-convenience-store-068`) | Marché fermier du stand de Tucker, sur deux niveaux : un coffre-fort au milieu du stand, en bas, et une caisse jaune à l'étage. |
| Thrillbilly Mascot (`o-waink-sculpture-005`) | Près du stand « Boutique de produits Thrillbilly » et du saut de cascade de la Saputka River. |
| Distributeur Watson Bay #5 (`o-towable-atm-127`) | Secteur : Watson Bay, au même endroit qu'un flamant à cocaïne caché dans une ruelle. |
| Top Fun Drones · Waning Sands (`o-race-056`) | Secteur : Waning Sands, avec les autres courses Top Fun Drones du secteur. |
| Bang For Your Buck (`o-arcade-002`) | **Aucun indice** : les repères voisins sont des événements aléatoires ou des lieux génériques. Rien n'est inventé ; le repère est en priorité photo P1. |

**Réexamen des 1 311 prioritaires** (`reexamen-1311-prioritaires.csv`, un repère par ligne) :
- 25 indices vérifiés ajoutés : les 6 ci-dessus et 19 « Près de « lieu permanent au nom unique » », à moins de 100 unités (magasin, banque, armurerie, garage, gare ou aéroport), avec la méthode du lot 2 étendue à ces lieux ;
- 569 avaient déjà un indice court : rien de vérifiable à ajouter dans les données ;
- 717 n'ont ni lieu voisin fiable ni indice : secteur seul pour 312, aucun des deux pour 405. Seule une photo ou un relevé en jeu peut les préciser.

Aucun texte générique n'a été ajouté. Les indications d'accès (étage, toit, intérieur) viennent uniquement des descriptions déjà vérifiées des repères voisins.

**Les 20 illustrations restantes**, vérifiées une par une : ce sont les 20 illustrations IA des garages (mention « Illustration IA – aspect du lieu non vérifié »). Aucune photo authentique autorisée n'existe : elles sont retirées des fiches de la carte et remplacées par le pictogramme des garages. Elles restent sur les pages des garages, comme visuel décoratif signalé et inscrit au registre des droits de la branche Android. Paradise Garage reste sans visuel, comme demandé au lot 6.1.

## 3. Revue premium

Écrans passés en revue :
- **Site**, à 390, 1 024 et 1 440 px : accueil, missions, véhicules, garages, fiche garage, glitchs, astuces, carte.
- **Appli**, à 390, 1 024 et 844 × 390 : accueil, carte, missions, véhicules, fiche garage, glitchs.
- **Carte**, aux 9 tailles des essais.

Constats :
- Aucun débordement horizontal ni chevauchement sur ces écrans, de 320 à 1 440 px.
- Zone tactile du fil d'Ariane trop basse (13 px) : corrigée, 25 px.
- Liste de regroupement cachée sur le site à partir de 900 px : corrigée (§ 1).
- Vue de collecte qui couvrait la carte à 320 px : corrigée (§ 1).

Transitions et fluidité :
- Zoom sous un processeur ralenti 4 fois : image médiane 16,7 ms, soit 60 images par seconde ; 95e centile 33 à 50 ms selon le passage.
- Animations désactivées quand « réduire les animations » est activé (essai d'accessibilité 10/10).

Captures avant/après dans `captures/` :
- paysage site et appli ;
- fiche du site à 390 ;
- en-tête à 1 024 ;
- Paradise Garage, site et appli ;
- regroupement à 1 024 ;
- choix du départ à 320.

## 4. Validation (résultat cumulé final, 01/01/2027)

### Adaptation des 5 contrôles mobiles sur ordinateur
Aucun contrôle n'est supprimé. Chacun vérifie désormais l'équivalent propre à la mise en page ordinateur.
- **essai-carte, 4 contrôles.** La « barre de navigation » est la barre du bas dans l'appli et sur le site de moins de 900 px. Sur le site à partir de 900 px, c'est le menu de l'en-tête, la barre du bas n'y existant pas par conception. Le contrôle vérifie qu'il est visible après la fermeture de la liste, la recherche, les filtres et la sortie du plein écran, et qu'il est masqué en plein écran.
- **essai-l5, contrôle 01.** Sur le site à partir de 900 px, la vue de zone est déjà ouverte dans la colonne de travail. Le contrôle exige qu'elle soit affichée, titrée « Zone visible », et qu'elle compte exactement les repères attendus.

Autres adaptations, sans affaiblissement :
- essai-retour : la visionneuse s'ouvre sur un repère qui a une photo ;
- essai-l5 : en paysage, le point touché tient compte de la colonne de gauche ; une capture facultative est possible (`CAP`).

### Tests simulés (navigateur Chromium automatisé, ordinateur de travail)

| Essai | Tailles | Résultat |
|---|---|---|
| essai-carte appli | 9 (320 × 568 à 1 440 × 900, paysage, hors ligne, connecté) | 30/30, 31/31 connecté |
| essai-carte site | 7 (320 à 1 440, paysage) | **30/30 partout**, y compris 900, 1 024 et 1 440 |
| essai-fiches | appli 5, site 7 | 35/35 ou 32/32 |
| essai-l4 | appli 9, site 5 | 68/68 |
| essai-l5 | appli 8, site 5 | **36/36 partout** |
| essai-l6 | appli 7, site 9 | 31/31, 33/33 en colonne de travail |
| essai-retour (Android simulé) | 390, 844 × 390, 1 024 | 12/12 |
| Migration 1.0.2 → 6.1 / retour 6.1 → 1.0.2 → 6.1 | — | 8/8, 9/9 |
| Navigation, panneau, zoom, accessibilité (390 et 300) | — | 18/18, conformes, 10/10 |
| **Total des essais chiffrés** | 90 passages | **3 251 / 3 251** |
| npm test | — | 0 erreur, 0 alerte ; 27 vérifications lastmod |
| app-bundle --images-1280 + app-verifier | — | 119,4 Mo, 0 erreur, marge 15,1 Mio sous 140 Mio |
| SEO (seo-diff contre le lot 6) | — | 0 changement de titre, description, H1, canonical ou robots ; sitemap et robots.txt identiques |
| seo_registre | — | mêmes alertes anciennes qu'aux lots 5 et 6, aucune sur les pages de ce lot |

Fluidité : zoom sous un processeur ralenti 4 fois, image médiane 16,7 ms (60 images par seconde), 95e centile 50 ms.

### Tests sur émulateur (GitHub Actions)
Émulateur Android et simulateur iOS du workflow « Application mobile » : voir § 5.

### Tests réellement effectués sur appareil
**Aucun.** Je n'ai accès à aucun appareil physique. Les essais sur iPhone et Android restent à faire avec la fiche du § 8.

## 5. Changements de main, branche Android et compatibilité

**main** : la branche de travail contient déjà `main` en entier (1dde1fdf ; base commune identique). Il n'y a rien à intégrer. La mention du premier bilan (« 3 commits de main manquants ») était fausse et est retirée. Les derniers commits de main concernent les missions et la recherche (SAW, Papa Audacity) et l'allègement des métadonnées des pages mobiles ; ils sont déjà testés dans ce lot.

**Android, marque et médias** : ces changements ne sont pas sur main. Ils sont sur la branche brouillon `chatgpt/android-gf-facile` (27 commits du 31/12) :
- nouvelle application « GF Facile », identifiant `fr.gffacile.app` ;
- nouvelle icône ;
- mises à jour distantes désactivées ;
- registre des droits de 79 médias (42 illustrations de garages, 33 décorations, 4 polices sous licence OFL) ;
- compilation bloquée.

Ses propres consignes interdisent de la fusionner dans main et de compiler. Elle n'est donc **pas intégrée** : l'intégrer à cette branche, qui vise main, reviendrait à la fusionner. Elle n'est pas modifiée.

Compatibilité vérifiée sans compilation, dans un dossier temporaire hors du dépôt :
- l'autotest du préparateur Android réussit ;
- le préparateur appliqué au paquet final du lot 6.1 fonctionne : 79 médias du registre conservés, 2 745 écartés faute de droits établis, diffusion toujours refusée comme prévu. Une copie locale du script a dû limiter l'icône `.ico` à 256 px, car l'ImageMagick 6 de l'environnement refuse plus grand ; cette limite est à reporter dans la branche Android si le même outil y sert ;
- le nouveau `natif.js` (bouton Retour) respecte les points que le préparateur exige : schéma, module de contenu et statistiques présents une seule fois chacun.

Décisions Android respectées par ce lot :
- aucun média sans droits établis n'est ajouté ;
- les illustrations IA restent signalées et ne servent plus de photo de localisation ;
- aucune nouvelle capture Rockstar ;
- aucun envoi, aucune clé ;
- l'APK de test garde l'identifiant historique et ne sert qu'aux essais, pas au Play Store.

## 6. Versions pour les essais physiques

Fabriquées le 01/01/2027 par « Application mobile », tâche « aucune » (run 53112821901, commit afa01aba) : compilations Android et iOS et essais sur émulateur réussis. Le contrôle « Le site n’est pas modifié » échoue, comme prévu pour une branche qui touche aussi le code commun du site. Artefacts conservés jusqu’au 15/01/2027. Aucune tâche liée à un store n'est lancée.
- **Android** : artefact `android-apk-test` (APK de débogage, identifiant historique `fr.gta6facile.app`), à installer à la main. Si la version du store est installée, Android refusera l'installation (signature différente). Ne désinstallez pas la version du store sans avoir sauvegardé votre progression (compte connecté).
- **iOS** : artefact `ios-simulateur`, pour un Mac (Xcode) ou Appetize. Sur un iPhone physique, l'installation passe par TestFlight, un canal du store exclu sans votre accord.

### Problèmes restants
- 3 709 repères visibles n'ont aucun visuel et 4 435 n'ont qu'une capture externe non reprise. Ce sont 1 819 repères P1 et 2 802 P2 ; ils attendent la réponse de Take-Two.
- Bang For Your Buck (`o-arcade-002`) et 716 autres repères prioritaires n'ont aucun renseignement vérifiable dans les données : photo ou relevé en jeu nécessaire.
- La publication Android « GF Facile » reste bloquée par sa propre branche (droits, carte indisponible, compte Play) : hors du périmètre de ce lot.

## 7. Retour arrière

La PR est en brouillon : rien n'est en production. Après fusion, un retour arrière consiste à annuler le commit de fusion (`git revert -m 1`). Les données des joueurs ne changent pas de format : le test aller-retour 6.1 → 1.0.2 → 6.1 le confirme.

## 8. Fiche de test sur appareil

| # | Parcours | Attendu | iPhone | Android |
|---|---|---|---|---|
| 1 | Carte en paysage : glisser, pincer, toucher un regroupement | Pas de saut ; la liste s'ouvre à droite et la fiche à gauche | ☐ | ☐ |
| 2 | Marquer un objet trouvé puis « Annuler » (portrait et paysage) | L'objet redevient « à trouver » | ☐ | ☐ |
| 3 | Bouton Retour : visionneuse → fiche → liste → plein écran → accueil | Chaque appui ferme un seul élément ; sur l'accueil, l'avis s'affiche puis un second appui quitte | — | ☐ |
| 4 | Installer 1.0.2 par-dessus 6.1, puis réinstaller 6.1 | Repères trouvés, favoris et « Mes vues » conservés | ☐ | ☐ |
| 5 | Garages sur la carte (Paradise, 7th Avenue…) puis page du garage | Pictogramme sur la carte ; visuel décoratif « Illustration IA » sur la page, sauf Paradise | ☐ | ☐ |
| 7 | Fiche de Gator Shack, Tucker's Citrus Farms | Indice d'accès affiché (armurerie voisine, étage du marché) | ☐ | ☐ |
| 6 | Préparer une collecte → « Toucher la carte » sur petit écran | La carte reste visible et le point se place | ☐ | ☐ |
