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

## Restant
0. Lot 8 : tests de calcul de progression (0, 1, milieu, avant-dernier, 100 %, décocher, recharger) non faits ; comptes des collections : voir S07.
1. Lot 10 : vérifier un par un secrets, encyclopédie et actualités (non fait).
2. Lot 15 : porter les scénarios utilisateur de 20 à 50 ou plus (non fait ; banc-parcours = 20).
3. Lot 21 : concurrence. Fait de façon sommaire (recherche web : guides Gamingdeputy, Gameblog, VGTimes ; carte communautaire LibertyCity de plus de 1 000 lieux ; GTABase) ; aucune comparaison détaillée.
4. Lot 14 : relecture humaine (contrôles automatiques non concluants, voir donnees/b12-redaction.json).
5. Lot 16 : relire le résultat 320/393/430 (scratchpad aud/l16/audit.log ; si la session est perdue, relancer : `SAFE=1 DEMO=1 node banc-audit-visuel.cjs <dossier> 320x568,393x852,430x932`).
6. Hors environnement : WebKit, iPhone réel, Firefox, pages Play Console (support.google.com non autorisé ici).

Reprise : sur la branche claude/mega-audit, lire ce fichier puis ANOMALIES.csv ; les caches externes (scratchpad ext/) ne sont pas commités : les outils b*.py les reconstruisent.
