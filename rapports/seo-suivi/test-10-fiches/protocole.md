# Test SEO des 10 fiches véhicules (validé le 10/12/2026)

## Hypothèse
Une fiche qui donne d'abord la réponse sourcée et ne contient plus de comparatif calculé sans valeur (rangs de poids, de prix, marque d'inspiration) regagne des positions plus vite qu'une fiche comparable laissée telle quelle.

## Groupes (data/seo-test.json)
| Test (modifiées) | Témoins (inchangées) |
|---|---|
| Benefactor Dubsta, Maibatsu Manchez, Obey Tailgater S, Piccia Furia, Principe Lectro, Declasse Vigero ZX Convertible, Canis Mesa, Vapid Aleutian, Annis Hellion '95, Übermacht Rebla GTS | Pegassi Infernus, Vapid Stanier '55, Declasse Tulip '72, Bravado Gauntlet Hellfire, Bravado Banshee, Bravado Sojourn, Albany Manana '77, Pfister Comet '88, Canis Crawler '82, Vapid Montagne XL |
| Position moyenne avant : 7,35 ; 5 631 impressions | Position moyenne avant : 7,31 ; 3 251 impressions |

Ocelot Jugular et Pegassi Tempesta, prévues au départ, avaient déjà la réponse en tête et pas de comparatif calculé : leur fiche n'aurait pas changé. Elles sont sorties du test (ni test, ni témoin) et remplacées par Hellion '95 et Rebla GTS.

## Comparabilité des groupes (contrôlée le 10/12)
| Critère | Test | Témoins |
|---|---|---|
| Ancienneté | toutes publiées le 22/11/2026 | toutes publiées le 22/11/2026 |
| Position moyenne avant (médiane) | 7,35 (7,7) | 7,31 (7,0) |
| Impressions avant, 12 jours (médiane par fiche) | 5 631 (412) | 3 251 (293) |
| Mots sur la page (médiane) | 323 | 307 |
| Type | fiches véhicules (voitures, SUV, motos) | fiches véhicules (voitures, SUV) |

Limite : Dubsta, Manchez et Tailgater S (836 à 1 583 impressions) n'ont pas d'équivalent chez les témoins (aucune autre fiche véhicule disponible ne dépasse 600 impressions). Le bilan compare donc aussi la **médiane des variations par fiche**, et le même calcul **sans ces trois fiches** (`seo_test_bilan.py --jours N`), et pas seulement les totaux.

## Vérification des sources (10/12)
Règle du 10/12 appliquée : une information n'est donnée sans réserve qu'avec deux sources indépendantes lues ; sinon la source est nommée et l'information marquée « indicatif » ou « à confirmer ». Les extraits de résultats de recherche ne sont pas utilisés comme preuve.
- Lues : GamesDB (9 fiches), games.gg (Thrillbillies, Lectro d'Emilio), Nerdschalk (Rooster's Rentals, Hellion de Moses), VGC (liste de Randy).
- Non lisibles depuis l'environnement : GTABase (403), Game8 (vérification anti-robot, non contournée), PC Gamer (texte de l'article absent). Les informations qui ne reposaient que sur elles ont été retirées ou laissées au conditionnel avec la source nommée (données déjà en ligne de data/randy.json).
- Confirmées par deux sources : Lectro d'Emilio (games.gg, GamesDB), Hellion de Moses à Port Gellhorn (Nerdschalk, GamesDB), location chez Rooster's Rentals (games.gg, Nerdschalk), Furia de Randy à Peacock Estates (VGC, GamesDB), Dubsta sur la liste de Randy (VGC, GTABase).
- Corrigé : la Manchez « sans emplacement dans les rues » (GamesDB la signale garée en plusieurs endroits) ; versions uniques de la Manchez (Pacific et MyWays selon GamesDB ; « Tropical » et « rose et bleu » retirées faute de source lisible).

## Ce qui change sur les fiches test
- Réponse rapide en tête : emplacement ou méthode, avec le nom de chaque source. Une information portée par une seule source, ou par deux sources qui ne concordent pas, est marquée « indicatif » ou « à confirmer ».
- Comparatif « Face aux autres modèles » : seul le conseil pratique est conservé (modèles proches plus faciles à trouver). Les rangs calculés sont retirés.
- Rien d'autre : titres, descriptions, H1, URL, canonicals, données structurées, favoris et carte restent identiques (contrôlé au build).

## Ce qui ne change pas
Les fiches témoins, et toutes les autres pages, pendant toute la durée du test (gel des modifications SEO en série, validé le 10/12).

## Protection des 20 fiches pendant le test
- La vérification quotidienne a pour consigne de ne jamais modifier les 20 fiches (sauf erreur avérée, signalée avant correction).
- `tools/seo_registre.py` signale tout changement sur ces 20 pages, y compris de texte visible (« ⚠️ Page du test SEO modifiée »), en plus des changements de titre, description, H1, canonical et robots.
- Aucune généralisation automatique : à la fin du test, le résultat est présenté au propriétaire, qui décide.

## Mesure
- Référence : `reference-2026-12-10.json` (performances avant modification, par fiche et par requête).
- J0 = date de mise en ligne. Pour chaque fiche, noter la date de réexploration (Search Console, inspection d'URL, « Dernière exploration »).
- Bilans à J+7, J+14 et J+28, comptés depuis la réexploration. Utiliser des fenêtres de même durée et écarter les 2 à 3 derniers jours, dont les données sont provisoires.
- Outil : `python3 tools/seo_test_bilan.py <export.xlsx> --jours N` (export Performances, onglet Pages ; le mode « Comparer » est accepté).
- Critère de réussite : un écart durable entre les deux groupes (position ou impressions par jour), constaté à J+14 et confirmé à J+28. On ne juge pas sur l'évolution d'un seul groupe, car la tendance générale du site touche les deux.
- Un retour arrière se décide seulement si les fiches test reculent nettement par rapport aux témoins.

## Retour arrière
Annuler le commit de fusion de la PR (`git revert -m 1 <commit>`). Une autre méthode : vider la liste `test` de `data/seo-test.json` (retire l'effet sur le comparatif) et restaurer `data/reponses-vehicules.json`. Version en ligne avant le test : commit `f52c3c5` de main.
