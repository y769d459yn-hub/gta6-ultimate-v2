# Recherche : les 183 repères potentiellement manquants (10/12/2026)

Ce rapport est une base de recherche interne. **Aucun repère n'est ajouté à la carte** et aucun n'est considéré comme validé.

- Source comparée : Open GTA 6 Map (fbritoferreira/gta6, CC BY 4.0), révision e910319 du 09/12.
- Comparée avec la carte en ligne (7 941 repères) et avec les 221 repères en attente de #186 (`rapports/carte/report-24-12/reperes-en-attente.json`, branche de #186).
- Coordonnées converties en unités de notre carte (x = 32·x − 16 385, y = −32·y + 16 385). L'erreur maximale est de 0,9 unité sur 400 repères communs.
- Détail repère par repère : `reperes.json`.

## Résultat

| Verdict | Nombre | Action proposée |
|---|---|---|
| Déjà en attente dans #186 (parmi les 221) | 143 | Rien de nouveau : suivre la décision prévue pour le 24/12 |
| Déjà sur la carte sous un ancien identifiant | 14 | **Ne pas ajouter**. Ce sont des tenues renommées en amont (`clothing-071` devient `clothing-pickups-9071`, etc.), d'après le fichier `removed.json` d'Open GTA 6 Map. |
| Doublons probables | 3 | Ne pas ajouter : `o-random-event-182` (même événement que 181, à 2 unités), `o-hidden-package-247`, `o-hidden-package-267` |
| **Nouveaux candidats** | **22** | À vérifier (voir plus bas) |
| Cas particulier | 1 | `o-clothing-pickups-046` est au même endroit qu'un magazine (objet différent) ; déjà dans les 221 |

Le compteur « 183 manquants » surestimait donc l'écart : 143 + 14 + 4 = 161 repères sont déjà traités ou sont des doublons.

### Les 22 nouveaux candidats

- 12 véhicules remarquables ;
- 3 armes uniques ;
- 3 coffres-forts ;
- 3 easter eggs ;
- 1 événement aléatoire.

21 d'entre eux ont une **capture en jeu en amont** (preuve du lieu). Selon la règle du 10/12, ils peuvent entrer sur la carte comme repères provisoires « indicatif / à confirmer ».

Seconde source indépendante trouvée :
- `o-unique-weapon-055` **Star Spangled 556** et `o-unique-weapon-062` **Honky Tonk Mustang .357** : vendues chez Phil's Ammu-Nation, 3 050 $ et 3 780 $, selon NiaMeowDB (page unique-weapons, mise à jour le 22/11). Ce sont les deux seuls candidats confirmables.

Points à surveiller :
- `o-safe-164` : le code est « l'un de » 5 codes. Ne pas publier de code.
- `o-safe-120` : code 3562, une seule source.
- `o-vehicle-spawn-175` : description en anglais approximatif (« from 12 to 13 ») ; l'horaire est à confirmer.
- `o-random-event-9001` « Jump Off the Bridge » : **aucune capture**. Il ne peut pas entrer sur la carte sans seconde source.

## Photos
Les captures d'Open GTA 6 Map ne sont pas couvertes par sa licence. Sa licence précise que les captures du jeu appartiennent à Rockstar et Take-Two. Elles servent de **preuve**, mais ne sont **pas réutilisables** sur le site.

## Proposition
Un lot de carte séparé, après le 24/12 ou plus tôt si vous l'autorisez :
- les 22 candidats avec la mention « indicatif / à confirmer » ;
- les 2 armes uniques marquées « confirmées » (deux sources) ;
- les 143 en attente traités selon la décision prise pour #186.

On estime un poids de carte d'environ +0,3 % (22 repères sur 7 941).
