# Version candidate des lots 1 à 9 : bilan des tests (01-02/01/2027)

Branche `claude/integration-lots-1-9` (PR #321, brouillon). Elle part du dernier `main` (1991e9eb, #319) et intègre les lots 1 à 9 (PR #320 et précédentes, qui restent inchangées).

**Rien n'a été publié, fusionné ni envoyé :**
- aucune fusion dans `main` ;
- aucune mise en production ;
- aucun envoi TestFlight ni aux stores ;
- aucune modification de Supabase ;
- aucune modification de la branche Android.

## 1. Résultat global

| Contrôle | Résultat |
|---|---|
| Batterie complète : 19 essais, 10 formats, site et appli, en ligne et hors ligne | **378 essais, 11 769 contrôles réussis**. 365 essais sans aucun échec, 11 non applicables, 2 intermittents (corrigés, voir § 3.3). Nouvelle passe des catalogues après correction : 40 essais sur 40. |
| Guides → Missions, recherche SAW / Papa AudaCity (10 formats, appli) | 67/67 sur chacun des 10 formats |
| Migrations 1.0.2 (175) → candidate et 1.0.3 (192) → candidate | 8/8 et 8/8 |
| Retour en arrière : candidate → 1.0.2 et candidate → 1.0.3 (192) | 9/9 et 9/9 |
| Données candidates sur les binaires 1.0.2 et TestFlight 192 (mise à jour distante) | 35 paires d'essais, **0 différence** entre les données embarquées et les données candidates |
| 8 fichiers de mise à jour distante destinés à la 1.0.2 | aucune régression de schéma (seul ajout : `properties.ind`) ; 1 212 + 52 images résolues ; essai-fumee-rubriques 27/27 sur 1.0.2, 1.0.2 hybride, 192 et 192 hybride, 0 différence |
| `npm test` | 918 pages, 0 erreur, 0 alerte ; lastmod 27/27 |
| `app-verifier` | 923 pages, 68 626 références locales, 125,0 Mo, 0 erreur, 0 alerte, marge de 15,0 Mio sous la limite interne de 140 Mio |
| SEO (comparaison avec `main`) | 0 changement de titre, description, H1, canonical ou robots ; `sitemap.xml` et `robots.txt` identiques ; 12 pages au texte modifié, toutes issues des lots validés |
| `seo_registre` | 30 alertes, **identiques à celles de `main`** (aucune nouvelle) |
| Repères | 9 206 éléments = 9 200 repères + 6 étiquettes de lieux ; 8 940 visibles par défaut, identiques à `main` |

## 2. Classement des échecs de la première batterie

La première batterie (368 essais, avant corrections) comptait 46 essais en échec. La base de comparaison mesurée (chaque branche avec ses propres scripts) montre que tous ces échecs existaient déjà dans les lots 7-9 (PR #320) et dans le lot 6.1, avec les mêmes nombres d'échecs. Chacun a été classé avec sa preuve.

| Catégorie | Essais | Preuve |
|---|---|---|
| **Non applicable** | essai-retour sur le site (10 formats) ; essai-navigation sur le site | Ces essais testent la touche Retour Android et la navigation interne de l'appli (routes `#/…`) ; le site n'a ni l'une ni l'autre. Le script l'indique dans son en-tête (« Usage : … <app/www> »). |
| **Erreur de l'environnement de test** | essai-l7-recherche (latence, appli 568 et 844) ; essai-l89-site 768 ; collisions de ports | Latence mesurée pendant une batterie en parallèle : 18/18 en passe isolée. Collisions de ports : ports fixes 8152 et 8153 dans deux scripts, remplacés par des ports dynamiques. |
| **Erreur de géométrie du test** (le test visait un mauvais endroit) | essai-panneau : glisser et pincer à des coordonnées fixes tombant sur la fiche latérale ; critère « 16 % de la hauteur » impossible pour une fiche latérale ; essai-carte-zoom : arrondi sur une grille de 4 px ; pincement au centre de l'écran tombant sur un bouton | Voir § 4 : chaque contrôle a été corrigé géométriquement, aucun n'a été supprimé ni assoupli. |
| **Véritable défaut utilisateur** | 17 défauts, tous présents avant cette intégration | Corrigés : voir § 3. |

## 3. Défauts réels corrigés (ergonomie et affichage)

Tous ces défauts existaient déjà dans les versions précédentes : ce ne sont pas des régressions de l'intégration. Les captures avant (lots 7-9, PR #320) et après sont dans `paysage/`.

### 3.1 Petits écrans en paysage (568 × 320, 844 × 390)

1. **Appli : commandes de carte hors de l'écran** (en haut, à −74 px) dès qu'une fiche est ouverte. Elles restent maintenant en bas à droite, entières et hors de la fiche.
2. **Appli : la fiche latérale recouvrait « Filtres » et « À trouver ».** La rangée de filtres se place à droite de la fiche et défile horizontalement. Preuve : essai-fiches, appli 568 × 320, 0/0 (blocage) → 32/32.
3. **Site : fiche réduite affichée comme un cadre vide de 250 px.** Elle se réduit désormais à son seul en-tête.
4. **Site : presque plus de carte avec une fiche ouverte** (246 × 66 px libres à 568 × 320). La recherche, réduite à sa loupe, et les filtres partagent une seule ligne.
   - La recherche reprend toute sa largeur dès que son champ reçoit le focus ou contient du texte.
   - Sous 740 px de large, « Filtres » n'est plus épinglé à gauche, sinon il recouvrait « À trouver ».
   - Les filtres restent toujours accessibles : un premier essai qui les masquait a été écarté, parce qu'il rendait les filtres inaccessibles.
   - Preuve : essai-carte, site 568, 28/30 → 30/30 ; essai-fiches, site 568, 30/32 → 32/32.
5. **« Voir la liste » et « Mes repères » recouvraient les commandes et le centre de la carte.** Ils deviennent deux boutons ronds de 48 px, à droite au-dessus de la barre du bas. Leurs libellés restent lus par VoiceOver.
6. **Le crédit « © » glissait sous la barre de recherche, la rangée de filtres ou le bouton plein écran.** Il est placé en bas, hors de ces éléments, fiche ouverte ou fermée.
7. **Le compteur « N repères affichés » passait sous la vue Résultats ou Filtres.** Il est masqué pendant l'affichage de ces vues, qui indiquent déjà le nombre.
8. **Zoom à deux doigts parfois sans effet** sur le site à 568 × 320 : le centre de la carte tombait sur un bouton. C'est corrigé par la disposition des points 4 et 5.

### 3.2 Grand écran (≥ 900 px)

9. **Appli : le repère choisi restait sous la fiche** après « Autour » ou un choix dans la liste. Le rail de navigation vertical était compté à tort comme une barre du bas.
10. **Appli : commandes de carte déplacées** en x = 440 et y = −63 quand une fiche est ouverte. Elles restent en bas à droite.
11. **Appli : comptage « Zone visible » et « Autour » faux.** La carte réservait encore 430 px à droite pour l'ancien panneau latéral, masqué, alors que la fiche s'affiche en bas à gauche. Des repères visibles à l'écran étaient donc exclus. La marge suit maintenant la fiche réellement visible. Preuve : essai-fiches, appli 900 et 1024, « Autour » 0 repère → 32/32.
12. **Site (colonne de gauche) : un repère touché pendant l'affichage de « Zone visible » n'ouvrait aucune fiche visible** : la fiche restait masquée sous la vue.
    - Désormais, une fiche ouverte par l'utilisateur remplace la vue ; la vue revient à la fermeture de la fiche.
    - Cela concerne le toucher d'un repère ou d'un regroupement, une recherche ou une liste.
    - Les actions commencées dans la vue elle-même (collecte, étape suivante) la laissent ouverte.
    - Preuve : essai-fiches, site 900 à 1440, blocage → 32/32 ; essai-l5 et essai-l6 sur site 900, toujours 36/36 et 33/33.
13. **Site (colonne) : le bouton « Réduire » n'avait aucun effet**, la fiche ne couvrant jamais la carte. Il est masqué dans la colonne et conservé en mode plein écran. La réduction automatique au glissement est désactivée dans la colonne.

### 3.3 Tous formats

14. **Champ de recherche de la carte avec un double contour décalé au focus.** Le contour est porté par le seul cadre de la recherche.
15. **Site, portrait, mode plein écran : les commandes chevauchaient la fiche.**
16. **Position de la carte parfois non mémorisée après un pincement suivi d'un glissement** (le retour depuis une fiche ramenait l'ancienne vue). La fin de chaque geste réarme l'enregistrement. Défaut intermittent, reproduit sur la version des lots 7-9 (site 900 × 650, appli 320 × 568). Preuve : essai-carte-zoom « position conservée », 4 échecs → 18/18 deux fois de suite.
17. **Catalogues véhicules et armes : en passant en « Galerie », le premier élément pouvait glisser** quand des vignettes finissaient de se charger après le recalage (appareil lent, échec intermittent). Pendant 1,5 s, chaque chargement recale l'élément de tête, sauf si l'utilisateur fait lui-même défiler la page. Preuve : 40/40 sur les essais des catalogues.

Le design premium validé (couleurs, typographie, cartes, barres) et toutes les fonctionnalités sont conservés ; seules des positions et des tailles changent sur les formats concernés.

## 4. Corrections des tests : aucun contrôle supprimé ni assoupli

- **essai-panneau :**
  - L'ancien contrôle « commandes au-dessus de la fiche » passait même avec des commandes hors de l'écran. Il est remplacé par `ctrlOk`, plus strict : commandes entièrement à l'écran et sans chevauchement de la fiche. Pour une feuille du bas, la règle d'origine s'applique toujours.
  - Glisser et pincer se font sur un point de carte libre vérifié, au lieu de coordonnées fixes.
  - « Réduire » en portrait : critère d'origine, moins de 16 % de la hauteur.
  - « Réduire » avec une fiche latérale, pour laquelle ce critère est géométriquement impossible : la fiche ne doit plus contenir que son en-tête et mesurer 120 px au plus.
  - Colonne du site : contrôles dédiés (« Réduire » absent, fiche à côté de la carte, glissements de la poignée, déplacement de la carte sans changer la fiche, pincement).
- **essai-carte-zoom :**
  - Chaque pastille affichée est appariée à la pastille recalculée de même libellé, avec la même tolérance de 4 px, sans les sauts de grille de `Math.round(x/4)`.
  - Le pincement se fait sur le point libre de la carte le plus proche du point d'origine ; l'exigence d'un zoom × 1,5 est inchangée.
- **essai-l7-fiche, contrôle « Autour » :** la barre de navigation n'est comptée que lorsqu'elle est horizontale.
- **Ports dynamiques** pour essai-panneau et essai-carte-zoom.

## 5. Recherche Guides → Missions (SAW, Papa AudaCity)

| Version | Résultat |
|---|---|
| Candidate, aux 10 formats | 67/67 |
| TestFlight 192, avec ses données et avec les données candidates | 67/67 |
| 1.0.2 pure | 19/67 : ses données ne contiennent ni SAW ni les missions de Papa AudaCity |
| 1.0.2 avec les données candidates | 31/67 |

Dans la 1.0.2, les missions sont retrouvées indépendamment de l'onglet (Histoire, Facultatives, Manquables, Toutes) partout, sauf dans le code 1.0.2 avec les données candidates : ce code (`ui.js`) filtre par onglet même pendant une recherche, et les résultats n'apparaissent alors que dans « Facultatives » et « Toutes ». Le mode anti-spoiler (flou) est conforme partout.

C'est une limite du code de la 1.0.2 : une mise à jour distante ne peut pas la corriger. Elle est corrigée dans le nouveau binaire.

## 6. Performances (carte, 390 × 844, deux passes)

| Version | Requêtes et poids au démarrage | Zoom (image, médiane / p95) | Recherche (moteur / affichage médian) |
|---|---|---|---|
| main, appli | 23 requêtes · 5,81 Mo | 17 / 34-38 ms | — / 212-257 ms |
| lot 6.1, appli | 27 · 6,07 Mo | 17-19 / 45-64 ms | 65 / 208-224 ms |
| lots 7-9, appli | 27 · 6,10 Mo | 17 / 36 ms | 64-65 / 208-212 ms |
| **candidate, appli** | 27 · 6,12 Mo | 17 / 36-51 ms | 66-67 / 201-207 ms |
| **candidate, site** | 33 · 6,32 Mo | 17 / 34-36 ms | 64-67 / 210-220 ms |

La candidate est équivalente aux lots 7-9, à la marge de mesure près. L'écart avec `main` (+4 requêtes, +0,3 Mo) vient des fonctions des lots validés.

## 7. Anomalies restantes (aucune bloquante)

- **1.0.2 installée :** la recherche des missions reste filtrée par l'onglet (limite du binaire, voir § 5).
- **1.0.2 et 192 installées, en paysage :** les défauts d'affichage du § 3.1 restent présents jusqu'à la mise à jour du binaire. Ce sont des règles CSS et JavaScript de l'appli, qui ne passent pas par la mise à jour distante des données. Preuve : essais de 1.0.2 et 192 à 844 × 390, identiques avec leurs données et avec les données candidates.
- **Site à 568 × 320 avec une fiche ouverte :** la ligne de filtres, étroite, doit défiler horizontalement. C'est un choix assumé pour laisser de la carte visible ; tous les filtres restent accessibles.
- **Sélecteur CSS `:has()`** (ligne compacte, recherche) : iOS 15.4 ou plus récent. Sur un système plus ancien, la disposition précédente, sur deux lignes, s'applique sans perte de fonction.
- **Aperçu Netlify `deploy-preview-321` :** son hôte est bloqué par le proxy de cet environnement, je n'ai donc pas pu le vérifier d'ici. À ouvrir depuis l'iPhone.
- **À confirmer sur appareil physique :** gestes réels (inertie, pincement), clavier iOS en paysage, zones de sécurité des iPhone à encoche et Dynamic Island.

## 8. Retour arrière

La branche est indépendante : `main` et les PR existantes ne sont pas modifiées. Pour revenir en arrière, il suffit de ne pas fusionner la PR #321 ou de revenir au commit précédent de la branche. L'essai migration-retour (9/9) confirme qu'un retour de la candidate vers la 1.0.2 ou la 192 conserve la progression et les favoris.

## 9. Fichiers

- `captures/` : 18 captures finales (iPhone appli et site, ordinateur).
- `paysage/` : avant/après de 7 situations (568 × 320, 844 × 390, appli 900 × 650, site 1024 × 768).
- `videos/site-paysage-568x320.webm` : fiche ouverte, « À trouver », recherche dépliée au toucher.
