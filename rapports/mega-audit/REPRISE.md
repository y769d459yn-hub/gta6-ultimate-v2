# Méga-audit — fichier de reprise
Branche : `claude/mega-audit` (depuis main 8cf08373). Audit en lecture seule : aucun code, contenu, SEO, Supabase modifié.
Outils : `outils/` (relancer depuis la racine du dépôt après `node scripts/build.mjs`) ; résultats bruts : `donnees/` (non versionnés si volumineux).

## Lots
| Lot | Périmètre | État | Couverture |
|---|---|---|---|
| 1 Inventaire statique site | 832 pages HTML, 809 URL sitemap, 2 440 images | fait (a1) | 100 % (lecture du build) |
| 1b Production vs main | 811 URL en ligne | fait (a2) | 100 % |
| 1c Branches et appli | refonte, finalisation, publication, app-mobile | fait | 100 % |
| 3 Carte | 8 172 repères | fait (a3) | 100 % contrôles automatiques ; 0 % vérification géographique en jeu |
| 2 Fiabilité des données | 7 rubriques + 1 110 URL | fait (a4, a4b) | 100 % interne ; externe : échantillon de 4 points |
| 4 Images | 2 442 fichiers | fait (a5) | 100 % |
| 5-6 Fonctionnel et visuel | 825 pages × 2 ; appli 42 états × 8 | fait (a6, banc audit) | 100 % de la liste |
| 7 Comptes | maquette locale | fait (banc sep) | maquette seulement |
| 9 Technique | npm audit, erreurs JS, CLS/LCP | fait | local |
| 10 SEO | lecture seule | fait (a1, a2) | 100 % |
| 11 Sécurité | revue défensive | fait | fichiers du dépôt |
| 12 Stores | exigences | fait (code) | sans avis juridique |

## Prochaine étape
Rapport d’étape : RAPPORT-LOT1.md. Suite possible : vérification externe élément par élément (GTABase, GTA Wiki), puis banc iPad et paysage.
