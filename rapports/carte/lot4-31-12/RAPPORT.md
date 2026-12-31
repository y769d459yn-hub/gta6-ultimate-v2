# Carte, lot 4 : organisation, recherche, progression (31/12/2026)

Branche `claude/carte-fiches-lot4`, partie du haut du lot 3 (#314). Rien n'est fusionné ni publié, aucune soumission aux stores, aucune écriture en production.
Les six maquettes ont servi de guide de mise en page. Aucune n'est importée. Aucune de leurs coordonnées, aucun nom, aucune quantité ni aucun texte factuel n'est repris. Le fond de carte, les crédits, les catégories, les captures authentiques et la palette du projet sont conservés.

## 1. Ce qui est propre au lot 4

| Domaine | Fichiers |
|---|---|
| Composant commun des six écrans (barre, Filtres, Recherche, Mes repères, Ma progression, Prochain à trouver) | `app/ui/appli-carte-l4.js`, `app/ui/appli-carte-l4.css` (nouveaux, appli seulement) |
| Raccordement à la feuille du lot 3 (« Prochain à trouver », « Ma progression » sur une fiche de collection ; vue d'avant mémorisée) | `app/ui/appli-carte.js` |
| Exposition des fonctions existantes au composant (aucune nouvelle logique de comptage) | `scripts/app-bundle.mjs` |
| Sous-catégories manquantes, synonymes, traduction « Yellow Loot Box » | `data/site.json`, `scripts/build.mjs` (règle `defaut`) |
| Recherche : nombre de résultats paramétrable (le site garde 9) ; recentrage périmé à la fermeture corrigé | `src/carte.js` |
| Six pictogrammes allégés | `src/carte-pictos.js` |
| Plafond interne du paquet : 140 Mio conservé, mention obsolète des 150 Mo corrigée | `scripts/app-verifier.mjs` |
| Essai des parcours du lot 4 ; essais existants adaptés à la nouvelle barre | `app/scripts-ci/essai-l4.cjs`, `essai-carte.cjs`, `essai-fiches.cjs`, `essai-migration.cjs` |

Le résultat cumulé (lots 1 à 4) part de `main` (1dde1fdf), qui est inclus. La fusion à blanc ne donne aucun conflit. Côté site, seul le texte de `carte/index.html` change par rapport à `main` : titres, descriptions, H1, URL, sitemap et robots.txt sont identiques.

## 2. Organisation des catégories

### Audit (avant → après, 9 200 repères)

| Constat au lot 3 | Correction |
|---|---|
| 227 véhicules sans sous-catégorie, invisibles dès qu'un sous-filtre véhicule était coché | sous-catégorie « Autres véhicules » (règle `defaut` : seulement les repères qu'aucune autre ne retient) |
| Collections « Autres objets » : 1 902 repères (52 %) | Caisses jaunes 1 079, Conteneurs SCOOP 395, Magazines et BD 189, Street art 117, Tenues 99 ; il reste 23 « autres » |
| 36 parkings sans sous-catégorie | « Parkings » (Commerces et services) |
| 19 labos Kitty Litter sans sous-catégorie | rangés dans Argent > gains |
| 8 événements aléatoires (secrets) sans sous-catégorie | « Événements étranges » |
| 14 « Mission secondaire » rangées sous Activités | catégorie Missions, sous-catégorie « Missions secondaires » |
| **304 repères sans sous-catégorie** | **0** |

Aucun identifiant n'est renommé et aucune catégorie n'est supprimée. Les 11 homonymes entre catégories (commerce et lieu de mission, WAiNK et monument, ponts) sont de vrais doubles rôles, pas des doublons ; la recherche les distingue par leur secteur. Ces corrections ne touchent que les données : la 1.0.2 les reçoit aussi (vérifié, § 6).

### Familles de filtres (écran 02)

Huit familles de présentation couvrent les dix catégories : Véhicules · Argent et braquages · Armes · Collections · Missions et activités · Secrets · Commerces et services · Propriétés et garages.
- Chaque ligne affiche un pictogramme et un compteur ; elle donne accès aux sous-types, en cases à choix multiple.
- Les compteurs tiennent compte de la région et de « À trouver ». Ils comptent les repères uniques (un repère présent dans deux familles n'est compté qu'une fois dans le total). Une famille décochée garde son compteur.
- Le bouton principal annonce le total réel. Mesure : « Afficher 8 940 repères », pour 8 940 repères uniques.
- Les filtres s'appliquent en une fois. Fermer sans appliquer annule le brouillon. « Réinitialiser » remet seulement les filtres par défaut. Favoris, repères personnels et progression ne sont jamais touchés (vérifié).

### Raccourcis (écran 01)

La barre propose Filtres, À trouver et Favoris, plus « Voir la liste » et « Mes repères ».
- Les catégories actives apparaissent en puces qu'on peut retirer.
- « À trouver » est réversible et annonce son état actif. Il ne masque que les objets de collection déjà trouvés.
- Les regroupements suivent le zoom, comme au lot 2 ; aucun point n'est supprimé.
- La première ouverture, sans filtre mémorisé ni lien profond, affiche toutes les catégories. Les filtres mémorisés restent prioritaires.

## 3. Recherche transversale (écran 03)

- La recherche porte par défaut sur toutes les catégories et toutes les régions, même quand un filtre est actif. Exemple : filtre Véhicules actif et « cofre » saisi. Les coffres-forts sont trouvés sous « Hors du filtre Véhicules », sans effacer le filtre ni déplacer la carte.
- La portée se choisit entre « Partout » et « Mes filtres ». Si « Mes filtres » ne donne rien, l'appli propose « Chercher partout (N résultats) ».
- Un résultat hors filtre s'ouvre isolé. À la fermeture, les filtres et la vue d'avant reviennent à l'identique (écart mesuré : 0).
- Ordre des résultats :
  1. titre exact ;
  2. début de nom ;
  3. synonymes et alias validés ;
  4. lieux ;
  5. fautes raisonnables.
- Ajouts : « kz59 » (lettres et chiffres collés), « yellow loot box », AK-47, kalachnikov, RPG, flamingo et les cartes.
- Ne sont jamais proposés : les repères en double, communautaires ou non vérifiés (sauf option), les repères retirés, les repères personnels d'autres comptes. Les secrets restent masqués en mode sans spoiler.
- La liste déroulante du site n'est plus calculée en double pendant la saisie.

Contrôlé (26 requêtes, toutes conformes) : coffre, cofre, COFFRE-FORT, safe, kz59, ak47, kalachnikov, fusil de precision, rpg, helicoptere, hélico, infernus, flamingo, flamant rose, caisse jaune, yellow loot box, carte a collectionner, saw, ovni, mission, hank s waffles, vice beach, port gellhorn, key lento, banque, distributeur.

## 4. Mes repères, progression, prochain à trouver (écrans 04 à 06)

- **04 Mes repères** :
  - onglets Favoris, Récents et Personnels ; chaque ligne affiche le pictogramme, le nom complet et le secteur (ou « Secteur estimé ») ;
  - le cœur retire un favori, avec « Annuler » ; toucher une ligne recentre la carte et ouvre la fiche ;
  - « Afficher mes favoris » est temporaire : « Terminer » rend les filtres d'avant ;
  - les récents ne retiennent que les fiches ouvertes, sans doublon, la plus récente d'abord, 20 au maximum ; « Effacer les récents » n'efface qu'eux ;
  - les récents sont séparés entre invité et compte, et rien ne part au serveur.
- **05 Ma progression** :
  - accès depuis Filtres > Collections ou depuis une fiche de collection ; choix de la série et de la région ;
  - le total vient de la logique existante des collections : un objet à plusieurs emplacements compte une fois. Exemple : Cartes 14 / 480 pour 600 emplacements ; la somme par secteur (518) n'est jamais utilisée comme total ;
  - « Voir les 466 restants » applique la série, la zone et « À trouver » ; le retour ramène aux filtres précédents.
- **06 Prochain à trouver** :
  - propose l'emplacement non trouvé le plus proche dans la même série, à vol d'oiseau et dans la région choisie ; pas de GPS, d'itinéraire ni de distance non calibrée ;
  - n'affiche que les indices vérifiés ; « Secteur non précisé » quand aucun secteur n'est connu ;
  - « Suivant » change la suggestion sans rien valider ;
  - « Marquer comme trouvé » valide une seule fois et met à jour tous les compteurs, sans déplacer la carte ; « Annuler » rétablit ;
  - une série terminée affiche son résultat puis renvoie à 05.
- **Commun** :
  - fond graphite, actions turquoise, titres blancs gras en italique, texte droit, marges de 16 ;
  - cibles d'au moins 44 px, mesurées à toutes les largeurs ; « Chercher » ne chevauche aucune action (corrigé en paysage) ;
  - fermeture explicite, Échap, geste retour et glisser vers le bas ; annonces pour les lecteurs d'écran ; colonne latérale à partir de 900 px ; hauteurs réduites et contraste renforcé respectés.
- **Pictogrammes** : six pictogrammes allégés, lisibles à 16 px (conteneur, épave, météorite, damier, base, rase-mottes). Voir `captures/pictos-avant.webp` et `captures/pictos-apres.webp`.
- **Photos** : aucune photo nouvelle, aucun chargement de photo au démarrage, aucun téléchargement de masse. Les fiches du lot 3 sont inchangées.

## 5. Poids

| Mesure | Lot 3 | Lot 4 | Méthode |
|---|---|---|---|
| Contenu brut `app/www` | 124,7 Mo | 124,8 Mio (marge 15,2 sur 140) | `app-verifier`, local |
| Téléchargement Google Play (bundletool `get-size total`) | **96,0 à 96,2 Mo** (96 017 143 à 96 216 819 octets) | même ordre (+0,06 Mo de code) | GitHub, exécution 52987457732, AAB 97,4 Mo |
| iOS (App Store) | non mesuré | **estimation 95 à 110 Mo** | contenu déjà compressé (WebP) + moteur natif ; aucune IPA signée produite |

- **Plafond** : 140 Mio, conservé comme demandé. Un relèvement n'est pas utile aujourd'hui (marge de 15 Mio). Google Play limite le module de base à 500 Mo compressés. L'App Store demande une confirmation au-delà de 200 Mo en données mobiles.
- **Objectif Android** : sous 200 Mo, atteint (96 Mo).
- **Inchangé** : les limites de transfert de `natif.js` et les protections des mises à jour. Aucun code n'est distribué par les mises à jour de contenu.

## 6. Contrôles

**Simulation locale (Chromium, Playwright).** Ce ne sont pas des essais sur appareil physique.

| Essai | Résultat |
|---|---|
| Parcours lot 4 (`essai-l4.cjs`) : 01→02→05→06, 01→03→fiche hors filtre→retour exact, 01→04→favori→retour, 26 recherches, données personnelles | 68/68 à 320, 390, 430, 768, 1440 et 844 × 390 (paysage), hors ligne, connecté |
| Carte (`essai-carte.cjs`) | 29/29 à 390, 430, 768, 1440, paysage et hors ligne ; 30/30 connecté ; 28/29 à 320 |
| Fiches (`essai-fiches.cjs`) | 32/32 à 390 et 1440 ; 31/32 à 320 |
| Navigation | 18/18 |
| Panneau, zoom (CPU × 4 : image médiane 16,7 ms, 95e centile 50 ms) | conformes |
| Migration 1.0.2 → lot 4 → retour à la 1.0.2 : trouvés, favoris, repères personnels, missions, préférences | intacts, 0 erreur |
| 1.0.2 d'origine + données du lot 4 seulement | 29/29 en ligne et hors ligne ; nouvelles sous-catégories reçues (caisses 1 079, parkings 36), 0 repère sans sous-catégorie |
| `npm test`, build, `app-bundle`, `app-verifier` | 0 erreur ; 918 pages |
| `seo-diff` par rapport à `main` | 1 page au texte modifié (`carte/index.html`) ; sitemap et robots.txt identiques |

**Échecs déjà présents au lot 3 (mesurés sur le build du lot 3, à l'identique).**
- À 320 px, l'essai ne trouve aucun regroupement de 2 ou 3 repères dans son cadrage.
- À 320 px, la feuille du premier toucher mesure 264 px sur 568. C'est la solution petit écran du lot 2, conservée comme demandé.

**Registre SEO.** `seo_registre.py` compare au dernier relevé enregistré dans la branche, antérieur aux fusions récentes de `main`. Ses alertes viennent de `main` et pas de ce lot : glitchs retirés, pages d'armes ajoutées, codes des coffres. Comparé à `main`, le lot 4 ne change aucun titre, description, H1, canonical ni robots.

**Mesures avant / après, même cadrage, 390 × 844, toutes catégories.**

| | Lot 3 | Lot 4 |
|---|---|---|
| Requêtes au démarrage | 24 (5,93 Mo) | 26 (5,99 Mo) |
| Zoom : image médiane / 95e centile | 16,7 / 29-30 ms | 16,7 / 30-33 ms |
| Zoom : requêtes | 11-12 | 10-12 |
| Saisie → résultats affichés (médiane) | 196-200 ms (9 suggestions) | 180-182 ms (liste complète) |

Détail dans `mesures.json`.

**GitHub.**
- PR #314 : « Vérifier le site » et « Diagnostic de publication » réussis après une poussée. Le simple changement de base ne déclenche aucune vérification.
- Workflow de l'appli, lancé à la main sans tâche store (exécution 52987457732) :
  - réussis : « Contenu de l'appli », « Android (APK de test) » avec bundletool, « iOS (compilation sans signature + simulateur) » ;
  - échoué : « Le site n'est pas modifié ». Ce garde-fou attend une branche qui ne touche que l'appli ; or ces lots modifient aussi le site (données, carte). Échec attendu.

## 7. Captures

`captures/` :
- `01-carte` à `06-prochain` : écrans réels du lot 4 à 390 × 844, avec des données de démonstration locales ;
- `planche.webp` : les six écrans ;
- `avant-lot3.webp` : les écrans du lot 3 ;
- les planches de pictogrammes avant et après.

## 8. Non testé (honnêtement)

- **Appareil physique.** Rien n'a été essayé sur iPhone ou Android réel : clavier natif, geste retour iOS, VoiceOver et TalkBack, grands textes du système, encoches, fluidité réelle.
- **Taille iOS.** Estimée seulement (aucune IPA signée).
- **Bundletool sur le lot 4.** Mesure faite sur le lot 3 ; l'écart attendu est de +0,06 Mo.
- **Compte connecté réel.** Simulé par un identifiant local ; pas de synchronisation Supabase réelle (aucune écriture en production).
- **Mise à jour OTA réelle de la 1.0.2.** Simulée par la copie des données.

## 9. Plan d'essai sur appareil (iPhone, puis Android)

1. Ouvrir la carte. Vérifier la barre et les boutons du bas, puis activer et désactiver « À trouver ».
2. Filtres : décocher Véhicules ; ouvrir Collections et cocher Cartes ; choisir un secteur ; vérifier les compteurs et le total ; fermer sans appliquer, puis appliquer.
3. Collections > « Ma progression », puis « Voir les … restants », puis une fiche de carte, puis « Prochain à trouver ». Marquer trouvé, annuler, faire « Suivant ».
4. Filtre Véhicules actif, chercher « cofre » au clavier natif : la liste défile et le premier résultat reste visible. Ouvrir un coffre, fermer : la vue est-elle identique ?
5. Favoris : retirer un favori, annuler ; ouvrir une ligne ; « Afficher mes favoris », puis « Terminer ».
6. Paysage, grand texte du système (taille maximale), VoiceOver ou TalkBack sur les écrans 02 et 04, mode avion.
7. Après la mise à jour depuis la 1.0.2 : les trouvés, favoris et repères personnels sont-ils intacts ?

## 10. Arbitrages à valider

1. **Plafond du paquet.** Rester à 140 Mio, sans relèvement nécessaire. PR #314 contient encore le commit qui le portait à 220 Mio, poussé avant ce lot. Je propose de l'annuler sur #314 ; je n'y ai pas touché, puisque le lot demandait de ne pas modifier les PR existantes.
2. **Garde-fou « Le site n'est pas modifié ».** Il échoue par conception sur ces branches mixtes. Le laisser tel quel ou le réserver aux branches appli seulement.
3. **Première ouverture.** Toutes les catégories sont affichées, pour une vue lisible tout de suite. Au lot 3, la carte s'ouvrait vide jusqu'au choix d'une catégorie.
4. **Région.** Le sélecteur utilise le secteur (dernière partie de la zone, ou nom de région), car presque aucun repère n'a de champ région. Les repères sans secteur figurent sous « Sans secteur connu ».
