# Collections : rapprochement objet par objet (23/12/2026)
Méthode (b20) : GTA Wiki intègre sur chaque page de collection une carte (extension gloopmap). Ses données viennent de gtadb.org et utilisent le **même repère** que notre carte.
- Chaque objet du wiki est rapproché du repère le plus proche de la même sous-catégorie (seuil : 40 unités).
- **Limite d'indépendance :**
  - Open GTA 6 Map, la source de nos repères, recopie automatiquement GTA Wiki (`data/flamants.json`). Les deux ne comptent que pour une source ;
  - les guides indépendants (PowerPyx, GFinity, GTABoss) confirment les **totaux**, pas les positions ;
  - aucune position n'est donc qualifiée d'exacte : tous les repères restent en précision « zone ».

| Collection | Total annoncé | Objets sur la carte du wiki | Nos repères | Rapprochés | Absents chez nous | Conclusion |
|---|---|---|---|---|---|---|
| Découvertes sous-marines | 33 (wiki + GFinity + PowerPyx) | 33 | 25 | 25 | 8 | **corrigé** : 8 ajoutés (branche claude/corrections-collections) |
| Magazines de style | 28 (13 Jason + 15 Lucia) | 25 | 18 (dont 3 magazines de tatouage) | 15 | 10 | **corrigé** : 10 ajoutés, 3 tatouages reclassés ; 3 magazines restent sans position documentée |
| Flamants à cocaïne | 125 (wiki ; PowerPyx : 125 ; GTABoss : 114 repères) | 130 | 118 repères = 122 flamants (4 repères groupés) | 125 | 5 | **non corrigé** : la carte du wiki compte 130 objets pour 125 annoncés, donc au moins 5 doublons ; les 5 absents sont autour de l'épave (−5 330, 8 090 : 3 objets que nous avions écartés comme doublons probables), au golf de Port Gellhorn et devant l'épave au nord. Sources contradictoires : à trancher en jeu |
| Scans WAiNK | 108 (wiki) | 180 (tous types) | 132 | — | 3 | **expliqué** : 87 objets des 3 séries principales (31 lieux, 35 curiosités, 21 sculptures) ; 39 autres éléments scannables (QR codes et tags #NoFlushers, plaques d'égout 1-10, panneaux Pee Wee, affiches) ; 6 sans correspondance de position, dont « Catalan Blvd Garden » placé à 185 unités de la position du wiki (position contradictoire). La note interne « 95 » est obsolète |
| Montres de luxe | 34 | 43 | 44 | 41 | 2 | plusieurs emplacements par modèle ; 2 candidats du wiki (Ark Royal Quantum dans le coffre du joueur de VR à Ambrosia ; Ark Royal Ashore « Charlie », chien sur la plage de Vice Beach) à examiner |
| Street art Ahol | 112 | 112 | 114 | 111 | 1 | Armchair 11 (Ocean Beach) à 76 unités du repère le plus proche ; 2 repères génériques en double |
| Sauts de cascade | 130 | 130 | 130 | 128 | 2 | n° 46 et n° 87 à 43–48 unités : décalage de position, pas d'absence |
| Boîtes à livres | 7 | 8 | 8 | 8 | 0 | le wiki lui-même place 8 objets |
| Méditation | 10 | 11 | 11 | 11 | 0 | idem |
| Playlists uniques | 2 | 5 | 7 | 5 | 0 | étapes multiples par playlist |
| Fresques 1010 | 5 | 10 (2 cartes) | 5 | 10 | 0 | concordant |
| Magazines de tatouage | 17 | 16 | 12 (9 + 3 reclassés) | 16 | 0 | concordant |
| Magazines, livres et BD | 27 | 153 | 162 | 140 | 13 | la carte du wiki mélange plusieurs types ; à examiner |
| Cartes à collectionner | 480 | 897 | 602 | 882 | 15 | 480 cartes vérifiées une à une le 11/12 ; 15 emplacements alternatifs du wiki absents |
| Sauts BASE, vols en rase-mottes, passages sous un pont | 25 / 40 / 202 | pas de carte | 25 / 40 / 202 | — | — | totaux identiques |

## Compteurs
- Après l'ajout, la page « Découvertes sous-marines » affiche 33 au lieu de 25, et « Magazines de style » 25 au lieu de 18.
- Les titres de ces 2 pages contiennent ce nombre. C'est un changement de titre : autorisation **EN ATTENTE** (rien n'est validé).
- Les identifiants existants ne changent pas : les cases déjà cochées restent valables.
- Les 3 magazines de tatouage reclassés comptent désormais dans « Magazines ou BD ».

## Bilan du lot
| Total | Vérifiés individuellement | Confirmés | Incorrects | Incertains | Restant | Corrections préparées |
|---|---|---|---|---|---|---|
| 1 643 repères de collection (dont 1 376 sur des collections ayant une carte sur le wiki) | 1 376 rapprochés un par un (position + nom) ; 267 contrôlés par le total | 1 693 objets du wiki retrouvés chez nous | 18 absents prouvés + 3 mal classés | 41 absents ou décalés non tranchés (5 flamants, 6 WAiNK, 2 montres, 1 Ahol, 2 sauts, 13 magazines/BD, 15 cartes) | vérification en jeu des positions (impossible ici) | 18 ajouts, 3 reclassements |
