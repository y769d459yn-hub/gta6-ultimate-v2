# Refonte mobile iOS / Android — validation finale (22/12/2026)

Branche `claude/app-refonte-mobile` (base `edad553`, `claude/app-finalisation`). Commits : A `91701bd`, B `3658018`, C `33c1701`, D `5469d2c`, E `4e4004f`, validation (ce commit). Rien n’est publié, fusionné ni envoyé à TestFlight / Google Play.

## Bilan par écran
| Réf. | Écran | État |
|---|---|---|
| 01 | Accueil | fait : recherche, vraie carte, 4 raccourcis, blocs ordonnables, Reprendre réel |
| 02 | Guides | fait : tuiles, recherche locale, état hors ligne réel |
| 03–06 | Véhicules, fiche, garage, comparateur | fait : photos d’abord, « Visuel représentatif », écarts calculés, aucun indice global |
| 07, 08, 28 | Armes, arsenal | fait : photos d’abord, possédées / versions par identifiant, carte ↔ arsenal |
| 09–10 | Missions | fait : histoire / facultatives, objectifs cochables, anti-spoiler |
| 11–13 | Carte | fait : repère seul, Lui seul / catégorie / Tout, voisins de la zone affichée, restauration à la fermeture |
| 14–15 | Collections, album | fait : à reprendre, filtres, album numéroté, synchro carte, « Localiser les manquantes » (carte, trouvés masqués) |
| 16 | Codes | fait : console mémorisée, plein écran portrait / paysage, lecture guidée (vitesse, voix facultative, arrêtée par défaut) |
| 17–18 | Astuces, tutoriel | fait : « À reprendre » dans la liste, pas à pas, reprise à la même étape |
| 19–20 | Secrets, glitchs | pages existantes ; glitchs « à vérifier / corrigés » interdits en public (règle du 13/12) |
| 21, 24, 26, 27 | Profil, paramètres, connexion, favoris | fait (connexion : page Compte existante) |
| 22, 23, 25, 33 | Personnalisation, recherche, bienvenue, ouverture | fait |
| 29 | Badges et XP | fait : calculés, un élément = une fois, seuils ajustables |
| 30–31 | Actualités, encyclopédie | pages existantes du guide (pas d’identifiants pour lecture différée / historique) |
| 32 | Hors ligne | fait : volumes mesurés, version, vérification manuelle, auto / Wi-Fi |

## Parcours (Chromium avec émulation iPhone SE, Pixel 7, iPad Pro 11)
Ouverture → bienvenue (Xbox) → accueil ; recherche « cheetah » → fiche → repère isolé (1) → voisins de la catégorie (2 / 5 / 13 selon l’écran) → retour à la fiche ; album → profil (XP) ; tutoriel étape 2 → carte → retour à l’étape 2 ; rechargement : préférences conservées ; hors ligne : codes affichés (62 éléments). Aucune erreur JS. Formats testés en plus : 360×740, 390×844, 430×932, 844×390 (paysage), 1024×1366.

## Mesures (médianes de 5 essais, serveur local, Chromium sur ce conteneur)
| | Avant (edad553) | Après |
|---|---|---|
| Démarrage jusqu’à l’accueil affiché | 146 ms | 148 ms |
| Carte prête (fond + repères dessinés) | 340 ms | 321 ms |
| Fluidité, carte déplacée au doigt | 61 i/s | 61 i/s |
| Mémoire JS, accueil / carte | 2,5 / 8,8 Mo | 2,9 / 8,8 Mo |
Paquet : 831 pages, 127,5 Mo (inchangé à ± 0,1 Mo). `app-verifier` : 0 erreur, 0 alerte.

## Site web
Sortie `docs/` reconstruite sur la base et sur la branche : 3 329 fichiers identiques, sauf l’horodatage de build (`publication.json`, version du `sw.js`). Aucun fichier `src/`, `data/` ni de build du site modifié.

## Non testé (pas d’appareil ni de compte de test ici)
iPhone et Android réels, Safari / WebKit, connexion Apple / Google réelle et fusion invité → compte sur Supabase, mise à jour différentielle réelle (téléchargement, espace insuffisant, paquet incomplet, retour arrière), lecteurs d’écran VoiceOver / TalkBack. À faire sur TestFlight / test interne après validation.

## Options non activées (services supplémentaires, à valider)
Partage du garage (lien ou image : nécessite un hébergement des partages), notifications facultatives (APNs / FCM, consentement), retours communautaires (modération, stockage Supabase : migration à préparer à part), photo de profil (stockage). Aucune n’est activée.

## Retour arrière
1. Rien n’est fusionné : il suffit de ne pas fusionner `claude/app-refonte-mobile`. Les builds restent produits depuis `claude/app-finalisation` (inchangée).
2. Après une éventuelle fusion : `git revert` des commits du lot concerné (un commit par lot), puis `node scripts/app-bundle.mjs --images-1280 && node scripts/app-verifier.mjs`.
3. Les mises à jour à distance ne livrent jamais `index.html` ni le code (`assets/*.js|css`) : les anciens écrans ne peuvent pas revenir par le contenu distant, et les nouveaux non plus ; seule une nouvelle version de l’appli change l’interface.
4. Données des utilisateurs : clés `lg:*` inchangées ; nouvelles clés locales `gf:*` (accueil, historique, étapes, objectifs, épingles, préférences de mise à jour) ignorées par l’ancienne version, donc retour sans perte.

Captures : `captures-validation.jpg`.

## Avant TestFlight (22/12/2026)
- **Conformité visuelle** : les 33 écrans comparés aux maquettes (planches côte à côte). Corrigés : pages du guide intégrées (carte, filtres, glitchs, compte, actualités, encyclopédie) passées du rose au turquoise dans la copie de l'appli, en-tête sans réseaux sociaux ni cloche, titres condensés italiques ; « À reprendre » des astuces ; bouton des manquantes dans l'album. Données des maquettes jamais reprises. Connexion Apple toujours masquée (fonction `apple` à redéployer côté Supabase).
- **Photos** (avant → après, aucune nouvelle image : nouvelle capture d'origine Rockstar interdite avant l'accord écrit de Take-Two) : véhicules 362 = 359 sans distinction → 330 exactes + 29 « Visuel représentatif » + 3 sans photo (Endurex Race Bike, Fishing Boat, Kellison J4) ; armes 72 / 99 (27 sans photo, surtout objets de mêlée et de sport) ; versions uniques 130 / 133 ; 0 lien cassé.
- **Tri par défaut** (contrôle sur tout le catalogue rendu, sans pagination) : véhicules P330 → R29 → S3, armes P72 → S27 ; recherche exacte en tête même sans photo (« Kellison J4 »).
- **Séparation des comptes** (copie embarquée de `compte.js` patchée à la compilation, site intact) : déconnexion = envoi des modifications en attente, sinon mise de côté pour ce compte, puis appareil vidé ; connexion d'un autre compte = données restantes mises de côté pour leur propriétaire, jamais fusionnées ; retour d'un compte = ses données mises de côté restaurées ; invité → compte : fusion conservée. Testé sur 7 scénarios avec un faux service (invité → A, déconnexion, B, session B expirée → A, A hors ligne, retour A, retour B) : aucun mélange, aucune perte. Les mélanges déjà survenus avant ce correctif ne peuvent pas être défaits automatiquement.
- **Mises à jour distantes** : manifeste en ligne (19/12) plus ancien que le contenu embarqué → rien n'est téléchargé ; code différent → seules données et images pourraient l'être, jamais pages, code, `index.html` ni l'interface. Limite : `assets/ui-donnees.json` (fiches de l'interface) n'est pas mis à jour à distance ; il l'est à chaque nouvelle version de l'appli.
