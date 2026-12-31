# Carte de l'appli — lot 5 (31/12/2026)

Branche `claude/carte-fiches-lot5`, partie de la tête de #315 (`93b49cff`). Les PR #312 à #315 ne sont pas modifiées. Le plafond de 140 Mio est conservé. Rien n'est fusionné ni publié, et rien n'est envoyé aux stores. Aucun workflow n'est modifié et la surveillance périodique n'est pas réactivée.

Depuis le lot 4, `main` n'a pas bougé (`1dde1fdf`) : aucun changement Android, de marque ou de médias à reprendre.

## Diff isolé du lot 5 (par rapport à `93b49cff`)

| Fichier | Rôle |
|---|---|
| `app/ui/appli-carte-l4.js` | Les 4 écrans, dans le panneau unique du lot 4 (aucun bouton permanent ajouté) |
| `app/ui/appli-carte-l4.css` | Styles du lot 5 et correctifs des petits écrans |
| `src/carte.js` | `planCollecte()` (calcul partagé avec le site) et contrôles de carte écartés de la rangée de filtres du lot 4 |
| `src/atlas.js` | Export de `toWorld` (conversion écran → carte, déjà existante) |
| `scripts/app-bundle.mjs` | Expose `planCollecte` à l'appli |
| `app/scripts-ci/essai-l5.cjs` | Nouveau test des écrans 01 à 04 (36 contrôles) |
| `app/scripts-ci/essai-l5-acces.cjs` | Nouveau test : clavier, mouvement réduit, 300 px |
| `app/scripts-ci/essai-carte.cjs`, `essai-fiches.cjs` | Cadrage déterministe des regroupements, nouvelles vérifications à 320 × 568 |

- Taille du diff : 7 fichiers suivis, +369 / −10, plus 2 tests ajoutés.
- Données (`data/`) : inchangées.
- Pages du site : inchangées en dehors de `carte.js`. Le site embarque `planCollecte` sans l'afficher.

SHA testés :
- base `93b49cff` (lot 4) ;
- `409ad275` (petits écrans) ;
- tête de la branche, indiquée dans la PR.

## Les deux problèmes des petits écrans (320 × 568)

1. **Feuille de premier toucher (264 px).** Le bouton Chercher recouvrait « Marquer comme trouvé ».
   - Correction : feuille compacte de 212 px (37 % de l'écran), vignette de 44 px, libellés resserrés.
   - Résultat : le repère reste visible entre la barre du haut et la feuille, aucune action n'est sous le bouton Chercher, et le défilement de la feuille agrandie fonctionne.
2. **Regroupement 2–3 repères.** Les contrôles de carte (position, calques) chevauchaient la rangée de filtres du lot 4, car `majCtrl` ne la prenait pas en compte.
   - Correction : `.l4-row` est ajoutée aux éléments à éviter.
   - Le test utilise un cadrage déterministe : un vrai groupe isolé de 2 ou 3 repères, calculé à partir des données. Il vérifie la sélection individuelle de chaque membre : depuis la liste « Au même endroit », ou en recentrant le repère dans la partie libre de la carte puis en le touchant.
3. **Assertion remplacée** (`essai-fiches`).
   - L'ancienne exigeait un cadre photo de 56 px partout.
   - La nouvelle exige « même cadre que la photo » : 44 px en portrait quand la largeur est de 360 px au plus ou la hauteur de 600 px au plus, 56 px ailleurs.
   - Justification : le cadre compact est voulu sur petit écran, et la vérification d'équivalence est conservée.

« Secteur » s'affiche quand la donnée est un secteur. « Secteur estimé » reste affiché, et les points sans secteur restent accessibles (« Secteur non précisé »). La première ouverture non vide et les filtres mémorisés sont inchangés (essai-l4 : 68/68).

## Les 4 écrans

| Écran | Comportement |
|---|---|
| **01 Explorer cette zone** | « Voir la liste » (barre du bas, ou bandeau des catégories quand des filtres sont actifs) ouvre la portée « Zone visible ». « Partout » est une portée distincte. Le cadre utile est relevé avant l'ouverture : entre la barre du haut et le panneau ou les boutons du bas. Les repères individuels filtrés sont comptés par identifiant, ceux des regroupements compris, sans doublon. Seules les familles présentes s'affichent, dans l'ordre fixe du lot 4. Après un déplacement manuel, « Actualiser cette zone » est proposé sans déplacer la carte. Une zone vide propose « Élargir la zone » et « Voir partout ». La fermeture rend le cadrage, les filtres et la sélection. La recherche globale reste disponible. Une famille dépliée montre ses séries ; une série de collection propose « Préparer une collecte ». « Voir les N repères » ouvre toujours la liste classique. |
| **02 Préparer** | Accessible depuis la zone et depuis « Ma progression » (« Préparer une collecte dans la zone affichée / dans ce secteur »). Réutilise les identifiants de collection du lot 4 (`cg`) : un objet n'apparaît qu'une fois, à sa position admissible la plus proche. Les objets trouvés et les données exclues (`hv`, `cx`, doublons, retirés) sont ignorés. Le nombre d'objets uniques et le nombre de repères sont affichés séparément (« 50 objets à trouver · 51 repères sur la carte : certains objets ont plusieurs emplacements possibles »). Départ par défaut : centre de la zone. Modifiable en touchant la carte ou depuis le repère choisi, sans aucune géolocalisation. Nombre d'étapes : 5, 10 ou 20 selon la disponibilité, ou « Les N » si le total est plus petit. Un seul objet ouvre la fiche existante. Ordre déterministe de proche en proche dans les coordonnées de la carte (à égalité, l'identifiant départage). Points numérotés et pointillés discrets qui ne captent pas les touchers. Mention « Ordre conseillé à vol d'oiseau », sans temps, itinéraire ni distance. Les points superposés partagent un badge (« 3·4 »). Un changement de zoom ne recalcule rien. |
| **03 Suivre** | Étape « N sur M », secteur, progression de la collecte. Indice seulement s'il est vérifié et que le repère n'est pas masqué par l'anti-spoiler. Les titres et annonces vocales passent par `titre()`, qui masque les secrets. « Fiche » ouvre la fiche existante, avec ses photos ; la collecte revient à sa fermeture. « Marquer comme trouvé » utilise la progression habituelle (`C.marquer`), résiste au double toucher, met à jour tous les compteurs et propose « Annuler ». Le point reste affiché, coché, jusqu'à « Suivante ». « Passer » laisse l'objet à trouver ; il se reprend depuis « Voir les étapes ». Si toutes les étapes restantes sont passées : « Revoir les étapes passées » ou « Mettre en pause », sans boucle automatique. La fin distingue « Collecte terminée » (reste de la série indiqué) et « Série complète ». |
| **04 Reprendre** | À la fermeture ou en pause, la session est enregistrée sur l'appareil, dans une clé `gf:carte-collecte:<compte ou invité>`. Elle contient l'ordre, les identifiants, les étapes passées, l'étape courante et la vue de retour (cadrage, filtres). La progression habituelle reste la seule référence. Reprise proposée sans être imposée : puce « Collecte en pause », affichée seulement quand une session existe, et bouton dans « Ma progression ». Réconciliation à la reprise, expliquée dans une note « Mis à jour » : objets trouvés entre-temps, positions déplacées, objets retirés. « Arrêter », après confirmation, efface seulement la session et rend les filtres initiaux. Les objets trouvés restent cochés. Aucun schéma serveur n'est modifié et aucune donnée personnelle n'est partagée. |

Deux autres ajustements :
- L'invitation au compte, existante, se place en haut tant que le panneau est ouvert, pour ne plus couvrir les actions.
- Clavier : quitter une recherche vide à la tabulation rend la barre du bas ou le bandeau des catégories. Avant, ils restaient masqués : défaut antérieur, corrigé ici.

## Tests (simulations Chromium / Playwright)

| Essai | Résultat |
|---|---|
| essai-l5 (nouveau) | 36/36 à 320×568, 390×844, 430×932, 768×1024, 1440×900, 844×390 (paysage) et hors ligne, redémarrage compris |
| essai-l5-acces (nouveau) | 10/10 à 390×844 et 300×650 |
| essai-l4 (lot 4) | 68/68 à toutes les tailles, hors ligne et connecté |
| essai-carte | 30/30 à toutes les tailles et hors ligne ; 31/31 connecté. Avant : 28/29 à 320, échec antérieur, désormais corrigé |
| essai-fiches | 35/35 (320, 390) et 32/32 (1440). Avant : 31/32 à 320 |
| essai-navigation | 18/18 |
| essai-panneau, essai-carte-zoom | conformes |
| Migration 1.0.2 → nouvelle → retour | 0 erreur |
| `npm test` | 918 pages, 0 erreur, 0 alerte |
| app-verifier | 0 erreur, marge de 15,2 Mio sous le plafond de 140 |
| seo-diff contre `main` | seule `carte/index.html` a un texte modifié (hérité du lot 4) ; sitemap et robots.txt identiques |

Le registre SEO affiche les mêmes alertes qu'au lot 4 (`vapid-stanier-55`). Elles viennent de la base du registre, antérieure à des changements déjà sur `main`, et non de ce lot.

Scénarios couverts par essai-l5 : les 4 écrans, passer, annuler, double toucher, reprise après redémarrage hors ligne, changement de compte, collecte complète, objets à plusieurs positions (51 repères pour 50 objets) et points superposés (badge commun).

Le « cofre » sous le filtre Véhicules, le SAW et la protection des secrets sont couverts par essai-carte et essai-l4 (inchangés et réussis).

Les données ne changent pas : une appli 1.0.2 qui reçoit les données de ce lot se comporte comme au lot 4 (simulation du lot 4 valable).

## Mesures (même machine, même cadrage, deux passages)

| Mesure | Lot 4 | Lot 5 |
|---|---|---|
| Requêtes au démarrage | 26 | 26 (aucune nouvelle photo, aucun code distant) |
| Poids au démarrage | 5,99 Mo | 6,03 Mo (+40 Ko de JS/CSS) |
| Zoom : image médiane / 95e centile | 16,7 / 31–35 ms | 16,7 / 32 ms |
| Recherche : affichage médian | 181–186 ms | 180–181 ms |

## Captures et enregistrement

- `01-explorer-390.webp`, `02-preparer-390.webp`, `03-suivre-390.webp`, `04-reprendre-390.webp`, `03-suivre-1440.webp` et `planche-4-ecrans.webp`.
- `lot5-parcours.mp4` : parcours complet, accéléré ×2, environ 18 s.
- Ce sont de vraies captures de l'appli (Chromium 390 × 844 ×2, données réelles), pas les maquettes.

## Ce qui reste à faire sur appareil (non fait)

- **Mesuré ou simulé :** tout ce qui précède a été fait sous Chromium. Le texte agrandi est simulé par une fenêtre de 300 px (≈ zoom de 130 %), et non par la taille de texte du système.
- **Aucun essai physique.** À faire :
  - iPhone et Android réels : toucher pour placer le départ, défilement du panneau, geste retour ;
  - VoiceOver et TalkBack : annonces des étapes, focus sur « Suivante » ;
  - grands textes du système (Dynamic Type) ;
  - reprise après fermeture réelle de l'appli ;
  - synchronisation entre deux appareils connectés au même compte. La session reste locale par conception ; seule la progression se synchronise ;
  - vraie mise à jour depuis 1.0.2.
- **Contrôles GitHub :** à lire sur la PR brouillon. iOS et Android y sont construits sans rien publier.

## Points bloquants avant toute publication

- Aucun point bloquant technique connu.
- La publication reste soumise à l'accord du propriétaire, aux essais physiques ci-dessus et à la décision sur la version 1.0.2 en cours chez Apple, qui n'a pas été touchée.
