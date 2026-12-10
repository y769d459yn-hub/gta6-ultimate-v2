# Audit de la baisse de trafic : 7 derniers jours / 7 jours précédents (export du 07/12/2026)

Données : `gsc-comparaison-2026-12-07.json` (export Search Console du propriétaire), historique Git, reconstruction du site à 9 dates entre le 28/11 et le 06/12, contrôle du site en ligne (`scripts/suivi-seo.mjs`) et mesures sur iPhone 13 simulé.
Rien n'a été modifié en production.

## 1. Chiffres
| | Semaine précédente | 7 derniers jours |
|---|---|---|
| Clics (France) | 375 | 265 |
| Impressions (France) | 13 431 | 10 423 |
| Position moyenne (France) | 8,07 | 9,23 |
| Mobile : position | 7,67 | 8,07 |
| Ordinateur : position | 14,16 | 20,72 |

Contexte daté : le jeu est sorti le 19/11, le site est indexé depuis le 23/11 et son pic quotidien date du 26–27/11 (116 clics le 27/11, export du 06/12). La semaine précédente est donc la semaine de lancement.

## 2. Ce qui explique la perte (preuves)
**a) Les véhicules liés à la « liste de Randy » expliquent l'essentiel.** Les 17 fiches liées depuis nos pages Randy passent de 95 à 14 clics (−81) et de 3 405 à 1 713 impressions (−50 %). Les autres fiches véhicules passent de 182 à 122 clics, avec des impressions presque stables (7 325 → 6 853, −6 %). La page `astuces/liste-randy/` passe de 45 à 2 impressions.

**b) Sur plusieurs requêtes, les impressions s'effondrent alors que la position reste stable.** C'est le signe d'une baisse de la demande, pas d'un déclassement :
- « benefactor dubsta gta 6 » : 279 → 6 impressions, position 7,5 → 7,7 ;
- « dubsta gta 6 » : 210 → 48, position 8,3 → 8,7 ;
- « billet marque gta 6 » : 145 → 47, position 8,5 → 9,2 ;
- « karin contender gta 6 » : 78 → 1.

**c) Il y a aussi un recul de position réel, mais limité.** Sur les 462 requêtes présentes dans les deux périodes, la position se dégrade de 0,6 en moyenne pondérée (médiane +0,3). Les reculs nets portent sur :
- Infernus : 6,5 → 10,1 ;
- Gauntlet Hellfire : 7,5 → 14,3 ;
- Pfister Growler : 10,8 → 17,8 ;
- l'ordinateur en général : 14,2 → 20,7.

**d) Les changements de titres du 02/12 ne sont pas la cause démontrée.** Les pages dont ni le titre ni la description n'ont changé depuis le 01/12 reculent davantage (−50 % de clics) que celles dont le titre et la description ont changé (−39 %). Le CTR baisse dans tous les groupes.

**e) Aucune cause technique.** Les 16 pages étudiées ont été reconstruites à 9 dates (28/11 → 06/12) et vérifiées dans leur historique depuis le 22/11 :
- jamais en noindex ;
- canonical toujours correcte ;
- toujours présentes dans le plan du site ;
- jamais redirigées ;
- aucune ne fait partie des listes Search Console « découvertes / explorées non indexées » ni des 29 véhicules ex-noindex.

Les 100 publications de la période ont réussi, sauf un échec le 01/12, où l'ancienne version est restée en ligne. Contrôle en ligne du 07/12 : 0 anomalie.

**f) La page d'accueil progresse grâce à la marque.** Elle passe de 31 à 115 clics. Les requêtes de marque visibles passent de 4 à 40 clics (« gta6facile », « gta 6 facile », « gta6facile.fr ») : les visiteurs reviennent en cherchant le nom du site.

**Conclusion, par ordre de poids prouvé :**
1. Baisse de la demande après la semaine de lancement, concentrée sur la liste de Randy (preuves a et b).
2. Léger recul de positions, net sur 3 fiches et sur ordinateur (preuve c).
3. Concurrence : plausible, car des pages dédiées existent chez Dexerto (wiki), Gaming Deputy (FR), libertycity.net, games.gg et Insider Gaming. Ce n'est pas mesurable en France depuis la session (Google bloqué).
4. Qualité des contenus : n'explique pas la baisse, mais limite le CTR (section 3).
5. Technique : exclu.

## 3. Pages perdantes
| Page | Clics | Impressions | Position | Lecture |
|---|---|---|---|---|
| Pegassi Infernus | 34 → 0 | 412 → 74 | 6,5 → 10,1 | Liste de Randy ; requête principale 194 → 2 impressions ; recul de position |
| Gauntlet Hellfire | 18 → 0 | 273 → 73 | 7,5 → 14,3 | Liste de Randy ; recul de position |
| Benefactor Dubsta | 17 → 0 | 1 166 → 417 | 7,6 → 8,3 | Liste de Randy ; baisse de la demande à position stable |
| Billets marqués | 21 → 8 | 1 045 → 363 | 8,2 → 8,4 | Baisse de la demande, position stable |
| Pfister Comet '88 | 14 → 2 | 185 → 80 | 6,2 → 6,1 | Baisse de la demande, position stable |
| Planques | 11 → 1 | 113 → 5 | 7,9 → 5,6 | La demande disparaît ; sujet partagé avec `encyclopedie/planques-ency/` et `astuces/planque-perdue/` |
| Principe Lectro | 9 → 2 | 191 → 298 | 7,2 → 7,0 | **CTR 4,7 % → 0,7 %** à position égale : l'extrait ne répond pas à « lectro gta 6 » (160 impressions, 0 clic) |
| Fourgons blindés | 7 → 0 | 203 → 28 | 8,3 → 6,9 | Baisse de la demande ; page courte (125 mots), description « Prix et gains à confirmer » |

## 4. Opportunités (pages à fort potentiel)
| Page | Constat (preuve) | Correction proposée |
|---|---|---|
| Manchez | 586 impressions (+84 %), position 4,3 → 6,1, CTR 2,7 % ; la page dit « Aucun emplacement du modèle de série » | Ajouter la location chez Roostere's Rentals (Thrillbilly Mud Club, chapitre 2) **si une seconde source le confirme** (RankedBoost seul aujourd'hui) |
| Dubsta | La demande baisse | Garder ; ajouter le lien avec la liste de Randy en tête de page |
| Stanier '55 | « stanier 1955 » en position 1 : 41 impressions, 0 clic ; page de 124 mots | Titre et description avec « 1955 » et « édition Ultimate » (l'information est déjà sur la page) |
| Tempesta | « où se trouve la pegassi tempesta » : position 6–10, 0 clic ; description terminée par « Apparitions à confirmer » | Description qui commence par le lieu principal (Eden Grove Marina) |
| Billets marqués | Gaming Deputy (FR) cite King Fishers, Donnie's Trailer et Brian's Lockup ; nous mettons Yasmani en avant | Comparer les receleurs dans un tableau, seulement ceux qui ont deux sources |
| Tailgater S | 81 mots, aucun emplacement ; aucun concurrent n'en donne un fiable (MeowDB seul : garage Coastal Auto Care) | Ne rien ajouter sans seconde source |
| Lectro | CTR effondré | Description qui répond « où la trouver » (garage d'Emilio) sans « à confirmer » |
| Missions | **812 Ko de HTML, 10 400 éléments**, position 9 | Alléger : chapitres repliés ou chargés à la demande |
| Furia | Description terminée par « Apparitions à confirmer » ; nouvelles requêtes « où trouver » | Même traitement que Tempesta |
| Tulip '72 | « tulip 1972 » : 174 impressions, position 8,6, 0 clic ; le titre ne dit pas 1972 ; la description dit « modèle de série inconnu » | Titre avec « 1972 » ; description centrée sur ce qui est connu |

Points communs :
- **En tête de fiche, le texte visible n'est souvent pas la réponse.** On lit « À vérifier », « Image : Rockstar Games » ou « Informations indicatives ».
- **Les descriptions finissent souvent par « à confirmer ».** C'est utile pour l'honnêteté, mais c'est une hypothèse de baisse de CTR, non prouvée.
- **Les images sont correctes.** La photo principale a un texte alternatif et des dimensions fixes : aucun décalage d'affichage mesuré (CLS 0), affichage du contenu principal en 0,25 à 1,1 s.
- **Maillage :** 13 à 23 liens internes par fiche.

## 5. Corrections proposées, par priorité et par impact
1. **Liste de Randy (impact fort).** La page `astuces/liste-randy/` est « provisoire », n'a qu'une source et ne liste aucune voiture, alors que ce groupe faisait 24 % des clics.
   - En faire la page centrale des voitures demandées, chacune avec un lien vers sa fiche.
   - Seulement avec des informations recoupées par deux sources.
2. **Extraits de 6 pages (impact fort, risque faible) : Stanier '55, Tulip '72, Lectro, Tempesta, Furia, Fourgons blindés.**
   - Le titre ou la description doit répondre à la requête réelle (1955, 1972, lieu principal), sans fausse certitude.
   - À valider par vous : vous avez demandé de ne pas modifier les titres des pages qui ont des impressions sans justification. Les preuves ci-dessus en servent.
3. **Réponse directe en tête des fiches (impact moyen).** Une phrase « Où la trouver » sourcée, avant les avertissements.
4. **Informations vérifiées manquantes (impact moyen),** chacune seulement avec deux sources :
   - Infernus : immatriculation, alarme et traceur ; variante Gold Rope ;
   - Manchez : location ;
   - Billets marqués : autres receleurs ;
   - Dubsta : lien avec la liste de Randy.
5. **Page Missions (impact moyen, mobile) :** réduire les 812 Ko de HTML.
6. **Planques (impact faible) :** clarifier les trois pages proches par des liens et des intentions distinctes ; aucune fusion sans votre accord.
7. **Suivi :** comparer l'ordinateur (position 20,7) et la liste de Randy au bilan du 14/12, avec l'export B (données par jour).

## 6. Pour le bilan du 14/12
L'export reçu n'a pas la feuille « Graphique » (données par jour) : ajouter l'export B décrit dans `exports-a-envoyer.md`, avec le filtre Pays = France.
