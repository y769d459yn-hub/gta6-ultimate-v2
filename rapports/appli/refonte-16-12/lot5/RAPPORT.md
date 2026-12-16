# Lot 5 — photos GTABase (via GTA Life) dans l'appli (16/12/2026)

Branche `claude/app-refonte-lot5` (a094571), PR brouillon #258 (base lot 4). Rien n'a été fusionné ni publié. Le site, Supabase et le SEO sont inchangés.

**Les fichiers images ne sont pas poussés** : le dépôt est public, et les y mettre reviendrait à les diffuser. Ils restent prêts en local. Le dépôt contient les deux scripts (téléchargement puis préparation) et la sélection vérifiée ; on les ajoute en une commande après lecture de l'autorisation. Sans eux, l'appli conserve l'affichage du lot 4.

## Couverture

| | Avant (lot 4) | Après |
|---|---|---|
| Véhicules avec photo | 358 / 362 | **361 / 362** |
| dont photo studio GTABase | 0 | 241 |
| Armes avec photo | 0 / 73 | **71 / 73** |

Photos encore manquantes :
- Fishing Boat : seule une scène floue existe ;
- Bullhead : image défectueuse (halos roses) ;
- Club de mini-golf : GTA Life montre un club de golf, pas un putter.

Les pictogrammes restent pour ces cas.

## Méthode et vérification
- **Source** : `img.gta6-life.com/wiki-photos`, ce sont les photos GTABase utilisées par GTA Life.
  - Même résolution que l'original : 832×468 pour les véhicules, 900×450 à 1000×562 pour les armes.
  - Écart moyen de 1 sur 255 avec l'original.
- **Correspondance** : par identifiant ou nom exact uniquement ; 268 véhicules trouvés. Les livrées et variantes sont exclues.
- **Contrôle visuel** des 268 paires, une par une (planches dans `captures/controle-*.jpg`).
  - 22 images écartées car ce ne sont pas des photos studio : scènes floues ou sombres, et Futo corrompue.
  - **5 contradictions de modèle, à arbitrer** : notre photo et celle de GTABase montrent des véhicules différents. Notre photo est conservée.
    - Benson '97 : nous, une dépanneuse ; GTABase, un fourgon.
    - Biff : nous, une benne ; GTABase, un plateau.
    - Mule : nous, un fourgon ; GTABase, une dépanneuse.
    - Rubble : nous, une grue ; GTABase, une citerne.
    - MB2-10 : nous, une grue ; GTABase, une bétonnière.
  - Meilleure correspondance trouvée : Lapwing « Stolen Valor », dont la livrée spécifique remplace l'image du modèle de base.
- **Armes** : modèle de base uniquement, avec contrôle du nom.
  - 556 corrigée (la GRX est une variante).
  - Poing américain (Brass Knuckles) et DW9 trouvés.
  - Les versions uniques gardent leur liste actuelle ; leurs photos existent pour une étape ultérieure.

## Présentation
- **Véhicules** :
  - photo studio dans la galerie et en tête de fiche ;
  - notre image du site reste dans la fiche (« Dans le jeu », avec son crédit) quand elle est différente, sans doublon pour les 57 images qui venaient déjà de GTABase.
- **Armes** :
  - vraie photo à la place du pictogramme ;
  - recadrage automatique sur l'arme, marge identique, format 2:1 ;
  - deux fonds selon la source : sombre ou lavande.
- **Cadres** aux proportions exactes (16:9 pour les véhicules, 2:1 pour les armes) : rien n'est coupé.
- Le design et les statistiques graphiques sont inchangés.
- **Crédit** affiché : « Photo : GTABase (via GTA Life) ». Il est provisoire et sera ajusté au texte de l'autorisation.

## Poids et performances
- **Photos** : 312 fichiers, 4,2 Mo. Les véhicules sont copiés tels quels, sans recompression ; les armes sont en WebP qualité 88.
- **Vignettes** : 3,1 Mo, contre 5,4 Mo au lot 4, car les sources sont plus légères.
- **Appli** : 127,4 Mo, soit +1,9 Mo par rapport au lot 4. Les photos sont embarquées et restent disponibles hors ligne, mises à jour comprises.

Mesures sur navigateur, format Android :

| Galerie | Ouverture | Images | Mémoire JS |
|---|---|---|---|
| Véhicules | 180 ms | 361 chargées, 0 cassée | 4,5 Mo |
| Armes | 56 ms | 71 chargées, 0 cassée | 3,7 Mo |

## Tests
Tous les tests sont sur navigateur. **Aucun test sur appareil réel.**

| Contrôle | Résultat |
|---|---|
| `app-verifier` | 0 erreur, 0 alerte |
| `npm test` | 0 erreur |
| Cohérence des données | 0 anomalie |
| Tests des lots 3 et 4 | sans erreur |
| CI #258 | voir PR |

Captures : `captures/planche-mobile.jpg` et `captures/planche-ipad.jpg`.

## Autorisation et captures des stores
- À recevoir : une copie de l'autorisation, en pièce jointe ici et non dans le dépôt public.
- Points à vérifier :
  1. qui l'accorde : GTABase, titulaire des droits, ou seulement GTA Life ;
  2. le périmètre : application ou pages publiques ;
  3. le crédit exigé ;
  4. l'usage promotionnel dans les captures App Store et Google Play.
- Dans le dépôt, seul un résumé sera archivé (date, auteur, périmètre, crédit).
- Les nouvelles captures des stores ne seront préparées que si le point 4 est couvert.
