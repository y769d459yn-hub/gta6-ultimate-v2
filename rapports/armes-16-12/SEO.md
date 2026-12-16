# Rubrique Armes : plan SEO (préparé le 16/12, appliqué après le 24/12 sur accord)

Les hypothèses sont signalées comme telles. Aucun volume de recherche payant n'a été consulté (aucune dépense).

## Requêtes et intentions
| Requête | Intention | Page cible |
|---|---|---|
| armes GTA 6 / toutes les armes GTA 6 | liste complète | `armes/` (H1 figé « Armes de GTA 6 ») |
| meilleures armes GTA 6 | classement | `armes/` : tri par statistique + points forts des fiches |
| où trouver les armes GTA 6 | emplacements | fiches « Où trouver l'arme X ? » + boutons carte |
| prix des armes GTA 6 | prix | tri prix + prix sur chaque fiche |
| armes secrètes / rares GTA 6 | uniques | section `#uniques` (130 variantes) |
| comparatif armes GTA 6 | comparaison | `armes/#comparateur` + liens « Comparer avec » |
| « <nom> GTA 6 » (longue traîne) | arme précise | 81 fiches |

## Concurrents observés
gtabase.com/fr, gameblog.fr, gamingdeputy.com/france (une page par arme), dexerto.fr, expcarry, conquestcapped.

- Leur point fort : une page par arme. Leur point faible : peu d'emplacements sur une carte, pas de comparateur et pas de suivi.
- Hypothèse : la combinaison fiche, carte, comparateur et suivi est notre différenciation.

## Ce qui est en place sur la branche (#259)
- Titres uniques (≤ 59 caractères), de la forme « <Arme> GTA 6 : prix, stats et emplacements ». Le sujet varie selon les données réellement disponibles.
- Les meta descriptions sont uniques, avec un ALT descriptif sur chaque photo.
- URL `armes/<id>/` stables : aucune URL existante n'est modifiée.
- Fil d'Ariane, WebPage avec image principale, BreadcrumbList, ItemList et FAQPage.
- Canonical sur chaque fiche, `max-image-preview:large`, 82 URL dans le sitemap.
- Aucune page orpheline : chaque fiche est liée depuis la liste, la famille, les variantes et le comparateur.
- Maillage : boutiques, carte (`carte/?focus=`), 12 missions, armes de la même famille, guides liés.

## Après le 24/12 (accord du propriétaire requis)
1. Description de `armes/`, devenue inexacte (73 et 108 contre 99 et 130). Proposition : « Les 99 armes de GTA 6 : prix, stats, boutiques, 130 armes uniques sur la carte, comparateur et suivi des armes obtenues. » (148 caractères)
2. Titre de `armes/` : garder « Armes GTA 6 : liste complète, prix et boutiques ».
3. Ajouter des liens depuis les astuces « argent » et « débuter » vers `armes/` et vers 3 fiches populaires.

## Suivi Search Console (sans demande d'indexation en série)
- J+0 : sitemap renvoyé une seule fois après la fusion.
- J+7 : couverture des 81 fiches (indexées, explorées non indexées).
- J+14 et J+28 : requêtes contenant « arme », position et CTR de `armes/` comparés à la référence du 11/12 ; détection de cannibalisation entre `armes/` et les fiches.
- Si une fiche reste « explorée non indexée » à J+28 : diagnostic individuel, sans modification automatique.
