# Garages et propriétés + réinitialisation des repères : rapport (1.0.2, 29/12/2026)

Branche `claude/garages-proprietes`, partie de `main` 92d987da (build 148). Rien n'est fusionné, compilé sur TestFlight, soumis à Apple ni publié sur Google Play.

## 1. Garages vérifiés : 21 garages, 25 places

La règle des sources du 11/12 s'applique : une source reconnue et précise suffit. Le détail des sources est dans `data/garages.json` et `data/sources.json`.

| Catégorie | Nombre | Garages |
|---|---|---|
| Payants (appli Vice City Real Estate, dès le chapitre 2) | 8 | Mitchel Auto Center 5 000 $, Persistence Road 9 500 $, 7th Avenue 15 000 $, Store n' Bolt 21 000 $, Wyatt Motors 27 000 $, Vela Rota Drive 30 000 $, Bonita Court 42 500 $, Atlantic Court 50 000 $. Une place chacun, −20 % avec BuckMe Gold. |
| Gratuits (histoire) | 4 | Port Gellhorn Station (1 place), Thompson Court (2), NE 15th Street (2), Pegassi Residences (3 places, propriété avec garage). |
| À débloquer | 6 | Del Rio Boulevard, Southside Storage, Domestic Timbers, Scuttlebutt Drive, Diablo Roofing, McClane Garage. Une place chacun. |
| Exclusifs | 3 | Paradise (édition Ultimate), Shore Court (Vintage Vice City Pack), Caledonia Boulevard (GTA+). Une place chacun. |

- **Total** : 21 garages et 25 places, ce qui concorde avec GTABase (21 garages sur sa carte) et Showgamer (« 21 garages, 25 slots »).
- **Ajoutés** :
  - Scuttlebutt Drive, Diablo Roofing et McClane : l'ancienne carte les décrivait à tort comme « à acheter, non confirmé ».
  - Le repère `o-safehouse-007` était en double sur la planque Del Rio : il est masqué via `data/doublons.json`, sans perte de progression.
- **Autres types de lieux** :
  - 5 planques temporaires de l'histoire (non achetables) ;
  - 37 simples parkings, présentés sans affirmer qu'ils gardent un véhicule, faute de source.

### Réserves (internes, non affichées comme confirmées)

- **Diablo Roofing** : 112 œuvres selon la majorité des sources et GTABase, 120 selon un guide. On affiche 112.
- **McClane** : un guide indique le chapitre 2, mais les vidéos de jeu le montrent après la dernière mission. On retient « après la dernière mission ».
- **Paradise** : le moment de remise diffère d'un guide à l'autre ; la fiche le précise.
- **Shore Court** : la vente séparée du pack n'est pas confirmée ; on parle seulement d'un bonus de précommande.
- **Southside Storage** : la fenêtre pour l'obtenir peut être manquée ; c'est signalé « Manquable ».
- **Version du jeu** : non précisée par les sources. La fiche l'indique telle quelle.
- **Accès aux sources** : GTABase refuse les robots (erreur 403). La lecture s'est faite par les extraits du moteur de recherche, recoupés entre plusieurs sites, et la note figure dans `data/sources.json`. Aucun blocage n'a été contourné.
- **Photos** : aucune photo de garage dont les droits sont vérifiés. Les garages sont représentés par des illustrations graphiques (porte de garage, aucune image IA du lieu), et les fiches l'indiquent. La photo d'un véhicule offert n'apparaît que si le modèle exact existe (Growler, Elegy '90). Les captures restent en attente de l'accord de Take-Two.

## 2. Ce qui a été fait

### Appli : rubrique « Garages et propriétés » (dans Véhicules)

**Accès** : bandeau dans Véhicules, entrée « Explorer » des Guides, tuile du profil, résumé dans Mon garage, recherche globale et favoris.

**Tableau de bord** :
- garages possédés sur 21 ;
- capacité, places occupées et places libres ;
- argent investi et budget restant (bascule « réduction BuckMe Gold ») ;
- trophée « Little Boxes » (garages achetés sur 8) ;
- nombre de véhicules non rangés.

Tous les chiffres sont calculés à partir de ce que l'utilisateur coche. L'appli ne lit pas la partie, et l'écran l'indique.

**Liste** :
- vues Tous, Possédés, Manquants et Plus tard ;
- recherche instantanée ;
- filtres par catégorie, zone, prix et places ;
- tris par prix, places, prix par place et nom ;
- option « Masquer ceux que je possède » ;
- bouton « Localiser les garages manquants » ;
- comparateur ;
- encarts « Types de lieux », planques (en mode sans spoiler, les missions non faites sont floutées), BuckMe et date de vérification.

**Fiche d'un garage** :
- prix, prix réduit, places, prix par place, chapitre, personnages ;
- comment l'obtenir, masqué en mode sans spoiler ;
- mission liée, code du clavier, véhicule offert, avantages, mention « Manquable » ;
- boutons « Je le possède », « Acheter plus tard », « Localiser sur la carte », « Comparer » et favori ;
- **rangement manuel de ses véhicules** de Mon garage, dans le format exact du site (un seul rangement par véhicule, sans doublon) ;
- garages les plus proches ;
- encart Fiabilité (sources, dernière vérification, version du jeu).

**Comparateur** de deux garages : la meilleure valeur est surlignée en vert.

### Carte (site et appli)
- La catégorie « Garages et propriétés » compte 4 sous-catégories : payants, gratuits, à débloquer et exclusifs.
- Un badge vert distingue les garages possédés.
- Le panneau du repère affiche le type, le prix, les places, le véhicule offert, la condition (anti-spoiler) et les boutons « Je le possède », « Plus tard » et « Fiche du garage ». Dans l'appli, ce bloc apparaît dès le bandeau compact.
- Filtre « Uniquement les garages manquants » (`?cat=proprietes&f=gmanq`).
- « Le plus proche d'ici » propose les garages proches.
- Aucune coordonnée n'a changé et aucun repère n'a été ajouté (contrôle `carte.json` main ↔ branche : mêmes identifiants, mêmes géométries).

### Réinitialiser les repères trouvés (demande Facebook)
- Le bouton se trouve dans « Ma progression » de la carte, pour le site comme pour l'appli. Il est distinct du « Réinitialiser » des filtres.
- Deux choix : tous les repères, ou une catégorie. L'écran affiche le nombre de repères concernés et la liste de ce qui est conservé.
- La case de confirmation est obligatoire et un bouton Annuler est proposé. Le message de réussite permet d'annuler.
- Le lien « Restaurer la dernière réinitialisation » reste disponible après coup. Sa copie est gardée sur l'appareil et rattachée au compte qui l'a faite : un autre compte ne la voit pas.
- **Seul le statut « trouvé » des repères concernés est retiré.**
- **Dépendance trouvée** : les cases des collections, les XP et les badges (Explorateur, As des cartes, Collectionneur) utilisent les mêmes identifiants que les repères. Les 3 735 identifiants de collection sont donc protégés, y compris les 11 lieux de méditation classés « Activités » (indicateur `col` ajouté au build). Pour cette raison, la catégorie « Objets à collectionner » n'est pas proposée.
- **Jamais touchés** :
  - les clés `possede:` (véhicules, armes et garages possédés, rangements, « plus tard ») et `secret:` (secrets découverts) ;
  - les anciens repères retirés de la carte ;
  - les favoris, missions, astuces, profil, préférences et filtres.
- **Synchronisation** : aucune modification Supabase. La liste réduite part comme un décochage ordinaire. La fusion par « état commun » (`lg:sync-base`) empêche un autre appareil de faire réapparaître les repères. Le fonctionnement hors ligne et sans compte est assuré.

### Corrections annexes
- **Ma progression** (défaut présent dans `main`) : le nom des collections était écrasé dans une colonne de 34 px. Corrigé en CSS.
- **Demande d'avis** : j'avais ajouté un déclencheur « garage possédé », que j'ai retiré. Les trois seuls déclencheurs restent ceux du build 148.

## 3. Tests (tous réalisés sur la branche)

| Essai | Résultat |
|---|---|
| `npm test` (build + vérificateur) | 826 pages, 0 erreur, 0 alerte. L'avertissement « armes » existait déjà dans `main`. |
| `app-bundle --images-1280` + `app-verifier` | 0 erreur, **133,8 Mo** (limite 140) |
| SEO main ↔ branche (titres, descriptions, H1, canonical, robots, sitemap, robots.txt) | **0 changement**. Le texte du corps change sur 11 pages (Garages, lieux qui listent un garage, à-propos et méthode : compteurs de sources). |
| Fonctionnel Garages + carte + réinitialisation (`essai-garages.cjs`) | 41/41 |
| Synchronisation multi-appareils, hors ligne, reconnexion (vraie fonction `fusion` de `compte.js`) | 8/8 |
| CI appli : carte (regroupements, gestes, panneaux) | 29/29 |
| CI appli : zoom | conforme |
| CI appli : navigation (retour, provenance, état) | 18/18 |
| Demande d'avis (3 déclencheurs, plafonds) | conforme |
| Débordement horizontal et erreurs JS (320, 393, 852 paysage, 1032 px) | aucun |
| Compatibilité 1.0.0 et 1.0.1 avec le nouveau paquet distant | 25/25 et 25/25 |

- **Compatibilité** : le banc attendait 9 018 repères par défaut ; il y en a désormais 9 017, à cause du doublon Del Rio masqué (seul écart).
- **Anciennes appli** : elles ne reçoivent que les données et les images, jamais le code. Les nouveaux écrans, le bouton de réinitialisation et les badges arrivent donc uniquement avec le prochain binaire. Les nouvelles données leur restent compatibles.

Captures réelles (iPhone 393 et 440, Android 412, iPad 820 et 1032, portrait et paysage) : `captures/`.

## 4. Changements techniques

- **Données** :
  - `data/garages.json` : 21 garages, catégories, total et historique ;
  - `data/sources.json` : 19 sources ajoutées ;
  - `data/doublons.json` : 1 doublon ;
  - `data/site.json` : sous-catégories de la carte.
- **Build** (`scripts/build.mjs`) :
  - remplit les sous-catégories ;
  - ajoute aux repères de garage les champs `gar` et `desc` ;
  - pose l'indicateur `col` (repères de collection hors catégorie) ;
  - complète la page Garages (ancres `#gar-…`, ligne « Véhicule offert »), sans changement SEO.
- **Carte** :
  - `src/carte.js` : bloc garage, filtre `gmanq`, garages proches, réinitialisation et restauration ;
  - `src/atlas.js` : badge « possédé » ;
  - `src/atlas.css` : styles, plus le correctif de Ma progression.
- **Appli** :
  - `scripts/app-donnees.mjs` : `garages` dans `ui-donnees.json` ;
  - `app/ui/ui.js` et `ui.css` : écrans `#/garages`, `#/g/<id>`, `#/gcomp` et intégrations ;
  - `app/ui/appli-carte.js` et `.css` : bloc garage du bandeau compact.
- **Stockage** : la seule nouvelle clé synchronisée est `possede:gplus:<repère>` (« Acheter plus tard »). Elle passe dans la liste déjà synchronisée et ne demande aucune migration. `lg:carte-raz` (copie de restauration) reste locale.

## 5. Anomalies restantes et décisions à prendre

1. **Photos des garages** : en attente de l'autorisation de Take-Two (illustrations en attendant).
2. **Version du jeu** : non indiquée par les sources.
3. **Réinitialisation des objets à collectionner** : exclue pour respecter la consigne de protéger les collections, les XP et les badges. Ces objets se décochent un par un dans chaque collection. Une option séparée, avec avertissement sur les XP et les badges, reste possible si tu la souhaites.
4. **Visuel App Store** : il s'agit d'une proposition (`app/store/aso/garages/visuels/`). Il faut décider de sa place parmi les 8 visuels actuels (voir `PROPOSITIONS-STORES.md`).
5. **Site** : l'ajout de fiches individuelles des garages est une proposition qui attend ton accord (voir `PROPOSITIONS-SEO.md`).

## Vérifications finales avant fusion (29/12)
- Carte : 21/21 garages ont un repère visible dans « Garages et propriétés » et dans la bonne sous-catégorie (8 payants, 4 gratuits, 6 à débloquer, 3 exclusifs). Aucun doublon : les homonymes sont des lieux de la même rue (ponts, bars, planque). Depuis chaque repère, on ouvre la fiche du garage en un geste (testé dans l'appli, 21/21).
- Fiabilité : `FIABILITE.md` (21 garages, 27 sources, réserves listées).
- Réinitialisation : encadré visible « Collections protégées », qui précise que les objets à collectionner sont exclus. Aucune réinitialisation des collections n'est proposée.
- Restauration : elle fonctionne après une fermeture complète de l'appli. Elle fonctionne aussi entre appareils (11/11 scénarios). La copie de restauration reste sur l'appareil qui a réinitialisé ; une fois restaurés, les repères se synchronisent sur les autres appareils.
- Non-régression : essai-carte 29/29, zoom conforme, navigation 18/18, demande d'avis OK, compatibilité 1.0.0 et 1.0.1 25/25, aucun débordement, SEO inchangé.
- App Store : visuel n° 10 « Garages ». Les captures déjà changées par le propriétaire dans App Store Connect restent intactes.
