# Aperçu fonctionnel : « Toutes les variantes » et nouveaux filtres (11/12/2026)

Branche d'aperçu, **non publiée** (gel SEO jusqu'au 24/12). Seule la page `vehicules/` change : titre, description, H1, canonical, robots et plan du site identiques à `main` (contrôle cmp-seo : 0 différence). Aucune fiche, aucune page du test SEO modifiée.

## Ce qui fonctionne
- Trois nouveaux filtres : **Présence confirmée**, **Avec photo**, **Avec variantes** (en plus de « Emplacement connu », du type et de la recherche).
- Section **Toutes les variantes** : 32 modèles, 83 fiches ; chaque modèle s'ouvre pour comparer ses versions (photo + lien vers la fiche). Images en chargement différé.
- Données : `data/familles-variantes.json` (familles d'au moins 2 fiches du même modèle).

## Mesures (Chromium, serveur local)
| | Ordinateur 1366 px | iPhone 13 (émulé) |
|---|---|---|
| Chargement de la page | 0,12 s | 0,24 s |
| Cartes véhicules | 314 | 314 |
| Éléments HTML | 5 370 | 5 370 |
| Filtre « Avec variantes » | 83 véhicules | 83 véhicules |
| Filtres photo + confirmée | 73 véhicules, 0,12 s | 73 véhicules, 0,12 s |
| Erreurs JavaScript | 0 | 0 |

## Captures
`ordi-*.jpg` et `iphone-*.jpg` : filtre « Avec variantes », section complète, famille Bison ouverte.

## Points ouverts
- 6 fiches de variantes sans photo apparaissent dans la section (voir `dossier-images-ia-11-12.md` sur la branche inventaire).
- Filtres « gratuit », « mission » et « traceur » non ajoutés : données sourcées pour 64 fiches seulement.
