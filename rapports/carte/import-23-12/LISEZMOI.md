# Import de la carte communautaire du 23/12/2026 (branche claude/carte-import-communautaire, non fusionnée)

Source : Open GTA 6 Map (fbritoferreira), révision 5e217a2, licence CC BY 4.0 (données et tuiles ; crédit affiché sur la carte, inchangé). Les captures de la source et la carte du jeu restent la propriété de Rockstar/Take-Two : aucune n'est importée.

Méthode (outil `tools/carte_import_analyse.py`, résultat `bilan.json`) : chaque lieu de la source est comparé aux 8 191 repères publics (identifiant, coordonnées, nom traduit, catégorie publique, sous-catégorie). Aucune addition automatique des deux bases ; aucune suppression ni fusion.

| Classe | Nombre | Traitement |
|---|---|---|
| Identiques (même identifiant, < 10 unités) | 7 215 | conservés tels quels |
| Identiques, nom différent à la source | 100 | conservés (nos noms français) |
| Nouveaux avec capture en jeu | 1 007 | importés (1 003 affichés : 4 écartés par le contrôle de doublons du build) |
| Doublons probables ou identiques sous un autre identifiant | 209 | écartés → `tools/carte-import-attente.json` |
| Proches à vérifier (même type, 40–80 unités) | 65 | 50 importés après comparaison (capture, description précise et différente du voisin), 15 en attente |
| Sans capture en jeu | 44 | en attente |
| Positions corrigées par la source (avec capture) | 5 | reprises, identifiants inchangés |
| Doublons déjà écartés avant l'import (`tools/carte-doublons.json`) | 8 | écartés (ligne absente de la première version du rapport) |
| Cartes à collectionner | 596 | hors périmètre (outil dédié) |
| Types exclus (829) et non pris en charge (23) | 852 | hors périmètre |
| **Total des lieux de la source** | **10 101** | 7 215 + 100 + 1 007 + 209 + 65 + 44 + 5 + 8 + 596 + 852 |
| Contradictions | 0 | — |

Hors total (ce sont nos repères, absents de la source) : 68 repères retirés par la source → 46 masqués (`data/carte-masques.json`, données et identifiants conservés, progression et favoris intacts), 22 réactivés car le même objet est toujours à la source sous un autre identifiant (14 tenues reclassées en « Tenue à récupérer » comme à la source).

Repères publics de la carte : 8197 avant l'import → 9205 après (masquage et 50 cas proches inclus).

Statut affiché : tous les nouveaux repères sont « à vérifier » ; véhicules avec capture = « apparition observée », pas emplacement garanti ; autres = position communautaire.
Gel SEO : titre/description de carte/ (« plus de 8 000 lieux ») et de collection/montre-de-luxe/ (44) figés dans `data/seo-gel-collections.json` ; registre SEO identique à l'avant-import.
Traductions : 932 descriptions et 551 noms ajoutés à `tools/traductions/` ; relecture intégrale des 1 557 textes le 23/12 (73 corrections), étages : convention déjà en place (« second floor » = premier étage).
