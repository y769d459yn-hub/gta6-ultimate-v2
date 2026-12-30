# Priorités SEO 1 et 2 — rapport avant/après (30/12/2026)

Branche : `claude/seo-p1-p2` (depuis main eeba6913). Rien n'est fusionné ni publié, et aucun build TestFlight n'a été lancé.

## 1. Véhicules

### Vérification des 20 pages du test SEO (avant toute modification)
- **Fiches test** : titre, description, H1 et URL inchangés. Seul le corps change, avec la « Réponse rapide » enrichie (c'est le traitement du test). Fiches concernées : Manchez, Hellion '95, Vigero ZX, Tailgater S, Aleutian.
- **Fiches témoins** : aucune modification, sauf une erreur avérée sur la **Stanier '55**, signalée ci-dessous.
- Infernus, Sojourn, Montagne XL et Manana '77 (témoins) : propositions seulement (§ 1.3).

### 1.1 Corrections d'erreurs avérées
| Fiche | Avant | Après | Preuve |
|---|---|---|---|
| Stanier '55 (témoin) | « édition Ultimate », « garage de Bonita Court » | Vintage Vice City Pack (bonus de précommande), garage **Shore Court**, devant l'Ocean View Hotel (Shore Drive) | Page officielle Rockstar des éditions : les objets `vvc-*` (Stanier '55 + garage) ne sont pas dans l'édition Ultimate. GTABase (tâche Exploration, chapitre 3). |
| Hauners Ridgway | « Signalé à Watson Bay. Va à Watson Bay. » | Récompense de la quête secrète des bunkers du président Russo : hangar du site de l'IAA à Big Pine, avec les codes 010317 et 085355. Ne peut être ni immatriculé ni garé. | GTABase et VGC |
| Royal Ruby Emerus | « petit garage à l'entrée du manoir (à vérifier) » | Garée devant le Vespucci Mansion : objet de valeur de l'opération illégale. Traceur standard, immatriculation 29 900 $, revente 33 000 $. | GTABase (données du jeu) et games.gg |

La correction de la Stanier '55 touche aussi l'astuce « Bonus de l'édition Ultimate » : la Stanier en est retirée, avec une note qui explique la différence avec le pack.

**Carte** : le Ridgway ne pointe plus vers Watson Bay. Son repère de fiche `v-hauners-ridgway` est conservé, masqué comme doublon du repère exact du bunker, pour que la progression des joueurs ne soit pas perdue.
- Effet de bord légitime : une Chino '65 « drapeau cubain » (repère GTABase) réapparaît. Elle était cachée par l'ancienne zone erronée du Ridgway, à 53 m.
- La carte compte maintenant 9 206 repères au total (9 205 avant) et 9 025 affichés par défaut (9 023 avant).

### 1.2 Réponses rapides enrichies (GTABase, carte d'apparition et données du jeu)
| Fiche | Avant | Après |
|---|---|---|
| Manchez | Location Thrillbillies, versions uniques selon GamesDB | Zones : Port Gellhorn > mont Kalaga > Hamlet. Clé classique, sans traceur. 2 700 $, revente 350 à 1 900 $. Versions uniques conservées. |
| Hellion '95 | Allée d'Orchard Avenue (Moses) ; zones GamesDB | Demande de Moses conservée. Zone de série : Balsero. 4 400 $, revente 550 à 3 100 $. |
| Vigero ZX | Vice Beach / Ocean Beach (une seule source, « indicatif ») | Leonida Keys > Salton > Ocean Beach. Sans clé (cloneur), traceur avancé. 28 750 $, revente 11 110 $. |
| Tailgater S | « Une seule source… à confirmer » | Southside > Stockyard > Belville. Clé classique, sans traceur. 7 650 $, revente 1 000 à 5 350 $. |
| Aleutian | « Une seule source… à confirmer » | Port Vice City > aéroport international. Clé classique, sans traceur. 8 150 $, revente 1 050 à 5 700 $. |
| Royal Ruby, Ridgway | — | Nouvelles réponses. Lien vers la solution complète des bunkers pour le Ridgway. |

Aucun emplacement inventé : ces véhicules n'ont pas de point fixe, ce sont des zones d'apparition. Chaque source est tracée dans `data/sources.json` (9 nouvelles entrées, relevées le 30/12).

### 1.3 Descriptions (CTR)
**Modifiées** : seulement sur les fiches hors test.
- Royal Ruby, avant : « Où trouver… (emplacement signalé, à vérifier) : dans un petit garage… »
  Après : « Royal Ruby Emerus dans GTA 6 : garée devant le Vespucci Mansion (Rialto Islands), objet de valeur de l'opération illégale. Gardes, traceur et prix. »
- Ridgway, avant : « …signalé à Watson Bay. Va à Watson Bay. »
  Après : « Char Hauners Ridgway dans GTA 6 : récompense de la quête secrète des bunkers du président Russo (chapitre 3). Codes 010317 et 085355, hangar de Big Pine. »
- Stanier '55 (correction d'erreur) : « …avec le Vintage Vice City Pack… garage Shore Court. »
- Les titres de ces trois fiches sont inchangés.

**Propositions** pour les fiches du test, à appliquer seulement à la fin du test, sur ta décision :
- Tailgater S : « Obey Tailgater S GTA 6 : où la trouver (Southside, Stockyard) — clé, prix 7 650 $, revente. »
- Vigero ZX : « Vigero ZX Convertible GTA 6 : apparitions à Leonida Keys, Salton et Ocean Beach. Cloneur de clés requis, traceur avancé, prix 28 750 $. »
- Aleutian : « Vapid Aleutian GTA 6 : où le trouver (Port Vice City, aéroport), clé, prix 8 150 $ et revente. »
- Manchez : ajouter les zones Port Gellhorn et mont Kalaga.
- Hellion : ajouter Balsero.

**Propositions** pour les témoins :
- Sojourn : Ambrosia > Watson Bay > Vice City, 6 500 $.
- Montagne XL : Port Gellhorn > Watson Bay > Ambrosia, 3 400 $.
- Manana '77 : Hamlet > Crosstown > Southside, 4 900 $.
- Infernus : Ambrosia > Gloriana Key, sans clé, traceur avancé.

## 2. Maillage interne
- **Glitch du hot-dog** : 1 lien entrant contextuel avant, 4 après.
  - Il est maintenant lié depuis billets marqués, revente du butin et le dossier argent rapide.
  - La fiche reçoit un bloc « Pour aller plus loin » (butin, billets marqués, argent rapide, sauvegarder).
- **Armes ↔ missions** : avant, aucune fiche mission ne liait une fiche arme (0 sur 138).
  - 10 missions reçoivent maintenant un bloc « Armes liées à cette mission ».
  - Il est calculé depuis `data/armes.json` (missions citées dans les fiches armes), pas saisi à la main.
- **Ridgway** : lié depuis les deux dossiers qui décrivent la quête (secrets, missions secondaires), et la fiche renvoie vers la solution.
- Ajout technique : les liens « glitch: » sont acceptés dans les blocs « Voir aussi » (seulement pour les glitchs publiés et fonctionnels).
- Écarté : ajouter des liens entrants vers les fiches test (comme la Tailgater S). Cela fausserait le test.

## 3. Codes des coffres
**Analyse par requête** (GSC, 3 mois et 7/12) :
- La majorité des impressions viennent de requêtes **hors GTA** :
  - « coffre fort » (142 impressions, position 84), « coffre-fort de dépôt », marques et villes belges ;
  - positions entre 70 et 95, sans clics ;
  - il n'y a rien à cannibaliser : ce sont des intentions différentes.
- Les requêtes **GTA** sont bien placées :
  - « code coffre quai des kingfishers » : 51 impressions, position 10 ;
  - « code coffre de la chambre du lieutenant » : position 10, et position 3 à 4 avec « gta 6 ».
- **La cannibalisation réelle** :
  - l'astuce et le dossier avaient deux titres presque identiques, « Codes des coffres-forts GTA 6 : … » ;
  - le 7/12, la position du dossier est passée de 18,7 à 43 quand l'astuce est apparue (position 76).

**Changements** :
- Le dossier `dossiers/codes-coffres/` devient la page de référence :
  - nouvelle description avec les codes les plus cherchés ;
  - FAQ reformulée sur les requêtes réelles (quai des Kingfishers, chambre du lieutenant) ;
  - libellé « Sunrise RV Park (quai des Kingfishers) ».
- L'astuce est recentrée sur « Comment ouvrir un coffre-fort dans GTA 6 sans le code ».
  - Nouveau titre et nouvelle description.
  - URL et contenu conservés, avec un lien vers le dossier.
- Toutes les informations et tous les liens existants sont conservés.

**Redirections** : aucune proposée à ce stade.
- `codes/` et `encyclopedie/liste-des-codes/` traitent des codes de **triche** : ce n'est pas la même intention.
- Rediriger l'astuce vers le dossier ferait perdre la méthode « sans code ». Il vaut mieux mesurer d'abord l'effet de la différenciation, sur 4 semaines.

## 4. Carte, astuces et billets marqués
- `carte/`, avant : « Map GTA 6 en français : plus de 8 000 lieux sur la carte de Leonida, dont véhicules rares… »
  Après : « Map GTA 6 interactive et gratuite en français : plus de 8 000 lieux de Leonida, véhicules rares, coffres et codes, armes, flamants roses, collections à cocher. »
- `astuces/`, avant : « Trouvez un guide GTA 6 par mission, véhicule ou activité… »
  Après : « Astuces GTA 6 en français : gagner de l'argent, vendre les billets marqués, codes des coffres, véhicules rares, glitch du hot-dog et solutions pas à pas. »
- Titres, URL et fonctionnalités inchangés.
- **Billets marqués** (source GTABase) :
  - nouvelle section « D'où viennent les billets marqués ? » : banques et prêteurs sur salaire, caisses et chambres fortes, 14 petites banques après Credit Check ;
  - sans valeur tant qu'aucun receleur ne les a blanchis ; on peut survoler un receleur sur la carte pour voir son tarif ;
  - nouvelle question de FAQ « Où trouver des billets marqués ? » ;
  - liens vers les fourgons blindés, les bijouteries et banques, et le glitch du hot-dog.

## 5. Indexation des armes et des missions (constats, sans conclusion)
| | Armes | Missions |
|---|---|---|
| Fiches | 83 (2 en noindex volontaire : wheee-disc, glr40) | 138 |
| Dans le sitemap | 81 | 138 |
| Mots, médiane (minimum) | 286 (80) | 383 (244) |
| Liens entrants contextuels, médiane (minimum) | 11 (1 : wheee-disc) | 8 (4 : hidden-charges) |
| « Détectée, non indexée » (relevé GSC au 07/12, dernier relevé par URL) | — (fiches créées après) | 132 sur 138, jamais explorées **à cette date** |
| Pages avec impressions sur 3 mois (export du 30/12) | 3 pages, 9 impressions | page `missions/` (611) + **62 fiches** (607) |

**Clarification de l'incohérence** :
- Les deux chiffres sont exacts, mais ils ne portent pas sur la même période.
- Au 07/12, 132 fiches missions n'avaient jamais été explorées.
- Sur les trois mois jusqu'au 30/12, 62 fiches missions ont obtenu des impressions. Elles ont donc été explorées et indexées après le 07/12.
- L'export de couverture du 25/12 ne donne plus le détail par URL : 246 pages « détectées, non indexées » sur tout le site, sans répartition.
- L'état actuel exact de chaque mission est donc inconnu. Au moins 62 sur 138 ont été indexées ; les 76 autres ne le sont peut-être pas encore.
- Les armes, publiées vers le 16/12, n'ont presque aucune impression (3 pages) : c'est le vrai point bloquant.
- L'inspection des 6 URL ci-dessous, et un export par URL de « Détectée, actuellement non indexée », permettront de trancher.

**Hypothèses**, non démontrées :
- priorité d'exploration faible pour un domaine récent ;
- page `missions/` d'environ 23 500 mots qui reprend environ 28 % des phrases de chaque fiche (duplication interne) ;
- maillage armes ↔ missions inexistant jusqu'ici (corrigé en partie).

Aucun obstacle technique n'a été trouvé (canonical, robots, sitemap et statut 200 sont corrects).

**Six URL à inspecter dans Search Console** :
1. https://gta6facile.fr/armes/
2. https://gta6facile.fr/armes/kalinga-50/
3. https://gta6facile.fr/armes/m350/
4. https://gta6facile.fr/missions/
5. https://gta6facile.fr/missions/sunset/
6. https://gta6facile.fr/missions/hidden-charges/

## 6. Analyse de la chute
**Faits**, toutes pays et appareils confondus, semaines complètes du lundi au dimanche :
| Semaine | Impressions | Position | CTR |
|---|---|---|---|
| 24–30/11 | 20 388 | 8,4 | 2,6 % |
| 22–28/12 | 936 | 15,7 | 9,0 % |

- **Marque** (6 requêtes) : position 1,0 à 1,6, 498 des 728 clics attribués. La demande de marque n'a pas chuté.
- **Hors marque** : 230 clics pour 12 631 impressions sur 3 mois. C'est là que se trouve la baisse.
- Mobile : position 8,2. Ordinateur : position 26,4. France : 1 243 des 1 368 clics.
- Les impressions quotidiennes passent de 1 039 (03/12) à 271 (05/12), puis la position tombe entre 36 et 42 du 06 au 09/12.

**Lecture** (hypothèse) :
- La chute est surtout une perte de positions sur les requêtes véhicules hors marque.
- Une baisse de la demande seule n'expliquerait pas −74 % en deux jours. La hausse du CTR vient de la part grandissante des requêtes de marque.
- À confirmer avec les exports manquants : comparaison « 28 jours contre la période précédente » filtrée France et mobile, avec les onglets Requêtes et Pages ; même export avec un filtre regex marque et hors marque.

## Tests
- `npm test` : 848 pages, 0 erreur, 0 alerte.
- `app-bundle` : 852 pages. `app-verifier` : 0 erreur, 0 alerte.
- `app-contenu` : hash de code ab3df40f, identique à la production. Le paquet distant reste accepté par les builds 175 et antérieurs.
- seo-diff contre main : 7 changements de titre ou description, tous listés ci-dessus et inscrits dans `autorisations.json`. Aucune page retirée. Sitemap et robots.txt identiques.
- `seo_registre` : alertes déjà présentes avant ce travail, plus la Stanier '55 (correction d'erreur signalée).
- Essais navigation : 18/18 en 390×844 et en 820×1180. Essais carte : 29/29 sur les deux formats.
- Banc de compatibilité contre le paquet 1.0.0 et le build 175 : tous les contrôles OK sauf un, dont sauvegardes, hors ligne, retour arrière, pages glitch retirées, 0 erreur JavaScript et 0 erreur 404.
  - Un seul KO : le nombre de repères attendu, codé en dur (9 017). Il y en a 9 019, avec les 2 ajouts légitimes décrits au § 1.1.

## Contrôles avant fusion (30/12, après validation du propriétaire)

**Sources revérifiées** (pages relues le 30/12) :
- **Stanier '55** : sur la page officielle Rockstar des éditions, l'objet `vvc-vapid-stanier` porte `ultimate:false` et `vintage-vice-city:true`, alors que `classic-cars` porte `ultimate:true`.
  - GTABase : « incluse dans le pack Vintage Vice City, bonus de précommande », « garée devant l'Ocean View Hotel sur Shore Drive ».
  - GTABase, article sur les receleurs : « The Shore Court Garage, part of the Vintage Vice City Pack ».
- **Royal Ruby** : GTABase indique « one of the Key Valuables of Vespucci Mansion », « Standard Tracker », 29 900 $ et revente 33 000 $.
- **Ridgway** : GTABase et VGC concordent (codes 010317 et 085355, char impossible à immatriculer, fusil Cold War 556).
- **Fiches test** : zones de la carte thermique GTABase, clé traditionnelle ou cloneur, prix et revente. Tout est conforme, texte par texte.

**Repères de la carte** :
- Avant : 9 205 au total, 9 017 affichés par défaut. Après : 9 206 et 9 019.
- Les deux repères en plus :
  - Le repère exact du Ridgway au bunker, `o-standout-vehicle-063`, est maintenant affiché, la fiche étant confirmée.
  - La Chino « drapeau cubain », `o-vehicle-spawn-095`, était masquée par l'ancienne zone erronée du Ridgway, à 53 m.
- Aucun identifiant de repère retiré par rapport à main. `v-hauners-ridgway` est conservé, masqué comme doublon, et la progression liée reste lue.
- Le banc de compatibilité a été actualisé : nouveaux nombres attendus, contrôle « code identique » pour la 1.0.2, nouveau libellé du garage en 1.0.2.

**Compatibilité** (simulation Chromium avec les modules natifs simulés) :
| Version | Résultat |
|---|---|
| 1.0.0 | 25/25 |
| 1.0.1 | 25/25 |
| 1.0.2 (build 175, code ab3df40f) | 25/25 |

Les contrôles couvrent les sauvegardes invité, les missions cochées, le garage, les favoris, le mode hors ligne, le retour arrière, et vérifient qu'il n'y a ni erreur JavaScript ni page 404.

**Test SEO** : les modifications sont consignées dans `data/seo-test.json` (champ `journal`).
- Rupture de série à la date de mise en ligne.
- 5 fiches test enrichies, corps seulement.
- 1 témoin corrigé (Stanier '55), à exclure des comparaisons ou à analyser à part.
- 9 témoins inchangés.

**Non-régression** :
- `npm test` 0 erreur ; `app-verifier` 0 erreur ; hash de code ab3df40f.
- Navigation 18/18 et carte 29/29, sur les deux formats.
- seo-diff : les 7 mêmes changements, sitemap et robots.txt identiques.

**Sauvegarde** : workflow « Sauvegarde complète » lancé sur main eeba6913 (release brouillon), plus un bundle git local.
