# Rapprochement des repères sans image — 17/12/2026

Périmètre : les 263 repères de `images-manquantes-17-12.json`, comparés à toutes les images déjà publiées (fiches véhicules, catalogue, variantes, photos d'armes et variantes, rendus, photos de lieux, vignettes, images du site). Aucune nouvelle capture externe.

## Bilan chiffré

| Liste | Avant | Rattachés | Après |
|---|---|---|---|
| Véhicules « recherche en cours » | 94 | 3 (photo exacte) | 91 |
| Véhicules sans image | 48 | 7 (photo du modèle standard) | 41 |
| Armes sans image | 121 | 17 (10 variantes exactes, 7 modèles standard) | 104 |
| **Total** | **263** | **27** | **236** |

## Rattachements (contrôle visuel fait sur planche)

- Véhicules, photo exacte : Tempesta dorée (089) → Gold Rush Tempesta ; Penumbra de Shirley (spawn-144) → photo déjà publiée de la Penumbra de Shirley ; Bison 900 '95 surélevé (384) → photo de sa fiche (roues de monster truck, comme décrit).
- Véhicules, modèle standard (repère sans couleur ni livrée) : Rhino (044), Buckingham Maverick (174), Sea Sparrow (177), HVY Mixer (187), Coquette '64 (189), SFB 1000 (269), HVY TH42 (419).
- Armes, variante exacte au même endroit que son repère existant : SMS-01 du fana d'armes (004, 009, 047), Kingfishers W-22 (014), Laird 350 du chasseur (016), Darknite Drifter (021), Scrapper VF5C (048), Backdoor Hobo (074), Twin's Laird 350 (096), San4San KZ-59 (130).
- Armes, modèle standard au sol : Hobo (007, 217), W-10 (120), batte de baseball (116, 137, 167, 168).

## Pourquoi 236 repères restent sans image

| Cause | Nombre |
|---|---|
| Absence réelle : la photo publiée montre une autre version, couleur ou livrée (véhicules) | 91 |
| Absence réelle : aucune photo publiée pour cette arme (clé, pelle, bêche, jerrican, couperet, pistolet lance-fusées, GLR40 unique…) | 35 |
| Lieu ou service sans photo de lieu publiée (22 armureries, 15 stands de tir, 2 services, 2 gilets, 5 concessions) | 46 |
| Pas de fiche correspondante / élément non identifié avec certitude (nom générique, plusieurs véhicules ou armes, modèle absent du catalogue) | 59 |
| Rejet au contrôle visuel (livrée Kelly County au lieu de Mariana, livrée de bus incertaine, marque différente, arme publiée à un autre endroit) | 5 |

- Mauvaise association : aucune constatée (l'audit #270 avait déjà retiré les photos trompeuses).
- Fichier inutilisé : aucun fichier photo de véhicule ou d'arme inutilisé dans le dépôt ; les seuls fichiers non référencés sont des fonds de carte (vignettes) et des images de l'accueil, sans rapport avec ces repères.
- Problème technique : aucun ; la cause des 27 rattachements était un lien de données manquant (`armes.json` : `carte` / `au_sol` ; `catalogue-carte.json` ; `photos-variantes.json` : `reperes`).

Le détail par repère (cause) est dans `images-manquantes-17-12.json`.

## Lot 2 (dernière recherche, 17/12)

Méthode : comparaison de chaque repère restant avec les repères voisins (moins de 150 m) qui ont déjà une photo publiée, avec un nom commun, et avec la table des doublons déclarés.
- Akane (o-vehicle-spawn-019) : doublon déclaré de la Declasse Akane à décoration anime (26 m) → même photo exacte.
- « Martha's Declasse » (o-vehicle-spawn-023, dans la grange) : à 5 m de la Declasse Martha's Vamos, même propriétaire et même marque → même photo exacte.
- Écartés : Gauntlet à vendre / DriveShaft Gauntlet (identité non prouvée), Interceptor / Valiant Tempesta, Seashark Leonida Man / Westbound Azure, Elegy épave / Venturas BLVD, 556 Shortcut / Clunker 556, armureries et stands de tir / armes voisines.

Bilan : 263 → 236 (#271) → **234**. Les 234 repères correspondent à **195 images réellement nécessaires** (sans doublon) : 89 versions exactes de véhicules, 33 véhicules, 33 lieux, 12 armes standard, 1 arme unique, 27 éléments à identifier. Le détail est dans `images_necessaires` de `images-manquantes-17-12.json`.

## Lot 3 (identifications, 17/12)

GTA Wiki (402) et GTABase (403) refusent la lecture automatisée : identifications faites uniquement à partir des données sourcées du dépôt (catalogue, armes.json), par nom et marque concordants.
- Retirés : « Martha's Declasse » (023) — aucune source ne cite ce nom, la proximité de la Martha's Vamos ne prouve pas l'identité ; « La maison du fou d'armes » (004) — repère de lieu sans arme nommée.
- Rattachés (photo du modèle) : Lapwing « Millard » → Lapwing Mallard (nom corrigé), MTL Dumper et camion-benne MTL → MTL Dump, Principe Alvino → Principe Alvino V1, « Pistolet .50 » → Kalinga .50 (seul pistolet .50 du catalogue).
- Doublons masqués (même arme unique, même endroit) : 009, 047, 074, 096, 130 → repères nommés de l'arme.
- Gel SEO : titres et descriptions de 3 fiches figés (Alvino V1, MTL Dump, Kalinga .50).

Bilan : 234 → **231** repères sans image, **192** images réellement nécessaires. Identification détaillée des véhicules non rattachés : champ `identification` de la liste interne.
