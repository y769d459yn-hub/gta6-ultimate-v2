# Site : proposition SEO pour la rubrique Garages (à valider, rien n'est appliqué)

Gel SEO respecté sur cette branche : aucun titre, aucune description, aucun H1, aucune URL, aucun canonical ni robots ne change (contrôle page par page entre main et la branche). Seul le texte du corps de 11 pages évolue (données corrigées).

## Constat
- La page existante `encyclopedie/garages/` (titre « Garages dans GTA 6 : informations et guide ») contient déjà le comparateur. Elle a maintenant 21 ancres `#gar-<id>`, qui sont les cibles des liens de l'appli, de la carte et des favoris.
- Seules 5 pages du site pointent vers elle : son maillage interne est faible.
- Sa description actuelle parle encore de « ce qui reste incertain », alors que les 21 garages sont confirmés. Ce n'est pas une erreur avérée, donc elle est gelée : à revoir seulement si tu le décides.

## Propositions (par ordre d'intérêt)
1. **Maillage interne, sans toucher aux pages gelées dans leurs éléments SEO.** On ajoute un lien dans le corps de :
   - les missions qui donnent un garage : Daily Driver, Company Cars, Operation Savage Glory, Feng Shui, Delivery Day et la dernière mission ;
   - les pages de lieux qui contiennent un garage (déjà mises à jour par le build) ;
   - la collection WAiNK / street art d'Ahol (pour Diablo Roofing) ;
   - les fiches véhicules offerts : Pfister Growler et '90 Annis Venturas BLVD Elegy (les autres modèles n'ont pas de fiche exacte) ;
   - la page BuckMe (réduction de 20 %).

   Effet attendu : une meilleure découverte de la page, sans risque pour le gel.
2. **21 fiches individuelles** (nouvelles URL `encyclopedie/garages/<id>/`). Elles sont autorisées par l'assouplissement du 11/12 (« nouvelles fiches »), mais **j'attends ton accord**.
   - Modèle de titre : « <Nom> dans GTA 6 : prix, places et comment l'obtenir » (moins de 60 caractères quand c'est possible).
   - Exemple de description : « McClane Garage dans GTA 6 : où il se trouve, comment l'ouvrir après la dernière mission et le véhicule offert. »
   - Contenu : celui de la fiche de l'appli (prix, places, emplacement, condition, véhicule offert, liens vers la carte, la mission et le comparateur).
   - Canonical propre à chaque fiche. Ajout au sitemap une fois publiées. **Aucune demande d'indexation automatisée.**
   - Les ancres `#gar-<id>` de la page actuelle restent valables.
3. **Requêtes ciblées** (à vérifier dans la Search Console après publication) :
   - combien de garages GTA 6 ;
   - garage gratuit GTA 6 ;
   - acheter un garage GTA 6 ;
   - McClane Garage ;
   - Scuttlebutt Drive garage ;
   - Diablo Roofing garage ;
   - trophée Little Boxes ;
   - BuckMe Gold réduction.
4. **Données structurées** : `BreadcrumbList` seulement, comme sur les autres fiches. Pas de `Product` ni de `Offer` : un prix du jeu n'est pas une offre commerciale.

## Annexe : les 21 fiches proposées (à valider, non appliquées)

Modèle : URL nouvelle (aucune URL existante modifiée), titre ≤ 60 caractères visé, description ≤ 160, H1 = nom exact du garage. Contenu repris de la fiche de l'appli (prix, places, emplacement, condition anti-spoiler repliable, véhicule offert, liens carte / mission / comparateur). Canonical propre, BreadcrumbList, ajout au sitemap à la publication, aucune demande d'indexation automatisée. Les ancres `#gar-<id>` de la page actuelle restent valables, avec un lien « Fiche complète » depuis chaque ligne du comparateur.

| URL | Titre (caractères) | Description (caractères) | H1 |
|---|---|---|---|
| `encyclopedie/garages/mitchel-auto-center/` | Mitchel Auto Center GTA 6 : prix, places et emplacement (55) | Mitchel Auto Center dans GTA 6 : 5 000 $ (4 000 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (131) | Mitchel Auto Center |
| `encyclopedie/garages/persistence-road/` | Persistence Road Garage GTA 6 : prix, places et emplacement (59) | Persistence Road Garage dans GTA 6 : 9 500 $ (7 600 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (135) | Persistence Road Garage |
| `encyclopedie/garages/7th-avenue/` | 7th Avenue Garage GTA 6 : prix, places et emplacement (53) | 7th Avenue Garage dans GTA 6 : 15 000 $ (12 000 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (131) | 7th Avenue Garage |
| `encyclopedie/garages/store-n-bolt/` | Store n' Bolt GTA 6 : prix, places et emplacement (49) | Store n' Bolt dans GTA 6 : 21 000 $ (16 800 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (127) | Store n' Bolt |
| `encyclopedie/garages/wyatt-motors/` | Wyatt Motors GTA 6 : prix, places et emplacement (48) | Wyatt Motors dans GTA 6 : 27 000 $ (21 600 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (126) | Wyatt Motors |
| `encyclopedie/garages/vela-rota-drive/` | Vela Rota Drive Garage GTA 6 : prix, places et emplacement (58) | Vela Rota Drive Garage dans GTA 6 : 30 000 $ (24 000 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (136) | Vela Rota Drive Garage |
| `encyclopedie/garages/bonita-court/` | Bonita Court Garage GTA 6 : prix, places et emplacement (55) | Bonita Court Garage dans GTA 6 : 42 500 $ (34 000 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (133) | Bonita Court Garage |
| `encyclopedie/garages/atlantic-court/` | Atlantic Court Garage GTA 6 : prix, places et emplacement (57) | Atlantic Court Garage dans GTA 6 : 50 000 $ (40 000 $ avec BuckMe Gold), 1 place, emplacement exact et achat via Vice City Real Estate. (135) | Atlantic Court Garage |
| `encyclopedie/garages/port-gellhorn-station/` | Port Gellhorn Station Garage GTA 6 : comment l'obtenir (54) | Port Gellhorn Station Garage dans GTA 6 : garage gratuit offert par l'histoire, 1 place, mission qui le débloque et emplacement exact. (134) | Port Gellhorn Station Garage |
| `encyclopedie/garages/thompson-court/` | Thompson Court Garage GTA 6 : comment l'obtenir (47) | Thompson Court Garage dans GTA 6 : garage gratuit offert par l'histoire, 2 places, mission qui le débloque et emplacement exact. (128) | Thompson Court Garage |
| `encyclopedie/garages/ne-15th-street/` | NE 15th Street Garage GTA 6 : comment l'obtenir (47) | NE 15th Street Garage dans GTA 6 : garage gratuit offert par l'histoire, 2 places, mission qui le débloque et emplacement exact. (128) | NE 15th Street Garage |
| `encyclopedie/garages/pegassi-residences-garage/` | Pegassi Residences Garage GTA 6 : comment l'obtenir (51) | Pegassi Residences Garage dans GTA 6 : garage gratuit offert par l'histoire, 3 places, mission qui le débloque et emplacement exact. (132) | Pegassi Residences Garage |
| `encyclopedie/garages/del-rio-boulevard/` | Del Rio Boulevard Garage GTA 6 : comment l'obtenir (50) | Del Rio Boulevard Garage dans GTA 6 : comment le débloquer gratuitement, véhicule offert, emplacement exact et conseils pour ne pas le manquer. (143) | Del Rio Boulevard Garage |
| `encyclopedie/garages/southside-storage/` | Southside Storage GTA 6 : comment l'obtenir (43) | Southside Storage dans GTA 6 : comment le débloquer gratuitement, véhicule offert, emplacement exact et conseils pour ne pas le manquer. (136) | Southside Storage |
| `encyclopedie/garages/domestic-timbers/` | Domestic Timbers GTA 6 : comment l'obtenir (42) | Domestic Timbers dans GTA 6 : comment le débloquer gratuitement, véhicule offert à l'intérieur et emplacement exact. (116) | Domestic Timbers |
| `encyclopedie/garages/paradise-garage/` | Paradise Garage GTA 6 : comment l'obtenir (41) | Paradise Garage dans GTA 6 : garage exclusif (Édition Ultimate), 1 place, véhicule offert, quand le récupérer et où il se trouve. (129) | Paradise Garage |
| `encyclopedie/garages/shore-court/` | Shore Court Garage GTA 6 : comment l'obtenir (44) | Shore Court Garage dans GTA 6 : garage exclusif (Vintage Vice City Pack), 1 place, véhicule offert, quand le récupérer et où il se trouve. (138) | Shore Court Garage |
| `encyclopedie/garages/caledonia-boulevard/` | Caledonia Boulevard Garage GTA 6 : comment l'obtenir (52) | Caledonia Boulevard Garage dans GTA 6 : garage exclusif (GTA+), 1 place, véhicule offert, quand le récupérer et où il se trouve. (128) | Caledonia Boulevard Garage |
| `encyclopedie/garages/scuttlebutt-drive/` | Scuttlebutt Drive Garage GTA 6 : comment l'obtenir (50) | Scuttlebutt Drive Garage dans GTA 6 : comment le débloquer gratuitement, véhicule offert à l'intérieur et emplacement exact. (124) | Scuttlebutt Drive Garage |
| `encyclopedie/garages/diablo-roofing/` | Diablo Roofing Garage GTA 6 : comment l'obtenir (47) | Diablo Roofing Garage dans GTA 6 : comment le débloquer gratuitement, véhicule offert à l'intérieur et emplacement exact. (121) | Diablo Roofing Garage |
| `encyclopedie/garages/mcclane-garage/` | McClane Garage GTA 6 : comment l'obtenir (40) | McClane Garage dans GTA 6 : comment le débloquer gratuitement, véhicule offert à l'intérieur et emplacement exact. (114) | McClane Garage |

Titres de plus de 60 caractères (à raccourcir au cas par cas si tu valides) : aucun.

Calendrier proposé : publication groupée des 21 fiches après la mise en ligne de la 1.0.2, puis suivi dans la Search Console à J+14 et J+30 (impressions des requêtes « garage GTA 6 »). Aucune fiche ne sera créée sans ton accord.
