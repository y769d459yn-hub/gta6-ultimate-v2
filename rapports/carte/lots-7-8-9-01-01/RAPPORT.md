# Lots 7, 8 et 9 — carte, véhicules, armes (bilan du 01/01/2027)

Branche `claude/premium-carte-catalogues`, partie du lot 6.1 vérifié (`2524089e`, PR #318, inchangée). PR brouillon cumulative vers `claude/carte-fiches-lot6-1`, pour ne montrer que les lots 7-8-9.

Rien n'est fusionné, publié, déployé ni envoyé à TestFlight, l'App Store ou Google Play. Ne sont pas touchés :
- main et les PR #312 à #318 ;
- les branches TestFlight et GF Facile Android ;
- les workflows, versions, signatures, secrets et migrations ;
- la build 192 et la version publique 1.0.2 (175).

Tous les essais sont des **simulations Chromium (Playwright)** sur données de démonstration locales. Aucun essai n'a eu lieu sur un appareil physique.

## 1. Commits (réversibles, par lot)

| Commit | Lot | Contenu |
|---|---|---|
| `6d79279c` | Socle appli | Grille/galerie, filtres en panneau (brouillon, vrai total avant validation), favoris, retour par identifiant |
| `4af49292` | Socle site | Mêmes composants pour les catalogues du site |
| `4cea958c` | Lot 8 | Catalogue véhicules du site (grille/galerie, filtres, tri, favori, garage) |
| `1b2789ec` | Lot 9 | Catalogue armes du site (grille/galerie, filtres, favori, obtenue) |
| `536fb51f` | Lot 7 | Extrait de carte sans photo, position approximative, signalement local |
| `b12735a0` | Complément 7 (1-3) | Reprise de collecte par clé logique, sessions validées, Annuler sûr |
| `c6cf3bc4` | Complément 7 (4) | Recherche classée avant la limite, lignes reconnaissables, suite à la demande |
| `41dae153` | Complément 7 (5-6) | Fiches, anti-spoiler, secteur estimé, « Autour » visible, signalement (brouillon, 44 px) |
| `65210a57` | Complément 7-9 (7-10) | Catalogues : focus du cœur, 44 px, état conservé, inconnu ≠ zéro, apparition jamais garantie, « Modèle de référence » |
| `f24290c4` | Liaisons | Fiche de la carte : « Emplacement i / N de ce véhicule » (134 modèles à plusieurs lieux) |
| *(ce commit)* | Tests et rapport | Vidéos optionnelles des essais, rapport, captures, vidéos |

Diff total par rapport au lot 6.1 : 21 fichiers de code (JS, CSS, scripts d'essai), plus ce rapport. Le diff ne contient ni média de démonstration, ni workflow, ni version, ni configuration native.

## 2. Tableau par cas

### Lot 7 — carte (12 cas du cahier des charges)

| Cas | Résultat | Preuve |
|---|---|---|
| 01 Explorer | Réussi : conservé des lots 4-6, zone visible et totaux réels | essai-l4 68/68, essai-l5 36/36 (toutes tailles) |
| 02 Position précise sans photo | Réussi : extrait agrandi de la vraie carte, centré sur le point, pictogramme, indice | essai-l7-fiche 23/23 × 10 tailles |
| 03 Position approximative | Réussi : bandeau hachuré « Position approximative ». Aucun contour, ellipse ni rayon inventé. « Secteur estimé » seulement d'après des repères voisins documentés | capture `comparaison-carte-approximatif-390` |
| 04 Secret | Réussi : masqué dans les groupes, la recherche, le partage et les lecteurs d'écran ; révéler un secret ne révèle pas les autres | essai-l7-fiche (SAW), essai-l6 |
| 05 Recherche | Réussi : « cofre » avec le filtre Véhicules actif, accents, zéro résultat, classement avant limite | essai-l7-recherche 18/18 × 10 tailles |
| 06 Progression | Réussi : un objet compté une fois malgré plusieurs emplacements | essai-l4, essai-l7-reprise |
| 07 Autour | Réussi : repère gardé visible hors de la fiche, de la barre du haut et de la barre du bas ; portée indiquée | essai-l7-fiche × 10 tailles |
| 08 Préparer | Réussi : 5/10/20 étapes, total adapté au stock réel | essai-l5 36/36 |
| 09 Suivre | Réussi : double validation empêchée ; « Passer » laisse l'objet à trouver ; Annuler | essai-l5, essai-fiches 35/35 |
| 10 Reprendre | Réussi : 490 combinaisons rejouées sans décalage ; objet retiré ou trouvé ailleurs expliqué ; progression gardée | essai-l7-reprise 15/15 (site et appli), vidéo `reprise.mp4` |
| 11 Plein écran | Réussi : conservé du lot 6 | essai-l6 (appli 7 tailles, site 9 tailles) |
| 12 Signaler | Réussi : cause, commentaire, brouillon conservé, copie refusée puis permise, aucune transmission, fenêtre entièrement à l'écran | essai-l7-fiche |

### Lots 8-9 — catalogues (critères de recette du cahier)

| Scénario | Résultat | Preuve |
|---|---|---|
| Grille / galerie, reprise dans le mode choisi, autre rubrique | Réussi | essai-l89 51/51 et essai-l89-site 47/47 × 10 tailles |
| Recherche, filtre, tri, défilement, changement de mode, fiche, retour : même objet, même ordre | Réussi | essai-l89, essai-l7-catalogues 15/15 |
| État conservé fiche → carte → catalogue ; un lien partagé l'emporte | Réussi | essai-l7-catalogues |
| Favori depuis chaque vue, retrait du dernier favori en « favoris uniquement » : focus sur la carte suivante puis sur « aucun résultat » ; aucun changement de possession | Réussi | essai-l7-appli 8/8, essai-l89 |
| Favori / garage / obtenue / trouvé sur la carte distincts | Réussi : clés séparées (`lg:favs`, `possede:veh:…`, `possede:arme:…`, repères trouvés), libellés distincts | essai-l89 |
| Inconnu ≠ zéro | Réussi : prix absent jamais traité comme « Gratuit » ni comme le moins cher (garages, tri des armes) | essai-l7-appli, essai-l7-catalogues, capture `comparaison-app-garages-comparer-390` |
| Apparition jamais garantie | Réussi : les textes « à coup sûr » d'un repère non confirmé sont précédés de « Selon les joueurs, non vérifié » | essai-l7-catalogues, capture `comparaison-fiche-vehicule-prudence-390` |
| Armes : photo du modèle | Réussi : « Modèle de référence » (160 repères), aucune variante déduite ; compteur par identifiant logique | essai-l7-catalogues, capture `comparaison-carte-arme-modele-reference-390` |
| Plusieurs emplacements depuis une fiche | Réussi : lieu précédent/suivant dans la fiche de la carte, focus conservé | essai-l7-catalogues, vidéo `liaisons.mp4` |
| Cibles ≥ 44 px | Réussi, sauf le fil d'Ariane commun à tout le site (25 px, hors périmètre) | essai-l7-catalogues, essai-l7-appli |
| Hors ligne, images indisponibles | Réussi : pictogramme, jamais de cadre vide | essai-l89 (mode hors ligne), essai-carte |
| Retour Android par niveau, Échap | Réussi | essai-retour (3 tailles), essai-navigation 18/18 |

### RECETTE.txt (15 lignes)

| Ligne | Résultat (simulation) | Non testé |
|---|---|---|
| 01 Ouverture à froid/à chaud | Réussi : invité, filtres mémorisés, totaux | Compte de test réel |
| 02 « cofre » + Véhicules | Réussi | — |
| 03 Secret | Réussi | VoiceOver et TalkBack réels |
| 04 Quatre cas photo | Réussi | — |
| 05 Collecte 5/10/20 | Réussi | — |
| 06 Pause, fermeture, reprise hors ligne, objet retiré | Réussi ; invité / A / B séparés | Fermeture réelle de l'appli |
| 07 Catalogues : vues, filtres, tri, favori, retour à la bonne ligne | Réussi | — |
| 08 Variante sans photo, sans prix, titre long, sans lieu | Réussi | — |
| 09 Liens carte ↔ catalogue, plusieurs emplacements | Réussi | — |
| 10 Signalement | Réussi | — |
| 11 Largeurs 320 à 1440, portrait et paysage | Réussi aux 10 tailles | Clavier réellement ouvert |
| 12 Gestes iPhone, TalkBack, clavier, texte agrandi, mouvement réduit | Clavier, Échap, focus, texte agrandi et mouvement réduit réussis en simulation | Appareils physiques |
| 13 1.0.2 → nouvelle → ancienne → nouvelle | Réussi (essai-migration ✓ 8 ✗ 0, migration-retour) : simulation de données | Vraie mise à niveau sur appareil |
| 14 Mode avion, reconnexion | Réussi en simulation | Synchronisation réelle (aucun environnement de test autorisé) |
| 15 CI, régressions, SEO, poids | Voir §3 et §4 | — |

## 3. Tests exécutés (après le dernier commit de code)

- **Tailles de la recette :** 320×568, 390×844, 430×932, 568×320, 844×390, 768×1024, 900×650, 1024×768, 1240×800 et 1440×900.
- **Essais des lots 7-9 :** 60 exécutions. 59 ont réussi du premier coup. La 60e (essai-l89 à 1440×900) réussit depuis la correction du critère décrite plus bas, tout comme les relances à 1240×800 et 390×844.

  | Essai | Surface | Résultat |
  |---|---|---|
  | essai-l7-fiche | site | 23/23 |
  | essai-l7-recherche | site | 18/18 |
  | essai-l7-catalogues | site | 15/15 |
  | essai-l7-appli | appli | 8/8 |
  | essai-l89 | appli | 51/51 |
  | essai-l89-site | site | 47/47 |
  | essai-l7-reprise | site et appli (ne dépend pas de la taille) | 15/15 |

- **Suites des lots 1 à 6.1 (`batterie61`) : toutes réussies.** Elles couvrent, sur le site et sur l'appli :
  - la carte, les fiches, la navigation (18/18) et le retour Android ;
  - les lots 4, 5 et 6, aux tailles de chaque suite ;
  - la migration 1.0.2 → nouvelle version et son retour ;
  - l'accessibilité à 390 et 300 px.
- **Vérificateurs du dépôt :**

  | Vérificateur | Résultat |
  |---|---|
  | `npm test` | 918 pages, 0 erreur, 0 alerte |
  | `app-bundle` + `app-verifier` | 0 erreur, 0 alerte ; marge de 15,1 Mio sous 140 |
  | seo-diff (base du lot 6.1 → branche, mêmes données d'administration) | 0 changement de titre, description, H1, canonical ou robots ; sitemap et robots.txt identiques |
  | `seo_registre` (base → branche) | 30 alertes dans les deux cas, les mêmes : aucune ajoutée. Elles viennent des lots antérieurs et des modifications d'administration déjà en ligne |

- **Texte du corps modifié :** 6 pages, à cause des mentions de prudence et du catalogue.
  - Pages concernées : `vehicules/`, albany-emperor-85, bravado-banshee, buckingham-jubilee, interstate-yankee-80 et pegassi-tempesta.
  - Deux d'entre elles sont des pages du test SEO (bravado-banshee, pegassi-tempesta). Seul leur contenu a changé, ce que les règles autorisent depuis le 11/12.
- **Correction d'un essai :** à 1440×900, essai-l89 exigeait que l'élément conservé soit le premier du DOM. En galerie à deux colonnes, il est pourtant en tête, à droite de la même rangée. Le critère exige maintenant la même position en haut de la zone visible, à 2 px près. Aucun seuil n'a été abaissé.
- **Données comparées à la base :**
  - 362 véhicules, 99 armes et 21 garages, avec des identifiants identiques ;
  - 9 206 repères, avec des identifiants identiques ;
  - seule propriété changée : `imgNote` sur 160 repères d'armes (« Modèle de référence »).

## 4. Mesures (appli, même environnement, 2 passages)

| Mesure | Lot 6.1 (base) | Lots 7-8-9 |
|---|---|---|
| Contenu embarqué | 130 781 325 o (124,72 Mio) | 130 994 395 o (124,93 Mio) ; +213 070 o |
| Démarrage de la carte | 27 requêtes, 6,07 Mo | 27 requêtes, 6,10 Mo |
| Zoom : image (médiane) | 17,5 / 17,0 ms | 16,8 / 16,7 ms |
| Zoom : p95 | 47,1 / 37,0 ms | 36,9 / 36,8 ms |
| Zoom : requêtes | 10 / 11 | 11 / 14 (images chargées à la demande) |
| Recherche : moteur (médiane) | 64,3 / 70,1 ms | 65,8 / 64,8 ms |
| Recherche : affichage (médiane / max) | 198–204 / 300 ms | 208–213 / 299 ms |

Poids des fichiers :

| Fichier | Base (o) | Branche (o) |
|---|---|---|
| appli-carte.js | 65 630 | 71 139 |
| appli-carte.css | 35 682 | 39 497 |
| carte.js | 117 984 | 127 506 |
| armes.js | 8 176 | 11 087 |
| catalogue-socle.js | — (nouveau) | 10 491 |
| catalogue-socle.css | — (nouveau) | 10 284 |

Les écarts de zoom et de recherche restent dans la variation entre deux passages.

## 5. Site, contenu compatible 1.0.2, nouveau binaire

- **Site :** tout s'applique à la publication du site, après fusion et avec ton accord.
- **Compatible 1.0.2 (175), par la mise à jour des données seulement :** le libellé « Modèle de référence » des 160 repères d'armes, qui vient de `carte.json`. La mise à jour distante n'envoie ni JS, ni CSS, ni pages quand l'empreinte du code diffère. C'est le cas ici : rien d'autre n'atteint la 1.0.2, et rien ne la casse.
- **Nouveau binaire requis pour tout le reste :**
  - catalogues de l'appli ;
  - fiche de la carte : extrait, approximatif, signalement, emplacements du véhicule ;
  - reprise de collecte ;
  - comparateur de garages ;
  - cibles de 44 px.

## 6. Retour arrière par lot (vérifié)

Chaque lot ne s'annule pas seul : les compléments suivants modifient les mêmes fichiers. Il faut annuler dans l'ordre inverse. Chaque séquence ci-dessous a été vérifiée sans conflit sur une copie. La dernière redonne exactement le lot 6.1.

| Retirer | Commande |
|---|---|
| Liaisons | `git revert f24290c4` |
| Compléments des catalogues | `git revert f24290c4 65210a57` |
| Lot 7 entier | `git revert f24290c4 65210a57 41dae153 c6cf3bc4 b12735a0 536fb51f` |
| Lot 9 | `git revert f24290c4 65210a57 1b2789ec` |
| Lot 8 | `git revert 4cea958c` (seul, sans conflit) |
| Tout | `git revert f24290c4 65210a57 41dae153 c6cf3bc4 b12735a0 536fb51f 1b2789ec 4cea958c 4af49292 6d79279c` (diff nul avec le lot 6.1) |

Après un retour en arrière sur le site publié : republier le site. Pour l'appli, rien n'est installé tant qu'aucun binaire n'est envoyé.

## 7. Captures et vidéos

- **Captures** (`captures/`) : comparaisons avant/après au même cadrage, lot 6.1 à gauche, lots 7-9 à droite.
  - Site : véhicules et armes en 390 et 1280.
  - Appli : véhicules, armes et comparateur de garages.
  - Carte : véhicule à plusieurs lieux, arme « Modèle de référence », position approximative.
  - Fiche véhicule : mention de prudence.
- **Vidéos** (`videos/`) :

  | Vidéo | Contenu |
  |---|---|
  | `app-vehicules.mp4`, `app-armes.mp4`, `site-vehicules.mp4`, `site-armes.mp4` | Un parcours par catalogue : grille → galerie → filtres → favori → fiche → retour |
  | `reprise.mp4` | Collecte en pause, objet retiré entre-temps, reprise expliquée, étape active conservée (4/6 → 3/5) |
  | `liaisons.mp4` | Cœur, état conservé fiche → carte → retour, choix de l'emplacement dans la fiche |

## 8. Limites et points non testés

- **Aucun appareil physique :** pas de gestes iPhone réels, de VoiceOver, de TalkBack, de zones sûres réelles, de clavier système ouvert ni de vraie mise à niveau depuis 1.0.2.
- **Compte de test et synchronisation réelle non testés :** aucun environnement de test autorisé. Supabase n'a pas été touché.
- **Fil d'Ariane du site :** 25 px de haut, commun à tout le site, hors périmètre.
- **Textes affirmatifs restants** (repères confirmés ou formulations des guides) :
  - « Pour une voiture à coup sûr, va au motel La Cascara » ;
  - « elle y est à coup sûr… selon les guides » ;
  - « il réapparaît toujours dans le bunker ».

  À revoir au cas par cas avec la source, sans correction automatique.
- **Site à 568 × 320 :** la zone de carte visible reste étroite (recherche, puces et barre du bas). Tous les contrôles passent.
- **Intégration :** la branche part du lot 6.1, qui n'est pas fusionné. Fusionner main (qui contient #319) produira un conflit dans `src/home.css` : le même correctif d'en-tête a été repris dans le lot 6.1 et dans #319. Il faudra le résoudre à l'intégration.

## 9. Essai rapide sur iPhone (future version de test, aucun envoi lancé)

| Ligne | Geste | Attendu |
|---|---|---|
| 02 | Carte → puce Véhicules → taper « cofre » → toucher un coffre dans les résultats | Fiche du coffre ouverte ; le filtre Véhicules et le zoom reviennent à la fermeture |
| 05 | Collections → Préparer → 10 étapes → choisir le départ sur la carte → Suivre → Marquer trouvé deux fois rapidement | Une seule validation ; « Passer » laisse l'objet à trouver ; Annuler rétablit l'étape |
| 06 | Pendant la collecte : Pause → fermer l'appli → mode avion → rouvrir → « Collecte en pause » → Reprendre | Même étape, mêmes objets trouvés ; explication si un objet a été retiré |
| 07 | Véhicules → galerie → filtre → cœur → fiche → retour, puis Armes | Même élément en tête, même tri et mêmes filtres ; en « favoris uniquement », le retrait passe à la carte suivante |
| 09 | Fiche d'un véhicule à plusieurs lieux → Voir sur la carte → flèche « suivant » → Retour | « Emplacement 2 / N » ; Retour ramène à la fiche, puis au catalogue à la même ligne |

## 10. Étapes restantes avant un test interne

1. Ta relecture de cette PR brouillon.
2. Intégration du lot 6.1 et de main (conflit `home.css`), puis nouvelle batterie complète.
3. Fabrication d'une version de test, avec ton accord séparé.
4. Essais physiques iPhone et Android (§9), puis décision de publication.
