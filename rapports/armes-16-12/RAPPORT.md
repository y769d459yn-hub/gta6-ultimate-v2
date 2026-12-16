# Rubrique Armes — 16/12 (PR brouillon #259, branche claude/armes-rubrique)

## Couverture des données
- Armes : 99 au total.
  - 73 armes listées auparavant ;
  - 20 armes de mêlée et 6 objets à lancer, présents dans le jeu mais absents de la liste.
- 90 armes sont confirmées et 9 restent « à confirmer » (pas de page source) : clé à tube, marteau, couteau de chasse, cran d'arrêt, mini club de golf, Morgan, Shocker, W-22, jerrican.
- Fiches détaillées (classe, fabricant, chargeur, etc.) : 73 armes. Pages publiées : 81.
- Prix : 55 armes. Capacité du chargeur : 38 armes. Statistiques affichées : 33 armes, uniquement sourcées ou concordantes.
  - Les stats NiaDB seules ne sont pas affichées, car elles imposent un lien.
  - Les stats de la M306 sont douteuses et exclues.
- Variantes uniques : 130, dont 114 placées sur la carte. Emplacements au sol : 179 repères pour 52 armes.

## Couverture des photos (locales, non versionnées)
- Armes de base : 76 photos sur 99. Les autres gardent leur pictogramme :
  - 21 images sources dessinées, écartées ;
  - Bullhead et mini club de golf : aucune photo.
- Variantes : 94 photos sur 130.
- Crédit affiché : « Photo : GTABase (via GTA Life) ».
- Les photos seront intégrées dans le dépôt seulement après vérification de la copie de l'autorisation (site, applications, diffusion des fichiers, captures promotionnelles).

## Tests et non-régression
- build : 824 pages, 0 erreur, 0 alerte.
- `npm test` OK.
- Hors armes/, aucune page modifiée (diff docs/ comparé à main).
- Registre SEO : 83 pages ajoutées. La page `armes/` est signalée seulement pour « mots » ; titre, H1, description et URL sont inchangés.
- Captures (`captures/`) : ordinateur, iPhone 15 Pro, Pixel 7 et iPad Pro 11, sur la liste, le comparateur, les armes uniques et les fiches KZ-59 et Akulus. 0 erreur JS, aucune requête externe.
- Poids de l'application :
  - le build de main dépasse déjà le seuil interne de 140 Mo (144,1 Mo) ;
  - avec cette branche : 148,3 Mo sans photos et 151,6 Mo avec ;
  - l'application sera construite depuis la branche de finalisation (images 1280) ;
  - une fusion avec main devra garder ce réglage.

## Décisions à prendre
1. Copie de l'autorisation photos, à vérifier avant d'intégrer les fichiers.
2. Nouvelle description de `armes/` après le 24/12 (voir SEO.md).
3. Stats NiaDB : les publier avec un lien, ou les garder dans l'application seulement.
