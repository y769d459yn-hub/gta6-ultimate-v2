# Audit SEO du 29/12/2026 (fin du gel) — branche claude/seo-audit-garages

Objectif du propriétaire : TOP 3 Google France. Rien n'est en production : propositions à valider.
Outil : `python3 tools/audit_seo.py docs <sortie.json>` (build local, 851 pages). Détail : `audit-technique.json`.

## 1. Faits constatés (build du 29/12, avec les 21 nouvelles fiches)
| Contrôle | Résultat |
|---|---|
| Pages indexables / plan du site | 835 / 830 ; les 5 écarts sont d'anciennes adresses de l'encyclopédie redirigées (canonical vers la nouvelle page) : normal |
| Plan du site | 0 URL absente, 0 URL non indexable, robots.txt inchangé |
| Titres dupliqués | 0 |
| Descriptions dupliquées | 0 (hors pages de redirection) |
| H1 | 1 par page (hors redirections) |
| Canonical | cohérent partout (hors redirections) |
| Données structurées | 100 % des pages : BreadcrumbList (808), VideoGame (614), WebPage (442), Article (238+21), FAQPage (27+21), ItemList, NewsArticle |
| Images sans texte alternatif | 0 |
| Liens internes cassés | 0 |
| Titres > 60 caractères | 65 (risque de coupure dans Google) : 40 véhicules, 9 astuces, 5 lieux, 3 actualités, 3 encyclopédie/dossiers, 1 collection, 1 mission… |
| Descriptions < 110 caractères | 161 (92 véhicules, 37 armes, 16 astuces) |
| Pages < 250 mots (corps) | 329 (189 véhicules, 44 astuces, 29 armes, 29 encyclopédie) |
| Pages recevant ≤ 1 lien interne | 17 réelles (12 véhicules, 2 actualités, jerry-can, le-pitch, partenaires) |
| HTML > 300 Ko | 9 (carte-a-collectionner 1,2 Mo, caisse-jaune 1,3 Mo, véhicules 511 Ko, missions 480 Ko…) |

### Performances mobiles (iPhone 13 émulé, CPU ×4, réseau ralenti, serveur local sans compression)
| Page | LCP | CLS | Éléments DOM |
|---|---|---|---|
| Accueil | 0,46 s | 0 | 619 |
| Carte | 1,58 s | 0 | 1 070 (5,8 Mo de tuiles/données) |
| Véhicules | 0,49 s | 0,001 | 5 832 |
| Missions | 0,53 s | 0 | 9 419 |
| Garages (liste) | 0,50 s | 0 | 1 715 |
| Fiche garage | 0,57 s | 0,033 | 575 |
| Caisse jaune / Cartes à collectionner | 0,55 s | 0 | 13 719 / 13 530 |
Mesure de laboratoire, à confirmer sur le terrain (Search Console > Signaux Web essentiels).

### Indexation
- **Aucune donnée Search Console depuis le 10/12** : positions, impressions et pages « détectées, non indexées » ne peuvent pas être réévaluées sans un nouvel export (Pages + Performances, 3 derniers mois).
- Référence du 10/12 : 453 indexées / 793 connues ; 191 détectées non indexées (dont 104 missions principales). Les propositions A–G de `diagnostic-24-12/recommandations.md` restent valables et n'ont pas été appliquées.

## 2. Hypothèses (non prouvées)
- Le blocage des missions en « détectée » relève plus probablement du budget d'exploration d'un site jeune que d'un défaut technique (aucun trouvé).
- Les pages très lourdes (13 000 éléments) peuvent ralentir l'exploration et l'INP sur téléphones modestes.

## 3. Déjà fait sur la branche (à valider)
1. **21 fiches garages** `encyclopedie/garages/<id>/` (nouvelles URL, aucune URL existante modifiée) :
   - titre « <Nom> GTA 6 : prix, emplacement et obtention » (≤ 60 car.), H1 « <Nom> dans GTA 6 », description dédiée 108–149 car. ;
   - illustration IA avec la mention « aspect du lieu non vérifié », exclue des données structurées ;
   - En bref, l'essentiel (prix, réduction, places, chapitre, zone), comment l'obtenir, véhicule remis, point incertain, FAQ (FAQPage), garages proches (distance réelle sur la carte), même type, lien quartier, date de vérification (29/12) ;
   - 240–380 mots : uniquement des données vérifiées, rien d'inventé.
2. **Maillage** : chaque garage de la liste renvoie à sa fiche ; les 7 fiches véhicules remis avec un garage (Growler, Cheetah '95, Tempesta, Dominator Buggy, Stanier '55, Venturas BLVD Elegy, Ganado) affichent « Garage associé ».
3. Contrôle : `npm test` 0 erreur ; titres, descriptions, H1 et canonicals des pages existantes **inchangés** (seo-diff) ; plan du site +21 URL.

## 4. Propositions (non appliquées, par priorité)
| # | Proposition | Intérêt | Ampleur |
|---|---|---|---|
| P1 | Me transmettre un export Search Console (Pages + Performances 3 mois) | indispensable pour cibler le TOP 3 sur des requêtes réelles | — |
| P2 | Raccourcir les 65 titres > 60 car. sans changer le mot-clé principal (ex. « Airgator Airboat '09 GTA 6 : où le trouver »), en commençant par les pages qui ont des impressions | meilleur taux de clic | 65 titres, par lots de 10 après mesure |
| P3 | Liens contextuels vers les 12 véhicules et 5 pages à 1 seul lien interne (depuis les guides, véhicules similaires, lieux) | exploration et indexation | 17 pages cibles |
| P4 | Pagination ou chargement progressif sur caisse-jaune, carte-a-collectionner, missions (DOM 9 000–13 700) en gardant tout le texte indexable | performance mobile, exploration | 3 pages |
| P5 | Missions principales (104 non explorées) : demandes d'indexation manuelles par vous, 5–10 au plus (sélection F déjà prête) | indexation | manuel |
| P6 | Enrichir les fiches véhicules < 250 mots seulement avec des faits sourcés (pas de remplissage) | qualité perçue | au cas par cas |
| P7 | Descriptions < 110 car. : les compléter seulement pour les pages avec impressions | taux de clic | après P1 |
| P8 | Données structurées : `VideoGame` + `Article` partout ; ajouter `ItemList` sur les listes de garages et de véhicules si absent | résultats enrichis limités | faible |

Non proposé : aucun changement d'URL, aucune fusion ou suppression de page, aucune modification en série des pages du test SEO (data/seo-test.json) sans votre accord.

## 5. Points à signaler
- CLAUDE.md décrit encore le gel SEO et l'interdiction des images IA : à mettre à jour par vous (je ne le modifie pas).
- La branche part de `claude/garages-premium` (illustrations nécessaires aux fiches) : elle doit être fusionnée **après** celle-ci.
