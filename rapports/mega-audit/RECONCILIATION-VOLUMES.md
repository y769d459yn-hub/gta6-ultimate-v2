# Réconciliation des volumes (23/12/2026)

## 362 véhicules (appli) / 330 audités
- 330 = `data/catalogue.json` (vehicules), seuls audités contre GTABase aux lots 4 et 11.
- +32 = fiches spéciales (`CATALOGUE.fiches`, `data/vehicules.json` et 2 fiches Moses) présentes dans l'appli et sur le site, **non comparées à GTABase** :
  bf-bandito-77, bombora-s23, bravado-gauntlet-hellfire, declasse-vamos-74, dinka-enduro, granforma-zorrusso, grotti-cheetah-95, hauners-ridgway, helicoptere-toits, hydroglisseur, imponte-phoenix-bloodbath, imponte-ruiner, jet-ski, jets-militaires, jobuilt-hauler, kayak-crest, lapwing-stolen-valor, maibatsu-penumbra-ff, maibatsu-penumbra-shirley, mallard-flammes, mammoth-dodo, moto-sportive, obey-tailgater-s, pegassi-infernus, pegassi-tempesta, pfister-comet-s2, progen-emerus-royal-ruby, shitzu-squalo, vapid-dominator-buggy, vapid-ganado, vapid-stanier-55, vedette.
  - 2 d'entre elles (stanier-55, emerus-royal-ruby) ont des caractéristiques vérifiées le 11/12 (`catalogue-correctifs.json`).
  - Plusieurs sont des fiches du test SEO (cheetah-95, infernus, tailgater-s, gauntlet-hellfire).
- Reste à faire : comparer ces 32 fiches à GTABase et à GTA Wiki.

## 137 missions (site) / 134 comparées
- 134 missions du site ont une page GTABase ; 129 sont confirmées.
- 3 n'ont pas de page « mission » GTABase :
  - Prologue : présent dans la liste « Missions in GTA VI » de GTA Wiki (section Prologue) ;
  - Take Out Kitty Litter : activité de Tyrone (GTA Wiki : « side activity » ; GTABase : rubrique « Strangers ») ;
  - Spin On This : mission « Strangers and Freaks » de Tyrone (GTA Wiki).
- 1 mission absente du site (Blood Sweat and Gear) : ajoutée sur la branche claude/corrections-missions, ce qui porte le total à 138.

## 2 442 images / 2 081 contrôlées
- 2 442 fichiers image dans `docs/` = 359 tuiles du fond de carte + 2 083 autres.
- Les 2 083 autres = 2 081 images matricielles (webp, png, jpg) analysées + 2 SVG non analysés.
- Les tuiles sont exclues volontairement : fond de carte Yanis v18, données de tiers, pas d'association à un élément.

## Collections : repères de la carte / totaux de GTA Wiki (page « Collectibles in GTA VI », consultée le 23/12)
| Collection | Repères | GTA Wiki | Explication constatée |
|---|---|---|---|
| Sauts de cascade | 130 | 130 | identique |
| Passages sous un pont | 202 | 202 | identique |
| Vols en rase-mottes | 40 | 40 | identique |
| Sauts BASE | 25 | 25 | identique |
| Fresques 1010 | 5 | 5 | identique |
| Cartes à collectionner | 602 | 480 | 480 repères « exacte » + 122 emplacements alternatifs (une carte peut avoir plusieurs emplacements) |
| Street art Ahol | 114 | 112 | 2 repères génériques en double |
| Flamants à cocaïne | 118 | 125 | **7 flamants manquants** ; 52 repères portent le même nom générique, donc le rapprochement individuel est impossible |
| Scans WAiNK | 132 | 108 | la sous-catégorie mélange les scans WAiNK et d'autres objets à scanner (pièces C0-B8, QR codes #NoFlushers, tags) ; la note interne « 95 » est **obsolète** |
| Montres de luxe | 44 | 34 | plusieurs emplacements candidats pour un même modèle (5 génériques, modèles en double) |
| Découvertes sous-marines | 25 | 33 | **8 manquantes** |
| Magazines de style | 18 | 28 (13 Jason + 15 Lucia) | **10 manquants** |
| Boîtes à livres | 8 | 7 | 1 de trop, à examiner |
| Méditation | 11 | 10 | 1 de trop, à examiner |
| Playlists uniques | 7 | 2 | plusieurs étapes par playlist (ex. « Le tireur de La Perle » n° 1 à 4) |

- Aucun repère de ces collections n'est en précision « exacte », sauf les 480 cartes : tous sont en « zone ».
- Rien n'a été corrigé : chaque ajout ou retrait demande une position documentée, objet par objet. Détail : `donnees/b17-collections-ecarts.json`, `donnees/b17-gta-wiki-totaux.json`.
