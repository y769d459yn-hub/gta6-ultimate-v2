# Correction des dates lastmod du plan du site (30/12/2026)

Branche `claude/sitemap-lastmod`, sur la base de main 5d4aa962. Correction technique validée par le propriétaire le 30/12. Elle ne change aucune URL, aucun titre, aucune description, aucun H1, aucun canonical, ni le test SEO.

## Anomalie constatée
- En production, 819 des 833 URL du sitemap portaient `lastmod` 2026-12-04, y compris les 81 fiches armes créées le 16/12 et les pages modifiées le 30/12.
- Cause : en CI, toute page nouvelle ou modifiée recevait `site.majLe`, une date plafonnée au 04/12 par la dernière actualité.
- Le fichier de référence `data/lastmod.json` n'était jamais mis à jour : l'écriture était désactivée en CI, et les constructions locales étaient annulées avant chaque commit.

## Ce qui change
1. **Définition d'une modification significative** (`scripts/lastmod.mjs`) :
   - c'est un changement du texte visible du contenu principal (`<main>`), images comprises (texte alternatif) ;
   - ou un changement des **liens éditoriaux** du contenu principal (cible et texte), blocs « related » et « Pour aller plus loin » compris (ajout demandé le 30/12) ;
   - ou un changement des **données structurées** JSON-LD, comparées après normalisation (ajout demandé le 30/12) ;
   - ne comptent pas : le balisage seul (classes, icônes, mise en page), le menu et le fil d'Ariane, l'en-tête et le pied de page communs ;
   - l'empreinte est calculée sur le HTML réellement écrit dans `docs/`.
2. **Dates reconstituées depuis l'historique Git** (`tools/lastmod-reconstituer.mjs`) :
   - le site a été reconstruit pour chacun des 31 jours de l'historique de main (du 23/11 au 30/12) ;
   - la date d'une page est le dernier jour où son texte significatif a changé, ou le jour de sa première publication.
   - Résultat :
     - **798 dates établies par l'historique** ;
     - **33 dates établies par la date de modification du contenu de l'administration** (28/11), pour les pages dont le texte, les liens ou les données structurées viennent en partie de l'administration ;
     - **2 dates non établies, donc lastmod omis** : `dossiers/operations-gangs/` et `dossiers/caches-argent/`. Ces pages sont créées uniquement par l'administration, sans historique Git.
3. **Automatisation à chaque publication** (`.github/workflows/site.yml`) :
   - l'état des dates est publié avec le site (`/lastmod-etat.json`, exclu du paquet de l'appli) ;
   - à la publication suivante, il est relu en ligne avant la construction ;
   - une page inchangée garde sa date ; une page nouvelle ou modifiée (dépôt ou administration) prend la date du jour, heure de Paris ;
   - si l'état est illisible, la publication est reportée plutôt que de dater les pages artificiellement ; s'il est absent (404, première publication), le calcul repart de `data/lastmod.json`.
4. **Tests anti-régression** :
   - `scripts/test-lastmod.mjs` (27 vérifications, ajouté à `npm test`) et contrôle bloquant « Contrôler les dates du plan du site » dans la publication ;
   - `scripts/verifier.mjs` contrôle aussi la concordance entre sitemap, état et pages ;
   - le test vérifie aussi que les liens éditoriaux et le JSON-LD comptent, mais pas le fil d'Ariane ni la mise en forme ; il détecte une date figée sur une page modifiée (l'anomalie du 30/12), une date du jour artificielle sur une page inchangée, une date future et toute discordance.

## Résultat sur les 833 URL
| Rubrique | URL | Dates (nombre de pages) |
|---|---|---|
| accueil | 1 | 2026-12-30 (1) |
| armes | 82 | 2026-12-17 (46), 2026-12-16 (24), 2026-12-28 (7), 2026-12-23 (4), 2026-12-30 (1) |
| missions | 139 | 2026-12-28 (129), 2026-12-30 (10) |
| encyclopedie/garages | 22 | 2026-12-30 (22) |
| glitchs | 2 | 2026-12-30 (2) |
| vehicules | 362 | 2026-12-23 (190), 2026-12-17 (103), 2026-12-11 (36), 2026-12-30 (19), 2026-12-28 (5), 2026-12-16 (5), 2026-11-28 (4) |
| lieux | 66 | 2026-12-28 (46), 2026-12-23 (11), 2026-12-29 (7), 2026-12-07 (1), 2026-12-30 (1) |
| astuces | 67 | 2026-12-23 (41), 2026-12-30 (12), 2026-12-28 (7), 2026-11-29 (3), 2026-12-07 (2), 2026-12-06 (1), 2026-12-11 (1) |
| encyclopedie (hors garages) | 34 | 2026-12-23 (26), 2026-12-30 (5), 2026-12-28 (2), 2026-12-10 (1) |
| collection | 22 | 2026-12-23 (22) |
| dossiers | 18 | 2026-12-28 (8), 2026-12-30 (5), 2026-12-23 (2), omis (2), 2026-12-11 (1) |
| actualites | 12 | 2026-12-04 (7), 2026-12-30 (4), 2026-12-08 (1) |
| autres pages | 6 | 2026-12-30 (3), 2026-12-09 (1), 2026-12-06 (1), 2026-12-24 (1) |

- On passe de 9 dates distinctes à 17 dates distinctes. Aucune page n'est datée artificiellement du jour : les 85 pages datées du 30/12 ont réellement changé le 30/12 (fusions #304 à #309).
- Prendre en compte les liens et les données structurées change la date de 71 pages, toujours vers une date plus récente, jamais plus ancienne.
- Contrôles ponctuels :
  - les fiches armes sont datées du 16/12 (création) ou du 17/12 (refonte de la fiche technique) ;
  - 129 missions sont datées du 28/12 (retrait de la mention « Intitulé et solution issus de guides… ») ;
  - les 10 missions qui ont reçu le bloc « Armes liées à cette mission » sont datées du 30/12, dont /missions/sunset/ ;
  - les 21 fiches garages et la page garages sont datées du 30/12 (fiches créées par #305, illustrations par #304) ;
  - les deux glitchs publiés sont datés du 30/12.
- Le détail page par page, avant et après, est dans `dates-avant-apres.json`.

## Simulations de publications futures (CI)
1. Première publication (état en ligne absent) : 831 dates conservées, 2 omises, aucune page datée du jour.
2. Publication suivante avec une fiche arme modifiée dans le dépôt (kalinga-50) et une page modifiée dans l'administration (dossiers/codes-coffres) : **seules ces 2 pages** prennent la nouvelle date.
3. Publication suivante sans changement : toutes les dates restent stables, y compris les 2 nouvelles.

## Non-régression
- `npm test` : 850 pages, 0 erreur, 0 alerte ; test lastmod 27 sur 27 ; 831 dates contrôlées.
- app-bundle et app-verifier : 0 erreur. Le code de l'appli reste `ab3df40f…`, identique au build 175 (1.0.2) soumis à Apple. Le paquet distant ne contient pas `lastmod-etat.json`.
- Toutes les pages HTML sont **identiques octet par octet** à main 5d4aa962. Seuls changent `sitemap.xml` (dates), `lastmod-etat.json` (nouveau), et `publication.json` et `sw.js` (horodatage de construction, comme à chaque publication).
- seo-diff : 0 changement de titre, description, H1, canonical ou robots ; 0 texte modifié ; même ensemble d'URL.
- `tools/seo_registre.py` : sortie identique à celle de main.
  - Les alertes existantes viennent d'un relevé de référence (`etat-pages.json`) qui date du 11/12 et n'a pas été actualisé depuis. Elles ne sont pas liées à cette branche.

## Après publication (propriétaire)
- Renvoyer le sitemap une seule fois dans Search Console (rapport Sitemaps) et noter la date de dernière lecture.
- Mesures à J+7, J+14 et J+28 : date de dernière lecture du sitemap, état d'indexation de /armes/kalinga-50/ et /missions/sunset/, nombre de fiches armes avec impressions.
