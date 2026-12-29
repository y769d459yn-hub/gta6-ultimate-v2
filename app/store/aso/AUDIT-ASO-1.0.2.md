# Audit ASO App Store : GTA 6 Facile 1.0.2 (29/12/2026)

Faits constatés (F) et recommandations (R) sont séparés. Aucun volume de recherche n'est donné : Apple ne publie pas ces volumes, et aucun outil payant n'a été utilisé.

## 1. Faits constatés sur la fiche en ligne (F)
Source : fiche publique d'Apple (API iTunes Lookup, FR, 29/12).

| Élément | État |
|---|---|
| Identifiant, nom | id6848823019, « GTA 6 Facile », version 1.0, sortie le 27/12/2026 |
| Sous-titre | « Guide de fan non officiel » : ne contient aucun mot recherché par les joueurs |
| Catégories | Référence, Divertissement ; classement 17+ |
| Avis | 0 |
| Captures | 6 iPhone, 6 iPad ; aucun aperçu vidéo |
| Taille | 162,6 Mo |
| **Langues affichées** | **EN uniquement**. L'appli ne déclare pas le français (`CFBundleDevelopmentRegion = en`), donc l'App Store indique « Anglais » pour une appli entièrement en français. Effet probable sur la confiance et la conversion des joueurs francophones (R). |
| Description | « Des milliers d'emplacements » est vrai : 9 199 repères. « Statistiques et performances vérifiées » est trop général : des fiches gardent des mentions « à confirmer ». À remplacer. |

## 2. Positions dans la recherche (F, indicatives)
- **Mesure** : API iTunes Search (FR, 29/12), sans compte, 50 résultats au plus. Cette API n'est pas identique à la recherche de l'App Store. Positions à confirmer dans App Store Connect → Analytics une fois les données disponibles.
- **Recherches non mesurées** : « gta 6 carte » et « gta map » n'ont pas répondu (erreur de l'API, deux essais).

| Recherche | Position de GTA 6 Facile | Trois premiers |
|---|---|---|
| gta 6 facile | 1 | GTA 6 Facile |
| gta 6 | absente des 45 | Life : carte et codes GTA 6 ; Cheat Hub ; GTA 5 Mobile… |
| gta 6 armes | 21 / 21 | Leonida Map & Guide ; Leonida Map: GTA 6 ; GTA 6 Codes et carte |
| gta 6 soluce | 43 / 44 | Life ; GTACity ; Cheat & Collect |
| gta 6 véhicules | 45 / 45 | GTA VI Manual ; Leonida Map: GTA 6 ; Codes pour GTA VI |
| gta 6 astuces, codes, guide, map, missions, secrets, leonida, vice city carte | absente des ~50 | Life, Cheat Hub, GTACity, Leonida…, Vice Navigator… |

Lecture : l'appli, publiée depuis 2 jours et sans avis, n'est trouvée que par son nom. Les applis en tête ont des centaines d'avis (Life : 874 avis, 4,89).

## 3. Concurrents (F)
Source : texte de leurs fiches publiques. Les images de leurs captures n'ont pas été analysées : l'hôte des images d'Apple est bloqué dans cet environnement et n'a pas été contourné.

| Appli | Avis (note) | Sortie | Langues | Achats intégrés | Force | Faiblesse |
|---|---|---|---|---|---|---|
| Life : carte et codes GTA 6 | 874 (4,89) | 18/11 | 44 | oui | carte, soluce, trophées à cocher, actus ; leader sur presque toutes les recherches | multi-jeux, généraliste |
| Codes pour GTA VI (6) | 762 (4,71) | 2010 (fiche ancienne reconvertie) | 19 | oui | « Tous les 61 codes PS5 et Xbox » : promesse nette | codes seulement |
| Cheat Hub: GTA 6 Games Mods | 650 (4,48) | 2025 | 44 | non | GTA V + GTA VI, codes, cartes | contenu dispersé, sous-titre vide |
| heymandy : Carte pour GTA 6 | 110 (4,99) | 09/12 | 2 | oui | ton direct, carte + « ce que tu as trouvé » | 659 Mo |
| GTACity | 44 (4,66) | 20/11 | 16 | oui | anglais, armes, loadouts | pas hors ligne |
| Leonida 100 % | 14 (4,71) | 15/11 | 13 | oui | 100 %, éléments manquables | peu d'avis |
| 8 autres (Leonida Map, Vice Navigator, Cheat & Collect…) | 0 à 9 | 09-12/2026 | 1 à 44 | oui | carte hors ligne, collections | peu d'avis |

Les sous-titres lus par l'API sont en partie faux (ex. « Kanji, vocabulaire, JLPT » pour une appli GTA) : ils ne sont pas cités ici.

Constats :
- presque tous ont des achats intégrés ;
- la plupart sont multilingues ;
- plusieurs promettent le hors ligne ;
- aucun ne met en avant à la fois « gratuit, sans pub, sans achat » et un contenu entièrement en français.

## 4. Différenciation (R)
1. **Gratuit, sans publicité, sans achat intégré** : rare chez les concurrents. À dire dès le premier visuel et dans la 1re ligne de la description.
2. **Entièrement en français**, avec la langue FR déclarée : rare et vérifiable. Correctif proposé sur la branche (prochain build).
3. **Chiffres exacts** (9 199 repères, 109 + 29 missions, 362 véhicules, 61 codes PS5/Xbox) plutôt que « des milliers ». Ils sont à revoir à chaque mise à jour du contenu.
4. **Hors connexion réel** : tout le guide est intégré (133,8 Mo), et l'écran « Contenu hors ligne » le montre.
5. **Le premier levier est les avis** : fenêtre native d'Apple après des succès (voir § 6), et un lien « Laisser un avis » dans la fiche du site après accord.

## 5. Règles Apple respectées (F)
- **Mots-clés** : pas de marque d'autrui (règle 2.3.7), pas de répétition du nom ni du sous-titre, virgules sans espace.
- **Captures** : écrans réels de l'appli ; aucune fonction absente ; aucune image d'origine Rockstar (règle 5.2 et décision du propriétaire).
- **Aperçu vidéo** : images de l'appli seulement, 15 à 30 s, piste audio présente. Point de vigilance : interface filmée dans Chromium et non sur un iPhone (voir la fiche, § 6).
- **Demande d'avis** : API native, jamais sur un bouton, plafond d'Apple de 3 affichages par an, jamais au premier lancement.
- **Non officiel** : sous-titre, début et fin de description.
- **Modifiable sans nouvelle version** : texte promotionnel, ressources d'en-tête et de recherche (Asset Library), pages produit personnalisées. Tout le reste passe par la version 1.0.2.

## 6. Demande d'avis et signalement (R, code prêt sur la branche, prochain build)
- **iOS** : `AppStore.requestReview(in:)`, ou `SKStoreReviewController` avant iOS 16, dans le module natif `Contenu` (méthode `demanderAvis`).
- **Conditions** :
  - au moins 4 lancements, sur 2 jours distincts ;
  - première ouverture il y a au moins 3 jours ;
  - au moins 3 succès : mission marquée faite, objet trouvé, secret découvert ;
  - au plus une demande tous les 120 jours et 3 par an ; l'appli doit être au premier plan.
- **Déclenchement** : 1,8 s après le message de confirmation d'un succès.
- **Android** : rien n'est ajouté (la fenêtre Google Play exigerait une nouvelle bibliothèque). À décider plus tard.
- **Signaler un problème** : existe déjà (Paramètres → « Signaler un problème », et « Signaler une erreur sur cette fiche » en bas des fiches), par e-mail à contact@gta6facile.fr.
  - Proposition sans build : ajouter « ou suggérer une amélioration » au libellé lors d'une prochaine mise à jour de contenu. Ce libellé est dans le code de l'interface : il ne change qu'avec un build.
- **Essai ciblé** : `app/scripts-ci/essai-avis.cjs`, 11/11.

## 7. Plan de test A/B et pages produit personnalisées (R, gratuit, dans App Store Connect)
- **Product Page Optimization**, après au moins 2 à 3 semaines de données :
  - **test 1** : 1re capture, « carte » contre « codes PS5/Xbox » ;
  - **test 2** : icône inchangée ; sous-titre impossible à tester (non pris en charge par Apple).
  - Une seule variable par test, 50 % du trafic, au moins 7 jours, arrêt au seuil de confiance d'Apple.
- **Pages produit personnalisées** : l'ordre des captures change selon le lien utilisé.
  - « Codes » : pour TikTok et Instagram ; captures 3, 1, 5.
  - « Carte » : pour le site et Facebook ; captures 1, 6, 8.
  - Lien propre à chacune, suivi dans Analytics.

## 8. Points techniques 1.0.2 (F)
Résultats existants réutilisés : build 145, fichiers inchangés depuis. Essais rejoués seulement pour le code modifié sur cette branche.

| Point | Résultat | Type |
|---|---|---|
| Flèches retour, navigation | 18/18 (essai-navigation), build 145 | simulé (Chromium) |
| Carte : relance, zoom et dézoom, regroupements | 29/29 (essai-carte) sur 5 tailles ; 20/20 (essai-carte-zoom) | simulé |
| Carte, Android : relance réelle (force-stop) et zoom | tout est ✓ en CI (run 52494568454) | émulateur Android |
| Fluidité CPU ×4 (médiane, 390 × 844) | 17 ms (33 ms avant) ; Android CI : 216 ms (anomalie non bloquante, notée) | simulé |
| Hors ligne, mises à jour de contenu, compatibilité 1.0.0 et 1.0.1 | banc 25/25 | simulé (banc de compatibilité) |
| Comptes séparés, favoris, missions et progression conservés | banc de compatibilité et essais de mise à jour : conservés | simulé |
| iPhone réel | protocole en 9 points remis le 29/12 ; **à faire par le propriétaire** sur le build 145 | appareil réel |
| Poids | 162,6 Mo installés (fiche) ; contenu intégré 133,8 Mo, sous la limite de 140 Mo | mesuré |
| Xcode 27 | les builds 141 et 145 sont produits et acceptés par TestFlight | CI |
| Code de cette branche | demande d'avis : essai ciblé 11/11 ; chaîne `npm test`, `app-bundle`, `app-verifier` et essais rejoués : voir le compte rendu de la PR | simulé |
