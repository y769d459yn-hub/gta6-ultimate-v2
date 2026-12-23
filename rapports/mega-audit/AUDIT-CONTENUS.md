# Fiabilité des contenus : contrôle du 23/12/2026
Le contrôle distingue :
- les **contrôles automatiques** : statut, source résolue, cohérence interne ;
- les **recoupements factuels** : comparaison à une source externe consultée le 23/12.

Un lot n'est déclaré terminé que si chaque entrée a reçu un recoupement factuel.

| Lot | Total | Recoupés individuellement (source externe) | Confirmés | Incorrects | Incertains / non retrouvés | Restant | Corrections préparées |
|---|---|---|---|---|---|---|---|
| Coffres à code (carte) | 326 coffres, dont 55 avec code | 55 codes comparés à Dexerto, 326 positions comparées à la carte de GTA Wiki | 21 codes fixes concordants | 0 code contredit | 11 codes donnés comme certains sans seconde source ; 2 contradictions déjà affichées (Kingpin 0300/0330, Palmer 1886/1887 : Dexerto donne 0300 et 1886) ; 22 codes variables déjà présentés comme tels | 271 coffres sans code (rien à vérifier côté code) | 11 mentions « non recoupé » (claude/corrections-collections, 0a7b7f6c) |
| Secrets (dossier) | 96 | 96 rapprochés de « Easter Eggs in GTA VI » (GTA Wiki) | 33 par la carte du wiki (repère à < 60 unités), 33 par au moins deux noms propres du texte | 0 démontré faux | 22 avec un simple mot-clé commun (preuve faible) ; 8 non retrouvés : radio du Vault, fantôme de Rockledge Road, sosies, injection de Lucia (choix du chapitre 4), bout du monde, trophée du tank de Mile Zero, tueur de Collateral, trésors de Kenton (ce dernier est documenté sur la page « Underwater Discoveries ») | 30 à recouper un par un | aucune |
| Astuces | 65 (12 confirmées, 49 à vérifier, 4 provisoires) | 12 confirmées relues : chiffres et combinaisons recoupés avec nos données vérifiées (397 cascades = 130 + 202 + 40 + 25 ; 61 codes ; code d'argent) | 12 | 0 | 1 astuce sans source (vitello-cyberlines, affichée « à vérifier ») | 53 « à vérifier » ou « provisoires » : affichées comme telles, non recoupées une par une | aucune |
| Glitchs | 16 au registre, 1 public | 1 public : version 01.003.001 = dernière version connue (mise à jour du 8/12 ; aucune version plus récente trouvée le 23/12), vérifié le 13/12 | 1 | 0 | 15 non publiés (non confirmés, corrigés, à revérifier) : conforme à la règle | revérification en jeu impossible ici | aucune |
| Encyclopédie | 31 (19 confirmées, 12 à vérifier) | 8 personnages confirmés relus : présentations officielles de Rockstar | 8 | 0 | 0 | 23 entrées (lieux, gameplay, histoire) non recoupées une par une ; toutes ont des sources résolues | aucune |
| Lieux | 72 (9 confirmés, 48 à vérifier, 15 provisoires) | 0 recoupement externe individuel | — | — | — | 72 | aucune |
| Dossiers (hors secrets et coffres) | 13 dossiers, 586 entrées | 0 recoupement externe individuel ; contrôle des sources : 0 source non résolue | — | — | — | 586 | aucune |
| Actualités | 11 | 11 (AUDIT-ACTUALITES.md) | 9 | 0 | 2 améliorations proposées | 0 | aucune |

Contrôles automatiques sur tous les lots :
- **sources** : astuces, encyclopédie et lieux : 0 référence non résolue (registre `data/sources.json`, 176 sources) ;
- **statuts** : les entrées « à vérifier » et « provisoires » sont affichées comme telles. Aucune n'est présentée comme confirmée.

## Non terminé (à faire)
- **Lieux, activités, propriétés, guides et dossiers :** pas de recoupement factuel individuel (environ 660 entrées). Les conditions de déclenchement, horaires, récompenses et prérequis n'ont pas été relus contre un pas-à-pas.
- **Astuces :** 53 entrées « à vérifier » ou « provisoires ».
- **Secrets :** 30 entrées sans corroboration solide.

## Lot 24 : recoupement individuel avec les sources citées (23/12, nuit)

**Méthode.** 437 URL citées dans `data/sources.json` et dans les dossiers ont été relevées. 303 sont lisibles. Les 134 autres sont refusées par le proxy, rendues en JavaScript ou en erreur, dont gta.fandom 14, gamesradar 8 et keengamer 8.

Pour chaque entrée, l'outil `outils/b24_recoupement_contenus.py` extrait :
- les nombres (prix, quantités, codes) ;
- les noms propres anglais du jeu ;
- les noms cités entre guillemets.

Il les cherche ensuite dans le texte des sources que l'entrée cite **elle-même**. Détail par entrée : `donnees/b24-recoupement-contenus.json`.

| Lot | Entrées | Recoupé | Partiel | Non retrouvé | Sources illisibles | Rien à recouper |
|---|---|---|---|---|---|---|
| Astuces | 65 | 18 | 12 | 8 | 21 | 6 |
| Encyclopédie | 31 | 7 | 3 | 7 | 4 | 10 |
| Lieux | 72 | 5 | 3 | 2 | 46 | 16 |
| Dossiers (éléments) | 732 | 421 | 107 | 55 | 10 | 139 |

### Relecture manuelle des écarts
- **Astuces « confirmées »**, 4 écarts examinés : aucune erreur.
  - Buck Me à l'agence Fleeca de Key Lento : retrouvé sur GTA Wiki.
  - Droite et Gauche (code-argent) : touches traduites.
  - Pause et Statistiques (collection) : libellés de menus en français.
  - « Douce maison » (planque-perdue) : traduction maison de « Home Sweet Home ».
- **Titres de missions traduits.** Le site affiche 87 titres de missions traduits, marqués `titreFrancaisConfirme: false` dans `data/missions.json`. Les astuces les reprennent : Douce maison, Départ, Heure de sortie, L'heure de Boobie, Vérification de crédit, Buck Me. La convention est cohérente avec la page missions, mais le lecteur peut les prendre pour les titres officiels (anomalie S21).
- **Encyclopédie « confirmée »**, 10 écarts :
  - les rapprochements réels (Miami, Florida Keys, Everglades, Floride, golfe du Mexique) sont des comparaisons éditoriales, pas des faits du jeu ;
  - les personnages (Real Dimez, Bae-Luxe et Roxy ; Dre'Quan Priest ; Brian Heder ; Take-Two) s'appuient sur rockstargames.com/VI, page rendue en JavaScript et donc illisible ici, et sur PC Gamer, refusé par le proxy. Non recoupés ce soir, mais conformes aux fiches officielles publiées par Rockstar en 2025 (connaissance antérieure, non relue aujourd'hui) ;
  - « 3,79 milliards (Forbes) » est déjà affiché « non vérifié par nos soins ».
- **Astuces « à vérifier »** : 6 non retrouvées.
  - 210 Go : chiffre déjà présenté comme « non officiel ».
  - Bret et les prix de la chasse : sources metaforge et gamesradar refusées, GTA Wiki ne donne pas les prix.
  - Prêteur sur gages, 4 500 à 12 000 $ : absent de PC Gamer.
  - Leur statut « à vérifier » est donc justifié. Aucune ne doit passer en « confirmé ».
- **Dossiers** : les 55 éléments non retrouvés sont surtout des libellés d'interface traduits (commandes, fins et choix, animaux). Ce ne sont pas des faits à recouper.
- **Dossier des codes de coffre.** Sur 22 éléments partiels ou non retrouvés, les codes ont été cherchés dans **toutes** les pages relevées (GTABase, Dexerto, GTA Wiki, MeowDB, games.gg, timesaver, notebookcheck, dexerto.fr, gtaside) :
  - 14 codes sont retrouvés sur au moins une source reconnue, souvent GTABase ;
  - 6815 (Richardson) et 1680 (Casa de Empeño) ne sont dans aucune page lisible. Les résultats de recherche les donnent chez plusieurs guides (techwiser, mobalytics, finalboss citant PowerPyx, GamesHorizon), mais ces pages sont refusées par le proxy. La mention « non recoupé » de 6815 est conservée par prudence ;
  - 0420 (Moonstone) est déjà affiché « à vérifier ».
- **Coffre absent de la carte** : Belville Laundry, code 62412, sous la carte à collectionner (Dexerto et GTABase). Il figure dans le dossier mais n'a pas de repère dédié. Pas de coordonnée fiable, donc pas d'ajout.

### Relecture rédactionnelle page par page
- **Faite par lots automatiques** sur l'ensemble des pages :
  - fragments anglais : 33 corrigés (S17) ;
  - mentions « sources » : retrait préparé (S18) ;
  - compteurs : relevés sur la copie d'intégration.
- **Lecture humaine complète** : non faite sur les 827 pages. Elle reste à planifier, à raison de 25 pages par lot, en commençant par les pages les plus visitées.

## Lot 25 : approfondissement (sens et contexte) et sources de remplacement (23/12, fin de nuit)

**Méthode.** Script `outils/b25_contexte.py`, résultats dans `donnees/b25-contexte.json`.
- Un chiffre n'est retenu que s'il apparaît **à moins de 250 caractères d'un nom propre de la même phrase** (lieu, objet, personnage) dans la source.
- Les entrées dont les sources sont illisibles sont cherchées dans **toutes** les pages relevées : 303 sources, ainsi que les relevés GTA Wiki, GTABase, PowerPyx et Dexerto.

| Lot | Chiffres en contexte | Noms seulement | À relire | Retrouvé ailleurs | Partiellement ailleurs | Aucune autre source | Rien à recouper |
|---|---|---|---|---|---|---|---|
| Astuces (65) | 5 | 17 | 8 | 16 | 12 | 1 | 6 |
| Encyclopédie (31) | 0 | 9 | 1 | 8 | 2 | 1 | 10 |
| Lieux (72) | 0 | 8 | 0 | 45 (nom seulement) | 2 | 1 | 16 |
| Dossiers (732) | 107 | 328 | 93 | 46 | 13 | 6 | 139 |

**Relecture manuelle des « à relire ».** Les cas sont surtout des faux positifs : ancre prise sur un verbe français, ou nombre faisant partie d'un nom (Skunk Apeology 101, Chambre 115). Vérifications de fond :
- **Code argent 250 000 $ (astuce confirmée).**
  - Combinaison et montant concordent chez GTABase, GTA Wiki et gta6guide.fr.
  - **Condition de déblocage contradictoire.** GTABase, gta6guide.fr et la plupart des guides disent « finir l'histoire » ; GTA Wiki (et MeowDB, selon les résultats de recherche) dit « revendre 250 000 $ de marchandises ». Notre texte suit la majorité ; la contradiction est notée ici. À trancher en jeu.
  - **Restriction non mentionnée** (GTA Wiki, une seule source) : le code crédite jusqu'à 20 000 $ au personnage actif, le reste sur BuckMe. Proposition : l'ajouter avec « selon GTA Wiki ».
- **Nancy.** Code 6156 recoupé par deux pages relevées. Le second code 7522 existe sans usage connu, ce que confirment les résultats de recherche (EZG, xboxplay). Notre texte est exact.
- **Astuces « à vérifier » non retrouvées** :
  - Premium BuckMe 12 500 $ ;
  - Thrax 100 000 $ ;
  - tuyaux de Yasmani 10 000 $ ;
  - « 40 opérations avec l'édition Ultimate » (39 confirmé par GTA Wiki).
  Leur statut « à vérifier » est justifié. Aucune promotion.
- **Encyclopédie « confirmée » non recoupée (Grassrivers)** : le seul écart est la comparaison « Everglades », qui est éditoriale.
- **30 secrets incertains** :
  - 27 sont retrouvés dans au moins une source reconnue relevée (GTA Wiki, GTABase, Beebom, gtaside, PowerPyx, VGC, games.gg) ;
  - 3 sont introuvables : tigres dans les garages, messages dans une bouteille, filmer la police. Ils sont désormais marqués « non recoupés » (cc c688c9cb).

## Bilan des 449 entrées restantes après le lot 24 (au 24/12)
- **Périmètre** : 47 astuces, 24 entrées d'encyclopédie, 67 lieux, 311 éléments de dossiers.
- **Sens de « confirmé »** : faits retrouvés dans une source reconnue, avec leur contexte. Ce n'est **pas** une vérification en jeu.

| Lot | Confirmé | Partiel | À relire | Non confirmé | Sans fait à vérifier |
|---|---|---|---|---|---|
| Astuces (47) | 19 | 15 | 6 | 1 | 6 |
| Encyclopédie (24) | 8 | 5 | 0 | 1 | 10 |
| Lieux (67) | 45 (existence et nom seulement) | 5 | 0 | 1 | 16 |
| Dossiers (311) | 60 | 85 | 21 | 6 | 139 |
| **Total (449)** | **132** | **110** | **27** | **9** | **171** |

- **Partiel** : une partie des noms ou des chiffres est retrouvée.
- **À relire** : un chiffre trouvé dans la source mais hors contexte. Les 6 astuces ont été relues à la main :
  - code 250 000 $ : condition de déblocage contradictoire, désormais affichée « non confirmée » (cc 68746b37) ;
  - liste de Randy : environ 20 000 $, cohérent avec les 20 200 $ de GTABase ;
  - 4 chiffres absents des sources (Premium 12 500 $, Thrax 100 000 $, tuyaux de Yasmani 10 000 $, 40 opérations avec l'édition Ultimate) : statut « à vérifier » maintenu.
  - Les 21 éléments de dossiers sont probablement des faux positifs (nombre faisant partie du nom de l'objet), mais ils n'ont pas tous été relus un à un.
- **Sans fait à vérifier** : libellés d'interface, commandes, intitulés.
- **Restent donc à vérifier : 110 partiels, 27 à relire et 9 non confirmés, soit 146 entrées.**

## Lot 26 : vérification des 146 entrées restantes (24/12)
- **Méthode** : chaque chiffre et chaque nom non retrouvé dans les sources citées a été cherché dans tout le corpus lu (437 pages), puis contrôlé à la main quand l'outil ne le trouvait pas.
  - Outil : `outils/b29_restants.py` ; détail : `donnees/b29-restants.json`.
  - Pages de mission GTABase pour les récompenses ; écran des commandes de GTABase (relevé sur les écrans du jeu, mis à jour le 10/12) pour les commandes.
- **Résultat sur les 146** : 32 confirmées par l'outil. Les autres ont été revues à la main.
  - **Chiffres** (31 entrées concernées) : presque tous retrouvés à la main.
    - Récompenses de 9 missions secondaires : ATM 30 000 à 40 000 $, prêts sur salaire 12 000 $, fourgon environ 100 000 $, Buddy? 5 000 $, course jusqu'à 3 000 $, Hometown Heroes 10 000 $, Freddie 5 000 $, Read the Label 1 800 $, Manhunt environ 15 000 $.
    - Kirk 7 500 ou 10 000 $, 255 espèces, profil Professionnel (321 et 461), Brainwasher 1922, pari de 250 $, sortie le 19 novembre 2026.
    - Codes de coffres 4242, 9790, 3476, 4330, 62412, 1819, 92665 et 0072 ; tarifs des salles de sport (déjà « à confirmer »).
  - **Noms** : 63 entrées. Ce sont surtout des traductions françaises de noms anglais présents dans les sources (Oceanarium, Backseat Pilot, Last Mile, livraisons de Pete…) ou des verbes pris pour des noms. Aucun fait inventé trouvé.
  - **Corrigé** (`corrections-collections`) :
    - condition du code 250 000 $ : encore présentée comme certaine sur 3 pages (dossier argent rapide, codes connus, encyclopédie économie), désormais « non confirmée » partout ;
    - « Braquer une bijouterie : environ 10 000 à 25 000 $ » devient « de 1 000 à 25 000 $ selon la bijouterie (9 000 à 25 000 $ pour la plupart) » (19 bijouteries relevées sur GTA Wiki) ;
    - mission « Les produits chimiques de Kyle » : la demande de 5 000 $ négociables à 3 000 $ est introuvable dans les sources et devient « selon des joueurs, montants non recoupés » ;
    - commandes, comparées à l'écran des commandes du jeu (schéma Par défaut) :
      - vélo : pédaler R2, freiner L2, bunny hop Rond (au lieu de Croix, Carré et R1) ;
      - jet-ski : R1 maintenu (au lieu de L1) ;
      - plonger : R1 en appui simple ;
      - toutes ces commandes sont marquées « à confirmer en jeu », de même que le sifflet (L2 maintenu) et la lampe torche (la même touche zoome avec une lunette).
  - **Restent non confirmés, présentés avec réserve** : code Game8 9828 (Avery Pawn, attribué et variable) ; environ 11 000 $ par distributeur (attribué à PC Gamer, absent du texte lu) ; 4 chiffres d'astuces (Premium 12 500 $, Thrax 100 000 $, tuyaux de Yasmani 10 000 $, 40 opérations Ultimate) ; Repartir de zéro (« à confirmer »).
  - **Sources bloquées par le réseau, non contournées** : la combinaison « Casa de Papel » repose sur 4 pages lues seulement en extrait de recherche (xboxplay, holdtoreset, gta6.house, leonidahub). Elle était déjà retrouvée par recherche lors du contrôle des 30 secrets, mais n'est pas relue en entier.
- **Les 6 astuces relues** :
  - code-argent : condition non confirmée sur toutes les pages ;
  - randy-liste : cohérente ;
  - les 4 chiffres ci-dessus : « à vérifier » maintenu.
- **Les 21 éléments de dossiers « à relire »**, examinés un par un : 17 confirmés à la main (codes de coffres, récompenses), 4 présentés avec réserve (codes variables, « selon les parties »). Aucun présenté à tort comme certain.
- **Les 9 non confirmés** :
  - 3 corrigés : bijouterie, code 250 000 $, et prêteur sur gages (confirmé à 4 500 à 12 000 $ par la fiche Timeless Peculiars) ;
  - 2 confirmés à la main ;
  - 3 déjà présentés avec réserve ;
  - Grassrivers « inspirés des Everglades » : inspiration descriptive, sans enjeu.
- **Les 171 « Rien à vérifier »** : classement **corrigé**. Ce ne sont pas tous des entrées sans fait.
  - 69 sont des commandes : vérifiées ci-dessus contre l'écran des commandes ; 6 corrigées ou marquées « à confirmer ».
  - 102 sont des libellés, des conseils généraux, des activités ou des descriptions sans chiffre (lieux : Ambrosia, Downtown… ; encyclopédie : personnages, chapitres), sans fait chiffré à recouper.
