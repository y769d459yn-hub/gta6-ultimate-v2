# Journal des modifications mises en ligne

Ce journal sert à mesurer l'effet des changements sur le référencement. Le détail page par page est dans `registre/registre.jsonl`.

| Date | PR | Changement | Titres / descriptions / H1 / URL |
|---|---|---|---|
| 11/12 | #224 | 48 nouvelles fiches, 31 visuels représentatifs, 17 statuts, 265 repères rattachés | S23 CS → CCS (titre, description, H1) ; compteurs de la page Véhicules. 25 fiches figées par `data/seo-gel-vehicules.json` |
| 11/12 | #217 | Traçabilité de la revérification de 6 véhicules coupés (données internes) | aucun |
| 11/12 | #225 | Bouton Facebook dans l'en-tête, encarts Instagram et Facebook dans le pied de page (toutes les pages, environ +2,3 Ko de HTML) | aucun |

Pages dont les métadonnées viennent de l'administration (différentes du code, à ne pas modifier sans accord du propriétaire) : astuces/caches-argent, astuces/operations-gangs, dossiers/codes-coffres, glitchs/argent-infini-grange-rouge.

## En attente de validation (PR brouillons du 11/12 soir)
- #226 (en ligne 11/12, fusion e0668ec) : suivi des clics Instagram/Facebook et boutons mobiles plus grands. Aucun changement SEO.
- #227 (en ligne 11/12, fusion a522b9d) : `vehicules/brute-rental-bus/` change de titre, de description et de H1 (« Declasse Rental Bus », correction d'erreur). URL inchangée.
- #228 (en ligne 11/12, fusion 9987786) : description de `vehicules/` (« 206 » → « 203 ont un emplacement »). Les titres et descriptions des fiches Youga, Caracara et Windsor sont figés.

### Contrôle après #226-#228 (11/12)
- 750/754 pages en ligne identiques au build ; 4 écarts = pages admin connues (non modifiées).
- Registre : seuls changements = autorisés (#227, #228) ; les 20 fiches test changent uniquement de texte (liens réseaux du menu), titres/descriptions/H1/URL intacts.
- Menu mobile : liens 57 px de haut, aucun débordement (320 à 1366 px), événements reseau/*-menu envoyés, 0 erreur JS.

### Lots du 11/12 (soir)
- #229 (fusion 930a715) : missions, personnages présents (110), 14 conditions de déblocage, trophée lié (7) ; fiches personnages « Autres missions avec … ». Aucun changement SEO.
- #230 (fusion 9c1e071) : coffres, 29 repères de carte alignés sur GTABase (Sunrise RV Park corrigé, prêteurs sur gages en code variable) ; astuce codes-coffres centrée sur GTA 6. Aucun changement SEO. Le dossier codes-coffres reste la version admin en ligne.
- #231 (fusion 0771ac4) : prix d'immatriculation et traceur pour Emerus Royal Ruby, Stanier '55 et Tulip '72. Aucun changement SEO.
- Contrôle en ligne : 750/754 pages identiques au build, les 4 écarts sont les pages admin connues.

### Lots du 11/12 (nuit)
- #232 (fusion du 11/12) : dossier codes-coffres, sections et FAQ du dépôt affichées (accord du propriétaire). Titre, description, H1 et URL de l'administration inchangés. Sauvegarde des 8 lignes admin : `rapports/admin-sauvegarde/contenu-admin-2026-12-11.json`. Priorité au dépôt par empreinte (`data/admin-priorite-depot.json`) : une modification future des sections ou de la FAQ depuis l'admin reprend la main ; le formulaire admin est pré-rempli avec la version en ligne.
- #233 : **exception SEO validée par le propriétaire** : H1 de `astuces/codes-coffres/` « Comment ouvrir un coffre-fort ? » → « Comment ouvrir un coffre-fort dans GTA 6 ? ». URL, canonical et balise title inchangés (title déjà « …dans GTA 6 : solution pas à pas »). Autorisation inscrite au registre.
- #234 : poids/rapports de 7 véhicules corrigés (données du jeu GTABase ; le relevé du 22/11 reprenait GTA V/Online). Aucun changement SEO.
- Registre : la référence `etat-pages.json` a été construite sans les données admin ; les alertes « non autorisé » sur astuces/caches-argent, astuces/operations-gangs, dossiers/codes-coffres (H1) et glitchs/argent-infini-grange-rouge correspondent aux valeurs admin en ligne depuis le 28/11 (fausses alertes, aucune modification). Relever la référence avec `data-admin/contenu.json`.
- #235 (fusion 0c4398d, en ligne 11/12) : poids et rapports non vérifiés pour GTA 6 masqués sur 217 fiches (accord du propriétaire). Valeurs conservées (data/catalogue.json, rapports/vehicules-tech-masquees-11-12.json). Descriptions SEO figées : la meta garde l'ancien poids jusqu'au bilan du 24/12 (à décider). Furia : transmission corrigée. Contrôle en ligne : 756/756 pages OK ; registre : 0 changement SEO.
- PR brouillons à valider : #236 (astuce Vitello Cyberlines, nouvelle page), #237 (cohérence des codes de coffres, Carter Mining variable, garde-fou du vérificateur).

## 11/12/2026 soir — mises en ligne autonomes autorisées par le propriétaire
- #236 (Vitello Cyberlines, page ajoutée astuces/vitello-cyberlines/) et #237 (cohérence des codes de coffres) : fusionnés après sauvegarde, CI verte, déploiement OK.
- #238 : recoupement Game8 des codes de coffres (contenu seulement).
- #239 : ligne « Fiche du jeu (sur 10) » sur 93 pages véhicule (98 entrées) — texte du corps uniquement ; 16 fiches du test SEO concernées (contenu autorisé, titre/description/H1/URL inchangés).
- #240 : image officielle du Blade Powerboats 500 ; description figée (IMG_AJOUTEE_GEL).
- Contrôle : 757/757 pages en ligne 200 ; registre : aucun changement de titre, description, H1, canonical, robots ; relevé enregistré.
- Liste pour le bilan du 24/12 : rapports/seo-suivi/diagnostic-24-12/metadonnees-a-revoir.json (66 descriptions citant un poids masqué, 1 « FWD », 27 titres/descriptions annonçant une photo sur un visuel représentatif).

## 12/12/2026 — #241 à #243 (mise en ligne autonome)
- #241 : 11 repères carte (Open GTA 6 Map 89fd9f2). Gel SEO : nombres d'emplacements figés dans titre/description de collection/, caisse-jaune, conteneur-scoop, paquet-cache (data/seo-gel-collections.json).
- #242 : Mojito Tempesta, Lagoon Schafter, barres du jeu (107 véhicules). Gel : titre/description de vehicules/benefactor-schafter figés (seo-gel-vehicules.json), nombre « 203 ont un emplacement » figé sur vehicules/.
- #243 : note Montres de luxe.
- Registre : 0 changement de titre, description, H1, canonical, robots ; relevé enregistré.
- Pour le 24/12 : « Benefactor Schafter » s'appelle « Schafter S » selon GTA Wiki (titre/H1).

## 12/12 (suite)
- #244 billets marqués, #245 Mojito Akio, #246 7 images HD : sauvegarde, CI vert, déploiement OK, 757 pages en ligne OK, réseaux OK (iPhone/Android).
- Registre : 4 fiches test (Mesa, Manchez, Comet '88, Rebla GTS) modifiées uniquement dans le texte (crédit image) ; titres, descriptions, H1, URL inchangés. Relevé enregistré.
- Applis synchronisées (81a1dac, 121,4 Mo).
- 12/12 : PR #247 Blue Drake Penumbra reliée à Port Gellhorn (o-vehicle-spawn-124) au lieu de l'Ambrosia Raceway (o-standout-vehicle-172 conservé, description expliquant l'écart). Accord du propriétaire. Sauvegarde, CI vert, déploiement OK, 757 pages OK, registre : 0 changement SEO. Applis synchronisées.

## 13/12/2026 — #248 (accord du propriétaire)
- #248 : 68 repères Open GTA 6 Map ba217ce (8 107 → 8 175), 65 traductions, 17 renommages amont écartés, 13 retraits amont conservés. Gel : nombres figés pour magazine-ou-bd (160), scan-waink (131), tenue-a-recuperer (41).
- Sauvegarde 2026-12-13-1240, CI vert, déploiement OK, carte en ligne 8 175, titre figé vérifié, réseaux OK (iPhone/Android).
- Registre : 1 changement (mots, collection/tenue-a-recuperer) ; 0 titre, description, H1. L'alerte du 12/12 venait de la référence périmée de main (relevé à jour sur la branche de suivi).
- Applis synchronisées : claude/appli-images-1280 (4913b11), claude/app-publication (92a5d34) ; bundle 758 pages, 121,4 Mo, vérificateur 0 erreur.

## 13/12/2026 — #249 glitchs (accord du propriétaire, exception au gel pour les glitchs obsolètes)
- Politique : seuls les glitchs fonctionnels sur la dernière version (01.003.001) sont publics ; les autres restent dans data/glitchs.json (registre interne).
- Public : glitchs/double-transfert-sac/. Redirection : glitchs/duplication-sacs-butin/ → double-transfert-sac (meta refresh 0, canonique, noindex). Retirés (404, hors sitemap) : 9 fiches (grange rouge, focus, Police Bison, Randy sans traceur, reset commerces, reset planques, sacs illimités, sacs du coffre, Truffade Thrax).
- Sauvegarde 2026-12-13-1447, CI vert, déploiement OK. En ligne : 745 pages, 730 dans le sitemap, 8 175 repères ; redirection et 404 vérifiés ; réseaux OK.
- Registre : 20 changements, tous autorisés (autorisations.json, #249) ; titre, description et H1 de glitchs/ inchangés.
- Applis synchronisées : claude/appli-images-1280 (b3fbd7c), claude/app-publication (0eb0637) ; 750 pages, 120,8 Mo, 0 erreur.

## 13/12/2026 — #250 Glitchs : contrôles après #249 (fusion 28948e7, sauvegarde 2026-12-13-1619)
- glitchs/ : état vide professionnel « Méthodes en cours de revérification » si aucun glitch fonctionnel (titre, description, H1 inchangés).
- glitchs/duplication-sacs-butin/ : `noindex` retiré de la page de redirection (refresh 0 + canonical + JS), cohérent avec les redirections de l'encyclopédie (autorisation #249).
- astuces/distributeurs/ : corps corrigé (pick-up 4x4 à treuil ou dépanneuse ; source GAMES.GG du 9/12) ; meta description figée par `descGel` (gel SEO) — correction de la description proposée au propriétaire pour le 24/12.
- Applis : pages retirées redirigées vers leur rubrique (natif.js), admin-donnees.json exclu ; favoris de glitchs retirés signalés.
- Contrôles : npm test 745 pages 0 erreur ; registre sans changement non autorisé ; CI verte ; en ligne 200 et 0 erreur JS sur ordinateur, iPhone 15, Pixel 7 ; sitemap 730.

## 13/12/2026 — #252 Astuces (fusion 3eb9c28, sauvegarde 2026-12-13-1637)
- astuces/distributeurs/ : meta description corrigée (exception au gel validée par le propriétaire, autorisations.json) : « Découvre comment braquer les distributeurs dans GTA 6 avec un pick-up 4x4 équipé d’un treuil ou une dépanneuse, et récupérer ton butin. » (135 caractères). Prix du treuil vérifié (1 615 $, Canis '82 Crawler).
- astuces/augmenter-stats/ : étape Focus via Market Range. astuces/liste-randy/ : partenaire au volant contre le traceur avancé. Titres, H1 et URL inchangés.
- Contrôles : npm test 0 erreur ; registre 1 changement autorisé ; CI verte ; en ligne 200, 0 erreur JS (ordinateur, iPhone 15, Pixel 7) ; sitemap 730.
- PR #251 (brouillon, applis) : app-mobile mise au niveau de la branche de publication, garde-fou images 1280 px, protocole de test sur appareils. En attente d'accord.

## 16/12/2026 — Fusion #251 (claude/app-publication → app-mobile)
- Accord du propriétaire (16/12). Sauvegarde complète sauvegarde-2026-12-16-0637 avant fusion ; tests de #251 verts sur le même commit (ae58e37).
- Fusion c4cbf9e. app-mobile = claude/app-publication, 0 commit de retard sur main.
- CI « Application mobile » sur app-mobile (run 49736633920) : contenu, site intact, iOS simulateur, APK Android verts ; émulateur Android bloqué au démarrage (2 fois, incident de la machine GitHub), relancé une fois → vert.
- Site non modifié (fusion hors main) : pages et paquet distant de l'appli en 200. Aucune publication sur les stores, aucune dépense. #253 en brouillon.

## 16/12/2026 — #262 : méta-description de armes/
- Exception au gel accordée par le propriétaire : nouvelle description (92 armes confirmées, 132 variantes). Seul changement sur les 826 pages (comparaison complète du build). Titre, H1, canonical inchangés.
- Sauvegarde complète avant fusion (18:03 UTC, succès) ; tag production-avant-262 → 9709411 ; fusion 787cf37 ; en ligne vérifiée (sitemap 811 URL dont 82 armes).

## 16/12/2026 — #263 : miniatures photo sur les repères d'armes (carte)
- Aucun changement SEO (titres, descriptions, H1, canonical, robots identiques sur les 826 pages). Sauvegarde complète 18:51 UTC ; fusion 908dae5 ; contrôlé en ligne (ordinateur, iPhone). #260 synchronisée (bundle 135,9 Mo, app-verifier 0 erreur).

## 16/12/2026 — #264 : miniatures photo sur les repères de véhicules
- 334 repères de véhicules (bon modèle et bonne version seulement) ; armes et véhicules passent à des miniatures 192 x 108 (src/carte-mini, 302 fichiers, 807 Ko, tirées des photos existantes).
- Aucun changement SEO ni sitemap. Sauvegarde complète 19:21 UTC ; fusion 1e25e72 ; 302 miniatures en 200 ; contrôlé en ligne (ordinateur, iPhone). #260 synchronisée (136,8 Mo, app-verifier 0 erreur).
- Perf avant/après (armes + véhicules, CPU x4 mobiles) : premier affichage et images/s identiques ; données -45 % ; mémoire images décodées /2 à /4,5.

## 16/12/2026 — #265 photos véhicules GTABase (fusion 9e05226)
- 22 photos remplacées après comparaison individuelle des 241 (dont Lapwing Mallard, Brute Taco Van : fin du visuel représentatif GTA V ; photo ajoutée : Rugger Hemming, Rugger Fortune, Declasse Bobcat 500 '55). 219 conservées.
- Gel : titres, descriptions, H1, URL, canonical identiques (826 pages) ; 5 descriptions figées dans seo-gel-vehicules.json. Sitemap 811 inchangé.
- Droits : accord déclaré par le propriétaire, justificatif à archiver ; 27 photos à confirmer auprès de GTABase (data/photos-gtabase-vehicules.json).

## 17/12/2026 — #266 photos exactes des variantes (fusion 0ae3226)
- Contenu uniquement : photos des repères et vignettes dans les fiches. Titres, descriptions, H1, URL identiques (826 pages) ; description de kellison-j4 figée (photo erronée retirée).

## 17/12/2026 — #280 carte Performances des armes (fusion e173fdc)
- Contenu uniquement : carte Performances (chargeur, 4 barres, note globale) sur 51 fiches armes et dans les variantes ; données data/armes-perf.json (148/231 avec barres).
- Gel : titres, descriptions, H1, URL identiques (826 pages) ; titre et description de armes/hind figés (seo-gel-armes.json) après masquage de ses barres contradictoires. Registre 158, inchangé. Sitemap 811, tout en 200.

## 17/12/2026 (nuit) — #281, #282, #283 performances lot 2
- #281 (b0c2313) : armes 166/231 avec barres, chargeurs 166 ; 8 armes masquées (contradictions) ; métadonnées de 11 fiches armes figées (seo-gel-armes.json).
- #282 (2f0392e) : 3 véhicules ajoutés (deux sources concordantes).
- #283 (47a4afe) : sous-titre de la carte sans barres.
- Gel : titres, descriptions, H1, URL identiques (826 pages) ; registre 159 (+1 « mots », corps de page).

## 19/12/2026 — Logo GF définitif sur le site (accord explicite du propriétaire pour la fusion)
- En-tête et pied de page : logo GF (calque transparent fourni, 44 × 34 px) à la place du palmier ; texte « GTA 6 Facile » inchangé.
- Favicons : favicon.ico (16, 32, 48 px) à la racine, favicon.svg (logo GF 96 px) ; icône Apple 180 px ; PWA 192, 512 et maskable 512 (marge de sécurité) ; image de partage og.png (même texte, logo GF à la place du soleil) ; logo de l'organisation (données structurées) : assets/icon-512.png.
- Contrôle SEO (build de main contre build de la branche, 832 pages) : titres, descriptions, H1, canonicals, robots, og:image, texte et plan du site identiques.
