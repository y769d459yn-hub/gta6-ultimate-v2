# Illustrations des 21 garages — cahier des charges (ChatGPT)

Contenu du dossier :
- `FICHES-21-GARAGES.md` : une fiche par garage (nom, identifiant, localisation, quartier, informations vérifiées, suppositions, description à coller).
- `descriptions-chatgpt.txt` : les 21 descriptions seules, prêtes à copier.
- `garages-21.json` : les mêmes informations en données structurées, avec les sources.
- `CONTROLE-ARCHIVE-29-12.md` : contrôle des 21 images reçues le 29/12.

## Format attendu
| | Valeur |
|---|---|
| Génération | paysage **1536 × 1024** (format natif de ChatGPT), ou directement 2:1 ≥ **1536 × 768** |
| Minimum accepté | 1024 × 512 (net sur iPhone, un peu doux sur iPad en plein écran) |
| Cadrage | garage centré, environ 10 % de marge à gauche, à droite, en haut et en bas : l'image est recadrée en 2:1 (cartes de l'appli), 16:9 (fiche, garages proches, site) et 21:8 (iPad en paysage) |
| Formats acceptés | WebP, PNG ou JPEG, sRGB |
| Poids maximal livré | 2 Mo par fichier |
| Poids final (je le produis) | WebP 1280 × 640 ≤ 150 Ko et miniature 480 × 240 ≤ 35 Ko ; ≤ 4 Mo pour les 21 |
| Nom de fichier | `<identifiant>.webp` (ex. `mitchel-auto-center.webp`) ; un préfixe numéroté `01-` est aussi accepté |

## Règles pour chaque image
- Photoréaliste, lumière naturelle, même rendu pour les 21 (cohérence avec la rubrique Véhicules : couleurs chaudes, contraste doux, fond non noir).
- Aucun texte, chiffre, enseigne lisible, logo, plaque d'immatriculation, personne, filigrane.
- Pas de véhicule identifiable (un véhicule remis avec le garage ne doit pas être suggéré).
- Pas de reproduction d'un décor, d'une capture ou d'un logo de GTA ou de Rockstar.
- 21 images différentes : ne pas réutiliser la même façade, la même porte ou le même angle.
- Vérifier : lignes droites, portes et toits cohérents, pas d'objets fondus ni de végétation déformée.

## Mention affichée
« Illustration IA – aspect du lieu non vérifié » (badge discret sur la miniature, légende complète sur la fiche).
Une capture authentique autorisée ajoutée plus tard remplace l'illustration automatiquement, sans changer l'identifiant, les favoris ni la progression.
