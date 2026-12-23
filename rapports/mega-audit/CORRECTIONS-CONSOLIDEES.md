# Corrections consolidées par branche (23/12/2026, fin de nuit) — rien n'est fusionné

| Ordre | Branche (tête) | Corrections | Fichiers | Preuves | Tests passés |
|---|---|---|---|---|---|
| 1 | `claude/retrait-sources-publiques` (cb8e5bb4) | Blocs « Sources » retirés (175 pages), puis liens de sources retirés des pages À propos, Codes, Garages, receleurs et BuckMe et des notes de méthode Véhicules et Missions (noms gardés en texte). Licences CC BY, crédits photo et attributions conservés | `scripts/build.mjs` uniquement | Règle du 11/12 ; accord du 23/12 | Build OK, vérificateur 0 erreur. Titres, descriptions, H1 et canonical identiques (contrôle page par page). `data/` inchangé, références internes intactes |
| 2 | `claude/glitch-retrait-precaution` (7464de1d) | Double transfert du sac : `publie: false`, statut « à revérifier ». Historique et sources conservés. Les pages glitchs/double-transfert-sac et l'ancienne redirection duplication-sacs-butin deviennent absentes (404, hors plan du site). La page glitchs/ affiche « 0 glitch » | `data/glitchs.json` | Dernier fonctionnement confirmé le 10/12 ; décision du 23/12 | Build et vérificateur OK. Titre, description et H1 de glitchs/ inchangés |
| 3 | `claude/corrections-vehicules` (c7fc614e) | 68 contradictions avec GTABase tranchées par GTA Wiki ; poids non vérifiés retirés des méta-descriptions (67, autorisation EN ATTENTE) ; Zorrusso ; 10 adresses GTABase ; 4 fiches spéciales ; Faggio « à confirmer » | `data/catalogue-correctifs.json`, `data/seo-gel-vehicules.json`, verifier… | GTA Wiki (infobox par jeu), GTABase GTA 6 | Lots précédents ; intégration ci-dessous |
| 4 | `claude/corrections-missions` (17ed4ebe) | Blood Sweat and Gear ajoutée (chapitre 4) ; Tyrone classée mission principale ; **titre anglais original à la première mention** des titres traduits non officiels (82 pages, corps seul) | `data/missions.json`, `scripts/build.mjs`, registre | GTA Wiki ; `titreFrancaisConfirme: false` | Build OK, vérificateur 0 erreur. Aucune annotation dans les titres, méta ou scripts. 0 validation perdue (banc de sauvegarde) |
| 5 | `claude/corrections-collections` (5936ee56) | 19 repères (sous-marins, magazines) ; 3 tatouages reclassés ; codes de coffre « non recoupés » ; Kingpin 0300 et Palmer 1886 tranchés ; **garde-fou des contradictions rétabli avec auto-test et non-régression** ; compteur de repères sans les étiquettes de région ; 3 secrets « non recoupés » ; 39 fragments anglais traduits | `data/carte-ajouts-wiki.json`, `data/carte-ogm-retouches.json`, `data/dossiers.json`, `scripts/verifier.mjs`, `scripts/build.mjs` | GTA Wiki, PowerPyx, Beebom, Dexerto, GTABase | Build OK, vérificateur 0 erreur. Régression injectée (« Kingpin : code 0330 ») détectée |
| 6 | `claude/app-refonte-mobile` (7b11cd9e) | Correctifs véhicules appliqués à l'appli ; compteur de repères (8 191) ; titre original et « traduction non officielle » dans la vue mission ; bancs | `scripts/app-donnees.mjs`, `app/ui/ui.js`, bancs | — | Voir intégration |

**Ordre recommandé : 1 → 2 → 3 → 4 → 5 → 6.**
- 1 et 2 sont indépendants et sans risque de données.
- 3, 4 et 5 modifient les données. Les fusions 4 et 5 produisent un conflit sur `rapports/seo-suivi/registre/autorisations.json`, à résoudre en réunissant les entrées des deux côtés : aucune ne se contredit.
- 6 en dernier : l'appli a été validée avec les données des branches 3 à 5.

**Intégration locale de 1 à 6** (copie `integ`, non poussée) :
- site : 826 pages, 8 197 repères dont 8 191 publics, vérificateur 0 erreur ;
- appli : app-verifier 0 erreur (127,3 Mo) ;
- bancs : 50/50 scénarios, cohérence 22/22, progression 24/24, sauvegarde des missions (0 validation perdue), migration des collections OK ;
- vue mission de l'appli : « Titre original : Coming Home · traduction non officielle », 0 erreur JS.

Les 2 derniers commits de cc (5936ee56, textes de carte) et de cm (17ed4ebe, ponctuation) sont postérieurs à cette intégration. Ils ont été testés sur leur branche (build et vérificateur).

**Toutes les autorisations SEO restent EN ATTENTE.**
