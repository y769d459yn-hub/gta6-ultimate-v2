# Google Play : 1.0.1 (versionCode 230) dans le test fermé en cours

Paquet : run « Application mobile » n° 130 (main, 28/12), artefact `google-play-aab`, disponible jusqu'au 11/01/2027.
Contrôle automatique du paquet : tâche `verif-aab` (run_aab = 130), voir ci-dessous.

## Ce qui ne change pas pour les testeurs
- Même identifiant (`fr.gta6facile.app`), même clé d'envoi, SDK minimal inchangé (Android 7, API 24).
  Aucune autorisation ni réglage natif modifié depuis la 1.0.0 : seul `versionName` est passé à 1.0.1.
- versionCode 230 supérieur à la 1.0.0 en test (222) : Google Play la propose comme **mise à jour**,
  sans désinstallation. Le stockage de l'appli est conservé (compte, favoris, progression, repères personnels :
  passage 1.0.0 → 1.0.1 vérifié le 28/12).
- Testeurs : une nouvelle version **dans la même piste** garde la liste et les inscriptions des testeurs.

## Étapes (Play Console, sur ton accord)
1. **Tests → Test fermé → la piste déjà active** (ne pas créer de nouvelle piste).
2. **Créer une version** → Importer `app-release.aab` (versionCode 230, 1.0.1).
3. Notes de version : copier le bloc de `app/store/NOTES-1.0.1.md`.
4. Ne touche ni aux **Testeurs** (listes, lien d'inscription) ni aux **Pays** de la piste.
5. Vérifier puis **Lancer le déploiement vers Test fermé**. Ne pas utiliser « Mettre en pause la piste »,
   ni « Promouvoir la version » vers la production (production : accord séparé).

## Période de test (14 jours, 12 testeurs)
- La période ne doit pas être interrompue : garder la piste active, ne pas retirer de testeurs, ne pas
  arrêter le déploiement. Publier une nouvelle version dans la piste en cours n'est pas une interruption.
- Au besoin, contrôler le décompte dans Tableau de bord → « Demander l'accès à la production » (lecture seule).
