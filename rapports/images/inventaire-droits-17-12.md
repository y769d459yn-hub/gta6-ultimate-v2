# Images aux droits incertains — inventaire du 17/12/2026

Base : `main` après #268. Détail chiffré : `inventaire-droits-17-12.json`.

## Constat
Toutes les captures du jeu appartiennent à Rockstar Games / Take-Two. GTA Wiki les publie au titre du *fair use* (modèle {{Gtavi screenshot}}) sans licence de réutilisation ; GTABase, GTA Life, Tracker.gg et timesaver.gg n'accordent pas non plus de licence. **Aucune de ces images n'a de droits établis** tant que Take-Two n'a pas répondu.

| Ensemble | Fichiers | Taille | Origine |
|---|---|---|---|
| Fiches véhicules (catalogue) | 329 | 57,6 Mo | GTA Wiki 257, GTABase 65, Rockstar 5 |
| … versions HD | 174 | 90,4 Mo | dérivées |
| … miniatures | 261 | 18,3 Mo | dérivées |
| Photos véhicules/lieux (photos/) | 232 | 6,8 Mo | GTABase 11, GTA Wiki 11, Rockstar 4, Tracker.gg 2, timesaver.gg 2, autres dérivées |
| photos-hd | 12 | 5,6 Mo | dérivées |
| photos-lieux | 12 | 1,3 Mo | site officiel via GTA Wiki |
| Armes | 202 | 4,4 Mo | GTABase |
| Variantes des repères | 291 | 4,8 Mo | GTABase/GTA Life 284, GTA Wiki 7 |
| Miniatures des repères (carte-mini) | 608 | 1,3 Mo | dérivées |
| Bandeaux (glitch-, hx-, actu-, m-, og) | 51 | — | captures Rockstar |

**Droits établis** : tuiles et vignettes de carte (CC BY, crédit NiaDB), 30 rendus 3D générés par le site, pictogrammes, icônes, polices.

## Solution de remplacement prête (non activée)
- **Applications** : branche `claude/app-remplacement-images` — mode `originales` (fichier `app/illustrations/MODE`). 2 229 images remplacées par des illustrations neutres, 0 image Rockstar, 89,7 Mo, essais émulés sans erreur.
- **Site** (options, rien n'est exécuté) :

| Option | Effet | Conséquences |
|---|---|---|
| A. Statu quo + crédits (actuel) | aucun | risque juridique inchangé ; SEO et confort intacts |
| B. Retrait des HD (catalogue-hd, photos-hd) | −186 fichiers, −96 Mo | aucune page perdue ; zoom moins net |
| C. Pictogramme/rendu 3D à la place des photos | ~2 100 fichiers retirés | 359 fiches et ~700 repères sans photo réelle ; perte du trafic Google Images ; pages moins attractives ; titres/URL inchangés (gel respecté) |
| D. Retrait sur demande uniquement | rien tant qu'aucune demande n'arrive | réaction sous 24 h via la page Mentions légales |

Recommandation : **A + D** jusqu'à la réponse de Take-Two ; C reste prête techniquement pour les applications (mode `originales`) et ne serait appliquée au site qu'avec votre accord.
