# Test SEO des 10 fiches véhicules (validé le 10/12/2026)

## Hypothèse
Une fiche qui donne d'abord la réponse sourcée et ne contient plus de comparatif calculé sans valeur (rangs de poids, de prix, marque d'inspiration) regagne des positions plus vite qu'une fiche comparable laissée telle quelle.

## Groupes (data/seo-test.json)
| Test (modifiées) | Témoins (inchangées) |
|---|---|
| Benefactor Dubsta, Maibatsu Manchez, Obey Tailgater S, Piccia Furia, Principe Lectro, Declasse Vigero ZX Convertible, Canis Mesa, Vapid Aleutian, Annis Hellion '95, Übermacht Rebla GTS | Pegassi Infernus, Vapid Stanier '55, Declasse Tulip '72, Bravado Gauntlet Hellfire, Bravado Banshee, Bravado Sojourn, Albany Manana '77, Pfister Comet '88, Canis Crawler '82, Vapid Montagne XL |
| Position moyenne avant : 7,35 ; 5 631 impressions | Position moyenne avant : 7,31 ; 3 251 impressions |

Ocelot Jugular et Pegassi Tempesta, prévues au départ, avaient déjà la réponse en tête et pas de comparatif calculé : leur fiche n'aurait pas changé. Elles sont sorties du test (ni test, ni témoin) et remplacées par Hellion '95 et Rebla GTS.

## Ce qui change sur les fiches test
- Réponse rapide en tête : emplacement ou méthode, avec le nom de chaque source. Une information portée par une seule source, ou par deux sources qui ne concordent pas, est marquée « indicatif » ou « à confirmer ».
- Comparatif « Face aux autres modèles » : seul le conseil pratique est conservé (modèles proches plus faciles à trouver). Les rangs calculés sont retirés.
- Rien d'autre : titres, descriptions, H1, URL, canonicals, données structurées, favoris et carte restent identiques (contrôlé au build).

## Ce qui ne change pas
Les fiches témoins, et toutes les autres pages, pendant toute la durée du test (gel des modifications SEO en série, validé le 10/12).

## Mesure
- Référence : `reference-2026-12-10.json` (performances avant modification, par fiche et par requête).
- J0 = date de mise en ligne. Pour chaque fiche, noter la date de réexploration (Search Console, inspection d'URL, « Dernière exploration »).
- Bilans à J+7, J+14 et J+28, comptés depuis la réexploration. Utiliser des fenêtres de même durée et écarter les 2 à 3 derniers jours, dont les données sont provisoires.
- Outil : `python3 tools/seo_test_bilan.py <export.xlsx> --jours N` (export Performances, onglet Pages ; le mode « Comparer » est accepté).
- Critère de réussite : un écart durable entre les deux groupes (position ou impressions par jour), constaté à J+14 et confirmé à J+28. On ne juge pas sur l'évolution d'un seul groupe, car la tendance générale du site touche les deux.
- Un retour arrière se décide seulement si les fiches test reculent nettement par rapport aux témoins.

## Retour arrière
Annuler le commit de fusion de la PR (`git revert -m 1 <commit>`). Une autre méthode : vider la liste `test` de `data/seo-test.json` (retire l'effet sur le comparatif) et restaurer `data/reponses-vehicules.json`. Version en ligne avant le test : commit `f52c3c5` de main.
