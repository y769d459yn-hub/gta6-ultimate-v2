# Préparation de la future fusion (24/12/2026, mise à jour du soir) — rien n'est fusionné

**Intégration complète du 24/12**
- Toutes les têtes de branche sont incluses : appli 7b11cd9e, sources cb8e5bb4, glitch b25f4630, véhicules c7fc614e, missions 17ed4ebe, collections 68746b37.
- Site : 827 pages, 8 197 repères (8 191 publics), vérificateur 0 erreur.
- Appli : app-verifier 0 erreur (127,4 Mo).
- Bancs : scénarios 50/50, cohérence 22/22, progression 24/24, sauvegarde des missions (0 validation perdue), migration des collections 3/3. La vue mission affiche le titre original, 0 erreur JS.

| Ordre | Branche | Corrections | Risques | Autorisation nécessaire |
|---|---|---|---|---|
| 1 | `claude/retrait-sources-publiques` | Blocs et liens de sources retirés des pages publiques ; licences et crédits conservés | Faible : corps des pages seulement, données intactes | Accord de fusion (corps de 175 pages et plus) |
| 2 | `claude/glitch-retrait-precaution` | Double transfert non publié ; même adresse conservée en page d'information `noindex` (titre et H1 inchangés, étapes masquées) ; duplication-sacs-butin toujours redirigée vers elle | Moyen : la description et le robots de la page changent (`noindex`), la page sort du plan du site ; la rubrique Glitchs affiche 0 glitch | **Robots `noindex` et sortie du plan du site** de glitchs/double-transfert-sac/ ; à republier après une preuve récente |
| 3 | `claude/corrections-vehicules` | 68 données tranchées par GTA Wiki ; poids non vérifiés retirés ; Faggio « à confirmer » | Moyen : 67 méta-descriptions modifiées (au-delà du seuil de 10 du gel) | **67 méta-descriptions** (entrée EN ATTENTE du registre) |
| 4 | `claude/corrections-missions` | Mission Blood Sweat and Gear ajoutée ; Tyrone ; titres originaux (80 fiches et 82 pages) | Faible à moyen : une page ajoutée, compteur 137 → 138 (0 validation perdue) | Ajout de la page missions/blood-sweat-and-gear/ ; corps du texte |
| 5 | `claude/corrections-collections` | 19 repères ; codes de coffre ; garde-fou du vérificateur ; compteurs 8 191 ; secrets non recoupés ; 39 traductions ; code 250 000 $ « non confirmé » | Moyen : titres et descriptions des 2 collections changent (compteurs 33 et 26) | **2 titres et 2 descriptions** (collections) |
| 6 | `claude/app-refonte-mobile` | Appli (refonte, correctifs, compteurs, titres originaux) | Élevé par la taille (883 commits) ; aucune compilation TestFlight faite | Accord de fusion de l'appli ; **compilation TestFlight séparée**, avec ton accord |

**Conflit attendu** : `rapports/seo-suivi/registre/autorisations.json` aux étapes 4 et 5. Il se résout en réunissant les entrées des deux côtés (12 entrées, aucune contradiction).

**Non touché** : Supabase, PR #253 et #260, `claude/sauvegarde-monetisation-12-12`, secrets, signature Android.

## Contrôle automatisé avant/après chaque fusion
`outils/controle_fusion.sh <base> <branche> <dossier>` fait, sans rien fusionner sur GitHub :
- deux copies de travail : la base, et la base avec la branche fusionnée localement (le conflit sur le registre des autorisations se résout seul, par union des entrées) ;
- les deux builds ;
- `outils/comparer_builds.py` : pages ajoutées ou retirées (et celles retirées sans redirection), repères (total et utilisables), plan du site, titres, H1, descriptions, canonicals, robots, redirections (cassées ou en chaîne), liens internes cassés ;
- le vérificateur et le registre SEO (changements à rapprocher des autorisations) ;
- si la branche touche l'appli ou les données de progression : app-bundle et app-verifier, puis les bancs (sauvegarde des missions, migration des collections, cohérence, progression, scénarios) ;
- la procédure de retour arrière : `git revert -m 1 <fusion>`, puis l'action « Publier le site ». La « Sauvegarde avant mise en ligne » est automatique à chaque publication.
- Code de sortie non nul en cas de lien cassé, de redirection cassée ou en chaîne, d'erreur du vérificateur ou de conflit non prévu.

**Essais** :
- étape 1 (main + retrait des sources) : 831 pages, aucun titre, H1 ou description modifié, 0 lien cassé, vérificateur 0 erreur, résultat OK ;
- main contre intégration complète : 2 titres, 78 descriptions, 1 robots et 1 canonical (page d'attente du glitch, comme les autres pages non indexées), 0 lien cassé, 0 redirection cassée.

## Intégration rafraîchie (24/12, soir)
- **Têtes de branche** : véhicules d09b6dd0, collections cda800d4 ; les autres sont inchangées.
- **Site** : 827 pages, vérificateur 0 erreur.
- **Appli** : app-verifier 0 erreur ; cohérence 22/22 ; progression OK ; 0 validation de mission perdue ; collections 3/3.

## Risque supplémentaire à valider
- **Témoin du test SEO Pfister Comet '88** : sa méta-description change avec `corrections-vehicules` (inspiration corrigée, poids retiré).
- Proposition : figer cette description jusqu'au 08/01 (J+28) dans `data/seo-gel-vehicules.json`, puis l'appliquer. Le corps de la fiche serait corrigé dès la fusion.
- Rien n'est fait sans ton accord.

## Bilan définitif : simulation locale des 6 fusions dans l'ordre prévu (24/12, soir)
`outils/simul_fusions.sh` : chaque étape part du résultat local de la précédente. Rien n'est poussé ; les refs locales de simulation ont été supprimées ensuite.

| Étape | Branche (tête) | Pages | Changements SEO | Liens cassés / redirections | Vérificateur | Verdict |
|---|---|---|---|---|---|---|
| 1 | retrait-sources-publiques (cb8e5bb4) | 831 → 831 | aucun | 0 / 0 cassée | 0 erreur | **Prête** |
| 2 | glitch-retrait-precaution (b25f4630) | 831 → 831 | 1 description, 1 robots (noindex), 1 canonical retiré, sortie du plan du site | 0 / 0 | 0 erreur | **Prête, après autorisation** |
| 3 | corrections-vehicules (d09b6dd0) | 831 → 831 | 74 descriptions (dont le témoin Comet '88, exception documentée) | 0 / 0 | 0 erreur | **Prête, après autorisation** |
| 4 | corrections-missions (17ed4ebe) | 831 → 832 | 1 page ajoutée, 1 description (missions/) | 0 / 0 | 0 erreur | **Prête, après autorisation** (voir la note sur l'appli) |
| 5 | corrections-collections (344c77f7) | 832 → 832 | 2 titres, 2 descriptions (collections) | 0 / 0 | 0 erreur | **Prête, après autorisation** |
| 6 | app-refonte-mobile (7b11cd9e) | 832 → 832 | aucun | 0 / 0 | 0 erreur ; appli 0 erreur, 127,4 Mo | **Prête, après accord** |

- **Conflits** : seulement sur le registre des autorisations aux étapes 4 et 5, résolus par union des entrées. Aucun autre conflit.
- **Note sur l'appli à l'étape 4** : à cet endroit de la chaîne, l'ancienne appli de main reconstruite pèse 157,2 Mo, au-delà de la limite Google Play de 150 Mo. Ce n'est pas une erreur de l'appli : son outil de vérification ne relève aucune erreur. Ce n'est pas un blocage du site, et la refonte (étape 6) la ramène à 127,4 Mo. **Ne compiler aucune appli entre les étapes 4 et 6.**
- **Sauvegardes et cohérence**, sur l'état final, identique à l'intégration testée à une ligne de texte près :
  - 0 validation de mission perdue ;
  - migration des collections 3/3 ;
  - cohérence 22/22, progression OK, scénarios 50/50 (passe précédente).
- **Bloquant technique : aucun.**
- **Autorisations nécessaires** (toutes EN ATTENTE) :
  - accord de fusion pour chaque étape ;
  - registre SEO : le robots et la sortie du plan du site du glitch, les 74 descriptions de véhicules, la page Blood Sweat and Gear et la description de missions/, les 2 titres et 2 descriptions des collections ;
  - publication ;
  - compilation TestFlight séparée, après l'étape 6.
