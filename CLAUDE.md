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

## Fiabilité des informations (décision du propriétaire, 11/12/2026 — remplace les règles du 08/12 et du 10/12)
- **Une seule source reconnue, sérieuse et fiable suffit** quand elle apporte une preuve claire et précise.
- Validé : source officielle (Rockstar) ; source spécialisée reconnue et bien documentée (ex. GTA Wiki, GTABase quand la page contient des données du jeu : carte d'apparition, prix, valeur de revente) ; capture ou vidéo authentique du jeu qui démontre clairement l'information.
- Plusieurs sources concordantes : confirmation renforcée, non obligatoire. Deux sites qui recopient la même donnée ne comptent que pour une.
- « À confirmer » : source peu fiable, imprécise ou non documentée. Sources contradictoires : approfondir avant de valider. Fuite, rumeur ou spéculation : jamais confirmée automatiquement.
- Glitchs et astuces : la source doit correspondre à la version actuelle du jeu.
- Toutes les catégories : véhicules, emplacements, événements aléatoires, missions, collections, armes, garages et propriétés, secrets, activités, commerces, récompenses, prix, glitchs, carte.
- Pages publiques : pas de liens vers les sources des informations ; la traçabilité (source, date, preuve) reste dans les données internes (`data/*.json`). Les crédits d'images restent affichés.
- Revoir les informations non vérifiées uniquement faute d'une seconde source. Ne jamais présenter une information incertaine comme confirmée.

## Référencement (fin du gel SEO le 29/12/2026, décision du propriétaire)
- Objectif : TOP 3 Google France. Les optimisations SEO reprennent : titres, descriptions, H1 et maillage interne peuvent être améliorés **quand cela présente un réel intérêt** (pertinence, sujet réel de la page, données Search Console), page par page ou par petits lots justifiés ; pas de modification massive injustifiée.
- Préserver les URL déjà positionnées : aucun changement d'URL, regroupement ou suppression sans accord explicite. Corrections d'erreurs avérées, mises à jour liées au jeu et corrections techniques toujours autorisées.
- Toute optimisation se prépare sur une branche séparée et se présente au propriétaire avant fusion et mise en production ; aucune modification SEO automatique, y compris en réponse à une fluctuation.
- Test SEO (data/seo-test.json) : les 10 fiches test et les 10 fiches témoins (dont vapid-stanier-55) restent **temporairement préservées** (titre, description, H1, URL, contenu, et pas de nouveaux liens vers elles) pour ne pas fausser les résultats, jusqu'à décision du propriétaire.
- Pages courtes : n'ajouter que des faits sourcés, jamais de texte artificiel ; véhicules non confirmés : ne pas les mettre en avant avant confirmation.
- Aucune demande d'indexation automatisée en série ; aucune activation publicitaire sur le site.
- Repères de carte : publication autorisée ; liens profonds `carte/?focus=…` fonctionnels, sans toucher à leurs canonicals ni à robots.txt sans étude.
- Registre : `python3 tools/seo_registre.py` après chaque build ; chaque changement de titre, description, H1, canonical, robots, redirection ou page retirée doit figurer dans `rapports/seo-suivi/registre/autorisations.json` (accord du propriétaire). Audit technique : `python3 tools/audit_seo.py docs <sortie.json>`.
- Cohérence site ↔ application : tout contenu ou fonctionnalité partagé (données, fiches, images, mentions) est modifié des deux côtés et vérifié dans les deux (`npm test`, `app-bundle`, `app-verifier`).

## Illustrations IA (décision du propriétaire, 29/12/2026)
- Les véritables captures en jeu autorisées restent **toujours prioritaires** et remplacent automatiquement l'illustration (`data/photos-lieux.json`).
- À défaut, des illustrations IA **décoratives** sont autorisées si elles sont clairement identifiées (mention « Illustration IA – aspect du lieu non vérifié » ou équivalente), jamais présentées comme des captures du jeu, sans texte, logo, plaque ni personne, et sans reproduire de décor du jeu ; aucune information de jeu (prix, places, emplacement) ne se déduit d'une illustration ; jamais d'image IA dans les données structurées.
- Registre : `data/illustrations-garages.json` (fichier fourni, date, contrôle visuel, `valide`). Images véhicules : ordre de priorité inchangé (1) image exacte GTA 6 ; 2) capture ou rendu existant ; 3) variante très proche ; 4) même véhicule d'un ancien GTA si très ressemblant ; cas 3-4 : « Visuel représentatif »).

## Analyse SEO
- Distinguer toujours les faits constatés (chiffres, dates, contrôles) des hypothèses ; ne jamais présenter une cause de baisse comme établie sans preuve suffisante (la réévaluation algorithmique du site reste une hypothèse).
- Faits établis au 10/12 : aucune action manuelle, aucun problème de sécurité (Search Console) ; aucune cause technique trouvée par l'audit ; sitemap traité avec succès le 10/12. L'écart de 66 URL entre rapport du sitemap et rapport d'indexation n'est pas une erreur technique confirmée.
- L'absence de mise à jour Google annoncée ne prouve pas l'absence de changement d'algorithme.

## Glitchs (décision du propriétaire, 13/12/2026)
- Public uniquement : glitchs « fonctionnel » vérifiés sur la dernière version du jeu (une seule source fiable reconnue suffit si elle démontre clairement le fonctionnement ; des articles qui recopient la même rumeur comptent pour une).
- À vérifier, non confirmé, patché, faux : uniquement dans le registre interne `data/glitchs.json` (publie: false, historique conservé pour ne pas les réintégrer par erreur). Aucune rubrique publique des glitchs patchés ou faux.
- Le build n'affiche que les glitchs fonctionnels ; à chaque nouvelle version dans `data/versions-jeu.json`, un glitch établi sur une version plus ancienne disparaît automatiquement jusqu'à sa revérification. Revérifier ces méthodes lors du contrôle de 19 h 51.
- Ancienne URL : redirection (champ `redirige`) uniquement vers une méthode réellement équivalente, sinon page absente (404) et hors sitemap. Exception au gel SEO validée pour les glitchs obsolètes uniquement.
- Fiche publiée : étapes précises, commandes PS5/Xbox vérifiées, prérequis, gains réalistes, emplacements exacts et liens carte si utile, images HD authentiques si disponibles, version du jeu, date de vérification ; sources dans le registre interne. Ne rien inventer.

## Images de la carte et des fiches (décision du propriétaire, 17/12/2026, audit clos avec #270)
- Aucune image trompeuse : une photo n'est associée à un repère ou une fiche que si elle montre le bon véhicule ou objet, la bonne variante, la bonne livrée et, quand la description l'indique, la bonne couleur.
- Vérification visuelle obligatoire de chaque nouvelle association (variante, couleur, livrée) ; à défaut de photo fiable correspondante : pictogramme (`sans_photo_exacte` dans `data/photos-variantes.json`, avec le motif).
- Images manquantes : liste interne `rapports/carte/images-manquantes-17-12.json`, à traiter seulement après la réponse de Take-Two (aucune nouvelle capture d'origine Rockstar avant autorisation).
- Rapprochement : n'associer à un repère qu'une image déjà publiée sur le site et correspondant exactement à l'élément (même variante au même endroit, ou modèle standard quand le repère ne précise ni version, ni couleur, ni livrée) ; jamais de nouvelle capture externe avant l'accord écrit de Take-Two. Chaque repère sans image garde sa cause dans la liste interne (absence réelle, lieu sans photo, élément non identifié, rejet au contrôle visuel).
