# Carte — lot 2 de la refonte (31/12/2026)

Branche `claude/carte-fiches-lot2`, construite sur le lot 1 (PR #312). PR en brouillon : aucune fusion, aucun déploiement, aucune soumission aux stores, aucun changement de base de production.

## Ce qui change

1. **Bibliothèque de pictogrammes** (`src/carte-pictos.js`) : 72 symboles dessinés sur une même grille (24 px, trait de 2, extrémités arrondies). Chaque sous-type a le sien : caisse, coffre-fort, flamant, conteneur, épave, magazine, scan, pont, saut, café, bar, etc. Les symboles servent sur les repères de la carte, dans les fiches et dans les listes. Si un sous-type est inconnu, l'icône d'origine reste. Le masquage anti-divulgâchage (symbole neutre) et la roue réservée au chariot une fois révélé ne changent pas.
2. **Regroupement à faible zoom** (mobile) : rayon de 96 px en vue d'ensemble, 76 px en vue de région, 52 px en vue intermédiaire, 38 px au-delà. On passe de 95 groupes (lot 1) à 58 en vue de région (137 avant la refonte).
3. **Repères superposés** : quand le zoom maximal ne peut pas les séparer, le groupe affiche sous son nombre le symbole de chacun (jusqu'à 4), et le toucher ouvre la liste. Les coordonnées ne sont jamais modifiées. Un éventail automatique a été essayé, puis écarté : il cassait l'appui sur les groupes et la liste « Au même endroit » (10 échecs aux tests).
4. **« Prochain à trouver »** (collections) : il propose la même série, sans les objets déjà trouvés (un objet à plusieurs emplacements compte une fois), triée par distance sur la carte. Il est présenté comme « à vol d'oiseau, pas un itinéraire », sans mètres ni GPS. La fiche dépliée en propose trois, avec leur indice et leur secteur. Sur un écran court (moins de 700 px de haut), la suggestion n'apparaît que dans la fiche dépliée, pour que le premier toucher reste au tiers de l'écran.
5. **Puce « À trouver »** : elle masque les repères déjà trouvés et se désactive d'un toucher. La progression n'est jamais touchée.
6. **Indices courts des repères P1** (`data/carte-indices.json`, `tools/carte_indices_p1.py`) : 1 565 indices, tous tirés des données de la carte et sans aucune information extérieure.
   - 1 208 citent le lieu nommé le plus proche (commerce ou service, à moins de 150 unités), par exemple « Près de « Alderney Joe's » (café), secteur Vice City. »
   - 357 donnent seulement le secteur, dont 242 secteurs déduits : les 5 repères voisins portent tous le même secteur. La déduction est indiquée dans la source interne.
   - 349 repères n'ont reçu aucun indice faute d'élément fiable. Ils gardent leur description d'origine.
   - Quand la description était vide, l'indice sert aussi de description, ce qui la rend visible dans la 1.0.2.
7. **Photos déjà publiées associées à des repères sans image** (`data/carte-photos-rapprochees.json`) : 17 armes, chacune contrôlée visuellement sur une planche.
   - 4 ont la variante exacte : Swamp Bait Akulus, W-10 et batte de Bae-Luxe, ES9 Quarter Mile.
   - 13 ont la photo du modèle standard, car le repère ne précise ni version, ni couleur, ni livrée : KZ-59, WCR-1, SM-69, Type 9, 1922, H-AT, FF-SR, 556, Nipper .38.
   - Aucune nouvelle capture (règle Take-Two).
   - Open GTA 6 Map : l'accès au site a été demandé et accordé, mais le site redirige vers un autre domaine, qui reste bloqué. Ses textes figurent déjà dans `data/carte-ogm.json` et ses captures sont d'origine Rockstar, donc exclues.

## Bilan chiffré (repères visibles par défaut : 8 940)

| | avant refonte | lot 1 | lot 2 |
|---|---|---|---|
| Groupes en vue de région (390×844) | 137 | 95 | **58** |
| Repères avec description | — | 7 035 | **8 515** |
| Repères sans description | — | 1 905 | **425** |
| Indice court au premier toucher | 6 592 | 7 015 | **8 495** |
| Priorité P1 (sans image ni texte utile) | — | 2 432 | **1 303** |
| Photo exacte de la variante | — | 407 | **409** |
| Photo du modèle standard | — | 368 | **381** |
| JS+CSS de la carte | 300 Ko | 316 Ko | 336 Ko |
| Paquet de l'appli (limite 140 Mo) | 139,48 Mo | 139,50 Mo | **139,7 Mo** |

Les 1 303 P1 restants se répartissent ainsi :
- 349 repères sans élément fiable ;
- environ 950 repères qui n'ont qu'un indice court (secteur seul, ou phrase d'origine de moins de 25 caractères). Ils restent classés « vague » par le critère du lot 1, qui n'a pas été assoupli.

Groupes par catégorie seule, en vue de région (avant refonte → lot 2) :

| Catégorie | Avant | Lot 2 |
|---|---|---|
| Argent | 39 | 15 |
| Véhicules | 51 | 17 |
| Armes | 34 | 15 |
| Secrets | 50 | 21 |
| Collections | 76 | 22 |
| Missions | 46 | 20 |
| Activités | 65 | 22 |
| Propriétés | 7 | 6 |
| Commerces | 29 | 14 |
| Services | 39 | 15 |

Captures avant/après : `captures/<catégorie>.webp`, avec quatre vues par fichier (vue filtrée avant/après, premier toucher avant/après).

## Compatibilité 1.0.2 (175)

Simulation faite avec l'appli 1.0.2 d'origine, sur laquelle on a recopié les 2 256 fichiers que la mise à jour à distance accepte quand le code embarqué diffère (`data/*.json` et images hors `assets/`). Résultats :
- essai-carte 29/29, en ligne comme hors ligne ;
- 0 erreur JavaScript ;
- les nouvelles descriptions et les photos d'armes apparaissent dans la fiche de la 1.0.2.

Ce qui reste réservé à une nouvelle version de l'appli : les pictogrammes, le regroupement, « Prochain à trouver » et la puce « À trouver ». Les nouveaux champs (`ind`) sont additifs et ignorés par l'ancien code.

## Tests

| Test | Résultat |
|---|---|
| essai-carte, aux formats 320, 390, 430, 768, 1440 et 844×390 | 29/29 |
| essai-carte hors ligne | 29/29 |
| essai-carte connecté | 30/30 |
| essai-navigation | 18/18 |
| essai-fiches (6 tests de plus pour le lot 2), à toutes les largeurs | 32/32 |
| verifier | 0 erreur |
| app-verifier | 0 erreur, 139,7 Mo |
| test-lastmod | réussi |
| npm test | réussi |

Fluidité : image médiane 24 ms, 95e centile 55 ms (seuil 120 ms).

SEO, comparé à main :
- 0 changement de titre, de description, de H1, de canonical ou de robots ;
- 0 page au texte modifié ;
- sitemap identique.

Les alertes de `seo_registre` sont celles de la base du 11/12, identiques sur main.

## Points d'attention

- Le paquet de l'appli est à 139,7 Mo pour une limite de 140 Mo. La marge est faible pour les prochains ajouts d'images.
- Les secteurs déduits (242) et les « près de » relèvent du voisinage sur la carte, pas d'une vérification en jeu. La source interne de chaque indice le précise.
