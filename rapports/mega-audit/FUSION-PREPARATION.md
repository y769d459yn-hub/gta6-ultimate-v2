# Préparation de la future fusion (24/12/2026) — rien n'est fusionné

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
