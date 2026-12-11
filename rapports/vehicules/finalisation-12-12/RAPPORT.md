# Finalisation de l'encyclopédie des véhicules (12/12)

Branche `claude/vehicules-finalisation` : regroupe #214, #215, #216, #220, #221 et #222, plus le travail du 12/12. À fusionner seulement après le bilan SEO du 24/12, avec l'accord du propriétaire.

## Chiffres
| | |
|---|---|
| Fiches véhicules | 362 (314 sur main) |
| Image exacte (GTA 6) | 326 |
| Visuel représentatif (mention affichée) | 31 (4 variantes GTA 6, 27 anciens GTA) |
| Sans image | 5 : Blade 500, Bobcat 500 '55, bateau de pêche, Rugger Fortune, Rugger Hemming |
| Nouvelles fiches | 48 (27 de #216, 21 le 12/12) |
| Statuts corrigés | 17 (6 véhicules coupés du jeu passés « non confirmé », 11 confirmés avec une source reconnue) |
| Repères de carte rattachés | +56 le 12/12 (+76 avec #221) |

## Règles appliquées
- Une source reconnue suffit (GTA Wiki, GTABase). Contenu coupé repéré avec l'infobox GTA Wiki (`cutcontent`).
- Images : uniquement des images existantes (GTA Wiki, crédits conservés), jamais d'IA. Cas 3 et 4 : « Visuel représentatif (…) » sous l'image et dans le texte alternatif.
- Gel SEO : titres et descriptions de 25 fiches figés (`data/seo-gel-vehicules.json`). Un visuel représentatif ne fait jamais passer la description à « Photo et caractéristiques ». Reste : S23 CCS (correction autorisée) et le compteur de la page Véhicules.
- Fiches du test SEO : titre, description et H1 inchangés. Seul le corps change (nombre de repères liés, #214/#221). Le Comet '88 (o-standout-vehicle-272) et la correction du Mesa (véhicule coupé) ne sont pas appliqués.

## Restant
- Images introuvables en qualité suffisante : les 5 fiches ci-dessus.
- Liberator / Marshall : doublon probable, non fusionné sans preuve.
- Repères ambigus : voir `rapports/carte/reperes-12-12.json` (non_resolus).
- Prix et sièges : aucune source reconnue supplémentaire (les listes GTABase n'en donnent pas).

Captures : `iphone-*.jpg`, `ordi-*.jpg` (0 erreur JavaScript).
