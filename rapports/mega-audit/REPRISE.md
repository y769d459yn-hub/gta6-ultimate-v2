# Méga-audit — fichier de reprise (mis à jour le 23/12, après les décisions 1 à 8)
Branche : `claude/mega-audit`. Audit en lecture seule, sauf corrections appli autorisées (lot 2, sur `claude/app-refonte-mobile`).
Outils : `outils/` (lancer depuis la racine du dépôt après `node scripts/build.mjs`, puis restaurer `docs/` et `data/lastmod.json`).
Cache des pages externes : hors dépôt (scratchpad `ext/`), à recréer si besoin (les scripts le reconstruisent à 1 requête / 1,5–2 s).

## Fait
| Lot | Résultat | Fichier |
|---|---|---|
| 2 Corrections appli | commits 436d43ad + f8ece01a sur claude/app-refonte-mobile ; banc paysage 248/248 ; témoin 121 anomalies | rapports/appli/refonte/CORRECTIONS-22-12.md |
| 2 Origine SEO | 8 lignes admin du 28/11 (sauvegarde du 11/12), déjà documentées dans journal-modifications.md ; rien à modifier | RAPPORT-GENERAL.md § SEO |
| 4 Véhicules | 330 fiches ; 260 pages GTABase lues ; poids/rapports/places/transmission/fabricant/inspiration comparés | FIABILITE-VEHICULES.csv, donnees/b1*, b2* |
| 5 Armes | 99 modèles + 132 variantes vs 203 pages GTABase | FIABILITE-ARMES.csv, donnees/b3*, b8* |
| 6 Missions | 137 vs 135 pages GTABase | FIABILITE-MISSIONS.csv, donnees/b4*, b7* |
| 7 Carte | registre des 8 172 repères avec drapeaux | AUDIT-CARTE.csv, donnees/b5* |
| 9 Codes | 61/61 séquences PS5 et Xbox identiques à GTABase | donnees/b6-codes.json |
| 11 Sources | gta6guide.fr : 33 pages bloquées par Cloudflare (503) ; GTABase véhicules : recherche des nouvelles adresses | donnees/b9*, b1b* |
| 12 Images | 2 081 images ; gain de recompression estimé | AUDIT-IMAGES.csv |

## Fait (suite, 23/12)
- Lots 11, 13, 14, 16 à 20, 22 et 23 ; fichiers de synthèse du lot 24 : RAPPORT-GENERAL, INVENTAIRE, ANOMALIES, FIABILITE-INFORMATIONS, AUDIT-SOURCES, AUDIT-SEO, AUDIT-APPLICATION, AUDIT-PUBLICATION, CONTENUS-MANQUANTS, PLAN-ACTION.
- Nouveaux outils :
  - b11_seo.py (pages courtes, profondeur, H1 identiques) ;
  - banc-longue-session.cjs (branche appli, non commité sur main).
- Lot 23 : copie piégée de app/www (supprimée après usage).

## Fait (23/12, suite : corrections autorisées sur branches dédiées)
- claude/corrections-vehicules :
  - 885dbf32 : poids non vérifiés retirés de 67 méta-descriptions ;
  - b40a57b3 : contrôle bloquant ;
  - 3ef05761 : 68 contradictions tranchées avec GTA Wiki ;
  - npm test : 0 erreur ; registre SEO : 0 changement non autorisé (entrées d'autorisation datées du 23/12, à valider).
- claude/corrections-missions :
  - 5dff6d05 : ajout de Blood Sweat and Gear ;
  - d4f4f838 : Tyrone classée principale ;
  - npm test : 0 erreur.
- claude/app-refonte-mobile :
  - 35dddb69 : banc-coherence (4 angles morts) ;
  - 16a5530e : banc-parcours signale au lieu de planter ;
  - validés sur 6 copies piégées.
- Audit : rectificatif S01 (erreur de l'outil b2), RECONCILIATION-VOLUMES.md, analyse Apple 4.1/4.2/5.2, liens GTABase (b16), GTA Wiki (b13, b17).

## Fait (23/12, finalisation)
- **Contenus** (AUDIT-CONTENUS.md) :
  - coffres : 55 codes comparés à Dexerto, 11 marqués « non recoupé » (cc 0a7b7f6c) ;
  - secrets : 96 rapprochés de GTA Wiki, 66 corroborés ;
  - astuces confirmées, glitch public, personnages relus.
- **SEO :** origine des 20 alertes de main (SEO-20-ALERTES-MAIN.md). Ce sont des changements du corps fusionnés après la référence du 11/12 ; aucun titre, description, H1 ni URL touché. Référence non modifiée.
- **Carte :** niveaux de confiance par catégorie (CARTE-CONFIANCE.md). 10 repères confirmés sur 8 178 ; positions du wiki non indépendantes.
- **Appli :**
  - 50 scénarios (banc-scenarios.cjs) : 50/50 sur la copie d'intégration, 9 écarts attendus sur l'appli actuelle ;
  - correctifs véhicules appliqués à l'appli (wt ea361dd1, S16).
- **Rédaction :** 33 fragments anglais traduits (cc 14aca5f9, S17). Concurrence : CONCURRENCE-REDACTION.md. S18 (bloc Sources public) à décider.

## Fait (23/12, nuit : priorités 1 à 5)
- **P1, incohérences expliquées** (INCOHERENCES-23-12.md) :
  - magazines : 28 dans le jeu, 26 sur la carte, 2 sans position ;
  - flamants : 123 situés sur 125, les « 7 » sont des doublons écartés ;
  - coffres : 57 codes chiffrés, détaillés par catégorie ;
  - repères : 8 172, 8 178 et 8 197 expliqués ;
  - Faggio : GTABase l'identifie au Ragno ;
  - glitch : non démontré après le 10/12.
- **Retrait des blocs Sources** : claude/retrait-sources-publiques (73be38a9). 175 pages modifiées, aucun changement SEO, licences CC BY conservées. Restent avec des liens de sources : a-propos, page des codes, garage.
- **Coffres** : Kingpin 0300 et Palmer 1886 tranchés ; les sources publiques citées se limitent à celles lues (cc 57bde52a et 69fa1c32).
- **P2** : recoupement individuel de 900 entrées avec leurs sources (lot 24 d'AUDIT-CONTENUS.md). Aucune erreur prouvée dans les entrées confirmées.
- **P3** : WAiNK comparé à PowerPyx (58 régions concordantes), coffres comparés à Dexerto, liste des contrôles à faire en jeu (CARTE-CONFIANCE.md).
- **P4** : intégration locale de toutes les branches, tous les contrôles au vert (INTEGRATION-23-12.md). Nouveau banc de migration des collections (wt b44fef08).
- **P5** : plan d'enrichissement (PLAN-ENRICHISSEMENT.md).

## Fait (23/12, fin de nuit : décisions 1 à 8)
- **1. Vérificateur** (cc a46ee7ca) : garde-fou conservé (liste des paires ouvertes vide), auto-test à chaque exécution, non-régression Kingpin 0300 et Palmer 1886 avec preuves internes (`codes_tranches`). Régression injectée bien détectée. Les autres branches ne sont pas touchées.
- **2. Glitch** : `claude/glitch-retrait-precaution` (7464de1d). Non publié, historique et sources conservés.
- **3. Missions** (cm 8c68db25, 17ed4ebe ; appli wt 7b11cd9e) : titre original à la première mention dans 82 pages, avec la mention « traduction non officielle » sur les fiches et dans l'appli. Titres, H1, URL et identifiants inchangés.
- **4. Compteurs et pages** : expliqués et corrigés (INCOHERENCES-23-12.md).
- **5. Fiabilité** : lots 24 et 25 d'AUDIT-CONTENUS.md (contexte des chiffres, sources de remplacement) ; contradiction sur le code argent signalée (S25).
- **6. Carte et collections** : WAiNK 108/108 noms, 68 régions ; sculpture recoupée ; 27 secrets sur 30 retrouvés, 3 marqués « non recoupés » (CARTE-CONFIANCE.md).
- **7. Sources publiques** : rs cb8e5bb4 (À propos, Codes, Garages, receleurs, BuckMe, notes de méthode). Restent volontairement : crédits photo, attributions CC BY (dont « Source : GTA Wiki (CC BY-SA) » sur les lieux), « Données : NiaDB » sur les armes, et les liens des actualités vers leurs sources de presse (à décider).
- **8. Contrôle final** :
  - relecture automatique des 829 pages en 34 lots (`donnees/b27-relecture.json`) : 6 fragments anglais traduits (cc 5936ee56), ponctuation des titres corrigée ;
  - CORRECTIONS-CONSOLIDEES.md ;
  - BILAN-SEO-24-12.md.

## Fait (24/12)
- **Test SEO** : déployé le 11/12 (PR #231, Publier le site sur 0771ac46) ; J+7 le 18/12, J+14 le 25/12, J+28 le 08/01 ; date de réexploration à lire dans la Search Console.
- **Glitch** (gl b25f4630) : plus de 404. double-transfert-sac devient une page d'information `noindex`, et duplication-sacs-butin reste redirigée vers elle.
- **Code 250 000 $** : condition non confirmée (cc 68746b37).
- **Titres de missions** : 88 marqués non officiels, dont 8 dont le titre affiché est déjà l'anglais. Les 80 traduits ont leur titre original sur leur fiche. Le chiffre de 82 compte les pages annotées en ligne.
- **Bilan des 449 entrées** : lot 24 d'AUDIT-CONTENUS.md, 146 restent à vérifier.
- **Intégration complète** avec toutes les têtes de branche : tout au vert (FUSION-PREPARATION.md).

## Fait (24/12, soir)
- **Fiabilité, 146 entrées** (lot 26 d'AUDIT-CONTENUS.md) :
  - corrections sur cc (e12bb247, 228180f9) : code 250 000 $ « non confirmé » partout, bijouteries, Kyle, commandes du vélo et du jet-ski ;
  - les 171 « rien à vérifier » sont reclassés : les 69 commandes ont été vérifiées.
- **Relecture** (`donnees/b30-relecture-contexte.json`) :
  - points doubles sur 5 fiches véhicules (cv d09b6dd0) ;
  - inspiration anglaise du Phantom Custom traduite ;
  - « ! . » sur Guns Aplenty! et 2 trophées (cc cda800d4) ;
  - têtes SEO inchangées.
- **Fusion** : contrôle automatisé `outils/controle_fusion.sh` et `outils/comparer_builds.py`, testés. Intégration rafraîchie, tout au vert.
- **Test SEO** : PREPARATION-TEST-SEO.md (déploiement le 11/12 à 18 h 42, changements depuis, méthode). Alerte : la description du témoin Comet '88 change dans cv.

## Fait (24/12, nuit)
- **Exception Comet '88** : correction conservée ; documentée dans le bilan SEO et la préparation du test, avec les deux comparaisons J+28 (10 contre 10, puis 10 contre 9).
- **Commandes PS5 et Xbox** : 74 commandes à double correspondance et 41 paires dans le texte contrôlées. Une seule incohérence (étude des animaux, « L2/LB puis R1/RT »), corrigée sur cc (344c77f7).
- **Simulation des 6 fusions dans l'ordre** : aucun blocage (FUSION-PREPARATION.md, « Bilan définitif »).

## Restant
1. Lecture humaine complète des 827 pages, par lots de 25.
2. Sources illisibles (134, proxy) : recoupement impossible ici ; ne pas confirmer ce qui en dépend.
3. Carte : aucun repère ne passe en « emplacement précis confirmé » sans capture en jeu. Liste des contrôles en jeu dans CARTE-CONFIANCE.md.
4. Collections : 2 magazines, 2 flamants, coffre de la Belville Laundry sans position.
5. Hors environnement : WebKit, iPhone réel.
6. Toutes les autorisations du registre restent EN ATTENTE de ton accord. Garde du vérificateur vidée sur cc : à valider.

## Fait (23/12, finalisation de l'appli)
- REGISTRE-LACUNES.md (+ donnees/registre-lacunes.json), FINALISATION-FIABILITE.md (tableau, bloquants, distant ou recompilation), REGISTRE-TERMINES.md.
- Corrections : cv d471220b (Moto sportive), cc a6a37323 (3 noms de repères).

## Fait (23/12, soir)
- Branche claude/app-retrait-vignettes (depuis l'appli) : 4 vignettes retirées du paquet ; reprise d'une mise à jour interrompue ; banc-mises-a-jour-complet.cjs (22/22).
- cv b9291e80 (3 visuels représentatifs), cc 5b147e4a (Buckingham Jubilee). Intégration locale : build 0 erreur, app-verifier 0 erreur, cohérence 22/22, progression OK, missions 0 perdue, collections 3/3.
- Ordre de fusion : la branche claude/app-retrait-vignettes se fusionne après l'appli (étape 7).

## Fait (23/12, import de la carte communautaire)
- Branche claude/carte-import-communautaire (depuis cc 5b147e4a) : révision 5e217a2 d'Open GTA 6 Map ; 1 003 repères ajoutés (avec capture, traduits), 318 mis en attente (tools/carte-import-attente.json), 5 positions corrigées par la source, 0 repère supprimé, identifiants inchangés. Rapport : rapports/carte/import-23-12/ (bilan.json, a-decider.json).
- Gel SEO : carte/ « plus de 8 000 lieux » et montres de luxe « 44 » figés (data/seo-gel-collections.json) ; registre SEO identique à l'avant-import.
- Performances (donnees/perf-carte-import.json) ; captures : captures-carte-avant-apres.jpg.
- claude/app-retrait-vignettes : relance manuelle après 3 échecs ; banc complet 23/23 sur l'intégration.
- Ordre de fusion : carte-import-communautaire après corrections-collections (même base).
- Relecture lot 1 (25 astuces) : FAQ « billets marqués » vide en production → corrigée (claude/retrait-sources-publiques 4356f5af) ; 128 textes de repères francisés (claude/carte-import-communautaire).
- Visuels véhicules à signaler : donnees/vehicules-visuels-a-signaler.json (33 représentatifs, 2 illustrations officielles, 2 retouchées identifiées « Illustration retouchée fournie pour GTA6Facile », 11 faibles, 3 sans photo).

## Fait (23/12, masquage et simulation complète)
- claude/carte-import-communautaire (a613ef47, 8aa75393) : 68 repères retirés par la source vérifiés un par un (raison publiée par la source) → 46 masqués sur le site et l'appli (data/carte-masques.json, données et identifiants conservés, trouvés et favoris intacts), 22 réactivés (même objet toujours à la source sous un autre identifiant ; 14 tenues reclassées « Tenue à récupérer »). Liens internes vers des repères masqués retirés (codes de coffres) ou redirigés (Scarlet Sun).
- 65 cas proches : 50 importés après comparaison (capture, description précise et différente du voisin), 15 en attente ; 44 sans capture en attente.
- 3 doublons potentiels : Deadringer 1922 regroupé avec Money Bag ; salle du Grand Majestic (repère guide gardé) ; « Boobie Time (Boobie Time) » corrigé.
- Traductions : relecture intégrale des 1 557 textes (73 corrections) ; étages selon la convention déjà en place.
- Rapport d'import : ligne « 8 doublons déjà écartés » ajoutée, total 10 101 vérifié.
- Gel SEO : doublon (80), météorite (327), street art Ahol (114), trésor (67) figés ; registre identique.
- Carte mobile : compteurs et filtres en un passage (panneau des filtres 34 → 2 ms, résultat identique, banc-micro-filtres.cjs).
- Simulation complète (9 branches, donnees/simulation-fusion-23-12.json) : 3 conflits résolus (2 registre, 1 build.mjs) ; site 827 pages, 0 erreur ; appli 128,4 Mo, 0 erreur ; tous les bancs OK. outils/banc-missions-138.cjs remplace le banc 137 (nombres figés).

## Fait (23/12, avant fusion : 7 vérifications demandées)
- Comptes carte : 46 masqués = 34 avec équivalent + 11 sans source + 1 déjà absent (45 retirés réellement) ; 9 205 = total du fichier, 9 018 affichés par défaut (8 005 avant).
- Missions 138 : Blood Sweat and Gear et Tyrone prouvées (GTABase + GTA Wiki, traçabilité de Tyrone complétée) ; banc 138 corrigé et contrôlé par 4 régressions volontaires.
- Gel : 73 méta-descriptions véhicules figées à leur valeur en ligne (corrections prêtes : rapports/seo-suivi/registre/descriptions-en-attente-23-12.json), compteurs de Véhicules, missions/, découvertes sous-marines et magazines de style figés.
- Comet '88 : correction seule sur claude/correction-comet-88 (EN ATTENTE).
- Licences : aucune page ne perd sa mention CC BY ni un crédit d'image ; seules les listes de sources disparaissent.
- Simulation 2 et retour arrière : donnees/simulation-fusion-23-12.json (« simulation_2 »).
