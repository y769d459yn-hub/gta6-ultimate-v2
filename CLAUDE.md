# GTA6Facile.fr — règles permanentes

## Économie de tokens (décision du propriétaire, 09/12/2026)
Principe : minimum de tokens, maximum d'efficacité, aucune perte de qualité.

- **Contexte** : lire uniquement les fichiers nécessaires ; recherches ciblées (grep) plutôt qu'analyse complète du dépôt ; réutiliser les informations déjà vérifiées et encore valides ; ne pas relire plusieurs fois un même fichier.
- **Actions** : modifications ciblées (pas de réécriture complète d'un fichier) ; regrouper les commandes ; éviter les appels, recherches et vérifications redondants ; scripts pour les opérations répétitives ; réutiliser caches et résultats encore valides.
- **Recherches Internet** : précises, sources pertinentes uniquement ; s'arrêter dès que le niveau de fiabilité demandé est atteint ; ne pas rechercher à nouveau une information confirmée sauf besoin d'actualisation.
- **Vérifications quotidiennes** : analyse différentielle depuis la dernière vérification (état synthétique dans `rapports/suivi-quotidien/etat.json`) ; se concentrer sur nouveautés, anomalies et manques ; pas d'audit complet quand rien n'a changé ; compte rendu très court s'il n'y a rien de nouveau.
- **Communication** : réponses courtes et directement exploitables ; pas d'introduction, pas d'étapes intermédiaires, ne pas répéter les instructions ; uniquement modifications, résultats, anomalies et décisions à valider.
- **Méthode** : la méthode fiable la moins coûteuse ; modèle moins coûteux pour les tâches simples quand c'est possible ; analyses approfondies réservées aux tâches complexes ou à risque ; pas d'agent supplémentaire sans nécessité réelle.
- **Non négociable** : l'économie de tokens ne compromet jamais la qualité du site et des applications, la fiabilité des informations et des sources, la sécurité et les sauvegardes, le SEO, les tests indispensables (`npm test`, `app-bundle` + `app-verifier`), l'expérience utilisateur ni les règles de validation avant fusion et publication (rien n'est fusionné ni publié sans l'accord du propriétaire).

## Fiabilité des informations (décision du propriétaire, 11/12/2026 — remplace la règle du 10/12)
- **Une source fiable et reconnue suffit** pour valider une information (GTABase, GTA Wiki, Game8, sites officiels Rockstar, médias reconnus…) ; deux sources indépendantes, c'est mieux mais pas obligatoire.
- Ne pas laisser « à confirmer » une information uniquement faute de deuxième source. En cas de contradiction entre sources : approfondir, puis retenir la mieux étayée et signaler l'écart.
- S'applique aux véhicules (emplacements, prix, caractéristiques, conditions d'obtention) et à toutes les catégories.
- Une source isolée peu connue ou purement communautaire non vérifiable reste « indicatif ».
- Deux sites qui recopient la même information ne sont pas deux sources indépendantes ; ne jamais inventer.
- Images véhicules : 1) image authentique du modèle exact dans GTA 6 ; 2) capture ou rendu existant ; 3) variante visuellement très proche ; 4) même véhicule dans un ancien GTA si la ressemblance est très forte. Cas 3 et 4 : mention discrète « Visuel représentatif ». Jamais d'image IA.

## Gel des modifications SEO en série (décision du 10/12/2026, au moins jusqu'au bilan du 24/12)
- Suspendus : changements de titres et descriptions en série, modifications générales des modèles de fiches, ajouts automatiques de texte, création de pages en série, regroupements et suppressions non indispensables.
- Autorisés : corrections d'erreurs avérées, mises à jour indispensables liées au jeu (versions, statuts, données de carte), corrections techniques critiques.
- Nouveaux repères de carte reportés au bilan du 24/12 (option C du 10/12) : aucun import publié ; vérification seulement dans `rapports/carte/report-24-12/` ; correction factuelle urgente possible après validation séparée.
- Aucune demande d'indexation automatisée en série ; aucune activation publicitaire sur le site.
- Fiches à peu de liens internes (25) et aux contenus proches (24) : aucune modification pendant le gel ; diagnostic et propositions individualisées pour le bilan du 24/12 (`rapports/seo-suivi/diagnostic-24-12/fiches-a-etudier.json`). URL paramétrées de la carte (`carte/?focus=…`) : étude seulement, sans toucher à leur fonctionnement, leurs canonicals ni robots.txt ; les liens profonds vers les repères restent fonctionnels.
- Test SEO en cours (data/seo-test.json) : ne jamais modifier les 10 fiches test ni les 10 fiches témoins pendant le test, sauf erreur avérée (à signaler).
- Aucune modification SEO automatique, y compris en réponse à une fluctuation : proposer, puis attendre l'accord du propriétaire.
- Registre : `python3 tools/seo_registre.py` après chaque build. Tout changement de titre, description, H1, canonical, robots, redirection ou page retirée absent de `rapports/seo-suivi/registre/autorisations.json` est signalé, même sur une seule page ; au-delà de 10, violation du gel. Les 20 fiches du test (data/seo-test.json) sont signalées au moindre changement.

## Analyse SEO
- Distinguer toujours les faits constatés (chiffres, dates, contrôles) des hypothèses ; ne jamais présenter une cause de baisse comme établie sans preuve suffisante (la réévaluation algorithmique du site reste une hypothèse).
- Faits établis au 10/12 : aucune action manuelle, aucun problème de sécurité (Search Console) ; aucune cause technique trouvée par l'audit ; sitemap traité avec succès le 10/12. L'écart de 66 URL entre rapport du sitemap et rapport d'indexation n'est pas une erreur technique confirmée.
- L'absence de mise à jour Google annoncée ne prouve pas l'absence de changement d'algorithme.
