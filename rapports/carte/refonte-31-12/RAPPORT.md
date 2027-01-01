# Refonte de la carte et des fiches de repères — lot 1 (31/12/2026)

Branche `claude/carte-fiches-refonte`, partie de `main` 1dde1fdf. PR de démonstration : rien n'est fusionné, publié, envoyé aux stores ni écrit en base de production.

Les maquettes (`GTA6Facile-Carte-Claude.zip`, 6 vues) n'ont servi que de référence de mise en page. Aucune de leurs images, données ou indices n'a été repris. Les données affichées sont celles de `data/carte.json`. Les seules photos sont les captures déjà publiées et contrôlées.

## 1. Diagnostic des cas de l'enregistrement

La vidéo n'était pas disponible. Les cas ont été identifiés à partir de leur description.

| Repère | Identifiant | Cause constatée |
|---|---|---|
| Saw Easter Egg | `o-easter-egg-035` (-2764, 8910), identifiant unique | Rectangle vide de 128 × 84 px avec une épingle, au lieu de l'icône du repère. Le nom était correct. |
| Chariot de Red Dead Redemption | `o-easter-egg-283` (-3025, 4032), identifiant unique | Bulle du nom tronquée sur la carte (220 px au maximum). Épingle répétée dans la fiche. |
| Caisse jaune | **ambigu** : 294 repères portent exactement ce nom, et le sous-type en compte 1 079. Cas d'essai : `o-yellow-loot-box-007` | Le premier toucher affichait la première phrase de la description. Pour 134 caisses, c'est la phrase générique « Contenu aléatoire (une carte…) », avec des variantes d'écriture. L'emplacement réel venait ensuite. |
| Cercles sur les noms de zones (vue de région, 4 catégories) | — | 137 groupes à l'écran au même cadrage. Les noms de zones passaient dessous. |
| Livraison de la cache du club de motards | `o-random-event-837` (-2025, 3906) | Titre long sur une ligne tronquée et fiche sans indice. Un coffre-fort (`o-safe-011`, Thirsty Wolf) se trouve à 13 unités : risque de superposition. |
| Repère avec vraie capture | `o-vehicle-mod-shop-015` (photo officielle du lieu) | Bon cas de référence. |

## 2. Audit reproductible

Commandes :
- `node tools/carte-visibles.cjs app/www <sortie>` : repères réellement affichés avec « Tout afficher » et les options par défaut, mesurés dans l'appli construite.
- `python3 tools/carte_audit.py app/www <sortie> rapports/carte/refonte-31-12` : produit `audit.csv` (un repère par ligne, séparateur `;`) et `totaux.json`.

Sur 9 200 repères, 8 940 sont visibles et 260 sont masqués (doublons, hors version, non confirmés). Le site et l'appli lisent le même `carte.json` et appliquent le même filtre. Aucune image de repère n'est exclue du paquet mobile : les 802 photos locales des repères visibles sont valides et décodables.

**Médias des repères visibles :**
- 4 447 ont une capture du point exact, mais elle est hébergée hors site, sans droits, et reste à demander après l'accord de Take-Two ;
- 3 691 n'ont aucune image ;
- 407 ont une photo du modèle exact (véhicule ou arme, pas son lieu) ;
- 368 ont une photo de modèle représentatif ;
- 21 ont une illustration (garages, mention visible) ;
- 6 ont une photo officielle du lieu.

**Descriptions des repères visibles :**
- 6 320 sont utiles ;
- 1 905 sont absentes ;
- 707 sont trop vagues ;
- 8 sont identiques au titre.

**Indice au premier toucher :**
- 6 592 avant la refonte ;
- 7 015 après, dont 258 par phrase générique mais informative, par exemple « Pas besoin de code. » ;
- 1 925 restent sans indice : le secteur seul s'affiche, et rien n'a été inventé.

Priorités du CSV :
- **P1** (2 432) : visible, sans image locale et sans description utile ;
- **P2** (6 131) : visible avec une autre cause ;
- **P3** (226) : masqué.

Le détail par catégorie est dans `totaux.json`.

## 3. Ce qui change (lot 1)

**Composant commun.** Le même gabarit sert à la fiche, à « Autour » et à la liste de catégorie :
- vignette ou pictogramme ;
- surtitre « catégorie · sous-type · secteur » en couleur, doublé d'un losange et d'un libellé ;
- titre entier en gras italique ;
- palette graphite #0D1116 et turquoise #10E3CC.

**Sans photo.** Le symbole du sous-type, celui de la carte, s'affiche sur un carré teinté de 56 px. Il n'y a plus de rectangle vide avec une épingle. Si une photo échoue (hors ligne, fichier absent), le pictogramme la remplace aussitôt, dans le même cadre, sans nouvel essai.

**Photo authentique :**
- miniature locale au premier toucher ;
- grande photo seulement dans la fiche dépliée, agrandissable au toucher, fermeture par la croix ou Échap ;
- légende avec la nature de l'image (photo du lieu, ou photo du modèle et non du lieu) et le crédit.

**Indice.** La règle est partagée avec le site (`carte.js → indice`) :
- on prend la première phrase propre au repère ;
- on saute les phrases répétées dans un sous-type (au moins 10 fois et 10 % de ses repères), ainsi que le bruit (« Contenu aléatoire… » et mentions de provenance) ;
- la phrase n'est jamais coupée : l'ancienne coupure à 107 caractères est supprimée.

Un champ facultatif `ind` est prévu par repère (`data/carte-indices.json`, vide pour l'instant, rétrocompatible).

**Trois hauteurs :**
- **Réduit** : pictogramme et titre ;
- **Premier toucher** : 215 px sur 844 au 390 px de large ;
- **Déplié** : photo, description complète, progression du secteur, missions liées, fiabilité, « Autour » et liens.

Les sections vides sont masquées.

**Actions.** Seules les actions qui fonctionnent sont proposées :
- collection et véhicule : « Marquer comme trouvé », avec la coche et l'annulation ;
- mission avec fiche : « Voir la mission », avec un chevron ;
- autre repère avec une fiche : « Voir la fiche » ;
- sans action : « Explorer autour ».

**« Autour ».** Un toucher affiche la catégorie autour du repère, un second revient à « Lui seul ». « Lui seul / catégorie / Tout » reste disponible. La fermeture rend les filtres et le zoom d'avant.

**Secrets :**
- l'indice est caché derrière « Voir l'indice » ;
- en mode anti-spoiler : titre « Secret à découvrir », symbole neutre et bouton « Révéler l'indice » ;
- la roue n'apparaît sur le chariot qu'une fois révélé ;
- un changement de filtre ne révèle rien.

**Progression.** Le compteur ne s'affiche que si le secteur est connu (« x sur y · secteur »). Un objet à plusieurs emplacements compte une fois. Les doublons ne comptent pas.

**Carte :**
- la bulle tronquée du repère choisi est masquée tant que la fiche montre le nom ;
- anneaux plus fins ;
- noms de zones au-dessus des groupes ; le toucher passe au groupe ;
- sur téléphone, les groupes sont plus espacés à l'échelle d'une région (copie embarquée d'`atlas.js`, site inchangé) : 137 groupes deviennent 95 au même cadrage, sans repère retiré ni déplacé ;
- poignée et commande « Réduire » portées à 44 px.

## 4. Tests

**Réalisés :**
- `build`, `verifier` : 0 erreur, 0 alerte ;
- `test-lastmod` ;
- `app-bundle` et `app-verifier` : 0 erreur, 139,5 Mo, sous la limite de 140 Mo ;
- `essai-carte` (29/29) à 320, 390, 430, 768 et 1440 px, et en paysage 844 × 390 ;
- `essai-carte` hors ligne (29/29, 0 requête Internet) et connecté (30/30) ;
- `essai-navigation` : 18/18 ;
- nouveau `essai-fiches` : 26/26 à 320, 390, 430, 768 et 1440 px, et en paysage.

`essai-fiches` couvre :
- pictogramme, indice et action ;
- tiers d'écran ;
- bulle masquée ;
- cibles de 44 px ;
- « Autour » en un geste ;
- marquer puis annuler ;
- fermeture ;
- secret et anti-spoiler ;
- photo en échec sans boucle ;
- photo dépliée avec crédit ;
- Échap ;
- texte agrandi à 130 % ;
- échappement d'un nom piégé.

**Contrôles SEO.** Comparaison avec `main` construit avec le même contenu d'administration :
- 0 changement de titre, description, H1, canonical ou robots ;
- 0 page au texte modifié ;
- sitemap identique ;
- seuls `assets/carte.js` et les fichiers de version changent.

Les alertes du registre SEO sont celles de `main` : sa référence date du 11/12.

**Simulations.** Tout ce qui précède tourne dans Chromium (Playwright), en émulation tactile.

**Restent à faire sur appareil :**
- iPhone (barre basse, VoiceOver, texte dynamique iOS) ;
- Android (TalkBack, 48 dp) ;
- réseau lent réel ;
- rotation à chaud.

## 5. Mesures avant / après (même environnement)

| Mesure | Avant | Après |
|---|---|---|
| Paquet mobile `app/www` | 139,48 Mo | 139,50 Mo |
| JS et CSS de la carte | 207,9 Ko | 224,2 Ko |
| Requêtes à l'ouverture de la carte | 23 (5,80 Mo, 1 photo) | 23 (5,82 Mo, 1 photo) |
| Ouverture d'une fiche (5 cas) | 177 à 239 ms | 176 à 232 ms |
| Fluidité du zoom, 9 200 repères (médiane / 95e centile) | 37 / 70 ms | 31 / 60 ms |
| Groupes, vue de région, 4 catégories | 137 | 95 |

Captures avant/après aux mêmes coordonnées : `captures/` (390 × 844, hors ligne, premier lancement).

## 6. Livraison et retour arrière

**Nouvelle version de l'application.** `app/ui/*` et `src/carte.js` font partie du code embarqué. Les fusionner change l'empreinte du code. Le paquet de contenu distant deviendrait incompatible avec la version 1.0.2 (175) installée tant qu'une nouvelle version n'est pas publiée. Aucun code ne passe par le canal de contenu.

**Déploiement web.** `src/carte.js` contient la règle d'indice, qui touche aussi les listes de résultats de la carte du site. Les fichiers HTML et le SEO ne changent pas.

**Données actualisables.** `data/carte-indices.json` est facultatif et vide.

**Retour arrière :**
- ne pas fusionner la PR ;
- après une fusion : `git revert` du commit de la refonte, puis reconstruction.

Aucun identifiant, aucune coordonnée, aucune clé de stockage (favoris, trouvés, repères personnels, garages) ni règle de synchronisation n'est modifié.

## 7. Lot 2 (proposé, non commencé)

- « Prochain à trouver » : même série, objets non trouvés, triés par proximité sur la carte, avec la mention « pas un itinéraire ». Pas de GPS et pas de mètres sans échelle validée.
- Liste des points superposés au zoom maximal.
- Option « À trouver » réversible.
- Pictogrammes dessinés supplémentaires par sous-type : seule la roue du chariot est ajoutée pour l'instant.
- Indices courts vérifiés pour les 2 432 repères P1, par lots et sources à l'appui.
