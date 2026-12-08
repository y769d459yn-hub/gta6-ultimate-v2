# Lot 1 — Carte : import Open GTA 6 Map (révision 912310a)

Date : 7 décembre 2026 · Branche : `claude/carte-ogm-912310a` · Rien n'est fusionné ni mis en production.

## Version finale (08/12) : nouvelle méthode de validation

Le propriétaire a assoupli la méthode le 08/12 : une source communautaire reconnue et cohérente suffit, et l'incertitude est signalée discrètement. Cette version remplace les chiffres plus bas, qui datent du 07/12.

| | Avant (main) | Après |
|---|---|---|
| Repères sur la carte | 4 091 | **7 582** (+3 491) |
| Identifiants supprimés | – | **0** (progression, favoris et cases cochées conservés) |
| Doublons d'identifiants | – | 0 |
| Pages de collection | 18 | 22 (+ Doublons, Magazines de style, Tenues à récupérer, Pièces Wyman) |
| `carte.json` (gzip) | 220 Ko | 415 Ko |

**Ce qui change :**
- **Emplacements sans capture** : les 1 252 mis de côté sont tous intégrés et traduits en français. Ils sont affichés avec la mention discrète **« Position indicative »**, uniquement dans la fiche du repère et pas dans les listes. Exemples :

  | Type | Nombre |
  |---|---|
  | Caisses jaunes | 787 |
  | Coffres-forts | 314 |
  | Météorites | 321 |
  | Conteneurs SCOOP | 341 |
  | Doublons d'or | 80 |

- **Véhicules** : tout véhicule observé en jeu (capture d'un joueur) est visible par défaut, avec la mention « Apparition observée en jeu : pas un emplacement garanti ». Il y a 501 véhicules visibles contre 82 avant. Les relevés sans capture (172) restent accessibles avec « Afficher tous les véhicules ».
- **Badges simplifiés** :
  - pas de badge dans les listes pour les repères crédibles ;
  - dans la fiche, « Capture en jeu » (avec lien vers la photo) ou « Position indicative ».
- **Écartés :**
  - 9 doublons probables (`tools/carte-doublons.json`) ;
  - 26 emplacements déjà gérés par la page Flamants ;
  - 12 cartes à collectionner (PR #176) ;
  - 674 types utilitaires (distributeurs, arrêts de bus, bornes : choix de lisibilité).

  Tout cela reste dans `rapports/carte/en-attente.json`.

**Performances** (iPhone simulé, 4G, CPU ×4) :
- tous les repères affichés en 2,0 – 2,35 s, contre 1,74 s sur main ;
- mémoire : 21 – 23 Mo contre 11 Mo ;
- zooms et déplacements rapides : 27 s, contre 58 s sur main, et 2 076 nœuds DOM contre 4 985.

Par défaut, la carte s'ouvre sans tout afficher.

**Tests :**
- `npm test` : 691 pages, 0 erreur ;
- appli : 0 erreur ;
- ancien code de l'appli avec les nouvelles données : compatible. Les nouveaux statuts s'affichent comme « Probable », sans erreur.

**Écarts de chiffres expliqués :**
- 3 933 = repères Open GTA 6 Map de main ; 4 091 = tous les repères de main.
- Les 17 d'écart du 07/12 = 13 fusions avec un repère du guide au même endroit, plus 4 flamants déjà présents.
- Le « 231 » était une erreur de comptage : il y a 12 cartes à rattacher, traitées dans la PR #176.

---

## Résumé (version du 07/12, remplacée par la version finale ci-dessus)

| | Avant (main 02fb0fb) | Après | Écart |
|---|---|---|---|
| Repères sur la carte | 4 091 | 6 336 | **+2 245** |
| Identifiants de repères supprimés | – | **0** | progression et favoris conservés |
| Pages du site | 687 | 690 | +3 (pages de collection) |
| URL modifiées ou supprimées | – | 0 | – |
| `carte.json` (gzip) | 220 Ko | 359 Ko | +139 Ko |
| Emplacements mis de côté (base interne) | – | 2 037 | jamais affichés, jamais abandonnés |

### Par catégorie

| Catégorie | Avant | Après | Écart |
|---|---|---|---|
| Objets à collectionner | 1 228 | 2 322 | +1 094 |
| Missions et événements | 194 | 623 | +429 |
| Véhicules | 472 | 673 | +201 (masqués par défaut, voir plus bas) |
| Secrets | 18 | 203 | +185 |
| Armes | 155 | 296 | +141 |
| Activités | 722 | 783 | +61 |
| Services | 294 | 350 | +56 |
| Commerces | 554 | 598 | +44 |
| Argent | 435 | 467 | +32 |
| Propriétés | 19 | 21 | +2 |

## Explication des compteurs

### 3 933 (audit) et 4 091 (référence)

- **3 933** = repères venant d'Open GTA 6 Map (identifiants `o-…`) dans main.
- **4 091** = tous les repères de la carte de main : ces 3 933, plus 158 repères du guide, de GTADB, des wikis et des cartes à collectionner.
- Les deux chiffres sont justes : ils ne comptent pas la même chose.

### Pourquoi 4 091 + 2 289 ≠ 6 363 (version précédente de cette PR)

- 13 ajouts tombaient au même endroit qu'un repère du guide portant le même nom : le build les fusionne (règle existante).
- 4 ajouts (`o-hidden-package-100`, `111`, `135`, `163`) étaient déjà affichés comme flamants à cocaïne via `data/flamants.json`.
- 2 289 − 13 − 4 = 2 272 nouveaux identifiants, et 4 091 + 2 272 = 6 363. Aucun identifiant perdu, aucun en double.

### Version finale : 6 336

Depuis, j'ai retiré 27 ajouts :
- **8 doublons probables** (même objet, deux identifiants : 6 caisses jaunes, 2 paquets cachés), listés dans `tools/carte-doublons.json` ;
- **19 emplacements sans capture en jeu** (13 pièces de voiture Wyman, 3 épaves, 3 découvertes sous-marines). Seuls les lieux signalés par une icône sur la carte du jeu (labos, parkings, concessions) restent publiés sans capture.

Résultat : 2 262 ajouts, 13 fusionnés et 4 déjà présents, donc 2 245 nouveaux repères. 4 091 + 2 245 = 6 336.

### « 231 » emplacements de cartes : erreur corrigée

- Ce chiffre était faux : le script comparait les identifiants avec et sans le préfixe `o-`, donc des cartes déjà sur la carte étaient comptées comme mises de côté.
- Chiffres réels :
  - 602 emplacements de cartes chez Open GTA 6 Map ;
  - 590 déjà sur la carte (480 cartes et 110 repères complémentaires) ;
  - **12 à rattacher** dans le lot 1b (11 dans la base interne, plus `collectible-card-115`, retiré en amont).

## Niveaux de fiabilité

Chaque repère porte un badge discret dans sa fiche, et la légende de la carte les explique.

| Niveau | Badge | Nouveaux repères |
|---|---|---|
| Confirmé par plusieurs sources indépendantes | « Vérifié » / « Probable » | 0 (aucun nouveau repère n'a de seconde source à ce jour) |
| Documenté par une capture en jeu | **« Capture en jeu »** (nouveau), avec lien vers la photo | 1 998 |
| Position approximative | « Position approximative » | 0 |
| Information non confirmée | **« Non confirmé »** (nouveau) | 47 lieux fixes (19 labos, 28 parkings) |
| Non vérifié, masqué par défaut | – | 204 (201 véhicules, 3 locations de véhicules) |

- Le filtre « Repères prouvés » n'inclut pas ces deux nouveaux niveaux.
- Les anciennes versions de l'appli ne connaissent pas ces niveaux : elles affichent l'ancien badge « Probable », sans erreur.

### Les captures correspondent-elles ?

- Pour les 2 219 ajouts avec photo, le nom du fichier de capture correspond à l'identifiant du repère. Aucune capture ne manque.
- Contrôle visuel de 12 captures au hasard, et des 4 véhicules de la liste Randy : objet et lieu cohérents.
- Une incohérence en amont : `random-event-507` s'appelle « Bridge Jumping », mais sa description parle de voleurs de voitures. Elle est signalée, et le repère reste « Capture en jeu ».
- Je ne peux pas vérifier au mètre près sans le jeu : la précision reste « zone ».

## Base interne des emplacements mis de côté

- **Fichier :** `rapports/carte/en-attente.json`, généré par `tools/carte_en_attente.py`. Il est interne, jamais publié sur le site.
- **Contenu :** 2 037 entrées. Chacune a :
  - l'identifiant, le type, le nom (VO et français) et les coordonnées converties ;
  - le secteur et la description ;
  - la raison de la mise de côté ;
  - la date de première apparition et la liste des preuves trouvées.

| Raison | Nombre |
|---|---|
| Sans capture en jeu | 1 252 |
| Types utilitaires (distributeurs, arrêts de bus…) | 674 |
| Flamants (suivis dans `data/flamants.json`) | 92 |
| Cartes à rattacher (lot 1b) | 11 |
| Doublons probables | 8 |

Sans capture, par type :

| Type | Nombre |
|---|---|
| Caisses jaunes | 242 |
| Coffres-forts | 176 |
| Météorites | 169 |
| Conteneurs SCOOP | 156 |
| Événements aléatoires | 153 |
| Doublons (pièces) | 70 |
| Paquets cachés | 49 |
| Armes uniques | 38 |

- **Historique :** il est conservé d'une exécution à l'autre. Rien n'est jamais supprimé ; une entrée retirée en amont reste, marquée `retire_amont`.
- **Candidats :** le script liste les entrées qui ont reçu une capture depuis la révision précédente.
- **Suivi quotidien :** la tâche planifiée relance ce script sur la dernière révision et cherche des sources indépendantes pour ces emplacements.

## Contrôles de la carte

- **Repères proches (135 paires à moins de 20 m du même type) :**
  - presque tous sont des objets distincts : plusieurs armes dans un même abri, plusieurs magazines sur un présentoir, caisses de carrière à des étages différents ;
  - 8 doublons probables sont retirés.
- **Caisses jaunes :** 555 → **547**. Aucun total officiel n'existe.
- **Nouveaux types :** tous les nouveaux types sont rangés dans les catégories existantes. Aucune nouvelle catégorie principale n'est ajoutée.

| Filtre | Avant | Après |
|---|---|---|
| Argent | 435 | 467 |
| Véhicules | 82 | 82 |
| Armes | 155 | 296 |
| Secrets | 26 | 211 |
| Objets | 1 156 | 2 250 |
| Missions | 194 | 623 |

- **Icônes :** toutes les icônes utilisées existent. Couleurs et ordre des catégories inchangés. Sur mobile, les filtres restent sur une ligne défilante.
- **Recherche :** les nouvelles pages (« Doublons », « Magazines de style », « Tenues à récupérer ») et l'énigme du « Portail » sont trouvées.

### Pages de collection

- 3 pages ajoutées : Doublons, Magazines de style, Tenues à récupérer.
- Testé : compteurs, case « trouvé » conservée après rechargement, lien vers la carte, synchronisation collection → carte.
- La page « Pièces de voiture (Wyman) » n'est **pas** créée : il ne reste que 2 emplacements avec capture. J'ai ajouté une règle : pas de page en dessous de 5 emplacements.

### Liste Randy

- Candidats trouvés : Growler, Jubilee, Itali RSX, Toros, Baller.
- Pour l'Itali RSX, la capture montre Nine1Nine alors que notre fiche dit « devant des villas » : la contradiction est signalée.
- `randy.json` n'est pas modifié : 9 véhicules sur 15 ont un lien vers la carte, comme avant.

### Flamants

- Réimport en mode `--ajout` avec la révision suivante (670dc19) : 0 identifiant perdu, 117 repères de flamants conservés.
- Les 55 paquets reclassés « Cocaine Flamingo » en amont ne touchent pas nos repères.

### Véhicules

- Les 201 nouveaux véhicules sont masqués par défaut, avec la même règle que les 174 véhicules existants qui ont une capture Open GTA 6 Map.
- Ils sont visibles avec « Tous les véhicules ».
- **Décision à prendre :** les afficher en « Capture en jeu » ?

## Droits et licence

- **Données d'Open GTA 6 Map** (positions, noms, textes) : licence **CC BY 4.0**, vérifiée dans le fichier LICENSE du dépôt. Elle impose trois choses, toutes respectées sur la page Carte et les pages de collection :
  - créditer l'auteur ;
  - lier la licence ;
  - indiquer les modifications : « positions converties et textes traduits ».
- **Captures en jeu** : elles appartiennent à Rockstar / Take-Two et ne sont pas couvertes par cette licence. **Aucune image n'est hébergée** : seulement un lien externe vers la page de l'emplacement.
- Aucune donnée GTABase n'est reprise.

## Performances

Mesures Playwright, 2 à 3 passages par cas.

### Tests

| Test | Avant | Après |
|---|---|---|
| 4G, CPU ×4, `?cat=tout` : repères affichés | 1,37 – 1,58 s | 1,55 – 2,03 s |
| Latence 300 ms : repères affichés | 2,57 – 2,61 s | 2,44 – 2,68 s |
| Connexion lente (1,6 Mbit/s, latence 300 ms) : repères affichés | 4,1 – 4,3 s | 4,7 – 4,8 s |

Sur la connexion lente, le fichier plus lourd coûte environ +0,5 s. Le préchargement fait démarrer le téléchargement de `carte.json` à 0,34 s au lieu de 1,97 s.

### Stress test

Ordinateur, CPU ×4, zooms rapides et glissés.

| Mesure | Avant | Après |
|---|---|---|
| Durée | 48 – 54 s | ~25 s |
| Tâches longues (total) | 36 – 40 s | 12,8 – 14 s |
| Tâche la plus longue | 1,15 – 1,66 s | 0,35 – 0,95 s |
| Nœuds DOM | ~5 100 | ~1 950 |
| Mémoire JS | 8 – 11,5 Mo | 15,8 – 18,5 Mo |

Changements techniques :
- regroupement des repères par grille spatiale (`src/atlas.js`), même résultat, 15 à 40 fois plus rapide ;
- les groupes hors écran ne sont plus dessinés ;
- le statut de chaque repère est mémorisé ;
- `carte.json` est préchargé, sur la page Carte uniquement.

## Compatibilité et retour arrière

- **Ancien code + nouveau `carte.json`** : testé, 0 erreur, fiches correctes, aucun « undefined ». Aucun champ n'est retiré ni renommé. Le fichier fait 3,4 Mo (limite : 8 Mo).
- **Progression et favoris** : aucune clé changée, 0 identifiant disparu, Supabase non touché.
  - Côté appareil, les identifiants inconnus ne sont jamais purgés.
  - À l'import cloud, ils sont ignorés sans être effacés.
- **Retour arrière conseillé :** en cas de problème, revenir sur le **code** seulement et garder les **données**. Les nouveaux identifiants restent ainsi présents pour les joueurs qui les ont cochés. Même un retour complet ne casse rien : les cases inconnues restent stockées et réapparaissent au réimport.
- **Référencement :**
  - 0 URL modifiée ou supprimée, 0 canonique changée, aucune nouvelle exclusion ;
  - seuls les titres et descriptions de 12 pages de collection changent, pour le nombre d'emplacements.

## Tests

| Test | Résultat |
|---|---|
| `npm test` (build + vérificateur) | 690 pages, 0 erreur, 0 alerte |
| `app-bundle` + `app-verifier` | 694 pages, 0 erreur, 0 alerte |
| Pages de collection, synchronisation, filtres, ancien code | OK |
| Captures sur iPhone 13, Pixel 7, ordinateur | 0 erreur dans la console |

## Captures (iPhone 13)

- Catégorie Secrets : ![](iphone-carte-secrets.jpg)
- Repère ouvert : ![](iphone-carte-focus.jpg)
- Nouvelle page Doublons : ![](iphone-doublon.jpg)
- Page Caisses jaunes : ![](iphone-caisse-jaune.jpg)
- Android (Pixel 7) : ![](android-carte-secrets.jpg)
- Ordinateur : ![](desktop-carte-focus.jpg)

## Incertitudes

- Ce sont des données communautaires, non vérifiées en jeu par nous. Une capture prouve un lieu, pas forcément la position exacte.
- Il peut rester des doublons portant des noms différents.
- Je n'ai pas fait de test sur un vrai iPhone ni sur l'appli installée.

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `data/carte-ogm.json` | 2 262 ajouts, marqués `aj: "912310a"` |
| `tools/opengta6map.py` | mode `--ajout`, nouveaux types, exclusion des doublons |
| `tools/carte_en_attente.py`, `rapports/carte/en-attente.json` | base interne des emplacements mis de côté |
| `tools/carte-doublons.json` | 8 doublons probables |
| `tools/traductions/descriptions.json`, `noms.json` | traductions |
| `data/site.json` | règles de classement |
| `scripts/build.mjs` | niveaux de fiabilité, pluriels, préchargement, 5 emplacements minimum par page |
| `src/atlas.js`, `src/carte.js` | performances, badges |
