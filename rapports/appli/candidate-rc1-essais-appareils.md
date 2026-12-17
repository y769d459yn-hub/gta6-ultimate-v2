# Candidate 1.0.0-rc1 — essais sur appareils physiques

- Version figée : commit `86255e9`, branche `claude/app-candidate-1.0.0-rc1` (la création d'un tag est refusée par le proxy de la session).
- CI validée : run 49996274453 (contenu, iOS simulateur, Android émulateur, « sans publicité ») — ce sont des essais **émulés**, pas des essais sur appareil.
- Aucune recompilation : l'APK Android est l'artefact `android-apk-test` de ce run (conservé 90 jours par GitHub).

## Android (dès maintenant)
1. Sur iPhone ou ordinateur : GitHub → Actions → run 49996274453 → Artifacts → `android-apk-test` (zip).
2. Transférer l'APK sur le téléphone Android, autoriser « sources inconnues » pour ce seul fichier, installer.
3. Dérouler la liste ci-dessous, noter modèle, version d'Android, résultat.

## iPhone (après validation de l'identité Apple)
TestFlight uniquement, via `app.yml` avec `tache = testflight` sur ce même commit — **sur votre accord seulement** (étapes : `app/PUBLIER-DEPUIS-IPHONE.md`).

## Liste d'essais (OK / KO + capture si KO)
1. Installation, ouverture < 3 s, icône et nom corrects.
2. Accueil, menu, retour arrière (geste iOS / bouton Android).
3. Recherche d'un véhicule, ouverture d'une fiche, photo affichée avec son crédit.
4. Favoris : ajouter, fermer l'app, rouvrir → toujours présent.
5. Mon garage : ajouter/retirer un véhicule.
6. Carte : zoom, repère, fiche du repère, lien vers la fiche.
7. **Mode avion** : carte, fiches et images restent consultables.
8. Armes, glitchs (uniquement « fonctionnel »), actualités.
9. Rotation, mode sombre, grande taille de police.
10. Aucune publicité, aucun achat proposé, aucun écran vide.
11. Liens externes : ouverture dans le navigateur, retour à l'app.
12. Taille installée (attendu ≈ 130 Mo) et absence de plantage sur 10 min.

Une fonctionnalité n'est déclarée validée que si elle est OK sur au moins un iPhone et un Android physiques.
