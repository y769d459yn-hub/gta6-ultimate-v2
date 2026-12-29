# Reprise du mercredi 16/12/2026

## Règles permanentes du 29/12/2026 (décision du propriétaire, prioritaires sur tout texte plus ancien de ce fichier)
- **Fin du gel SEO** : optimisation continue du référencement (objectif TOP 3 Google France) ; titres, descriptions, H1 et maillage améliorés quand cela présente un réel intérêt, par petits lots justifiés, préparés sur une branche séparée et présentés au propriétaire avant fusion ; URL déjà positionnées préservées ; registre `rapports/seo-suivi/registre/autorisations.json` toujours tenu ; les 20 pages du test SEO (data/seo-test.json) restent temporairement préservées.
- **Illustrations IA décoratives autorisées** si clairement identifiées (« Illustration IA – aspect du lieu non vérifié » ou équivalent), jamais présentées comme des captures du jeu, jamais dans les données structurées ; aucune information de jeu déduite d'une illustration.
- **Priorité aux captures authentiques dont l'utilisation est autorisée** : elles remplacent automatiquement l'illustration (data/photos-lieux.json) ; images véhicules : ordre de priorité de CLAUDE.md inchangé.
- **Synchronisation systématique site ↔ application** des contenus et fonctionnalités compatibles (mêmes données, mêmes mentions ; contrôle `npm test`, `app-bundle --images-1280`, `app-verifier`).
- **Conservation intégrale des données utilisateurs** : favoris, progression, repères trouvés, garages possédés, collections, XP, badges et restauration jamais perdus ni réinitialisés par une mise à jour.
- Les mentions « gel SEO » et « jamais d'image IA » plus bas sont historiques et remplacées par ces règles.

## Consignes jusqu'au 16/12 (propriétaire, 13/12)
- Quota : surveillance technique légère seulement ; pas de gros travaux ni de recherches approfondies ; pas de nouvel audit.
- #251 et #253 restent en brouillon. Aucune fusion sans autorisation. Pas de migration Supabase. Pas de TestFlight. Aucune dépense.
- Rapports limités aux anomalies importantes. Gel SEO terminé le 29/12 (voir règles permanentes).

## État au 13/12 17 h 30
- **Site** : main = #252 en ligne (fusion 3eb9c28, sauvegarde 2026-12-13-1637). 745 pages, 0 erreur, registre SEO à 0 changement.
- **Branches de l'appli** :
  - `claude/app-publication` : 0 commit de retard sur main ; référence de travail.
  - `app-mobile` : 91 commits de retard (attend #251).
  - `claude/appli-images-1280` : à jour, superflue.
- **#251** (app-publication → app-mobile) : brouillon. Analyse complète dans `rapports/appli/analyse-251-13-12.md`.
- **Compilation CI du 13/12** (run 49138449400) : tous les jobs sont verts.
  - APK Android : 83 Mo.
  - iOS : compilé pour le simulateur ; artefact ios-captures vide (0 Mo), à vérifier.
- **Mesures émulées** (pas sur appareil) : 0 image cassée hors connexion, carte à 60 images par seconde, 10 Mo de mémoire.
- **#253** (sécurité, données internes dans Supabase) : brouillon, CI verte, 32 tests d'accès réussis en base locale. Procédure dans `supabase/INTERNE-MIGRATION.md`. Rien n'a été exécuté dans Supabase.
- **Monétisation** : AdMob test, Premium 2,99 €, restauration et consentement conservés sur la branche `claude/sauvegarde-monetisation-12-12` (ne jamais la supprimer).
- **19 h 51** : mode léger jusqu'au 16/12 ; contrôle de synchronisation des branches de l'appli ajouté.

## Décisions validées
- Applis : images embarquées 1280 px (WebP q82) ; images HD depuis le site ; garde-fou des builds stores.
- Version 1.0.0 sans publicité ni achat ; monétisation à réactiver plus tard, seulement avec accord.
- Sécurité : option B (Supabase, sans coût), uniquement en brouillon.
- Une seule source fiable suffit ; glitchs publics uniquement s'ils sont « fonctionnels » sur la dernière version.
- Corrections mineures fiables publiables en autonomie (PR séparée, sauvegarde, tests, CI, journal) — suspendu jusqu'au 16/12 sauf anomalie grave.

## Décisions en attente du propriétaire
1. Valider #253, puis exécuter `interne.sql`, créer les 2 jetons et ajouter le secret GitHub `INTERNE_JETON`.
2. Historique Git : l'accepter (recommandé), le réécrire, ou rendre le dépôt privé (payant).
3. Valider et fusionner #251 (app-mobile à niveau).
4. Autoriser une compilation TestFlight (testeurs internes seulement).

## Prochaines étapes (mercredi, par priorité)
1. **Applis** : fusionner main dans `claude/app-publication` si besoin → `app-bundle --images-1280` → `app-verifier`. Vérifier l'artefact ios-captures vide. Après accord : fusionner #251, puis TestFlight. Tests sur appareils physiques selon `app/PROTOCOLE-TESTS-MISES-A-JOUR.md`.
2. **Supabase** (après accord) : étapes 1 à 5 de `INTERNE-MIGRATION.md`, puis une PR de bascule (`git rm --cached` des rapports texte et de `data/glitchs.json`, `.gitignore`, `INTERNE_OBLIGATOIRE=1`). Mettre à jour la routine de 19 h 51 pour qu'elle utilise `scripts/interne.mjs`.
3. **Recherches** (légères) :
   - prix du treuil pour les autres pick-up ;
   - Police Bison (piste AlcastHQ non lue) ;
   - variante du glitch « à couvert » (Vice, non lue).
   - Sites illisibles ici : egamers.io, vice.com, comicbook.com, gamespot, altchar.

## Contrôle de 19 h 51
- Jusqu'au 16/12 : mode économie (surveillance légère, réponse « RAS » ou anomalies seulement).
- Mercredi : remettre la consigne complète de la tâche planifiée (version du 13/12 17 h 12 : points 1 à 10, dont 9 a « synchronisation des branches » et 10 « sécurité #253 »), recopiée intégralement ci-dessous.

## Consigne complète du contrôle de 19 h 51 (version du 13/12 17 h 12, à restaurer mercredi telle quelle)
Restauration : update_trigger trig_01DhAEHSMLD8kQngonJM6dH2, champ prompt = texte entre les lignes ``` ci-dessous.

```
Vérification quotidienne de 19 h 51 demandée par le propriétaire (« Vérifier chaque jour automatiquement »).

Instructions complètes et à jour : rapports/suivi-quotidien/instructions-v2.md, sections « Ajouts du 11/12 » comprises, sur la branche claude/tender-newton-uo1pb8.
- Prépare la branche : git checkout claude/tender-newton-uo1pb8 ; git pull ; puis git fetch origin main et merge.
- Lis ce fichier et applique-le intégralement, ainsi que CLAUDE.md : économie de tokens ; fiabilité (une seule source reconnue et spécifique à GTA 6, avec une preuve claire, suffit) ; référencement : fin du gel SEO le 29/12, optimisation continue selon CLAUDE.md (URL positionnées préservées, test SEO préservé, accord du propriétaire avant fusion) ; politique des glitchs du 13/12.
- Commence par rapports/suivi-quotidien/etat.json (analyse différentielle) et rapports/suivi-quotidien/registre-recherches.json : ne refais aucune recherche déjà listée sans élément nouveau ; ajoute chaque recherche faite (date, sujet, sources, résultat, condition pour la refaire) et chaque site bloqué.
- Si un chantier est bloqué (source inaccessible, preuve insuffisante), note-le dans le registre et passe au chantier suivant.

Contrôles quotidiens :
1. Réseaux : les 6 liens Instagram et Facebook (en-tête, menu mobile, pied de page) visibles, cliquables et suivis (data-evt reseau/*, LG_EVT) sur ordinateur, iPhone et Android (Playwright, appareils iPhone 15 et Pixel 7) ; mêmes liens dans les applis (app/www). Clics GoatCounter (reseau/*) si accessibles. Idées de publications : rapports/reseaux/idees-publications-11-12.md (ne jamais publier).
2. Indexation : ne rien modifier sans problème concret identifié. Attendre le prochain export Search Console du propriétaire, puis comparer avec rapports/seo-suivi/gsc/2026-12-10-detectees-non-indexees.json (191 pages, dont 7 lieux volontairement en noindex et hors sitemap) et rapports/seo-suivi/indexation-11-12.json (13 pages). Séparer nouvelles indexations, nouvelles exclusions et pages en attente. Jamais de demande d'indexation automatique. Métadonnées pouvant contenir des informations inexactes : rapports/seo-suivi/diagnostic-24-12/metadonnees-a-revoir.json (pour le bilan du 24/12, ne rien modifier avant accord ; Schafter S : changement de titre/H1 réservé au 24/12). La meta description de astuces/distributeurs a été corrigée le 13/12 (exception validée, #252).
3. Coffres-forts : rapports/coffres/coffres-11-12.json. Toujours distinguer codes fixes, variables, non confirmés et à source unique. Contradictions à ne jamais présenter comme sûres : Kingpin Bowling (0300/0330), Palmer Fishing Warehouse (1886/1887) ; Carter Mining = code variable. Le vérificateur signale un code contradictoire cité seul : en production c'est un avertissement dans « Publier le site », à vérifier chaque jour, ainsi que tout avertissement « administration : … modifié depuis la sauvegarde ». Chercher les coffres et codes manquants dans toutes les régions ; cohérence dossier, astuces, fiches lieux, opérations de gangs et carte.
4. Véhicules (362 fiches) : poids et rapports masqués depuis #235 sauf ceux de data/catalogue-correctifs.json ; les réafficher en ajoutant au fichier chaque valeur confirmée par une source GTA 6 reconnue, sans jamais supprimer les anciennes valeurs. Barres de la fiche du jeu : data/vehicules-stats-jeu.json (107 véhicules) ; compléter les non appariés listés dans le registre. 5e barre « solidité » : aucune source accessible au 12/12 (Dexerto, MetaForge, TheGamesWiki bloqués ; RankedBoost ne la donne pas) : ne l'afficher qu'avec une source fiable. Mojito Tempesta et Lagoon Schafter : prix, revente, traceur, cloneur de clés, nitro = pistes du propriétaire à confirmer, jamais publiées sans source fiable. Vérifier aussi transmission, places, prix, immatriculation, traceur, verrouillage, obtention, emplacements, variantes. Prix du treuil : seul 1 615 $ (Canis '82 Crawler, One-Eyed Willie's, NiaDB) est vérifié ; chercher les prix exacts sur les autres pick-up compatibles (NiaDB/meowdb n'affiche pas d'options d'atelier sur les fiches véhicules au 13/12 ; egamers.io, vice.com, comicbook.com illisibles), ne publier que des prix vérifiés et préciser s'ils varient selon le modèle. Respecter les restrictions d'accès (GTABase 403 : ne pas contourner).
5. Images : fiches sans image (4) et visuels représentatifs. Priorité : image exacte GTA 6 de bonne qualité (rendus « FrontQuarter » GTAVI de GTA Wiki, captures officielles Rockstar), sinon garder le rendu actuel. Pas d'image IA pour les véhicules ; illustrations IA décoratives identifiées autorisées ailleurs (garages) ; crédits et filigranes conservés. Rendu avec livrée publicitaire (ex. Crawler '82) : écarter. Si l'ajout change la meta description, l'ajouter à IMG_AJOUTEE_GEL.
6. Autres rubriques : billets marqués (corrigés le 12/12, #244), conteneurs Scoop, maisons abandonnées et butins, montres et objets de valeur, véhicules gratuits et rares, garages secrets, armes et collections (comparer à Game8), missions et captures, secrets, easter eggs. Liens entre guides, fiches et carte ; aucun doublon ; « à vérifier » si preuve insuffisante.
6 bis. Glitchs (politique du propriétaire du 13/12, voir CLAUDE.md) : seuls les glitchs « fonctionnel » sur la dernière version du jeu sont publics ; à vérifier, non confirmés, patchés et faux restent uniquement dans data/glitchs.json (registre interne). Chaque jour :
  a) Mises à jour Rockstar : vérifier si une nouvelle version du jeu est sortie (notes Rockstar, médias spécialisés) ; si oui, l'ajouter à data/versions-jeu.json (les glitchs établis sur une version plus ancienne disparaissent alors automatiquement ; la page Glitchs affiche alors « Méthodes en cours de revérification ») et revérifier chaque glitch public avant de le republier comme fonctionnel.
  b) Preuves des glitchs actifs (aujourd'hui double-transfert-sac) et des astuces : vérifier que chaque preuve citée existe toujours et dit bien ce qui est publié, et qu'aucun signalement de correctif n'est apparu ; poursuivre la recherche de preuves originales consultables, de captures HD authentiques et de vidéos de démonstration intégrables légalement (intégration officielle YouTube permise par l'auteur ; jamais de copie ni de retrait de filigrane), pour les glitchs comme pour les astuces.
  c) Nouvelles méthodes, toutes catégories : argent, véhicules, armes, expérience, tenues, accès aux bâtiments, autres exploits (médias spécialisés, YouTube, Reddit, communautés GTA 6), et recherches internes (mode Dieu course de drones, grange rouge / Apollo Aggregates, Scooter Bros, variante « à couvert » du double transfert entre Jason et Lucia signalée par Vice le 09/12, non lue). Une mécanique normale du jeu n'est pas un glitch : elle va dans les astuces seulement avec une source fiable lue. Focus via Market Range et partenaire au volant pour Randy sont réintégrés en astuces (#252). Police Bison : piste AlcastHQ (Bison de chantier en version shérif/banalisée, aire de chantier face à Richard Hunting Supplies, North Mariana County, à enregistrer au Pay 'n' Spray sans repeindre ; ComicBook cite Reddit) connue seulement par extraits de recherche : n'intégrer qu'avec une source reconnue réellement lue.
  d) Sources : une seule source fiable reconnue suffit si elle démontre le fonctionnement sur la version actuelle ; des articles qui recopient la même rumeur comptent pour une. Les affirmations de ChatGPT ou d'un autre assistant ne sont jamais une source : vérifier l'existence, le contenu, la date et l'authenticité de chaque source citée (page réellement lue ; sinon « lu par extraits » dans le registre).
  e) Ancienne URL : redirection seulement vers une méthode réellement équivalente, sinon 404 et hors sitemap. Vérifier que les glitchs retirés n'apparaissent ni sur la carte, ni dans les suggestions, guides, recherche interne, ni dans les données publiques des applis (assets/admin-donnees.json exclu de l'appli ; favoris affichés « retiré »).
7. Doublons et contradictions sur les 362 fiches (etat.json : doublons_a_examiner). Ne jamais fusionner deux véhicules sans preuve.
8. SEO et technique : erreurs 503, 5xx, 404 et performances ; distinguer erreurs temporaires et persistantes. Registre comparé sur un build AVEC data-admin/contenu.json et la référence de la branche claude/tender-newton-uo1pb8. Les métadonnées (titre, description, H1) venant de l'administration ne sont jamais modifiées sans accord.
9. Applications :
  a) Synchronisation des branches, contrôle systématique chaque jour (décision du 13/12) : compter les commits de main absents de app-mobile, claude/app-publication et claude/appli-images-1280 (git rev-list --count origin/<branche>..origin/main). claude/app-publication = référence de travail de l'appli (doit être à 0) ; app-mobile = branche officielle des compilations stores (en retard tant que la PR #251 n'est pas validée : signaler le nombre exact dans le bilan, sans jamais dire « synchronisées » pour une branche en retard). Après chaque mise en ligne du site : fusionner main dans claude/app-publication (et claude/appli-images-1280), build avec data-admin, app-bundle --images-1280, app-verifier (limite 140 Mo), poids relevé, absence de régression, pousser ; la PR #251 se met alors à jour seule.
  b) Les compilations stores (TestFlight, Google Play) utilisent toujours --images-1280 (garde-fou dans app.yml). PR #251 (app-mobile au niveau de la publication) attend l'accord du propriétaire : ne pas la fusionner. Monétisation (AdMob, Premium 2,99 €, restauration, consentement, mode test) conservée sur la branche claude/sauvegarde-monetisation-12-12 : ne jamais la supprimer ni l'activer. Paquet distant docs/appli/contenu : les pages retirées du site sont redirigées vers leur rubrique dans l'appli. Protocole de test sur appareils physiques : app/PROTOCOLE-TESTS-MISES-A-JOUR.md (branche de publication).
10. Sécurité : PR #253 (données internes dans Supabase) est un brouillon en attente de l'accord du propriétaire : ne pas la fusionner, ne pas exécuter supabase/interne.sql, ne pas migrer de fichiers. Tant qu'elle n'est pas validée, garder la branche à jour avec main seulement si un conflit apparaît.

Mise en ligne autorisée par le propriétaire (11/12) pour les corrections et enrichissements fiables, sans attendre son accord, à condition de :
- une PR séparée par chantier ;
- sauvegarde complète avant chaque fusion (workflow sauvegarde-complete) ;
- npm test à 0 erreur, python3 tools/seo_registre.py sans changement non autorisé, CI verifier + diagnostic verts ;
- après déploiement : contrôle en ligne des pages (200, pas de 5xx persistant), ordinateur, iPhone et Android ;
- aucune perte de données ni régression ; retour arrière immédiat possible (revert de la fusion) ;
- applis iOS/Android synchronisées ensuite (point 9 a) ;
- consigner dans rapports/seo-suivi/journal-modifications.md.
Depuis le 12/12, les corrections de contenu factuelles dans l'administration (table contenu) sont aussi autorisées en autonomie, à condition d'une sauvegarde préalable de la ligne (copie via scripts/contenu.mjs), d'une source fiable et du respect du gel SEO (titre, description, H1, URL inchangés).
Tout changement de titre, description, H1, URL, canonical, sitemap ou indexation reste soumis à l'accord du propriétaire (PR brouillon seulement), sauf le retrait d'un glitch devenu non fonctionnel (exception validée le 13/12). Toute modification importante d'architecture, de sécurité ou des applications : PR séparée en brouillon, attendre l'accord.

Interdits maintenus : rien sur les stores, aucune dépense ni paiement, aucun service payant ; publicités et Premium jamais activés ; ne pas toucher à la structure Supabase ni aux données personnelles ; ne rien inventer (coordonnée, source, date, version, confirmation) ; illustration IA seulement décorative et clairement identifiée, captures authentiques autorisées prioritaires ; données utilisateurs toujours conservées ; ne jamais committer docs/.

Bilan quotidien en français, court, pour iPhone : 1) alertes SEO et stabilité (faits puis hypothèses) ; 2) améliorations réellement en ligne (PR, contenu) ; 3) état de synchronisation des branches de l'appli (chiffres) ; 4) informations encore manquantes ; 5) blocages ; 6) décisions à valider (question seule en dernier paragraphe). S'il n'y a rien de nouveau : mettre à jour etat.json et répondre en une ou deux lignes avec les chiffres clés.
```

## Bilan SEO (tâche planifiée trig_01FkpmQySP3SmCWih8q8CDQJ)
- Suspendue le 15/12 (mode économie, accord du propriétaire) ; à réactiver (update_trigger enabled=true) uniquement après son accord. Historique et rapports conservés (rapports/seo-suivi/, dernier : bilan-2026-12-14.md).
