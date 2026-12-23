# Intégration locale de toutes les branches de correction (23/12, nuit)

La copie `integ` est locale : rien n'a été poussé ni fusionné. Elle part de `claude/app-refonte-mobile` (qui contient main), puis fusionne `corrections-vehicules`, `corrections-missions`, `corrections-collections` (jusqu'à 57bde52a) et `retrait-sources-publiques`.

**Conflits**
- Un seul fichier en conflit : `rapports/seo-suivi/registre/autorisations.json`. Les entrées ont été réunies sans rien perdre (12 entrées).
- Toutes les autorisations des branches restent **EN ATTENTE**.
- Aucun conflit de code ni de données.

| Contrôle | Résultat |
|---|---|
| Build du site | OK : 827 pages, 895 entrées de recherche, **8 197 repères** |
| Vérificateur | 0 erreur, 0 alerte |
| app-bundle `--images-1280` | 832 pages, 127,4 Mo |
| app-verifier | 0 erreur, 0 alerte (132,9 Mo, 80 161 références locales) |
| Banc de 50 scénarios | 50/50 |
| Cohérence site / appli | 22/22 |
| Progression | 24/24 |
| Sauvegarde des missions (ancienne appli 8765 → intégration 8778) | 0 validation perdue, nouvelle mission non cochée, compteurs 108/109 et 29/29 |
| Migration des collections (nouveau banc, wt b44fef08) | 25/25 découvertes conservées + 8 nouvelles non cochées ; 15/15 magazines conservés + 11 nouveaux non cochés ; 3 magazines de tatouage reclassés restent cochés dans « Magazine ou BD » |
| Hors ligne | `app/www/data/carte.json` contient les 19 nouveaux repères (wiki-*, guide-*) ; la page collection et la carte de l'appli les affichent sans réseau |
| Blocs « Sources » | absents des pages ; ligne de licence CC BY présente (exemple : lieux/capri) |

**Registre SEO, comparé à la référence du 11/12 (non modifiée).** 253 changements :
- **pré-existants sur main** (déjà expliqués dans SEO-20-ALERTES-MAIN.md) :
  - 86 pages armes ajoutées ;
  - 9 glitchs retirés et la redirection de duplication-sacs-butin ;
  - le H1 de astuces/codes-coffres ;
  - le texte des 20 pages test ;
- **apportés par les branches, tous EN ATTENTE** :
  - titres et descriptions des 2 collections (découvertes sous-marines 25 → 33, magazines de style 18 → 26) ;
  - titre, H1 et description de brute-rental-bus (corrections-vehicules) ;
  - descriptions de véhicules corrigées (corrections-vehicules).
- **Retrait des Sources** : aucun titre, description, H1, canonical ni robots touché (contrôle page par page de 175 pages).

**Contradictions introduites par les corrections : aucune trouvée.**
- Codes Kingpin 0300 et Palmer 1886 identiques sur la carte, le dossier, la FAQ et le dossier des secrets.
- Plus aucune mention « 25 découvertes » ni « 18 magazines » dans la copie intégrée.
- Le vérificateur avait une garde qui exigeait l'affichage de la contradiction Kingpin/Palmer. Sa liste est vidée sur cc (`PAIRES_CONTRADICTOIRES = []`) ; à valider.
