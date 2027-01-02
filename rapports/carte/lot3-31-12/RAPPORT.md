# Carte, lot 3 : finalisation et optimisation (31/12/2026)

Branche `claude/carte-fiches-lot3`, construite sur le lot 2 (PR #313, elle-même construite sur #312). PR en brouillon.

Aucune fusion, aucune publication, aucun build pour les stores, aucune modification de la base de production.

## 1. Fiabilité des informations

### Secteurs déduits des repères voisins (242)

**Méthode.** Le secteur d'un repère est déduit lorsque ses 5 voisins les plus proches (à moins de 700 unités) portent tous le même secteur.

**Contrôle.** La méthode a été testée sur les 2 302 repères dont le secteur est connu, en la recalculant comme si on l'ignorait (validation croisée) :
- 1 563 résultats exacts et 85 faux, soit **94,8 % de précision** ;
- 654 repères n'ont pas reçu de secteur, faute de voisins unanimes ;
- les erreurs relevées sont presque toutes des écarts de finesse : un quartier remplacé par la ville qui le contient (Gloriana Key ou La Perle → Vice City, Corsair → Capri).

**Conséquence.** Ces secteurs ne sont pas confirmés en jeu. Ils s'affichent donc toujours sous la forme « **Secteur estimé** : … ». La source interne (`data/carte-indices.json`) indique « déduit ».

### Répétitions supprimées

- **Secteur en double.** Les indices qui répétaient le secteur déjà affiché sous le titre de la fiche (champ « zone ») sont retirés : 308 indices « Secteur : X » au total.
- **Lieux de repère trop courants.** Un lieu porté par plus de 2 repères (« Café », « Vendeur de rue ») n'est plus cité comme point de repère.
- **Fiche dépliée.** Quand la description complète contient déjà l'indice, elle n'est affichée qu'une fois. Avant, l'indice apparaissait puis se répétait au début de la description.
- **Résultat.** On passe de 1 565 à 1 257 indices, dont 654 textes différents. Ceux qui reviennent le plus sont des secteurs estimés, pour des repères situés à des endroits différents.

### Recherche d'informations complémentaires pour les 1 303 repères prioritaires

| Source | Résultat |
|---|---|
| GTA Wiki | Aucune page d'emplacements pour GTA VI (sauts, ponts, etc.). Seuls les jeux précédents sont couverts. |
| GTABase | Les données de sa carte sont **chiffrées volontairement**. Je ne les ai pas déchiffrées, car ce serait contourner une protection. Les 162 fiches de véhicules déjà relevées restent utilisées. |
| Open GTA 6 Map | Son contenu est déjà importé (`data/carte-ogm.json`). Le site redirige vers un domaine qui reste bloqué. Ses captures sont d'origine Rockstar, donc exclues par la règle Take-Two. |

Conclusion : aucune source fiable supplémentaire n'est exploitable aujourd'hui. Aucun texte n'a été inventé.

### Bilan des repères prioritaires

| | lot 1 | lot 2 | lot 3 |
|---|---|---|---|
| Repères P1 | 2 432 | 1 303 | **1 311** |
| Repères avec description | 7 035 | 8 515 | **8 207** |
| Repères avec indice au premier toucher | 7 015 | 8 495 | **8 187** |

Les trois indicateurs reculent légèrement par rapport au lot 2. Ce recul est voulu : il vient du retrait des 308 indices qui répétaient le secteur déjà affiché.

Répartition des 1 311 repères P1 restants :
- 569 ont déjà un indice court ;
- 419 n'ont ni secteur ni lieu voisin fiable ;
- 323 n'ont que leur secteur.

Sous-types les plus touchés : Caisse jaune (200), Passage sous un pont (142), Coffre-fort (122), Saut de cascade (83).

## 2. Stockage

### D'où viennent les 139,7 Mo

| Contenu | Poids | Détail |
|---|---|---|
| Images WebP | 79 Mo | catalogue en 1 280 px : 27,3 ; vignettes `assets/` : 11,8 ; tuiles de la carte : 10,8 ; catalogue-mini : 9,8 ; photos : 6,4 ; variantes : 4,6 |
| Pages HTML | 52 Mo | dont **30 Mo d'icônes SVG écrites dans chaque page**, environ 111 000 au total, chacune répétant les mêmes attributs de tracé |
| Données | 6,5 Mo | `carte.json` : 5,2 Mo, déjà compacté |

Doublons exacts : 6 fichiers, 0,2 Mo, rien de significatif.

Fichiers « non référencés » : les 184 détectés sont en réalité appelés par des noms construits dans le code (`assets/illu/…`). Aucun n'a été supprimé.

### Origine de la limite de 140 Mo

C'est une règle interne de `scripts/app-verifier.mjs`, qui la justifie par la limite Google Play de 150 Mo.

Selon la documentation actuelle de Google, la limite du module de base d'un Android App Bundle est de **500 Mo en taille de téléchargement compressée**. La règle interne garde donc une grande marge.

Je propose de la conserver comme objectif de légèreté pour les utilisateurs, mais elle n'est pas imposée par le store. Changer le seuil reste ta décision.

### Optimisations appliquées (appli seulement, le site n'est pas modifié)

1. **Icônes allégées.** Sur 96 577 icônes « ic », les 6 attributs par défaut sont retirés. Ils sont rétablis par une règle CSS à spécificité nulle, `:where()` : toute règle existante garde la priorité, comme elle l'avait face aux attributs. Gain : **10,7 Mo**.
2. **Pied de page.** Le logo, le menu et les réseaux sociaux étaient déjà masqués sans condition dans l'appli ; leur code est retiré. La mention d'indépendance est conservée. Gain : **2,8 Mo**.
3. **Menu « bureau »** (`nav-desktop`). Il est caché sous 900 px par le site et au-delà par `appli.css`, donc jamais visible dans l'appli ; son code est retiré. Gain : **1,4 Mo**.

**Résultat : 139,7 → 124,7 Mo**, soit une **marge de 15,3 Mo** sous les 140 Mo.

**Contrôle du rendu.** Les captures d'écran sont **identiques au pixel près** avant et après, sur une dizaine de pages, à 390 px (écran et page entière) et à 1 024 px (iPad, page entière). Le hors ligne n'est pas touché, et aucune image n'a été recompressée.

### Pistes écartées

- **Images recompressées en qualité 74 ou 70.** Le gain serait de 13 à 18 % sur ces images (environ 4 à 5 Mo), pour une perte moyenne de 1,3 à 1,8 dB. Écarté : la qualité 78 avait été retenue comme limite invisible sur téléphone.
- **Icônes partagées via un fichier `ic.svg` unique.** Le gain serait d'environ 6 Mo. Écarté : la mise à jour à distance ne remplace jamais les fichiers `.svg`, donc une page mise à jour pourrait appeler une icône absente du fichier embarqué.
- **Dédoublonnage des icônes dans chaque page.** Gain limité à 2,2 Mo.

### Étude : photos téléchargées à la demande, avec cache local

**Déjà en place.**
- Le manifeste de mise à jour à distance identifie chaque image par l'empreinte de la version publiée sur le site. Une image réduite dans l'appli n'est donc jamais retéléchargée.
- `natif.js` sait exclure des fichiers de la mise à jour, grâce au champ `exclus` du manifeste embarqué.

**Proposition, pour une future version de l'appli.**
- N'embarquer que les miniatures : `carte-mini` (1,3 Mo), `catalogue-mini` et `vg`.
- Les grandes photos (`catalogue` en 1 280 px et `photos`, environ 34 Mo) seraient téléchargées à la première ouverture d'une fiche, depuis leur adresse sur le site. Elles seraient gardées dans le dossier de contenu de l'appli, avec un plafond (par exemple 150 Mo) et une éviction des photos les plus anciennes.
- Préchargement facultatif des photos des favoris, en Wi-Fi seulement (le réglage `gf:wifi` existe déjà).
- Hors ligne, sans cache : la miniature s'affiche avec la mention « Photo complète disponible avec une connexion ».

**Effets.**
- Gain possible : jusqu'à 34 Mo de plus.
- Les futures photos autorisées n'alourdiraient plus le paquet.

**Conditions.**
- Une nouvelle version de l'appli, avec modification de `natif.js` et ton accord.
- Ces photos doivent être exclues de la mise à jour automatique. Sinon, la prochaine mise à jour les téléchargerait toutes d'un coup.

## 3. Qualité visuelle

**Pictogrammes.** La planche complète est dans `captures/pictogrammes-72.png`. Pour chacun des 72 symboles, elle montre :
- le pictogramme en grand, comme dans les fiches ;
- le pictogramme à la taille réelle du repère, sur le fond de la carte ;
- la petite version qui s'empile sous un groupe (16 px) ;
- les sous-types concernés et le nombre de repères.

Contrôle visuel : tous les symboles sont lisibles aux trois tailles et cohérents (même grille, même trait). Le plus chargé à 16 px est celui du vol en rase-mottes : il reste reconnaissable, mais pourra être simplifié.

**Catégories.** Les 10 catégories ont été contrôlées, chacune avec un repère avec photo et un repère sans photo, au premier toucher et en fiche dépliée, avant et après la refonte : `captures/<catégorie>.webp`. Dans 6 catégories, le repère avec photo n'a qu'une capture en ligne (lien vers la photo), faute de photo embarquée.

**Défaut trouvé et corrigé.** En fiche dépliée, l'indice se répétait au début de la description.

**Autres vérifications, toutes conformes :**
- repères superposés : 29/29 aux tests de la carte ;
- boutons et zones tactiles de 44 px ;
- descriptions longues, avec texte agrandi à 130 % et écran de 320 px : 32/32 aux tests des fiches.

## 4. Contrôles techniques

### Contrôles GitHub sur le résultat cumulé des PR #312, #313 et du lot 3

**Constat.** Les workflows « Vérifier le site » (`npm test`) et « Diagnostic » ne se lancent que pour une PR qui vise `main`. Les PR empilées #313 et lot 3 n'ont donc reçu aucun contrôle.

**Méthode proposée, sans fusion :**
1. Le dernier lot contient tout le travail cumulé. Il suffit de changer la base de sa PR brouillon pour `main` : `gh api -X PATCH repos/<dépôt>/pulls/<n> -f base=main`.
   - Cela déclenche `verifier.yml` et `diagnostic.yml` sur le résultat exact qui serait fusionné.
   - On peut rétablir l'ancienne base ensuite.
   - Les PR #312 et #313 restent intactes pour la relecture.
2. En complément, on peut lancer manuellement `diagnostic.yml` sur la branche.
3. Les essais iOS et Android (`app.yml`, tâche « aucune ») peuvent aussi être lancés manuellement sur la branche. Ils ne produisent ni build TestFlight ni paquet Play : ces tâches sont réservées à un choix explicite.
4. Avant la fusion, je relance localement la même série que la CI :
   - `npm test` ;
   - le paquet appli (`app-bundle`) et `app-verifier` ;
   - `test-lastmod` ;
   - le registre SEO (`seo_registre`) et la comparaison SEO avec main (`seo-diff`) ;
   - les essais carte, fiches, navigation et migration.

Je n'ai lancé aucun workflow et changé aucune base sans ton accord.

### Conservation des données personnelles

Nouvel essai `app/scripts-ci/essai-migration.cjs`, résultat **8/8**. Il crée un état avec l'appli 1.0.2 d'origine, passe à la nouvelle version, puis revient à l'ancienne. L'état contient :
- 202 repères trouvés ;
- des favoris (un repère et un véhicule) ;
- des missions et des objets faits ;
- 2 repères personnels ;
- les préférences ;
- l'identifiant du compte.

Résultats :
- les 7 clés personnelles restent intactes, au caractère près ;
- les 202 repères trouvés sont relus et existent tous dans les nouvelles données (0 disparu, sur 9 205 identifiants de la 1.0.2) ;
- les 2 repères personnels s'affichent ;
- activer puis désactiver « À trouver » ne modifie rien ;
- le retour à l'ancienne version relit le même état ;
- 0 erreur JavaScript.

La synchronisation du compte est couverte par le test de la carte en mode connecté : 30/30.

### Compatibilité 1.0.2 (175)

Test : appli 1.0.2 d'origine, plus les 2 256 fichiers de données et d'images du lot 3. Résultat : 29/29 en ligne et hors ligne.

Les pages et le code ne sont pas transmis à la 1.0.2 (code différent), comme prévu. Les allègements du paquet ne concernent donc que les nouvelles versions.

## Tests (lot 3)

| Test | Résultat |
|---|---|
| Carte, 6 formats (320, 390, 430, 768, 1440, 844×390) | 29/29 |
| Carte hors ligne | 29/29 |
| Carte connecté | 30/30 |
| Fiches, 6 formats | 32/32 |
| Navigation | 18/18 |
| Migration | 8/8 |
| 1.0.2 simulée, en ligne et hors ligne | 29/29 |
| `app-verifier` | 0 erreur, **124,7 Mo** |
| `npm test` (verifier et lastmod) | 0 erreur |
| SEO comparé à main | 0 changement, sitemap identique |
| Registre SEO | identique à main (alertes de la base du 11/12) |

Groupes en vue de région : 58.

## Problèmes restants

- **1 311 repères P1** sans texte précis : aucune source fiable n'est exploitable aujourd'hui (voir plus haut). Il faudra attendre de nouvelles sources, ou des relevés en jeu après l'accord de Take-Two.
- **Secteurs estimés** : environ 5 % d'erreurs de finesse possibles (quartier ou ville). Ils restent marqués « estimé ».
- **Seuil de 140 Mo** : il vaudrait la peine de le réévaluer, puisque la limite de Google Play est de 500 Mo. C'est ta décision.
- **Contrôles GitHub** : ils n'ont pas encore tourné sur le résultat cumulé. La méthode est décrite plus haut et attend ton accord.
- **Téléchargement des photos à la demande** : demande une nouvelle version de l'appli.
