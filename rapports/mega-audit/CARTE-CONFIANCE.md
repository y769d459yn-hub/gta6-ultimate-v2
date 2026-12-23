# Carte : niveau de confiance réel par catégorie (23/12/2026)

**Échelle :**
- **N1** : position exacte et statut « confirmé » ;
- **N2** : statut « confirmé », position de zone ;
- **N3** : « à confirmer » ou provisoire.

Limite : la carte de GTA Wiki et Open GTA 6 Map partagent les mêmes données (gtadb.org). Une position retrouvée sur le wiki prouve que la transcription est fidèle, **pas** que la position est vraie. Ce n'est pas une confirmation indépendante. Aucune autre carte indépendante exploitable n'a été trouvée ; les sites refusés par le proxy n'ont pas été contournés.

| Catégorie | Repères | Confirmés | À confirmer / autres | Position exacte | Position de zone | Niveau dominant |
|---|---|---|---|---|---|---|
| collection | 3357 | 0 | 3357 | 480 | 2877 | N3 |
| missions | 882 | 0 | 882 | 0 | 882 | N3 |
| activites | 821 | 0 | 821 | 0 | 821 | N3 |
| vehicules | 772 | 1 | 771 | 750 | 22 | N3 |
| argent | 675 | 0 | 675 | 0 | 675 | N3 |
| commerces | 613 | 0 | 613 | 0 | 613 | N3 |
| armes | 385 | 0 | 385 | 0 | 385 | N3 |
| services | 365 | 8 | 357 | 8 | 357 | N3 |
| secrets | 281 | 0 | 281 | 0 | 281 | N3 |
| proprietes | 27 | 1 | 26 | 0 | 27 | N3 |

**Collections : rapprochement avec la carte de GTA Wiki (b20)**
- 1693 objets du wiki ont un repère chez nous, sur 1753 objets dans les pages contrôlées.
- Les écarts sont détaillés dans AUDIT-COLLECTIONS.md : flamants contradictoires, 2 montres, 1 fauteuil Ahol, 2 sauts décalés, Catalan Blvd Garden.

**Ce qui reste :** aucun repère ne peut passer en N1 sans une preuve visuelle authentique ou une seconde source indépendante. Les nouvelles captures sont suspendues jusqu'à l'accord de Take-Two (règle du 17/12).

## Contrôle par guides indépendants (23/12, nuit)

**WAiNK (132 repères).**
- PowerPyx compte 108 scans : 31 sites remarquables (landmarks), 35 curiosités, 23 sculptures, 4 panneaux Peewees et 15 tags No Flusher.
- Noms retrouvés chez PowerPyx :
  - 35 curiosités sur 35 ;
  - 31 sites remarquables sur 31 ;
  - 20 sculptures sur 21 (Princess Robot Bubblegum absente de PowerPyx) ;
  - 11 autres repères, dont les 4 panneaux Peewees et les tags.
- Les 3 repères « No Flusher Tag 6 », « 12 » et « Downtown Pawn » n'ont pas de nom chez PowerPyx, qui numérote ses tags de 1 à 15.
- Environ 31 repères (QR, affiches, flyers, Pout, Dolores…) sont hors des 108 de PowerPyx : objets scannables secondaires.
- Région comparée sur 80 repères :
  - **58 concordent** avec le quartier ou le comté donné par PowerPyx ;
  - 22 sont à revoir. La plupart sont des zones rurales sans étiquette de quartier proche dans nos données (Lummox, Mariana). Ce n'est pas une erreur prouvée.
- Indépendance : PowerPyx place les repères avec ses propres cartes en image et ses propres descriptions. Ce n'est pas la base Open GTA 6 Map / GTADB.
- Niveau retenu : **existence et région confirmées** pour 58 repères ; **existence confirmée** pour les autres repères nommés.
- Détail : `donnees/b23-waink-powerpyx.json`.

**Coffres (Dexerto, 22 lignes).**
- Le quartier donné par Dexerto concorde avec la position de nos repères pour 19 coffres.
- 3 écarts :
  - Belpoint Shipwreck reçoit 4242, mais 4242 est le code de la chambre 115 : erreur de Dexerto ;
  - Cottonmouth Lake trailer est situé « Grassrivers » par Dexerto. Notre repère est à 800 unités de l'étiquette Grassrivers, mais Cottonmouth Lake fait partie des Grassrivers chez PowerPyx : cohérent ;
  - Pelican Valley outpost est à 1 150 unités de l'étiquette : zone étendue, cohérent.
- Niveau : **existence et région confirmées** pour 20 coffres. Position précise non démontrée, sans capture en jeu.

**Découvertes sous-marines.** Les 33 noms correspondent un à un à ceux de PowerPyx : **existence confirmée**, région concordante par comté.

**Flamants.** 123 situés pour 125 annoncés. Répartition par comté proche de PowerPyx (écarts de 1 à 2). Niveau : **région confirmée** par comté.

### Liste des contrôles à faire en jeu (à faire par toi, sans capture externe)
1. Les 2 flamants manquants, dans le comté de Mariana.
2. Magazines High Bun & MyMy Clip (Coconut Cove Court, Capri) et Red Braided Cornrows (Mariana, toit) : relever la position.
3. Position du magazine Lilac-Brown au Starlet Motel, ajouté en position indicative.
4. Coffre de la Belville Laundry, code 62412 : position.
5. Coffre de l'épave de Belpoint : code (731997 selon les résultats de recherche, non lu).
6. Les 22 WAiNK à région « à revoir ».
7. Le glitch public (double transfert) : fonctionnement en 01.003.001 après le 10/12.

## Suite du 23/12 (fin de nuit)

**WAiNK, cohérence 108 / 132.**
- PowerPyx compte 108 scans : 31 sites remarquables, 35 curiosités, 23 sculptures, 4 panneaux Peewees et 15 tags No Flusher.
- Nos 132 repères comprennent ces 108 et environ 24 objets scannables secondaires.
- La sculpture « non recoupée » est en fait chez PowerPyx sous la faute « Princes Robot Bubblegum Statue », à Washington Beach : **nom et région confirmés**.
- Avec le quartier précis donné par PowerPyx, **68 des 81 repères concordent**, contre 58 avec la méthode précédente.
- 13 repères ne sont pas vérifiables avec nos données : Lake Tallaloko, Sandbars, Emerald River, Three Toe Lake… n'ont pas d'étiquette de quartier chez nous. Aucune erreur n'est démontrée.
- Détail : `donnees/b26-waink-regions.json`.

**Niveaux.**
- **Nom confirmé** : 108 sur 108 scans principaux.
- **Région confirmée** : 68.
- **Emplacement exact confirmé** : 0, faute de capture en jeu.

**Flamants manquants (2).** Les zones de PowerPyx (Belpoint, Corsair, Abismo…) sont plus fines que nos étiquettes. On ne peut pas désigner les 2 manquants sans relevé en jeu ; la comparaison par comté les place dans le comté de Mariana.

**Magazines manquants (2).** Aucune source nouvelle avec position : High Bun & MyMy Clip à Coconut Cove Court (Capri) ; Red Braided Cornrows dans le comté de Mariana, sur un toit. Ils ne sont pas ajoutés.

**Véhicules et armes à position approximative.**
- 22 véhicules : 19 en « zone » et 3 en « région ». Ce sont des véhicules d'activité ou des types génériques (jet-ski, hydroglisseur, hélicoptères des toits).
- 385 repères d'armes en « zone » : coordonnées de la carte communautaire, affichées prudemment.
- Aucun n'est présenté comme exact. Liste des 22 véhicules : `donnees/b26-vehicules-approximatifs.json`.

**Coffres non confirmés** : inchangés (17 marqués « non recoupé » ou « non vérifié »). Le coffre de l'épave de Belpoint (731997 selon les résultats de recherche) n'a pas été lu sur une source accessible.
