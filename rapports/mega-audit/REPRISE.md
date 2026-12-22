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

## Restant (dans l'ordre prévu)
Lot 8 collections (comptes vs sources), lot 10 secrets/encyclopédie/actualités, lot 13 croisements, lot 14 rédaction, lots 15-17 parcours/compatibilité/performance, lot 18 synchronisation (lecture du SQL espace_appli), lot 19 dépendances, lot 20 SEO, lot 21 concurrence, lot 22 stores, lot 23 détecteurs, lot 24 rapports.
