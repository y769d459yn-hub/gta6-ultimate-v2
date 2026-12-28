# Finalisation premium de l'application — bilan du 28/12/2026

Branches (rien de fusionné, rien de publié, aucune compilation TestFlight) :
- `claude/appli-finalisation-premium` : appli uniquement (ui.js, ui.css, natif.js, iOS) ;
- `claude/donnees-fiabilite-mentions` : données communes site + appli, préparées à part (détail :
  `rapports/fiabilite/MENTIONS-28-12.md` sur cette branche).

## 1. Améliorations
**Navigation**
- Flèche Retour sur tous les écrans secondaires. Les 7 listes Guides n'en avaient pas.
- La flèche suit la provenance réelle : Profil → Garage → Retour ramène au Profil. Un lien direct mène à l'écran parent.
- Conservés au retour : défilement, recherche, filtres, chapitres ouverts.
- Le tout est conservé aussi après un passage par une page du site.
- Geste natif de retour sur iPhone (balayage depuis le bord). Il est désactivé sur la carte pour ne pas gêner le glissement.
- Android : retour matériel déjà actif.
- En-tête compact fixe (Retour + titre) dès que le titre sort de l'écran sur les longues listes.
- Filtres : plus aucun bouton coupé. Les groupes courts sont répartis sur la largeur, les longs ont un fondu de défilement.

**Missions et collections**
- Plus de « 0 % » trompeur : « < 1 % », et 99 % tant que ce n'est pas fini.
- Tri des collections (progression, restants, nom). Recherche dans une collection de plus de 20 objets, par nom, description ou secteur.
- Homonymes numérotés « n° k / N » dans un même secteur : 254 libellés indiscernables → 81. Les 81 restants sont dans des secteurs différents, donc distingués par le titre du secteur.
- Missions : bouton « Masquer les faites ».
- Toutes les coches sont conservées (mêmes clés de stockage).

**Mentions d'incertitude** : voir § 4.

## 2. Images
Règle appliquée : aucune nouvelle capture externe avant l'accord écrit de Take-Two. Seuls les rapprochements avec des images déjà publiées étaient permis.

Couverture photo de l'appli (identique avant et après ; ligne véhicules corrigée le 28/12 : le premier comptage ignorait les photos ip/pg) :

| Rubrique | Avec photo | Taux |
|---|---|---|
| Fiches véhicules | 359 / 362 | 99 % (sans photo : endurex-race-bike, kellison-j4 — photos retirées car elles montraient un autre véhicule — et fishing-boat) |
| Fiches armes | 72 / 99 | 73 % |
| Carte – véhicules | 959 / 981 | 98 % |
| Carte – secrets | 322 / 365 | 88 % |
| Carte – armes | 360 / 413 | 87 % |
| Carte – missions et événements | 848 / 1 130 | 75 % |
| Carte – collections | 2 495 / 3 724 | 67 % |
| Carte – services | 91 / 383 | 24 % |
| Carte – activités | 182 / 901 | 20 % |
| Carte – argent (coffres, braquages) | 119 / 680 | 18 % |
| Carte – propriétés | 4 / 27 | 15 % |
| Carte – commerces | 63 / 601 | 10 % |
| **Carte – total** | **5 443 / 9 205** | **59 %** |
| Missions, codes, astuces, secrets (listes) | pictogrammes | — |

**Rapprochements possibles : 0 nouveau.**
- 3 769 repères n'ont pas de photo. Seuls 12 pointent vers une fiche illustrée.
  - 10 ont déjà été rejetés au contrôle visuel du 17/12 : la photo montre une autre variante, couleur ou livrée.
  - 2 (Vedette rapide, Hélicoptères des toits) sont des fiches de groupe. Une photo de modèle y serait trompeuse.
- 27 armes sans photo : aucune image publiée ne montre l'arme seule. Les photos de repères voisines montrent d'autres armes (club de golf, marteau).
- Images remplacées : 0. Doublons injustifiés : aucun nouveau (contrôle du 17/12, #270).
- Le reste dépend de la réponse de Take-Two (liste interne `rapports/carte/images-manquantes-17-12.json`, 184 images nécessaires).

## 3. Doublons
- Rien de supprimé.
- Le contrôle des 68 repères retirés et des 3 doublons (14/12) reste valide.
- Les homonymes (§ 1) sont des objets distincts, désormais distingués.

## 4. Informations corrigées et mentions retirées
**Données communes** (branche à part, à valider) :
- 6 armes confirmées par GTA Wiki : clé à tube, marteau, couteau de chasse, cran d'arrêt, Shocker, bidon d'essence.
- 3 conditions de codes tranchées : 250 000 $, pression policière, munitions au maximum.
- Site, page Codes :
  - retirés : 23 « Code documenté, non testé », 34 « Code à vérifier », 61 « Condition rapportée », 1 « Procédure rapportée » ;
  - 81 attributions « selon <source> » à source unique retirées du texte ;
  - SEO : 0 changement de titre, description, H1, canonical ou robots sur 826 pages.

**Appli** :
- Mêmes mentions systématiques retirées sur les codes. « Sources divergentes » reste seulement pour les vrais désaccords.
- « (non vérifiée) » retiré des variantes.
- Badge « Confirmée » redondant retiré.

**Incertitudes conservées** (réelles) :
- Club de mini-golf : présence non établie.
- Focus illimité et avis de recherche : sources contradictoires.
- Filtre Videotape : condition lue seulement en résumé.
- 21 textes à sources divergentes (horaires, montants, lieux).

**Restant sur le site, à revoir par rubrique** (chacun demande une vérification propre) :
- 501 « à confirmer » (garages, dossiers, véhicules) ;
- 69 « à vérifier en jeu » ;
- 43 « selon les guides ».

## 5. Tests (simulés en navigateur ; pas d'appareil réel)

| Test | Résultat |
|---|---|
| `npm test` | 826 pages, 0 erreur, 0 alerte |
| `app-bundle --images-1280` + `app-verifier` | 0 erreur, 133,8 Mo |
| Parcours de navigation (18 contrôles) : iPhone 390×844, iPad 820×1180, paysage 844×390 | 18/18 ×3 (avant : arrêt au 5e contrôle) |
| Carte : 390×844, 820×1180, 1180×820, 412×915 hors ligne, 412×915 connecté | 29/29, 29/29, 29/29, 29/29, 30/30 ; 9 199 repères ; image médiane 47 ms |
| Audit des écrans (375×667, 390×844, 412×915, 820×1180, 844×390) | 0 filtre coupé, 0 erreur JS |
| `tools/seo_registre.py` (branche données) | 0 changement SEO hors textes |

**Non testé** :
- natif iOS (geste de retour : code Swift, à valider sur iPhone) ;
- Android réel ;
- iPad réel.

Captures avant/après : `captures/`.

## 6. Points à valider par le propriétaire
1. Fusion de `claude/appli-finalisation-premium`. Elle nécessite un nouveau binaire (1.0.2) pour le geste iOS et l'interface.
2. Fusion séparée de `claude/donnees-fiabilite-mentions`. Elle touche le site : 49 pages au texte modifié, sans changement SEO.
3. Ordre conseillé : données d'abord (paquet de contenu), puis appli.

## Complément du 28/12 (soir)

### Corrections

- **Missions à 320 px, régression de cette PR.** La barre « Masquer les faites · Tout déplier · Tout replier » ne passait pas à la ligne. Elle passe maintenant à la ligne.
- **Missions à 320 px, défaut antérieur (déjà présent en 1.0.1).** Les cartes de chapitre mesuraient 340 px. La page glissait de 36 px vers la gauche et la barre d'onglets était en partie masquée. La grille est maintenant contrainte (`minmax(0,1fr)`).

### Essais de la simulation #299 + #300

| Essai | Résultat |
|---|---|
| Navigation | 18/18 à 320×568, 375×667, 390×844, 820×1180 et 844×390 |
| Débordement horizontal | aucun sur 18 écrans à 320 et 360 px |
| Carte | 146/146 (5 configurations) |
| Banc de compatibilité 1.0.0 → simulation | 24/25 |
| Banc de compatibilité 1.0.1 → simulation | 24/25 |

Le seul échec du banc est attendu : les 2 pages glitch retirées le 23/12 sont absentes et renvoient vers la rubrique, comme en production.

### En-têtes fixes après défilement

| Écrans | Hauteur à 320×568 | Hauteur à 375×667 |
|---|---|---|
| Écrans de l'appli | 49 px (9 %) | 49 px (7 %) |
| Fiches | 60 px (11 %) | 60 px (9 %) |

Recherche, Favoris et Garage n'ont pas d'en-tête fixe : leur contenu est trop court pour défiler.
