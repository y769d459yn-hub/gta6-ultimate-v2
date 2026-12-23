# Refonte mobile — lot C : véhicules, garage, comparateur, armes (22/12/2026)

## Fait
- 03 Galerie : 2 colonnes, recherche, groupes, filtres, tri. **Tri par défaut « Photos d’abord »** (stable, appliqué à toute la liste avant affichage) : photo exacte → visuel représentatif → sans photo ; un nom exact saisi passe en tête quel que soit le tri. Pastille « Visuel représentatif » sur les 29 véhicules concernés (champ `visuel` du catalogue du site, repris en `vr`).
- 04 Fiche : « Comparer », mention « Visuel représentatif » dans le crédit, carte et garage conservés.
- 05 Garage : nombre de véhicules, valeur d’immatriculation (somme des seuls prix connus, avec « n prix connus sur N »), « Ajouter un véhicule », « Comparer ».
- 06 Comparateur (`#/comparer/a,b`) : choix des deux véhicules (recherche), prix avec écart, statistiques du jeu ligne par ligne, garage. **Aucun indice global** : mention explicite ; si une donnée manque, elle n'est pas comparée.
- 07 Armes : tri par défaut armes avec photo d’abord + nom exact en tête ; accès « Mon arsenal ».
- 28 Arsenal (`#/arsenal`) : armes obtenues / confirmées, versions uniques trouvées / total, filtres Toutes · Obtenues · À obtenir, versions à trouver avec lien carte (`?focus=`) et case « trouvée » (même liste synchronisée `lg:carte-trouves`, clé `possede:arme:<id>`), noms d’histoire floutés en mode sans spoiler. Carte → arsenal : la fiche d’un repère d’arme mène déjà à la fiche du guide ; lien direct vers l’écran de l’appli prévu au lot E (natif.js).

## Couverture photo (avant = après : aucune nouvelle image)
| Rubrique | Photo exacte | Visuel représentatif / modèle de base | Sans photo |
|---|---|---|---|
| Véhicules (362) | 330 | 29 | 3 (Endurex Race Bike, Fishing Boat, Kellison J4) |
| Armes (99) | 72 | 0 | 27 (surtout objets de corps à corps, ballons, outils) |
| Versions uniques d’armes (133) | 130 | 0 | 3 |
- Aucune image téléchargée ni ajoutée : règle du propriétaire (17/12) — pas de nouvelle capture d’origine Rockstar avant l’accord écrit de Take-Two ; les manques restent dans `rapports/carte/images-manquantes-17-12.json`.
- Proposition pour le site (non appliquée, gel SEO) : même tri « photos d’abord » dans le catalogue véhicules et armes, et pastille « Visuel représentatif » sur les vignettes.

## Tests (Chromium 390×844, pas d'appareil réel)
- Ordre vérifié par script : 330 photos exactes, puis 29 représentatifs, puis 3 sans photo. Comparateur Obey 8F Drafter / Karin Allander : prix 18 650 $ / 2 650 $, écart 16 000 $, 5 statistiques. Arsenal : 0/92 et bascule d'une version unique 0 → 1/132. Aucune erreur JS.
- `app-bundle` + `app-verifier` : 0 erreur.
