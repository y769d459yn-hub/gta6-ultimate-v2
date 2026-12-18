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

## Gel SEO (décision du 10/12/2026, assouplie par le propriétaire le 11/12 lors de la mise en ligne de #224)
- Le gel porte principalement sur les **titres, descriptions, H1 et URL des pages existantes** : les préserver au maximum (figer via `data/seo-gel-vehicules.json` quand un changement de données les modifierait). Il ne bloque plus les améliorations utiles du contenu (nouvelles fiches, images, repères, données, textes du corps).
- Toujours autorisés : corrections d'erreurs avérées, mises à jour liées au jeu, corrections techniques. Toujours suspendus : changements de titres/descriptions/H1 en série, changements d'URL, regroupements et suppressions non indispensables.
- Images véhicules (priorité) : 1) image exacte GTA 6 ; 2) capture ou rendu existant ; 3) variante très proche ; 4) même véhicule d'un ancien GTA si très ressemblant ; cas 3-4 : mention « Visuel représentatif ». Jamais d'image IA.
- Repères de carte : publication autorisée depuis la mise en ligne de #224 (11/12) ; `rapports/carte/report-24-12/` reste la liste de travail.
- Aucune demande d'indexation automatisée en série ; aucune activation publicitaire sur le site.
- Fiches à peu de liens internes (25) et aux contenus proches (24) : aucune modification pendant le gel ; diagnostic et propositions individualisées pour le bilan du 24/12 (`rapports/seo-suivi/diagnostic-24-12/fiches-a-etudier.json`). URL paramétrées de la carte (`carte/?focus=…`) : étude seulement, sans toucher à leur fonctionnement, leurs canonicals ni robots.txt ; les liens profonds vers les repères restent fonctionnels.
- Test SEO en cours (data/seo-test.json) : ne jamais modifier le titre, la description, le H1 ni l'URL des 10 fiches test et des 10 fiches témoins, sauf erreur avérée (à signaler) ; leur contenu peut évoluer (repères, images) depuis le 11/12.
- Aucune modification SEO automatique, y compris en réponse à une fluctuation : proposer, puis attendre l'accord du propriétaire.
- Registre : `python3 tools/seo_registre.py` après chaque build. Tout changement de titre, description, H1, canonical, robots, redirection ou page retirée absent de `rapports/seo-suivi/registre/autorisations.json` est signalé, même sur une seule page ; au-delà de 10, violation du gel. Les 20 fiches du test (data/seo-test.json) sont signalées au moindre changement.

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
