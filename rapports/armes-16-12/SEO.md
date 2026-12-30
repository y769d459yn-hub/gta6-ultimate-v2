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

## Mise en ligne du 16/12 (#259, exception au gel accordée par le propriétaire)
- Sauvegarde complète faite avant la fusion. Tag `production-avant-259` → da0efe3. Fusion 9709411.
- Production :
  - 99 armes (92 confirmées, 7 à confirmer), 132 variantes ;
  - 83 fiches, dont 81 dans le sitemap ; glr40 et wheee-disc restent en noindex ;
  - 202 photos (72 armes, 130 variantes), toutes en 200 ; 264 repères de carte avec photo.
- Gel SEO : titre, H1 et description de `armes/` inchangés (description figée : « 73 armes… 108 armes uniques… »). 8 pages témoins identiques.
- Search Console (suivi proposé, sans demande d'indexation en série) :
  - J+3 : sitemap relu, nombre de pages `armes/` découvertes ;
  - J+7 et J+14 : couverture des 81 fiches (indexées, explorées non indexées), requêtes « arme(s) gta 6 » et noms d'armes, CTR de `armes/` ;
  - Google Images : impressions sur `photos/armes/`.
  - Après le 24/12 : appliquer la description validée (`apres_gel.appliquer`) sur accord.

## 16/12/2026 — #262 : méta-description de armes/
- Exception au gel accordée par le propriétaire : nouvelle description (92 armes confirmées, 132 variantes). Seul changement sur les 826 pages (comparaison complète du build). Titre, H1, canonical inchangés.
- Sauvegarde complète avant fusion (18:03 UTC, succès) ; tag production-avant-262 → 9709411 ; fusion 787cf37 ; en ligne vérifiée (sitemap 811 URL dont 82 armes).

## 19/12/2026 — suivi J+3
- Sitemap : 82 URL armes (armes/ + 81 fiches), toutes en 200 ; temps moyen 0,22 s (max 0,73 s) ; aucune 404/5xx.
- armes/ en ligne : titre, H1, canonical inchangés ; description de #262 (92 armes, 132 variantes) conforme à la page ; robots max-image-preview:large.
- Indexation : aucun export GSC fourni, pas d'inspection possible. Recherche web « armes GTA 6 liste complète prix boutiques » : gta6facile.fr absent des premiers résultats (GTABase, Gameblog, GamingDeputy, Dexerto) — indicatif seulement, Google Images non mesurable sans outil.
- Aucune modification SEO.

## 23/12/2026 : suivi J+7
- **Sitemap** : 811 URL, dont 82 pour les armes (armes/ et 81 fiches), sans changement depuis J+3.
- **Pages** :
  - les 82 répondent en 200, temps moyen 0,20 s (maximum 0,85 s), aucune 404 ni 5xx ;
  - canonical correct sur les 82, aucun noindex ;
  - 40 photos `photos/armes/` testées, toutes en 200.
- **armes/** : titre, H1, canonical, description (#262) et `max-image-preview:large` identiques à J+3.
- **Non mesuré** : indexation des 81 fiches, impressions, clics, Google Images. Aucun export Search Console n'est encore fourni ; les exports sont annoncés pour le 24/12.
- **Aucune modification SEO.**

## 30/12/2026 : suivi J+14
- **Sitemap** : 833 URL (811 à J+7 : nouvelles pages hors armes, dont garages et glitch), dont toujours 82 pour les armes.
- **Pages** : les 82 répondent en 200, temps moyen 0,25 s (maximum 0,70 s), aucune 404 ni 5xx ; canonical correct sur les 82, aucun noindex ; 40 photos `photos/armes/` testées, toutes en 200.
- **armes/** : titre, H1, canonical et `max-image-preview:large` identiques à J+7. Description passée de 92 à 98 armes (mise à jour 1.0.2, #304-#306, validée par le propriétaire), conforme à la page.
- **Non mesuré** : indexation des 81 fiches, requêtes « arme(s) gta 6 », impressions, CTR, cannibalisation, Google Images. Dernier export Search Console disponible : 10/12 ; aucun export J+7/J+14 fourni, comparaison avec J+3 et J+7 impossible sur ces points.
- **Aucune modification SEO.** Proposition : fournir un export Search Console (Performances filtrées sur `/armes/`, 28 jours, requêtes et pages ; Indexation des pages) pour le bilan J+28.
