# Audit des images des repères de la carte — 17/12/2026

Périmètre : les 8 178 repères de `docs/data/carte.json` (toutes catégories), leurs miniatures (`th`), les fenêtres des repères et la recherche.

## Constat
| Catégorie | Repères | Avec image | Sans image (pictogramme) |
|---|---|---|---|
| Véhicules | 772 | 660 | 112 |
| Armes | 385 | 264 | 121 |
| Commerces / services (photos officielles des lieux) | 978 | 6 | 972 |
| Collections, missions, activités, argent, secrets, propriétés | 6 043 | 0 | 6 043 |
| **Total** | **8 178** | **930** | **7 248** |

- Images contrôlées : **930** (+ 922 miniatures). Aucune image ni miniature manquante ; chaque miniature correspond à l'image de sa fenêtre. La recherche n'affiche que des pictogrammes.
- Images partagées par plusieurs repères : 140 images pour 466 repères. Après examen, toutes sont légitimes sauf 2 cas (ci-dessous) :
  - **véhicules, photo exacte partagée (36 images)** : même livrée unique relevée à plusieurs endroits (ex. Akane manga ×4, Bombora S23 CCS ×4, Del Perro Scorcher ×4) ;
  - **véhicules, photo du modèle standard (124 images, 267 repères)** : points d'apparition (247) et demandes de Randy/Moses (19) d'un modèle standard ; la photo du modèle est la bonne, avec la mention « Photo du modèle standard » ;
  - **armes (264)** : 125 variantes uniques ont leur photo propre ; 139 armes ordinaires montrent l'arme standard (« Modèle standard »), ce qui est exact.
- Aucun emplacement supprimé, aucune coordonnée modifiée.

## Corrections (branche `claude/carte-images-audit`)
1. `o-vehicle-spawn-011` HVY Wastelander : il affichait la photo du catalogue alors que les 3 autres repères du même véhicule affichent la photo exacte → photo exacte (`variantes/hvy-wastelander.webp`, déjà publiée).
2. `o-vehicle-spawn-043` Vapid Golfer « Infernale » : la livrée spéciale montrait le Golfer standard → pictogramme + « Photo exacte de cette version : recherche en cours ».
3. Optimisation : la fenêtre d'un repère chargeait la photo du catalogue en 1 920 px. Elle propose maintenant aussi la version 960 px (srcset) : **196 repères, 209 Ko → 67 Ko** par ouverture sur ordinateur ; qualité identique (l'image affichée fait 352 px) ; écrans haute densité (iPhone) : original conservé.

Compteurs véhicules : exactes 367 → **368**, modèle standard 269 → **267**, recherche en cours 64 → **65**.

## Restant à trouver
- 65 véhicules (versions spéciales) en « recherche en cours » + 47 repères véhicules sans photo ; 121 armes sans photo.
- **Aucune nouvelle capture n'est ajoutée** : toute capture du jeu (GTA Wiki, GTABase, GTA Life…) relève des droits Rockstar/Take-Two, et la règle du 17/12 interdit d'en publier de nouvelles avant la réponse de Take-Two. Les recherches déjà faites (GTA Life 587 modèles, GTA Wiki 112 cibles) ne sont pas refaites.
- À vérifier : `o-weapon-spawn-019` « Los Santos Corkers Baseball Bat » (photo de la batte standard ; GTABase ne la classe pas parmi les variantes).

## Tests
Build, `verifier.mjs` 0 erreur, `controle_photos.py` 0 doublon non autorisé, méta SEO 0 différence (titres, descriptions, H1, URL), essai navigateur (ordinateur et iPhone) sans erreur JS. `app-verifier` : seule alerte, le poids de 156 Mo, qui vient déjà de `main` (corrigé dans #260, 127,2 Mo).
