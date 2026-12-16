# Refonte des applis iOS/Android — proposition (16/12/2026)

Maquettes : `maquettes/` (iPhone 6,9" : accueil, véhicules, fiche, armes, carte, missions, codes, profil ; iPad 13" : véhicules maître-détail, carte). Elles sont construites avec les **vraies données** et les **vraies images** de l'appli ; les compteurs du profil sont ceux d'un compte de démonstration.

## 1. Architecture actuelle (constat)
- L'appli embarque le **site entier** (750 pages HTML, 120 Mo) dans Capacitor, avec `natif.js` en surcouche. L'interface est donc celle du site.
- Données : `data/*.json` et la table Supabase `contenu` (admin). Mises à jour à distance via `appli/contenu/manifeste.json`.
- Comptes, favoris et progression : Supabase + clés `lg:*` du stockage local.

## 2. GTA Life (« GTA 6 Life: Map & Cheats », éditeur ARIA Solutions, gta6-life.com)
Les fiches App Store et Google Play, le site et les miroirs sont **inaccessibles depuis cette session** : le réseau de l'environnement les bloque. Je n'ai pas modifié ce réglage. Les éléments ci-dessous viennent des résumés de recherche. **Non vérifiés** : publicités, achats et origine exacte des images.
- Carte avec filtres par catégorie, suivi des lieux trouvés et mode sans spoiler. Le nombre de lieux varie de 1 000 à 8 000 selon les versions de la fiche.
- Wiki de 808 à 815 véhicules et armes, avec **photo, prix et statistiques**. Tri par prix, vitesse ou dégâts ; filtres par classe et par marque.
- 61 codes affichés **touche par touche, comme sur la manette** PS5 et Xbox.
- Soluce, trophées et actualités.

Ce qui en ressort (sans copier) : la galerie photo d'abord, les statistiques visibles sans ouvrir la fiche, le tri en une touche et les codes dessinés.
Ce qui nous distingue : français, statut « Confirmé / À vérifier » partout, missions pas à pas avec anti-spoiler, synchronisation de compte, sans publicité ni pistage.

## 3. Droits des photos

| Usage | Situation | Risque |
|---|---|---|
| **Dans l'appli** (gratuite, sans pub ni Premium) | 254 photos de véhicules = captures Rockstar, relayées par GTA Wiki, GTABase et le site officiel. La licence de GTA Wiki couvre ses textes, pas les captures du jeu. GTABase n'accorde aucune licence. La politique de Rockstar tolère l'usage **non commercial** par les fans, mais Take-Two peut demander un retrait à tout moment. | **Modéré** : retrait sur plainte possible. Apple 5.2.2 et Google « Propriété intellectuelle » peuvent s'appliquer en cas de réclamation. |
| **Captures des stores** (promotion) | La politique de Rockstar exclut la publicité. Apple 2.3.9 exige d'avoir les droits sur tout ce qui figure dans les captures. | **Élevé** |

Solutions, par ordre de priorité :
1. **Demander une autorisation écrite à Take-Two** (copyright@take2games.com). C'est gratuit et c'est la seule voie sûre. Je peux rédiger le courriel ; vous l'envoyez.
2. **Nos propres captures en jeu** (mode photo), réalisées par vous ou par des joueurs qui donnent leur accord par écrit. On ne dépend plus des sites relais et l'image est exacte. Les droits de Rockstar sur le contenu du jeu restent, avec la même tolérance.
3. **Garder les photos dans l'appli**, sans les retirer par précaution, avec ces garde-fous :
   - crédit visible sur chaque photo ;
   - mention de non-affiliation ;
   - aucun logo ni illustration officielle dans l'icône ;
   - mode « originales » déjà prêt pour retirer les photos en une action si une plainte arrive.
4. **Captures des stores** : galerie des véhicules illustrée par nos **modèles 3D originaux** (`data/modeles3d.json`), avec la mention « Illustration » et les vraies statistiques. Leur rendu reste à évaluer. Ou bien les photos réelles une fois l'autorisation obtenue.
- **Armes** : aucune photo aujourd'hui. Les maquettes montrent un cadre « photo » prévu. Les sources possibles sont les mêmes que pour les véhicules (solutions 1 et 2). Les données disponibles : 73 armes, dont 55 confirmées et 53 avec boutique et prix.
- **Données manquantes** : **aucun prix de véhicule** dans nos données. Recherche à faire, avec une source fiable comme l'exige la règle du 11/12. Rien ne sera affiché sans source.

## 4. Architecture proposée (une source, deux interfaces)
- **Source unique inchangée** : `data/*.json` et Supabase `contenu`.
  - Un nouveau script `scripts/app-donnees.mjs` produit des JSON compacts par rubrique, avec les mêmes chargeurs que le build du site.
  - Aucune double saisie.
- **Nouvelle interface appli** dans `app/ui/` :
  - JavaScript natif en modules, sans gros framework ;
  - routeur interne, listes virtualisées, images chargées à la demande ;
  - affichage adapté à chaque écran : barre d'onglets et recherche centrale sur téléphone ; barre latérale et vue maître-détail sur iPad à partir de 1 024 px, conçue pour le vrai 13".
- **Hors ligne** : JSON et images embarqués.
- **Mises à jour à distance** : données et images uniquement, jamais de code. C'est conforme à la règle Apple 2.5.2.
- **Réutilisé tel quel** :
  - le module carte (`atlas.js` / `carte.js`) ;
  - `compte.js` (Supabase, Google, Apple) ;
  - les mêmes clés `lg:*`, donc favoris, progression, garage et synchronisation conservés.
- **Transition sans perte** : une rubrique pas encore refaite ouvre l'ancienne page embarquée.
- **Site** : son build n'est pas touché, donc **aucun impact SEO**.
- **Poids** : on peut viser environ 50 à 60 Mo, contre 120 Mo aujourd'hui, une fois les pages HTML retirées de l'appli.

## 5. Plan (sessions de travail estimées)

| Lot | Contenu | Délai |
|---|---|---|
| P0 avant soumission | Connexion Apple (vos étapes 1 à 4 de `app/CONNEXION-APPLE.md`, puis essai TestFlight), décision sur les droits, courriel à Take-Two | selon vos comptes |
| 1 | Socle (interface + générateur de données), Accueil, Véhicules (galerie, fiche, garage), Recherche | 3 à 4 j |
| 2 | Carte compacte, Missions, Collections | 2 à 3 j |
| 3 | Armes, Codes, Astuces et secrets, Profil, autres rubriques | 2 j |
| 4 | iPad 13" maître-détail, accessibilité, performances, tests (émulateurs + CI), puis nouvelles captures | 2 j |

Chaque lot est livré sur une branche séparée, en PR brouillon. Rien n'est fusionné sans votre accord.

**Risques**
- Retrait des photos sur plainte : atténué par le mode « originales ».
- Régression de la synchronisation : atténuée en gardant les clés et `compte.js`.
- Étendue du chantier : traité lot par lot, avec l'ancienne page en secours.
- Lenteur sur les vieux Android : listes virtualisées.
- Refus du store : connexion Apple (règle 4.8) et droits (règles 5.2 et 2.3.9).
