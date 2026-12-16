# Lot 4 — refonte de l'application (16/12/2026)

Branche `claude/app-refonte-lot4` (commit 7c65151), PR brouillon #257 (base lot 3). Rien n'a été fusionné ni publié. Le site, Supabase et le SEO sont inchangés. Publicités et Premium restent désactivés.

## Photos GTA Life
- **Source identifiée.** Les photos de véhicules et d'armes de GTA Life (ARIA Solutions) sont celles de GTABase.
  - Comparaison pixel à pixel : écart moyen de 1 à 1,8 sur 255 (Tempesta, Parkland '71, batte de baseball).
  - Leurs images restent sous « © GTABase, All Rights Reserved ».
  - Les droits ne sont pas établis : aucune image n'est intégrée.
- **Démarches prêtes** dans `demandes-photos.md` :
  - message EN pour le formulaire GTABase ;
  - message FR pour GTA Life (app@gta6-life.com) ;
  - solution de repli : tes propres captures PS5, à déposer depuis l'iPhone dans `app/photos-proprietaire/`.
- **Correspondance interne** dans `correspondance-photos.json`. Si une autorisation arrive, l'intégration se fait en une passe :
  - 71/73 armes trouvées chez GTA Life ;
  - 39/59 véhicules ;
  - 55 armes de base trouvées chez GTABase.
- **Véhicules sans photo : de 59 à 4.**
  - 55 avaient déjà, sur le site, une photo du catalogue (crédit « Rockstar Games, via GTABase », déjà publiée) sans miniature. L'appli les affiche désormais.
  - Restent sans photo : fishing-boat, rugger-hemming, rugger-fortune, declasse-bobcat-500-55.
- **Armes : 0/73 photo**, pictogrammes conservés. C'est le point bloquant, il dépend de l'autorisation GTABase ou de tes captures.

## Données (complétées, sources internes, sans lien public)

| Donnée | Lot 3 | Lot 4 | Contrôle |
|---|---|---|---|
| Stats armes | 26 | **49** / 73 | GTABase ; Akulus et DRX identiques à NiaDB ; armes de mêlée et de lancer sans stats dans le jeu |
| Stats véhicules | 137 | **162** / 362 | GTABase en second repli : 28/28 valeurs déjà connues identiques |
| Prix véhicules | 106 | **131** / 362 | 10/10 identiques |

10 pages GTABase au nom différent du nôtre sont écartées (Blazer, J4, RB-S, Riata, Wastelander…). Ces véhicules ne sont pas modifiés.

## Corrections
- **Cartes à collectionner groupées.** 36 emplacements (`id|alt`) ne pouvaient pas être cochés dans l'appli et n'étaient pas comptés. Corrigé avec la même logique que le site, testé dans les deux sens.
- **Liste détaillée des cartes.** Elle affiche maintenant les séries et les vrais noms (n° 1 · Sammy Woodsworth…). Avant, la liste était générique.
  - Contrôle : les 21 collections concordent avec les compteurs du site.

## Poids et fluidité
- **Grilles.** Vignettes de 480 px au lieu d'images de 960 à 1 280 px ; affichage différé des éléments hors écran.
  - Mémoire JS : 4,8 Mo après défilement des 362 fiches ; 358 images chargées, 0 cassée.
- **Poids** : 125,5 Mo, contre 120,8 Mo au lot 3. Les +4,7 Mo correspondent aux vignettes, sans perte de qualité ni du hors-ligne.
- **Pistes écartées** :
  - dédoublonner les icônes intégrées dans les pages fait gagner seulement 2,1 Mo, avec un risque visuel ;
  - réduire les images de catalogue dégrade la qualité.

## Tests
Tous les tests sont sur navigateur. **Aucun test sur appareil réel** : les étapes sont dans `tests-appareils-reels.md`.

| Contrôle | Résultat |
|---|---|
| `app-bundle` + `app-verifier` | 749 pages, 0 erreur, 0 alerte |
| `npm test` | 0 erreur ; alerte de données existante `o-safe-120` dans `data/dossiers.json`, hors lot |
| Cohérence des données | 0 anomalie |
| Tests des lots 2, 3 et 4 | 0 erreur, 0 requête externe |
| CI #257 (run 49791282065) | succès : contenu, site intact, Android, iOS ; Play et TestFlight non lancés |

Captures dans `captures/` : iPhone, Android, iPad portrait et paysage.

## En attente de ton côté
- Envoyer les deux demandes d'autorisation de photos (ou déposer tes captures PS5).
- Tests sur appareils réels.
- Toujours en attente : textes des stores, secrets TestFlight et Play, #253 en brouillon, fournisseur Apple dans Supabase.
