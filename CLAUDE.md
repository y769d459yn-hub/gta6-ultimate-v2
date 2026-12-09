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
