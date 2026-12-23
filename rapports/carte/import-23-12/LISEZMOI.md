# Import de la carte communautaire du 23/12/2026 (branche claude/carte-import-communautaire, non fusionnée)

Source : Open GTA 6 Map (fbritoferreira), révision 5e217a2, licence CC BY 4.0 (données et tuiles ; crédit affiché sur la carte, inchangé). Les captures de la source et la carte du jeu restent la propriété de Rockstar/Take-Two : aucune n'est importée.

Méthode (outil `tools/carte_import_analyse.py`, résultat `bilan.json`) : chaque lieu de la source est comparé aux 8 191 repères publics (identifiant, coordonnées, nom traduit, catégorie publique, sous-catégorie). Aucune addition automatique des deux bases ; aucune suppression ni fusion.

| Classe | Nombre | Traitement |
|---|---|---|
| Identiques (même identifiant, < 10 unités) | 7 215 | conservés tels quels |
| Identiques, nom différent à la source | 100 | conservés (nos noms français) |
| Nouveaux avec capture en jeu | 1 007 | importés (1 003 affichés : 4 écartés par le contrôle de doublons du build) |
| Doublons probables ou identiques sous un autre identifiant | 209 | écartés → `tools/carte-import-attente.json` |
| Proches à vérifier (même type, 40–80 unités) | 65 | en attente |
| Sans capture en jeu | 44 | en attente |
| Positions corrigées par la source (avec capture) | 5 | reprises, identifiants inchangés |
| Retirés à la source (signalements, doublons) | 68 | conservés, liste `a-decider.json` (décision du propriétaire) |
| Contradictions | 0 | — |
| Cartes à collectionner / types exclus | 596 / 852 | hors périmètre (outils dédiés) |

Statut affiché : tous les nouveaux repères sont « à vérifier » ; véhicules avec capture = « apparition observée », pas emplacement garanti ; autres = position communautaire.
Gel SEO : titre/description de carte/ (« plus de 8 000 lieux ») et de collection/montre-de-luxe/ (44) figés dans `data/seo-gel-collections.json` ; registre SEO identique à l'avant-import.
Traductions : 887 descriptions et 513 noms ajoutés à `tools/traductions/` (relecture par échantillon).
