# Lot 1 — Carte : import Open GTA 6 Map (révision 912310a)

Date : 7 décembre 2026 · Branche : `claude/carte-ogm-912310a` · Rien n'est fusionné ni mis en production.

## Résumé

| | Avant (main 02fb0fb) | Après | Écart |
|---|---|---|---|
| Repères sur la carte | 4 091 | 6 363 | **+2 272** |
| Identifiants de repères supprimés | – | **0** | progression et favoris conservés |
| Pages du site | 690 | 694 | +4 (pages de collection) |
| URL modifiées ou supprimées | – | 0 | – |
| `carte.json` (gzip) | 220 Ko | 362 Ko | +142 Ko |
| Mémoire JS (iPhone simulé) | ~11 Mo | ~17 Mo | +6 Mo |

### Par catégorie

| Catégorie | Avant | Après | Écart |
|---|---|---|---|
| Objets à collectionner | 1 228 | 2 349 | +1 121 |
| Missions et événements | 194 | 623 | +429 |
| Véhicules | 472 | 673 | +201 |
| Secrets | 18 | 203 | +185 |
| Armes | 155 | 296 | +141 |
| Activités | 722 | 783 | +61 |
| Services | 294 | 350 | +56 |
| Commerces | 554 | 598 | +44 |
| Argent | 435 | 467 | +32 |
| Propriétés | 19 | 21 | +2 |

## Ce qui a été importé, et ce qui ne l'a pas été

Le fichier brut d'Open GTA 6 Map (révision 912310a) contient **8 207 entrées**. L'audit en comptait 7 533, sans les types utilitaires. Avant ce lot, le guide en reprenait **3 689** (hors cartes à collectionner, gérées à part).

| Statut | Nombre | Raison |
|---|---|---|
| **Ajoutées** | 2 289 | 2 276 affichées ; 13 écartées automatiquement car un repère du guide existait déjà au même endroit. |
| **Écartées : sans capture d'écran en jeu** | 1 257 | Une donnée communautaire n'est pas considérée comme confirmée. Je n'ai gardé que les entrées qui ont une capture en jeu, sauf les lieux fixes (labos, parkings, concessions, épaves…), visibles sur la carte du jeu. |
| **Mises de côté : cartes à collectionner** | 231 | Elles passent par `tools/cartes.py`, qui rattache chaque emplacement à une carte précise. À traiter dans un sous-lot 1b. |
| **Exclues : types utilitaires ou déjà gérés** | ~740 | Distributeurs (192), arrêts de bus (287), bornes électriques (124), héliports (54), villes (15), flamants à cocaïne (67, gérés à part). |

**Ce qui manque encore**, faute de capture en jeu :

| Type | Écartés | Ajoutés |
|---|---|---|
| Coffres-forts | 176 | – |
| Météorites | 169 | 101 |
| Conteneurs SCOOP | 156 | 180 |
| Doublons | 70 | 10 |
| Caisses jaunes | 242 | 474 |

Je ne les ajoute pas tant qu'une deuxième source ou une capture ne les confirme pas. Je peux aussi les afficher en « non confirmé » si tu le souhaites, mais c'est ta décision.

### Types ajoutés à la carte (absents avant)

| Type | Nombre | Rangement |
|---|---|---|
| Easter egg | 171 | Secrets › Easter eggs |
| Énigme du portail de Vice City | 14 | Secrets › Mystères (les 12 sous-stations, le réacteur, les étapes) |
| Doublon | 10 | Collection › Trésors (nouvelle page `collection/doublon/`) |
| Magazine de style | 15 | Collection (nouvelle page) |
| Tenue à récupérer | 17 | Collection (nouvelle page) |
| Pièce de voiture (Wyman) | 15 | Collection (nouvelle page) |
| Labo Kitty Litter | 19 | Argent |
| Parking | 30 | Services |
| Gilet pare-balles | 2 | Armes |
| Concession automobile | 2 | Véhicules |
| Découverte sous-marine, Trésor (épaves), Scan WAiNK, Électronique, Vêtements de sport | – | rangés dans les catégories existantes |

Les autres ajouts complètent des types qui existaient déjà :
- caisses jaunes : 81 → 555 ;
- conteneurs SCOOP : 6 → 186 ;
- météorites : 51 → 152 ;
- paquets cachés : 48 → 201 ;
- street art Ahol : 50 → 103 ;
- montres de luxe : 23 → 33 ;
- événements aléatoires, véhicules remarquables, armes au sol.

## 480 cartes ≠ 602 emplacements

- Il existe **480 cartes uniques** : 18 collections, variantes comprises.
- La carte affiche **480 repères de carte**, un par carte, à l'emplacement le plus sûr.
- Elle affiche aussi **110 repères complémentaires** :

  | Type de repère | Nombre |
  |---|---|
  | Boîtes contenant une carte au hasard | 53 |
  | Emplacements alternatifs d'une même carte | 38 |
  | Carte non identifiée | 15 |
  | Doublons | 2 |
  | Cas ambigus | 2 |

  Total sur la carte : 590 repères.
- Les 602 de l'audit correspondent aux emplacements d'Open GTA 6 Map : plusieurs emplacements peuvent montrer la même carte, et certains montrent une boîte au contenu aléatoire. **Le nombre d'emplacements n'est donc pas le nombre de cartes.**
- Les 231 nouveaux emplacements de cartes (révision 912310a) ne sont pas importés dans ce lot. Il faut d'abord les rattacher à une carte (sous-lot 1b).

## Fiabilité des données

- Tous les repères importés gardent le statut **« à vérifier »** et la précision **« zone »**. La carte l'affiche déjà ; aucun n'est présenté comme confirmé.
- Les coordonnées sont celles d'Open GTA 6 Map, converties avec la même formule que les 3 689 repères existants. Je n'ai fabriqué aucune coordonnée.
- **Descriptions** : les 1 961 descriptions anglaises uniques sont traduites à la main en français (« tu », vocabulaire du jeu : Focus, disqueuse…). Il ne reste aucune description en anglais.
- **Noms** : 1 560 noms traduits. Les noms propres restent en VO, car je n'ai pas de nom officiel français à citer :
  - véhicules, armes uniques, commerces ;
  - titres de livres et de magazines, coiffures des « magazines de style ».
- **Doublons** : les entrées de même nom à moins de 15 unités sont fusionnées (règle existante). 135 nouveaux repères sont à moins de 20 unités d'un repère du même type mais portent un autre nom (ex. deux armes dans le même abri, deux événements au même carrefour). Ce sont des objets distincts, donc je les garde.
- **Liens vers les fiches** : chaque repère d'objet à collectionner apparaît sur la page de sa collection, avec un lien « Carte » vers sa position. Les cartes à collectionner renvoient vers leur fiche. Les nouveaux repères (événements, easter eggs…) n'ont pas de fiche dédiée : les créer relève des lots 2 et 5.

## Droits et licence

- **Données d'Open GTA 6 Map** (positions, noms, textes) : licence **CC BY 4.0**. Elles sont créditées dans l'attribution de la carte (« Map data from Open GTA 6 Map (fbritoferreira), CC BY 4.0 »).
- **Captures en jeu** : elles appartiennent à Rockstar et ne sont pas couvertes par cette licence. **Aucune image n'est hébergée** : chaque repère qui en a une affiche seulement un lien externe vers la page de l'emplacement sur Open GTA 6 Map (même fonctionnement qu'avant).
- Aucune donnée GTABase n'est reprise dans ce lot.

## Performances

Les mesures sont faites sur un iPhone 13 simulé (4G ~10 Mbit/s, CPU ralenti ×4), en comparant main et la branche, avec 3 passages chacun.

| Mesure | Avant | Après |
|---|---|---|
| Repères affichés (`?cat=tout`) | 1,36 – 1,48 s | 1,53 – 1,64 s |
| Début du téléchargement de `carte.json` | ~500 ms | ~100 ms (préchargement) |
| Script pendant les déplacements (glisser) | 496 ms | 665 ms |
| Tâche la plus longue | 81 ms | 94 ms (sous 100 ms) |
| Nœuds DOM au zoom (`focus`) | 702 créés / 52 visibles | ~105 créés / 53 visibles |
| Regroupement des repères au zoom 0,75 | 120 ms | 3 ms |

Changements techniques pour compenser le volume :
- **Regroupement des repères** (`src/atlas.js`) : il passe par une grille spatiale. Le résultat est identique, mais le calcul est 15 à 40 fois plus rapide aux zooms moyens et forts.
- **Groupes hors écran** : ils ne sont plus dessinés. Aucun repère n'est perdu, ils réapparaissent dès qu'on se déplace.
- **Statut d'un repère** : il est calculé une seule fois puis mémorisé (`src/carte.js`).
- **Préchargement de `carte.json`** : il n'est ajouté que sur la page Carte.
- Par défaut, la carte s'ouvre toujours sans tous les repères. Les repères sont regroupés et les groupes hors écran ne sont pas dessinés, donc on ne charge jamais 6 000 éléments à l'écran.

## Compatibilité

- **Format de `carte.json`** : aucun champ n'est retiré ni renommé. Les anciennes versions de l'appli téléchargent ce fichier et l'utilisent avec leur code embarqué. Le fichier fait 3,4 Mo, sous la limite de 8 Mo par fichier.
- **Progression** : aucune clé n'a changé, aucun identifiant n'a disparu (0 sur 4 091) et Supabase n'est pas touché.
- **Référencement** :
  - 0 URL modifiée ou supprimée, 0 canonique changée ;
  - seuls les titres et descriptions de 12 pages de collection changent, uniquement pour le nombre d'emplacements (ex. « 81 » → « 555 ») ;
  - 4 pages ajoutées, aucune nouvelle exclusion.
- **AdSense** : pas de publicité sur la carte, rien de changé.

## Tests

| Test | Résultat |
|---|---|
| `npm test` (build + vérificateur) | 691 pages générées, 0 erreur, 0 alerte |
| `app-bundle` + `app-verifier` (appli) | 695 pages, 0 erreur, 0 alerte |
| Captures sur iPhone 13, Pixel 7, ordinateur (1366 px) | 0 erreur dans la console |
| Comparaison SEO main / branche | uniquement les comptes dans les titres |

## Captures (iPhone 13)

- Catégorie Secrets : ![](iphone-carte-secrets.jpg)
- Repère ouvert : ![](iphone-carte-focus.jpg)
- Nouvelle page Doublons : ![](iphone-doublon.jpg)
- Page Caisses jaunes : ![](iphone-caisse-jaune.jpg)
- Android (Pixel 7) : ![](android-carte-secrets.jpg)
- Ordinateur : ![](desktop-carte-focus.jpg)

## Incertitudes

- Ce sont des données communautaires, non vérifiées en jeu. Elles restent marquées « à vérifier ».
- 555 caisses jaunes, c'est beaucoup. Rockstar n'a publié aucun total officiel ; il peut rester des doublons portant des noms différents.
- Je n'ai pas fait de test sur un vrai iPhone ni sur l'appli installée : seulement les simulations Playwright, plus le vérificateur de l'appli.

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `data/carte-ogm.json` | 2 289 ajouts, marqués `aj: "912310a"` |
| `tools/opengta6map.py` | mode `--ajout`, 15 nouveaux types |
| `tools/traductions/descriptions.json`, `noms.json` | traductions |
| `data/site.json` | règles de classement |
| `scripts/build.mjs` | pluriels, préchargement |
| `src/atlas.js`, `src/carte.js` | performances |
