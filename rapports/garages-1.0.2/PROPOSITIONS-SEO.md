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
