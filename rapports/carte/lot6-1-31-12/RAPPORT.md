# Lot 6.1 — finalisation et fiabilisation (31/12/2026)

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

| Mesure | main | lot 1 | lot 2 | lot 3 | lot 4 | lot 5 | lot 6 | lot 6.1 |
|---|---|---|---|---|---|---|---|---|
| Repères (hors étiquettes) | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 | 9 200 |
| **Visibles par défaut** | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 | 8 940 |
| Ensemble compté par l'audit du lot 6 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 | 9 094 |
| Visibles sans image intégrée | 8 138 | 8 138 | 8 123 | 8 123 | 8 123 | 8 123 | 8 123 | 8 123 |
| Visibles à position non exacte | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 | 7 647 |
| Visibles avec « Secteur estimé » affiché | 0 | 0 | 0 | 242 | 242 | 242 | 242 | 242 |
| **Prioritaires P1 (règle des lots 1 à 3)** | 2 432 | 2 432 | 1 303 | 1 311 | 1 311 | 1 311 | 1 311 | 1 311 |
| Descriptions utiles | 6 320 | 6 320 | 7 447 | 7 439 | 7 439 | 7 439 | 7 439 | 7 439 |

### Explication des quatre écarts

**8 940 contre 9 094 repères visibles.** Le nombre de repères visibles n'a pas changé depuis le lot 1 : il est de 8 940 sur toutes les versions. L'audit du lot 6 comptait un autre ensemble : tous les repères sauf les doublons et les « non vérifiés ». Il incluait à tort **154 repères hors de la version actuelle du jeu**, qui sont masqués sur la carte. 9 094 − 154 = 8 940.

**1 311 contre 2 349 prioritaires.** Ce sont deux définitions différentes, pas une hausse.
- 1 311 (lots 1 à 3) : repère visible, sans image, et dont la description n'est pas jugée utile.
- 2 349 (lot 6) : indice de moins de 30 caractères et repère non vérifié en jeu, calculé sur l'ensemble de 9 094.

Avec la règle des lots 1 à 3, le lot 6 et le lot 6.1 donnent toujours 1 311. Ce chiffre est stable depuis le lot 3. La baisse de 2 432 à 1 303 au lot 2 vient des descriptions ajoutées par ce lot.

**242 contre 7 648 secteurs estimés.** Le libellé « secteur estimé » du rapport du lot 6 était inexact : il comptait les **positions non exactes**, c'est-à-dire connues à l'échelle d'une zone. Il y en a 7 653 sur l'ensemble de 9 094, et 7 647 parmi les visibles ; l'écart de 5 avec 7 648 vient de la règle textuelle de l'outil du lot 6. Les 242 sont les repères qui affichent réellement « Secteur estimé » : leur secteur a été déduit de leurs voisins au lot 3. Ce nombre est stable depuis le lot 3. Le rapport du lot 6 est corrigé ici et non réécrit.

**8 147 repères sans image.** Le chiffre est exact pour l'ensemble de 9 094, mais il ne distinguait pas les types de visuels. Parmi les 8 940 visibles, 8 123 n'ont pas d'image intégrée. Sur ces 8 123, 4 433 ont une capture externe (voir le tableau suivant) : il reste 3 691 repères visibles sans aucun visuel.

### Types de photos (repères visibles, lot 6.1)

| Type | Nombre | Affichage |
|---|---|---|
| Photo intégrée de l'objet exact | 409 | Photo dans la fiche |
| Photo intégrée représentative (modèle standard, mention « Visuel représentatif ») | 381 | Photo et mention |
| Photo intégrée du lieu | 6 | Photo dans la fiche |
| Illustration | 20 | Mention « Illustration » (20 contre 21 au lot 6 : Paradise Garage retiré) |
| Capture externe d'origine communautaire, non intégrée (droits non accordés) | 4 433 | Pictogramme ; la capture n'est pas reprise |
| Aucun visuel | 3 691 | Pictogramme |
| Fichier indisponible dans le paquet | 0 | — |

**Repères qui ne nécessitent pas de photographie.** Règle proposée, à valider : un commerce, un service, une activité ou un point de départ de mission se repère par son enseigne ou son signal en jeu, et le pictogramme suffit. Les objets cachés à trouver (collections, coffres, armes, véhicules, secrets) ont besoin d'une photo du lieu. Avec cette règle, parmi les 8 123 repères sans image intégrée :
- 2 998 peuvent se passer de photo ;
- 5 125 gagneraient à en avoir une.

### Vérification « aucune perte »

Chaque repère a été comparé d'une version à la suivante sur six points : présence, image, description, indice, précision et coordonnées.

| Passage | Repères disparus | Photo retirée | Description vidée | Indice vidé | Précision dégradée | Position déplacée |
|---|---|---|---|---|---|---|
| main → lot 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 1 → lot 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 2 → lot 3 | 0 | 0 | 308 | 308 | 0 | 0 |
| lot 3 → lot 4, 4 → 5, 5 → 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| lot 6 → lot 6.1 | 0 | 1 | 0 | 0 | 0 | 0 |

**Les 308 du lot 3 sont des retraits voulus (décision du lot 3), sans perte d'information :**
- 277 indices « Secteur : X » répétaient le secteur déjà affiché sous le titre de la fiche.
- 31 indices citaient comme point de repère un lieu porté par plusieurs endroits (« Vendeur de rue » 55 fois, « Café » 15 fois…). Ils ne permettaient pas de se repérer.
- 7 de ces 31 repères n'ont pas de secteur affiché (par exemple `o-cafe-takeout-045`, `o-arcade-002`). L'indice retiré y était vague, mais c'était leur seul texte. Il est proposé de les ajouter à la liste de travail des repères à décrire.

**La photo retirée au lot 6.1** est l'illustration IA du Paradise Garage (`o-garage-001`), retirée à votre demande.

Aucune photographie, description utile ni précision géographique n'a été perdue entre les versions.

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

## 4. Validation

Aucun contrôle n'a été supprimé ni assoupli. Trois essais ont été adaptés à la nouvelle mise en page ou aux nouvelles données :
- **essai-l5** : en paysage, le point touché tient compte de la colonne de gauche.
- **essai-retour** : la visionneuse s'ouvre sur un repère qui a une photo, et non plus sur Paradise Garage, qui n'en a plus.
- **essai-l5** : la capture, facultative (variable `CAP`), est désormais possible.

| Essai | Appli | Site |
|---|---|---|
| essai-carte (9 tailles appli, 6 site) | 30/30 partout, 31/31 connecté | 30/30 de 320 à 844 × 390 ; 26/30 à 1 024 et 1 440 (voir ci-dessous) |
| essai-fiches (5 / 6 tailles) | 35/35 ou 32/32 | 35/35 ou 32/32 |
| essai-l4 (9 / 5 tailles) | 68/68 | 68/68 |
| essai-l5 (8 / 5 tailles) | 36/36 | 36/36 de 320 à 844 × 390 ; 35/36 à 1 024 et 1 440 (voir ci-dessous) |
| essai-l6 (7 / 9 tailles) | 31/31 | 31/31, 33/33 en colonne de travail |
| essai-retour (Android) | 12/12 à 390, 844 × 390 et 1 024 | — |
| Migration 1.0.2 → 6.1 | 8/8 | — |
| Retour 6.1 → 1.0.2 → 6.1 | 9/9 | — |
| Navigation | 18/18 | — |
| Panneau, zoom, accessibilité (390 et 300) | conformes, 10/10 | — |
| npm test | 0 erreur, 0 alerte | |
| app-bundle --images-1280 + app-verifier | 124,9 Mo, 0 erreur, marge 15,1 Mio sous 140 | |
| SEO (seo-diff contre le lot 6) | | 0 changement de titre, description, H1, canonical ou robots ; sitemap et robots.txt identiques ; 3 pages au texte modifié (carte, garages, Paradise Garage) |
| seo_registre | | mêmes alertes qu'aux lots 5 et 6 (référence ancienne) ; aucune nouvelle |
| Largeur 900 à 1 440 px (8 rubriques) | | aucun débordement |

**Contrôles non applicables au site en grand écran (≥ 900 px).** Ces essais ont été écrits pour la mise en page mobile.
- 4 contrôles d'essai-carte exigent la barre de navigation du bas. Sur le site large, elle est masquée par conception : la navigation est dans l'en-tête. Les autres éléments vérifiés par ces contrôles, catégories et feuille, sont bien visibles.
- Le contrôle 01 d'essai-l5 cherche un bouton « Voir la liste ». Sur le site large, la vue de zone est déjà ouverte dans la colonne, et le nombre de repères affiché est exact (4 335 sur 4 335, 4 610 sur 4 610).

Ces 5 contrôles échouaient aussi au lot 6, avec 6 autres qui sont maintenant corrigés.

## 5. Version de test pour les appareils physiques

La version de test est produite par « Application mobile » (`app.yml`), lancé à la main sur la branche du lot 6.1 avec la tâche **« aucune »**. Aucune tâche liée à un store n'est lancée ; ces tâches sont de toute façon refusées hors de `main`. Le workflow n'est pas modifié.

Fabriquée le 01/01/2027 (run 53057941887, commit 54043385) : Android et iOS réussis, essais sur émulateur compris. Le contrôle « Le site n'est pas modifié » échoue, comme prévu : il concerne les branches qui ne touchent que l'appli, or ce lot modifie le code commun. Il ne bloque pas les compilations.

Artefacts produits (Actions → run → Artifacts, conservés jusqu'au 14/01/2027) :
- **`android-apk-test`** : APK de test non signé pour la publication, à installer à la main sur un téléphone Android (« Installer des applis inconnues »). Si la version du store est déjà installée, Android refusera l'installation, car la signature est différente. Ne désinstallez pas la version du store sans avoir sauvegardé votre progression (compte connecté).
- **`ios-simulateur`** : appli pour simulateur iOS, à essayer sur un Mac (Xcode) ou sur Appetize.

**iPhone physique** : une installation sur un vrai iPhone demande une signature de distribution. Il faut passer par TestFlight, c'est-à-dire App Store Connect, un canal du store exclu par vos consignes. Rien n'a été envoyé. Si vous le souhaitez, la tâche « testflight » pourra être lancée depuis `main` après la fusion, avec votre accord.

## 6. Problèmes restants

- 3 691 repères visibles n'ont aucun visuel. 4 433 n'ont qu'une capture externe, qui n'est pas reprise faute de droits. Ils attendent la réponse de Take-Two (liste `rapports/carte/images-manquantes-17-12.json`).
- 7 repères ont perdu leur seul texte au lot 3 (indice vague retiré) et n'affichent pas de secteur : à décrire (§ 2).
- Règle « pas de photo nécessaire » : proposition à valider (§ 2).
- La branche n'inclut pas les 3 derniers commits de `main` : il faudra fusionner `main` avant de fabriquer un paquet pour les stores (le contrôle du workflow le rappelle).

## 7. Retour arrière

La PR est en brouillon : rien n'est en production. Après fusion, un retour arrière consiste à annuler le commit de fusion (`git revert -m 1`). Les données des joueurs ne changent pas de format : le test aller-retour 6.1 → 1.0.2 → 6.1 le confirme.

## 8. Fiche de test sur appareil

| # | Parcours | Attendu | iPhone | Android |
|---|---|---|---|---|
| 1 | Carte en paysage : glisser, pincer, toucher un regroupement | Pas de saut ; la liste s'ouvre à droite et la fiche à gauche | ☐ | ☐ |
| 2 | Marquer un objet trouvé puis « Annuler » (portrait et paysage) | L'objet redevient « à trouver » | ☐ | ☐ |
| 3 | Bouton Retour : visionneuse → fiche → liste → plein écran → accueil | Chaque appui ferme un seul élément ; sur l'accueil, l'avis s'affiche puis un second appui quitte | — | ☐ |
| 4 | Installer 1.0.2 par-dessus 6.1, puis réinstaller 6.1 | Repères trouvés, favoris et « Mes vues » conservés | ☐ | ☐ |
| 5 | Paradise Garage, page et fiche carte | Pictogramme, plus d'illustration | ☐ | ☐ |
| 6 | Préparer une collecte → « Toucher la carte » sur petit écran | La carte reste visible et le point se place | ☐ | ☐ |
