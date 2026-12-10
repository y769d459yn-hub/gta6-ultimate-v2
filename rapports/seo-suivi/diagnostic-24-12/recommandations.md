# Bilan du 24/12 : recommandations préparées (brouillon, NON appliquées)

Préparé le 10/12/2026 en lecture seule, à partir de :
- l'export Search Console des 191 pages « Détectée, actuellement non indexée » (rapport complet « Toutes les pages connues », données jusqu'au 07/12) ;
- le build de production du 10/12.

Rien n'est modifié pendant le gel. Chaque proposition attend l'accord du propriétaire. Les 20 fiches du test sont hors champ.

Références :
- les 191 URL : `rapports/seo-suivi/gsc/2026-12-10-detectees-non-indexees.json` ;
- les fiches à étudier : `fiches-a-etudier.json`.

## Constats (faits)
- **Évolution** : 256 pages le 24/11, puis 251 le 28/11, 248 le 01/12, et 191 du 05/12 au 07/12, soit −25,4 %.
  - Aucune URL n'est entrée dans la catégorie depuis le 04/12.
  - 57 URL en sont sorties : 55 lieux, 1 astuce et Island Dreams.
- **URL sorties** : Island Dreams est passée en « explorée, non indexée ». Pour les 56 autres :
  - 21 ont des impressions dans l'export Performances du 10/12. C'est un indice d'indexation, sans confirmation.
  - Pour 35, l'indexation n'est pas confirmée.
- **Dates d'exploration** : les 191 URL n'ont jamais été explorées. La date 01/01/1970 n'est pas une vraie date.
- **Missions principales** : 104 des 107 sont dans la liste.
  - Les 3 qui n'y sont pas : Island Dreams, Credit Check et Boobie Time. Credit Check a 165 impressions en position moyenne 7,6.
  - Une mission indexée peut donc se positionner.
- **Aucun défaut technique** sur ces URL :
  - toutes sont dans le plan du site, sauf les 7 lieux en exclusion volontaire, présents ici comme attendu ;
  - adresses officielles correctes ;
  - profondeur de 2 clics au plus ;
  - aucune page isolée.
- **Liens internes** : leur médiane est la même que dans le reste de chaque rubrique (missions 8, véhicules 10). `lieux/vice-city/` reçoit 39 liens internes et n'est pourtant pas explorée.
- **Contenu** : la médiane de mots est proche du reste de la rubrique (missions 377 contre 386 ; véhicules 256 contre 248). Les pages lieux restantes sont plus courtes (170 contre 388).

## Hypothèses (non confirmées)
1. **Priorité d'exploration** : Google n'a pas encore exploré ces pages et les place en file d'attente. C'est cohérent avec l'absence de défaut technique et avec la baisse régulière de la catégorie.
2. **Volume de pages semblables publiées en peu de temps** (137 missions sur le même modèle) : Google pourrait n'en explorer qu'une partie à la fois.
3. **Exploration consommée par environ 4 650 URL `carte/?focus=…`** : non mesurée. Il faut les exemples d'URL des statistiques d'exploration.

## Propositions individualisées (à valider au 24/12, selon les relevés d'ici là)

### A. Missions principales (104) : priorité 1
- **A1. Attendre et mesurer jusqu'au 24/12.** Ne rien faire tant que la catégorie continue de baisser.
- **A2. Demandes d'indexation manuelles** dans l'inspection d'URL, faites par le propriétaire. Ce n'est pas une demande automatisée en série : 5 à 10 missions au plus, en commençant par le chapitre 1 (Prologue, Gone Fishing, Gear Up, Just a Scratch, Lab Fees…).
  - Avantage : faible risque.
  - Limite : effet non garanti.
- **A3. Liens contextuels** depuis les pages déjà indexées qui reçoivent des impressions (personnages de l'encyclopédie, dossiers, Credit Check vers ses missions voisines). Ce serait une modification de modèle, qui demande un accord explicite et une mesure avant/après.
- **Les deux missions Lorena** (`send-money-to-lorena`, `send-more-money-to-lorena`) ont 80 % de texte commun.
  - Option 1 : différencier chaque fiche avec des faits sourcés (montant, moment de l'histoire).
  - Option 2 : garder les deux fiches telles quelles et suivre leur indexation.
  - Pas de fusion sans accord.

### B. Missions facultatives manquables (6) : priorité 2
- Fiches concernées : Get Shirley's Rum, Steal the Scooter, Meditate with Lucia, Ring the Bell, Race Against Yago, This Is a Free Call From.
- Leur intérêt pour le joueur est élevé, puisqu'elles ne peuvent plus être faites ensuite.
- Proposition : les inclure dans les éventuelles demandes manuelles (A2). Vérifier que la mention « manquable » est sourcée.

### C. Véhicules (37) : priorité 2
- **Liste de Randy** : `ascot-paragon` (30 liens internes) et `declasse-mamba-gt` (12). Proposition : vérifier le lien depuis `astuces/liste-randy/` et l'inclure dans les demandes manuelles éventuelles.
- **`vapid-dominator-buggy`** : 2 liens internes et 116 mots. C'est la seule fiche peu reliée de la liste. Proposition : lien depuis les fiches Dominator GT, GTX et ASP, plus un ajout sourcé seulement si l'information existe, sans texte de remplissage.
- **`declasse-impaler-sz-95`** : 73 % de texte commun avec `declasse-impaler-80`. Proposition : différencier par des faits sourcés, ou laisser en l'état.
- **`vapid-montagne`** : 71 % de texte commun avec `vapid-montagne-xl`, qui est une fiche témoin du test et ne sera pas modifiée.
- **`whiffler-airport-bus`** : 80 % de texte commun avec `whiffler-bus`.
- **Les 31 autres** : aucune action proposée avant d'avoir les relevés suivants.

### D. Collections (4) : priorité 2
- Fiches : `fresque-1010`, `message-dans-une-bouteille` et `playlist-unique` (2 à 3 liens internes, environ 170 à 200 mots), et `scan-waink` (9 liens, 1 713 mots).
- La légende de la carte les relie depuis le 10/12 (#188), mais Google a exploré `carte/` pour la dernière fois le 05/12. Il faut attendre que Google réexplore la carte avant de juger.

### E. Astuces (2) et lieux (9 indexables) : priorité 3
- **Astuces** `bonus-ultimate` et `code-focus-infini` : 2 à 3 liens internes, environ 175 mots. Il faut revoir leur utilité réelle : une fusion ou une exclusion se décide seulement avec l'accord du propriétaire, et aucune nouvelle exclusion n'est autorisée sans lui.
- **Lieux** : `vice-city`, `leonida-keys`, `port-gellhorn`, `ocean-beach`, `kenton`, `ambrosia`, `casanova-island`, `mount-kalaga` et `act-basket`. Aucune action : la catégorie se vide d'elle-même (55 lieux sortis entre le 04/12 et le 05/12).
- **Les 7 lieux en exclusion volontaire** : aucune action. Leur présence dans la catégorie est attendue.

## Suivi jusqu'au 24/12 (vérification de 19h51)
- **Chaque nouvel export** est comparé à cette référence, avec quatre catégories :
  - URL entrées ;
  - URL sorties et indexées, quand un relevé ou une inspection le confirme ;
  - URL sorties sans confirmation ;
  - URL passées en « explorée, non indexée ».
- **Rapport complet et vue filtrée par sitemap** : toujours présentés séparément.
- **Informations encore nécessaires** :
  - quelques exemples d'URL en 404 et 5XX tirés des statistiques d'exploration ;
  - la part de `carte/?focus=` dans les URL explorées ;
  - les dates de dernière exploration des 20 fiches du test.

## F. Sélection préparatoire : 10 missions principales au meilleur potentiel (complétée le 10/12, NON appliquée)
**Méthode et limites.**
- **Demande** : vos exports Performances ne contiennent presque aucune requête sur une mission précise, ce qui est normal puisque ces pages ne sont pas indexées. La demande est donc estimée de façon indirecte, et cette estimation reste une hypothèse :
  - nombre de guides concurrents publiés sur la mission ;
  - type de mission (casse, fin, choix, gain d'argent, premières missions jouées par tous) ;
  - signal du site : la mission voisine Credit Check est indexée et reçoit 165 impressions en position 7,6.
- **Concurrence** : 4 recherches faites le 10/12 en anglais.
  - Pages de résultats saturées en anglais : VGC, PowerPyx, games.gg, GamesFuze, GTA Wiki.
  - En français : GTABase FR a des pages de missions, par exemple « La fin du chemin ».
  - La concurrence française sera mesurée au relevé du lundi 14/12.
- **Qualité** : nombre de sources, d'erreurs fréquentes traitées et d'étapes, longueur, liens internes reçus (build du 10/12).

| # | Mission | Pourquoi | Qualité actuelle |
|---|---|---|---|
| 1 | the-cartel-heist (Le coup du cartel) | Casse principal, gain et choix ; très nombreux guides | 2 sources, 3 erreurs, 447 mots, 10 liens |
| 2 | the-end-of-the-road (La fin du chemin) | Mission finale, choix des fins ; GTABase FR présent | 2 sources, 3 erreurs, 409 mots, 7 liens |
| 3 | sinfrontera-national-bank | Repérage du casse, suit Credit Check (indexée, position 7,6) | 3 sources, 2 erreurs, 465 mots, 11 liens |
| 4 | vcia-takedown (Trafic aérien) | Second casse | 2 sources, 3 erreurs, 421 mots, 12 liens |
| 5 | gone-fishing (Partie de pêche) | Première vraie mission, jouée par tous ; argent facultatif à ne pas manquer | 3 sources, 3 erreurs, 433 mots, 9 liens |
| 6 | prologue | Début du jeu | 3 sources, 3 erreurs, 342 mots, **5 liens** |
| 7 | steal-the-zorrusso-for-randy (Clonin' Keys, Makin' Gs) | Lien avec la liste de Randy, page forte du site | 2 sources, 2 erreurs, 399 mots, 7 liens |
| 8 | unwanted-attention (Attention indésirable) | Fiche la plus complète du chapitre 1 | 3 sources, 4 erreurs, 623 mots, 9 liens |
| 9 | dubious-provenance (Origine douteuse) | Fiche complète, chapitre 3 | 3 sources, 3 erreurs, 554 mots, 12 liens |
| 10 | lab-fees (Frais de labo) | Chapitre 1, atteint par la plupart des joueurs | 3 sources, 4 erreurs, 508 mots, 8 liens |

**Usage proposé au 24/12, avec accord.**
- Ces 10 missions serviraient en priorité pour d'éventuelles demandes d'indexation manuelles (A2) et pour des liens contextuels (A3).
- Sur les 2 fiches à 2 sources (Cartel Heist et End of the Road), vérification des faits avant tout ajout, selon la règle de fiabilité. Les guides en ligne divergent sur le gain, la numérotation et le nombre de fins.
- Aucun texte ajouté pour allonger les fiches.

## G. Erreurs 404 de l'exploration (relevées par le propriétaire, revérifiées en ligne le 10/12)
Les 4 adresses répondent toujours 404 le 10/12, mais aucune page visitée ne charge une ressource en erreur (accueil, glitchs/, fiche du glitch g7, astuces/ sur iPhone).
- **`/favicon.ico`** : demandé par défaut par les navigateurs et les robots, alors que le site déclare `favicon.svg`. Proposition : ajouter un `favicon.ico`. Correction technique mineure, à faire avec accord.
- **`/apple-app-site-association`** : demandé par les appareils Apple. Ce fichier sert aux liens universels de l'application iOS, qu'il est interdit de modifier. Proposition : aucune action, sauf décision du propriétaire sur l'application.
- **`/assets/glitch-g7.webp`** : l'image est référencée dans `data/glitchs.json` (glitch g7, duplication du butin) mais le fichier n'existe pas. Elle est publiée dans `assets/glitchs.json`, d'où l'exploration par Google. Proposition : retirer la référence ou ajouter une image dont les droits sont sûrs. Correction factuelle, à faire avec accord.
- **`/*`** : vient du motif `"href_matches":"/*"` des règles de préchargement (`speculationrules`) présentes sur les 699 pages. C'est un motif et non un lien. Proposition : aucune action, l'effet est négligeable (hypothèse).
