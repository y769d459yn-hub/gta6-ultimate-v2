# Clôture temporaire — identification des véhicules et armes de la carte (17/12/2026)

Statut : chantier clos temporairement après les lots 1 à 6 (#271 à #276). Liste de travail : `rapports/carte/images-manquantes-17-12.json` (champ `classement` par repère, `bilan.cloture_17_12`).

## Couverture photographique (production, repères visibles)

| Catégorie | Repères visibles | Photo exacte | Photo du modèle standard | Pictogramme | Avec photo |
|---|---|---|---|---|---|
| Véhicules | 600 (+172 masqués) | 279 (46.5 %) | 220 (36.7 %) | 101 (16.8 %) | 83.2 % |
| Armes | 375 (+10 masqués) | 129 (34.4 %) | 147 (39.2 %) | 99 (26.4 %) | 73.6 % |

Fiches véhicules : 327/330 avec photo (99.1 %), 159/330 avec performances du jeu (48.2 %).

## Liste de travail (222 repères, masqués compris)

Véhicules (123) :
- modèle identifié, sans photo exacte : 92 (dont 117 Mud Crasher Rancher, 119 Pink Sunset Baller, 126 Beer Buggy Bandito, 136 Pacific Manchez, identifiés au lot 6) — pictogramme conservé ;
- modèle inconnu : 10 (003, 028, 061, 080, 083, 101, 109, 195, 207, 235) ;
- repère générique (type seulement) : 16 (hélicoptères 006/015/031/037/051/058/088, 042, 108, 115, 122, 183, 184, 190, 220, 241) ;
- concessions : 5 (o-car-dealership-001 à 005).

Armes (99) : 22 non identifiées, 35 armes génériques sans photo publiée (clés, jerricans, bêches, couperets…), 42 lieux ou services (armureries, stands de tir).
Note : le décompte « 21 armes » du lot 5 était une liste de travail ; le décompte de référence est désormais celui du fichier (22).

## Méthodes et sources déjà exploitées (ne pas refaire)

- Dexerto : API de la carte (`/api/maps/gta-6/leonida/markers/`, 3 070 repères) recalée sur notre repère (transformation affine, 240/254 points d'appui, écart médian 7 unités, matrice `dxM.npy` non versionnée : la recalculer à partir des repères homonymes). Fiches véhicules : notes Speed/Acceleration/Asphalt Handling/Off-Road Handling.
- PowerPyx : liste des 130 variantes d'armes (emplacements textuels) ; page lance-grenades (prix seulement).
- GameTrek : SMS-01 du fana d'armes (une seule maison, sud de Key Lento, propriétaire absent).
- LibertyCity, GTABoss : reprennent les données Open GTA 6 Map (mêmes textes, mêmes numéros) — **non indépendants**.
- GTA Wiki (402) et GTABase (403) : refus du site, non contournés. games.gg : 403.
- Recherches web sans résultat : jet-ski doré, voiture des tags d'égout, Pegassi Interceptor (résolu : Valiant Tempesta), hélicoptère des garde-côtes, prix de 3 300 $ de la Gauntlet, « 556 Shortcut », batte « Smasher », revolver du panneau, panthère noire du mirador.

## Pistes restantes (preuve insuffisante, rien publié)

- 101 « Cheetah (POUNCE) » : probablement Piccia Big Cat Furia (Dexerto, 2 m, imprimé léopard) ; modèle contradictoire.
- 231 Manana de Scarface : easter egg « Tony Montana's car & shirt » (Dexerto, 11 m) ; livrée inconnue.
- 080 voiture des tags d'égout : à 16 m de la Thrax d'Andrew Node (Dexerto) ; lien non prouvé.
- 195 Gauntlet à vendre : à 6 m de la DriveShaft Gauntlet ; prix non confirmé.
- 028 voiture en kit (Wyman) : à 5 m de la Seaspray Emerus ; description différente.
- 235 jet-skis dorés : existence confirmée (garage du Gilded Dubsta), modèle inconnu.
- 029/094 lance-grenades : deux modèles possibles (Hillinger Boomer, Deever Tech GLR40).
- 095 SMS-01 à Watson Bay : non confirmé par une source indépendante.
- Pistes utiles : captures en jeu du propriétaire ; pages GTA Wiki « Vehicles in GTA VI » et « Weapons in GTA VI » consultées par le propriétaire.
