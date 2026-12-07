# Audit intégral de GTA6Facile.fr — 07/12/2026

Audit fait après la mise en production des PR #173 et #174. Rien n'a été modifié sur le site : chaque lot proposé en fin de document fera l'objet d'une PR distincte, soumise à validation.

**Méthode**
- **Notre site** : 678 pages indexables construites depuis `main`, comparées automatiquement.
- **Open GTA 6 Map** : dépôt `fbritoferreira/gta6`, licence CC BY 4.0. Nous l'utilisons déjà comme source. Sa révision du jour, 912310a, compte 8 207 repères.
- **GTABase** : plan du site (8 163 URL), dont 93 guides, 152 missions et quêtes d'étrangers, 213 animaux, 20 radios et 16 propriétés. La carte GTABase recense 120 catégories, avec leurs nombres.
- **Médias** : guides PC Gamer, quand ils sont accessibles d'ici.
- **Recherches web** : Dexerto, GameRant, TheGamer, GamingBible, VICE, Kotaku et d'autres. Leurs résumés ont été obtenus par recherche ; ces sites sont bloqués en lecture directe par le réseau de la session.

**Règle appliquée** : ne rien considérer comme confirmé sans deux sources indépendantes. GTABase et Open GTA 6 Map partagent une partie de leurs données : ils ne comptent que pour une seule source.

---

## 0. En bref

| Thème | Constat | Gravité |
|---|---|---|
| Carte interactive | Notre copie d'Open GTA 6 Map date d'une ancienne révision (8e1c0aa) ; la révision actuelle compte 7 533 repères utiles, dont 3 933 seulement sont sur notre carte. Environ 3 600 manquent, et 9 types ne sont pas importés du tout (easter eggs, doublons d'or, portail Vice City…). | **Très élevée** |
| Quêtes secondaires | 30 missions d'étrangers et activités n'ont aucune page : Skunk Ape, OVNI, Satan, bunkers de Russo, Peach, Pete, The Last Mile… | **Très élevée** |
| Grands guides absents | Fins du jeu, radios (dont les radios secrètes), animaux et chasse, cambriolages, rénovations de la maison, stéroïdes et stats permanentes, danses privées… | **Élevée** |
| Secrets | Le dossier « Secrets » existe, mais il manque les plus médiatisés : portail Vice City (sous-stations LPL), radio secrète Kodak Black, nid d'œufs de la tour, Dexter, Pennywise, Pet Sematary, la tenue « Casa de Papel »… | **Élevée** |
| Contradictions | 3 vraies incohérences de chiffres (trésors, montres, opérations de gangs) et beaucoup de texte de gabarit répété (337 paires de pages à plus de 50 % de texte commun) | Moyenne |
| Pages courtes | 111 pages (49 véhicules, 33 astuces, 10 encyclopédie, 9 actualités, 7 lieux, 2 collection, 1 partenaires), dont 78 reçoivent déjà des impressions Google (3 490 au total) | Moyenne |

---

## 1. La Casa de Papel : vérification demandée

**Verdict : la tenue existe dans le jeu officiel, sans mod. Elle ne s'appelle pas « La Casa de Papel » dans le jeu, et aucune « mission secrète » portant ce nom n'a été trouvée.**

- **La tenue** : les **« Scared Shit Coveralls »**, une combinaison rouge.
  - Le nom vient d'une émission de caméra cachée du jeu, imprimé au dos.
  - Les joueurs la surnomment « tenue Casa de Papel » ou « Money Heist » parce qu'elle ressemble aux combinaisons de la série.
  - Il n'y a pas de masque de Dalí.
- **Comment l'obtenir** : par une rencontre cachée au garde-meuble **Big House Storage**, à Crosstown (Vice City).
  - Un box porte un autocollant rouge « Scared Shit » ; dedans, un gobelet de liquide violet et un panneau « Smile, you're on camera ».
  - Boire le gobelet assomme le personnage : il se réveille en chute libre avec un parachute.
  - La combinaison est ajoutée à la garde-robe, que l'atterrissage réussisse ou non.
  - C'est disponible à partir du chapitre 3, après la mission « Caught Slipping », qui fait découvrir Big House Storage.
- **Sources concordantes et indépendantes** :
  - [Dexerto (wiki GTA 6)](https://www.dexerto.com/wikis/gta-6/npc-encounters/drugs-and-darker-encounters/the-scared-shit-drink/) ;
  - [GameRant](https://gamerant.com/gta-6-should-you-drink-cup-big-house-storage-scared-shit-coveralls-outfit/) ;
  - [TheGamer](https://www.thegamer.com/grand-theft-auto-6-gta-all-easter-eggs-secrets-location-guide/) ;
  - Open GTA 6 Map (repère `easter-egg-038`, « Mysterious Purple Drank », coordonnées disponibles).

  Plusieurs sites mineurs le décrivent aussi (gta6.house, leonidahub.org, magicgameworld). Je n'ai pas pu lire les médias directement (réseau bloqué) : les détails viennent de leurs résumés par recherche.
- **Point divergent** : GameRant indique que le box ne s'ouvre qu'en jouant seul (sans partenaire présent). Dexerto et TheGamer n'en parlent pas. À présenter comme « selon GameRant ».
- **« Mission secrète »** : je n'ai trouvé aucune mission de ce nom. Ce qu'on appelle ainsi est cette rencontre.
  - Les vidéos YouTube « La Casa de Papel outfit, weapons and vehicle » et « braquage façon Casa de Papel » sont des montages de créateurs, à partir d'éléments du jeu.
  - Leur affirmation que la tenue est « ratable » n'est confirmée par aucun média.
- **Sur notre site** : absente.
  - Big House Storage n'est cité que comme lieu de mission (« Caught Slipping »), et le garde-meuble figure sur la carte des missions.
  - Il n'y a ni la tenue ni l'événement.
- **Proposition (lot 3)** : une section dans le dossier « Secrets », plus un repère carte depuis `easter-egg-038`. On peut citer le surnom « Casa de Papel », qui est très recherché en France, en précisant clairement que c'est un surnom de joueurs.

---

## 2. Carte interactive : emplacements absents

### 2.1 Cause principale
`data/carte-ogm.json` a été importé de la révision **8e1c0aa** d'Open GTA 6 Map. Depuis, la source a fortement grandi. Les trésors, épaves, coffres-forts, découvertes sous-marines et cartes à collectionner ont été complétés à la main ou par des outils dédiés ; le reste ne l'a pas été.

Comparaison **par identifiant exact** entre la révision du jour (912310a) et notre carte construite depuis `main` :
- **3 933 repères présents sur 7 533 utiles**, soit environ **3 600 manquants** (hors arrêts de bus, distributeurs, bornes électriques, héliports et villes, exclus volontairement) ;
- aucun de nos identifiants `o-…` n'a disparu de la source.

| Catégorie (Open GTA 6 Map) | Source | Chez nous | Manquants | Remarque |
|---|---|---|---|---|
| Caisses jaunes | 798 | 81 | 717 | butin aléatoire, intérêt modéré |
| Événements aléatoires | 765 | 182 | 583 | **fort intérêt** : secrets, rencontres |
| Conteneurs SCOOP | 342 | 6 | 336 | notre page en annonce **6** |
| Météorites | 321 | 51 | 270 | notre page en annonce **51** |
| Véhicules remarquables | 624 | 417 | 207 | |
| Paquets cachés | 306 | 102 | 204 | dont des flamants |
| **Easter eggs** | 199 | 0 | 199 | **type jamais importé** (quelques secrets existent chez nous sous forme d'événements) ; 173 avec photo |
| Coffres-forts | 317 | 135 | 182 | **fort intérêt** (argent) |
| Armes au sol | 210 | 65 | 145 | |
| **Doublons d'or** | 80 | 0 | 80 | **type jamais importé** ; objet de collection revendu aux prêteurs sur gages |
| Magazines | 150 | 73 | 77 | |
| Street art Ahol | 114 | 50 | 64 | |
| Armes uniques | 111 | 51 | 60 | |
| Chasse | 51 | 7 | 44 | |
| Scans WAiNK (curiosités) | 72 | 41 | 31 | |
| Parkings à étages | 31 | 0 | 31 | type jamais importé |
| Distributeurs à arracher | 121 | 91 | 30 | |
| Lieux remarquables | 64 | 36 | 28 | |
| Parachutes | 28 | 7 | 21 | |
| Montres de luxe | 43 | 23 | 20 | |
| **Labos Kitty Litter** | 20 | 0 | 20 | type jamais importé ; quête « Take Out the Kitty Litter » |
| **Magazines de mode** | 18 | 0 | 18 | type jamais importé |
| **Tenues à ramasser** | 17 | 0 | 17 | type jamais importé ; tenue de plongée, chapeau de Donnie, lunettes de Raul, vide-grenier « ratable » après le chapitre 1… |
| **Voitures de Wyman** | 15 | 0 | 15 | type jamais importé ; pièces en 3 parties (Transgressor '67, Riata '70…) |
| **Portail Vice City** | 14 | 0 | 14 | type jamais importé ; **grand secret** (voir 3.1) |
| Trésors | 59 | 47 | 12 | presque complet |
| Cartes à collectionner | 602 | 590 | 12 | presque complet (outil `tools/cartes.py`) |
| Découvertes sous-marines | 25 | 19 | 6 | presque complet |

Les arrêts de bus, distributeurs, bornes électriques et héliports sont volontairement exclus, et c'est cohérent.

### 2.2 Comparaison avec GTABase
GTABase affiche par exemple 915 caisses jaunes, 463 événements aléatoires, 362 conteneurs SCOOP, 328 météorites, 317 coffres, 226 easter eggs, 99 doublons et 41 trésors de Kenton. C'est du même ordre qu'Open GTA 6 Map : ces écarts ne sont pas des erreurs isolées, notre carte est **en retard d'environ trois semaines de collecte**.

### 2.3 Fiabilité et précautions
- Open GTA 6 Map est une **seule source** communautaire : 3 097 repères « community » et 5 110 sans niveau de confiance indiqué.
- On garde la règle actuelle : repères affichés « relevés par une carte de joueurs, à vérifier », la photo étant prioritaire comme preuve.
- **Ne jamais copier les données de GTABase** : ce n'est pas une licence libre.
- Les identifiants existants (`o-…`) ne doivent jamais changer, car ils portent la progression des joueurs.
- Le poids de la carte augmentera de façon notable (environ ×2) : à mesurer sur iPhone avant fusion, comme pour la PR #174.

---

## 3. Secrets et découvertes méconnus absents

État du dossier `dossiers/secrets/` : Bigfoot, monstre des marais, effigies, OVNI, fantômes, homme-sirène et trésors. Absents :

### 3.1 Les plus importants (forte demande, sources multiples)
1. **Portail vers le Vice City de 2002 (sous-stations LPL).**
   - Énigme en plusieurs étapes. On commence à la tour Badger R&D de Key Lento : grimper, allumer le boîtier électrique.
   - Puis on active environ 12 sous-stations LPL dans tout Leonida, chacune avec un bouton ou un levier marqué d'une lettre.
   - Le joueur doit arriver entre 19 h et 6 h (heure du jeu). Le tout renvoie à un code de triche du jeu original.
   - Sources : [all.gg](https://all.gg/news/gta-6-players-discover-secret-portal-to-2002s-vice-city/), playday.one, conquestcapped et Open GTA 6 Map (14 repères décrits, tous avec photo). **0 mention sur notre site.**
2. **Radio secrète animée par Kodak Black** : trouver 4 affiches à La Perle et Crosstown. Sources : [VICE](https://www.vice.com/en/article/gta-6-players-discover-secret-radio-station-hosted-by-florida-rap-star-kodak-black/) ; GTABase consacre un guide aux radios secrètes. **0 mention.**
3. **Nid d'œufs en haut d'une tour de télécommunication** (environ 7 minutes d'escalade) : lancer un œuf déclenche une cinématique secrète, clin d'œil au Vice City de 2002. Sources : [GamingBible](https://www.gamingbible.com/news/gta-6-secret-cutscene-seven-minute-tower-easter-egg-795530-20261119), playday.one.
4. **Quête du Skunk Ape (Bigfoot) complète**, avec un choix final. Elle commence par le prospectus de Kirk au bar de Skeeter (« Help Kirk Find Mr Mangrove », « Search for the Skunk Ape », « Search for Tree Effigies »). Notre dossier ne la présente que comme une rencontre.
5. **Quête OVNI (« UFO Abduction »)** jusqu'au vaisseau final. Notre site ne cite que des rencontres isolées.
6. **« Defeat Satan »** : quête cachée, avec un guide GTABase « How to fight Satan ». **0 mention.**
7. **Bunkers du président Russo** (« President Russo's Bunkers ») : quête d'étranger absente. Les 25 mentions trouvées concernent la Zorrusso, pas les bunkers.
8. **Appartement de Dexter Morgan** (Washington Island, près de Top Fun Drones) : GTABase, whatculture, playday. **0 mention.**
9. **Pennywise** dans l'ascenseur du Haymarket Building (West Ocean Beach, entre 22 h et 2 h) ; **cimetière d'animaux façon Pet Sematary** à Grayson ; **bloc façon Mario** qui débloque des chapeaux ; **chien en jet-ski** qui secourt les naufragés. Sources secondaires (theloadout, whatculture, mobalytics) : à recouper un par un.
10. **Baleine échouée qui explose**, **maison d'Halloween** (qui débloque une livrée Halloween), **maison de GTA San Andreas Definitive Edition**, **grenouille à lécher** : présents dans Open GTA 6 Map avec photo, absents chez nous.
11. **PNJ « Terminator » impossible à tuer** (DualShockers, ComicBook, IGN selon la recherche) et **fin alternative du prologue** (Lucia en ambulance) : à recouper.
12. **Voiture de Paul Walker (Fast & Furious)** : guide GTABase, seulement 2 mentions indirectes chez nous.

### 3.2 Pas assez fiable : ne pas publier
- « Événement de Noël » et « 99 nouveaux détails » de 217gs.com : article daté du 12/12 alors que nous sommes le 07/12. Source non fiable.
- Pages « leaked footage » sans rapport avec le jeu.

---

## 4. Guides importants manquants

### 4.1 Quêtes d'étrangers et activités sans page (30)
Comparaison avec les 152 pages de missions et quêtes de GTABase :

`brets-hunting-decks`, `brother-to-brother`, `buddy`, `bumper-to-bumper`, `by-invitation-only`, `climbing-the-cellerichain`, `collect-tyrones-gift`, `defeat-satan`, `deliver-packages-pilot-pete`, `help-kirk-find-mr-mangrove`, `mall-rats`, `mushroom-trip`, `pay-the-cellerica-fee`, `peach`, `petes-deliveries-avery-allen-co`, `petes-deliveries-southpoint-airfield`, `president-russos-bunkers`, `puff-puff-pass`, `read-the-label`, `search-for-the-skunk-ape`, `search-for-tree-effigies`, `the-last-mile-backseat-pilot`, `the-last-mile-passing-the-torch`, `ufo-abduction`, `veteran-hunted`, `yasmanis-atm-jobs`, `yasmanis-payday-loans-jobs`.

Les trois autres sont déjà traitées en astuces : `randys-wish-list`, `steal-vehicles-for-moses`, `take-out-kitty-litter` (qui a une page mission).

**Priorité** : Skunk Ape (3 quêtes), OVNI, Satan, bunkers de Russo, Pete (3), The Last Mile (2), Cellerica (2), braquages de Yasmani (distributeurs, prêts sur salaire).

### 4.2 Guides de fond (présents chez GTABase et d'autres, absents chez nous)

| Sujet | Chez nous | Remarque |
|---|---|---|
| **Fins du jeu** : combien, comment obtenir chacune (choix « Swim For It » / « No Surrender », Méndez, 2 M$ épargnés, profils criminels, relation) | quelques lignes dans 2 missions | Très recherché. [PC Gamer](https://www.pcgamer.com/uk/games/grand-theft-auto/gta-6-endings/) détaille au moins 5 fins et précise que des combinaisons restent à découvrir ; GTABase et Digit concordent sur le principe. Le **nombre** varie selon les sources (5, 6 ou 8) : à présenter comme tel. |
| **Stations de radio** (20 chez GTABase) et **radios secrètes** | aucune page | |
| **Animaux et chasse** (213 fiches GTABase, carcasses « pristine », decks de chasse de Bret) | astuce « chasse » seulement | |
| **Cambriolage de maisons** | 1 mention | |
| **Chambres fortes de banque** | 12 mentions, pas de guide | |
| **Rénovations de la maison de Jason** et activités à la maison | absent | |
| **Stats permanentes** : missions de bonus, « The Final Flush », stéroïdes | « augmenter-stats » existe, mais sans ces éléments | |
| **Danses privées et clubs** | absent | |
| **Profil criminel** : fonctionnement, comment le baisser, effet sur la fin | 5 mentions | |
| **Ouragans** (déblocage) | absent | |
| **Masques pour les braquages**, **nitro**, **parachute et sauts BASE**, **golf et mini-golf**, **base militaire** | mentions éparses | |
| **Personnages** (41 chez GTABase, dont Jimmy De Santa et le président Russo) | 8 personnages dans l'encyclopédie | |
| **Propriétés et garages** (16) | 14 garages sur la carte, pas de guide « débloquer les garages » | |
| **Ventes et records, GTA+, coop ou écran partagé, première personne, conduite automatique** | absent ou une seule mention | utile pour les questions courantes |

---

## 5. Fonctionnalités du jeu pas assez expliquées
D'après les guides « how to » de GTABase sans équivalent chez nous :
- **Commandes** : vue à la première personne, conduite automatique, clignotants et phares, vitres et néons, siffler et marquer les PNJ, musique à pied, pousser ou retourner une voiture, photos au téléphone.
- **Système** : faire passer le temps, révéler toute la carte rapidement, revenir d'un niveau de recherche 6 étoiles, ranger ses armes dans le véhicule, retirer les traceurs, immatriculer une voiture.
- **Économie** : limite BuckMe (pages de missions seulement), garder son argent à l'abri (astuce courte : 125 mots), distributeurs à forcer.

Ces sujets sont courts à traiter. Ils correspondent à des recherches très fréquentes et conviennent aux réponses rapides en tête de page.

---

## 6. Erreurs, contradictions et doublons

### 6.1 Contradictions de chiffres (à corriger)
1. **Trésors** : le dossier « Secrets » parle de « **7** trésors sous-marins ». La page `collection/tresor` en recense **49**. GTABase indique 41 trésors de Kenton et 12 sites de plongée ; Open GTA 6 Map en a 59.
2. **Montres de luxe** : notre page affirme « le jeu compte **34** montres ». GTABase en compte 39 et Open GTA 6 Map 43. Il faut retrouver la source du 34, sinon reformuler (« au moins… selon… »).
3. **Opérations de gangs** :
   - le dossier 100 % dit « les **39** opérations » ;
   - l'astuce dit « environ 40 (39 à 41 selon les guides) » et liste « **43** opérations repérées » ;
   - GTABase et Open GTA 6 Map en ont 40.

   À harmoniser : un nombre de référence sourcé, plus une explication de l'écart.
4. **Conteneurs SCOOP (6)** et **météorites (51)** : chiffres exacts pour *notre* carte, mais très loin de la réalité (342 et 321). Le dossier « Secrets » présente les 51 météorites comme « 51 fragments repérés » : à mettre à jour avec le lot 1.

Contrôlé sans erreur : 90 missions principales + 17 petites tâches = 107 étapes, cohérent sur l'accueil et la page Missions. Les 61 codes sont cohérents.

### 6.2 Doublons de contenu (risque « contenu de faible valeur » pour AdSense et Google)
- **337 paires de pages partagent plus de 50 % de leur texte** (comparaison par groupes de 6 mots).
  - **Véhicules** : les fiches de police (Stanier LE Cruiser et Ghost, Buffalo STX, Gauntlet Interceptor, Lowline Interceptor, Montagne de police) ont 71 à 87 % de texte commun. Pareil pour Apoc Cabrio / Sentinel XS (81 %), Bus et Bus d'aéroport (77 %), Dingus Como / Shitzu Tropic (74 %)…
  - **Glitchs** : les pages ont environ 70 % de texte commun (avertissements répétés).
  - **Lieux** : Casanova Island et Vespucci Island ont 81 % de texte commun.
  - **Missions** : « Send Money to Lorena » et « Send More Money to Lorena » ont 79 % de texte commun.
- **Cause** : des paragraphes de gabarit (avertissements, méthode générique, rappel des sources) répétés à l'identique.
- **Proposition** : raccourcir ces blocs communs (un lien vers une page de méthode unique) et garder sur chaque page ce qui lui est propre. Le nombre de mots baisse, mais l'unicité monte. C'est à faire en même temps que l'enrichissement des pages courtes.

### 6.3 Pages proches à surveiller
Les trois pages sur les planques sont maintenant liées entre elles (PR #173). Aucun doublon de titre ni de description n'a été détecté par `suivi-seo.mjs`.

---

## 7. Les 111 pages courtes
- **Répartition** : 49 véhicules, 33 astuces, 10 encyclopédie, 9 actualités, 7 lieux, 2 collection, 1 partenaires.
- **Trafic** : 78 reçoivent des impressions Google (3 490 au total), dont 18 plus de 50.
- **Les 10 premières par impressions** :

| Page | Mots | Impressions |
|---|---|---|
| vehicules/obey-tailgater-s | 81 | 836 |
| astuces/fourgons-blindes | 125 | 225 |
| vehicules/moto-sportive | 71 | 204 |
| vehicules/progen-emerus-royal-ruby | 115 | 180 |
| astuces/etoiles-clignotantes | 141 | 179 |
| vehicules/hauners-ridgway | 84 | 143 |
| vehicules/granforma-zorrusso | 139 | 143 |
| astuces/armes-perdues | 100 | 119 |
| vehicules/jet-ski | 88 | 108 |
| vehicules/imponte-ruiner | 125 | 83 |

- **Stratégie** :
  - beaucoup se compléteront *naturellement* grâce aux lots 1 et 2 (repères de carte, emplacements, quêtes liées) ;
  - les astuces courtes recoupent les « fonctionnalités mal expliquées » de la section 5 ;
  - toujours sans remplissage : une information nouvelle et sourcée, sinon on ne touche pas.

  Le suivi quotidien continue au rythme de 5 pages par jour.

---

## 8. Comparaison avec les meilleurs sites internationaux

| Critère | GTABase | PC Gamer / GamesRadar / Dexerto | GTA6Facile |
|---|---|---|---|
| Carte | 120 catégories, environ 9 000 repères | n.c. | environ 100 catégories, 4 091 repères (révision ancienne d'Open GTA 6 Map) |
| Missions et quêtes | 152 | guides par quête | 137 (30 quêtes d'étrangers absentes) |
| Véhicules | 296 | sélections | **315 fiches** (avantage), réponses rapides |
| Animaux, radios, personnages | 213 / 20 / 41 | ponctuel | 0 / 0 / 8 |
| Guides pratiques « how to » | 93 | des centaines | 66 astuces |
| Secrets | 226 easter eggs sur la carte | listes | 1 dossier (environ 25 entrées) |
| Français, progression synchronisée, favoris, application | non | non | **oui (avantage unique)** |
| Fiabilité affichée (sources, « à vérifier ») | partielle | non | **oui (avantage)** |

Nos atouts sont le français, les outils joueur et la transparence sur les sources. Notre retard porte sur l'**exhaustivité** : la carte, les quêtes secondaires, les secrets et les grands guides de fond.

---

## 9. Découvertes récentes des joueurs (fin novembre – début décembre)
Portail Vice City (LPL), radio secrète Kodak Black, nid d'œufs de la tour, PNJ « Terminator », fin alternative du prologue, chien en jet-ski, Pennywise, Pet Sematary, bloc façon Mario.

Le « plus gros secret » selon [Kotaku](https://kotaku.com/grand-theft-auto-6-gta-6-tomas-reveal-baby-child-necklace-2001003301) concerne Tomás (le collier) : révélation de l'histoire, à traiter avec un avertissement de spoiler.

Chaque élément passe par la règle des deux sources avant publication.

---

## 10. Plan d'action proposé (une PR par lot, aucune fusion sans accord)

| Lot | Contenu | Impact | Effort | Risques maîtrisés |
|---|---|---|---|---|
| **1. Carte : mise à jour d'Open GTA 6 Map** | Ré-import de la révision 912310a, plus 9 nouveaux types (easter eggs, doublons d'or, labos Kitty Litter, tenues à ramasser, voitures de Wyman, portail Vice City, magazines de mode, parkings…). Compteurs des pages Collection mis à jour automatiquement. Nouvelle page « Doublons d'or » à proposer. | Très fort (environ 3 600 emplacements, plusieurs pages courtes enrichies) | Moyen | IDs inchangés, progression préservée, poids de la carte mesuré sur iPhone, mention « relevé par les joueurs » |
| **2. Quêtes secondaires** | 30 quêtes d'étrangers et activités, en commençant par Skunk Ape, OVNI, Satan, bunkers de Russo, Pete, The Last Mile, Cellerica, braquages de Yasmani | Très fort | Élevé (progressif, 5 à 8 par PR) | 2 sources par quête, nouvelles URL seulement |
| **3. Secrets** | Portail Vice City, radio Kodak Black, nid d'œufs, Dexter, tenue « Casa de Papel » (Scared Shit), Pennywise, Pet Sematary, Halloween, baleine… dans le dossier « Secrets » et sur la carte | Fort (sujets viraux) | Faible à moyen | Uniquement ce qui est recoupé ; le reste en « signalé, à vérifier » |
| **4. Grands guides** | Fins du jeu (avec avertissement spoiler), radios, cambriolages, chambres fortes, rénovations, stats permanentes et Final Flush, profil criminel, danses privées | Fort | Moyen | Nombres divergents présentés comme tels |
| **5. Corrections** | Contradictions de la section 6.1, réduction des blocs de gabarit dupliqués de la section 6.2 | Moyen (qualité et AdSense) | Faible | Aucun changement d'URL, de titre ni de description sur les pages à impressions sans accord |
| **6. Commandes et fonctions** | Une page « Commandes et fonctions cachées » (première personne, conduite automatique, clignotants, siffler, photos…) et des réponses rapides | Moyen | Faible | |

**Ordre conseillé** : 1 → 3 → 5 → 4 → 2 (en continu) → 6. Les lots 1 et 3 donnent le plus de valeur avec le moins de risque, et ils nourrissent automatiquement les pages courtes.

---

## 11. Limites de cet audit
- Plusieurs médias (Dexerto, GameRant, TheGamer, IGN, PowerPyx, GamesRadar, Kotaku…) sont bloqués par le réseau de la session : leurs informations viennent de résumés de recherche. Il faudra les relire au moment de rédiger chaque lot.
- Rien n'a été vérifié en jeu.
- La comparaison avec Open GTA 6 Map se fait par identifiant exact : un repère ajouté chez nous sous un autre identifiant (par exemple certains secrets) peut être compté comme manquant. Le ré-import du lot 1 tranchera.
