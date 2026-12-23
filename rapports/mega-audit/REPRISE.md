# Méga-audit — fichier de reprise (mis à jour le 23/12, nuit)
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

## Restant
1. Recoupement individuel :
   - 53 astuces « à vérifier » ou provisoires ;
   - 30 secrets ;
   - 72 lieux ;
   - environ 586 entrées de dossiers ;
   - 23 entrées de l'encyclopédie.
2. Relecture humaine page par page (seulement des échantillons et un contrôle automatique).
3. Carte : aucun repère ne passe en N1 sans preuve visuelle ou seconde source indépendante (captures suspendues jusqu'à l'accord de Take-Two).
4. Collections : 3 magazines de style sans position ; 5 flamants contradictoires ; 2 montres ; fauteuil Ahol 11.
5. Hors environnement : WebKit, iPhone réel.
6. Toutes les autorisations du registre restent EN ATTENTE de ton accord.
