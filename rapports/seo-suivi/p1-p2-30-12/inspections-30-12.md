# Inspections Search Console du 30/12/2026, avec contrôles techniques

Inspections faites par le propriétaire le 30/12, après la mise en ligne de la PR #309 (main 5d4aa962). Les contrôles techniques ont été faits le même jour sur la production.

## Résultats des inspections
| URL | État Google | Exploration | Mots | Liens entrants (HTML) | Profondeur |
|---|---|---|---|---|---|
| /armes/ | Indexée | — | — | — | 1 |
| /armes/kalinga-50/ | **URL inconnue de Google** (aucun sitemap ni page d'origine détectés). Test en direct positif, indexable ; avertissements non critiques sur les métadonnées d'image. | jamais | 476 | 16 | 2 |
| /armes/m350/ | Indexée | — | 126 | 3 | 2 |
| /missions/ | Indexée | — | — | — | 1 |
| /missions/sunset/ | **Détectée via sitemap.xml, non indexée** | jamais | 358 | 15 | 2 |
| /missions/hidden-charges/ | Indexée | — | 513 | 5 | 2 |

## Contrôles techniques (faits constatés)
- **Sitemap de production** : un seul fichier, 833 URL, déclaré dans robots.txt. **Les 81 fiches armes indexables y figurent**, dont kalinga-50. Les deux fiches en noindex volontaire (wheee-disc, glr40) n'y figurent pas, ce qui est normal.
- **Liens HTML internes** : exploration complète depuis l'accueil.
  - Les 81 fiches armes sont atteintes par des liens `<a href>`, toutes à 2 clics de l'accueil.
  - kalinga-50 reçoit 16 liens dans le contenu principal : page armes/, autres fiches armes, mission « Safe Word ».
- **Balises** : canonical vers elle-même, aucune balise noindex (`max-image-preview:large`), réponse 200. C'est identique pour les fiches indexées et non indexées.
- **Métadonnées d'image** :
  - Le JSON-LD contient un `ImageObject` avec `contentUrl` et `creditText`, mais sans `creator`, `license`, `acquireLicensePage` ni `copyrightNotice`. Ce sont des champs facultatifs : leur absence déclenche les avertissements non critiques.
  - La M350, indexée, a exactement la même structure : ce n'est donc **pas un obstacle à l'indexation**.
  - Les images répondent 200 (webp, 12 à 13 Ko).
  - Ajouter une licence supposerait de connaître les droits des images GTABase : je ne recommande rien sans base fiable.
- **Anomalie technique** : les dates `lastmod` du sitemap sont figées.
  - 819 URL sur 833 portent 2026-12-04, y compris les fiches armes créées le 16/12 et les pages modifiées le 30/12.
  - Cause : en CI, une page nouvelle ou modifiée reçoit `site.majLe`, une date calculée qui plafonne au 04/12, et `data/lastmod.json` n'est jamais mis à jour dans le dépôt.
  - Effet possible (hypothèse) : le sitemap ne signale à Google ni les nouvelles pages ni les mises à jour.

## Fiches indexées contre fiches non indexées
- **Points communs** : même gabarit, même date de création (armes le 16/12, missions le 11/12), même `lastmod` dans le sitemap, mêmes balises. Toutes accessibles à 2 clics.
- **Le contenu et le maillage ne sont pas le facteur discriminant** : les fiches non indexées en ont même davantage (kalinga-50 : 476 mots et 16 liens, contre 126 mots et 3 liens pour la M350 indexée).
- **Hypothèse principale, non démontrée** : un retard de découverte et d'exploration côté Google, c'est-à-dire la priorité donnée à un domaine récent.
  - Pour kalinga-50, « aucun sitemap référent » laisse penser que Google n'a pas relu le sitemap depuis la création des fiches armes.
  - À vérifier : la date de « Dernière lecture » du sitemap dans Search Console (rapport Sitemaps).
- Aucun obstacle technique bloquant n'a été trouvé.

## Recommandations (en attente de l'accord du propriétaire)
1. **Corriger les dates `lastmod`** pour qu'elles reflètent la vraie date de création ou de modification. C'est une correction technique sans effet sur les titres, descriptions ou URL.
2. Dans Search Console, **renvoyer le sitemap une seule fois** (pas de demande d'indexation en série) et noter la date de dernière lecture.
3. Ne pas modifier les pages déjà positionnées. Ne rien faire sur les métadonnées d'image tant que les droits ne sont pas établis.

## Vérification à J+7 (06/01/2027)
- Réinspecter les deux URL non indexées : /armes/kalinga-50/ et /missions/sunset/.
- Relever la date de dernière lecture du sitemap.
- Mesurer le nombre de fiches armes avec impressions (3 au 30/12).

## Suite : correction lastmod publiée le 30/12 (PR #310, main 37a2ccd1)
- Sauvegarde complète faite avant la fusion : `sauvegarde-2026-12-30-1456`, sur main 5d4aa962.
- Publication réussie. Le contrôle « Application mobile » a été annulé avant toute compilation, conformément à la consigne « aucun nouveau build ». Code de l'appli inchangé : ab3df40f.
- Production contrôlée : 833 URL dans le sitemap, toutes en 200, indexables, avec un canonical correct.
- Les dates sont identiques à la reconstitution validée (0 écart) ; 2 pages n'ont pas de lastmod (operations-gangs, caches-argent) ; `/lastmod-etat.json` est en ligne.
- Nouvelles dates : armes du 16/12 au 30/12 ; missions au 28/12 (129) ou au 30/12 (10, dont sunset) ; garages et glitchs au 30/12.
- Le sitemap peut être renvoyé dans Search Console, une seule fois. Les suivis J+7, J+14 et J+28 mesurent séparément les effets de #309 et de #310.

## Renvoi du sitemap (propriétaire)
- Sitemap corrigé renvoyé avec succès dans Google Search Console le **30/12/2026 à 17 h 26**.
- Dernière lecture par Google avant le renvoi : le 30/12/2026, sans heure relevée. Elle a donc pu avoir lieu avant la publication de la correction (vers 15 h).
- Date de référence pour mesurer les effets de la correction du sitemap (#310) : **30/12/2026 17 h 26**.

## Lecture des effets (règle de suivi)
- **PR #309 (optimisations SEO, publiée le 30/12 vers 11 h 40)** : effets possibles sur le CTR, la position et les impressions des pages réécrites (Royal Ruby, Ridgway, Stanier '55, codes des coffres, astuces, carte, billets marqués, glitch du hot-dog, fiches du test SEO).
- **PR #310 (correction du sitemap, publiée vers 15 h, renvoyée à 17 h 26)** : effets possibles sur la découverte, l'exploration et l'indexation, surtout pour les pages que #309 n'a pas modifiées (fiches armes, missions hors les 10 qui ont reçu « Armes liées »).
- Les deux mises en ligne ont eu lieu le même jour. Une même page peut être concernée par les deux, par exemple /missions/sunset/ (bloc « Armes liées » et nouvelle date). Toute attribution reste une hypothèse tant qu'elle n'est pas étayée par des données par URL.
- Pas de conclusion avant J+7. Les variations de Search Console sur quelques jours ne sont pas significatives, à cause du délai d'exploration et des fluctuations normales.
- Aucune modification SEO supplémentaire jusqu'à nouvel ordre du propriétaire (30/12).
