# Reprise du mercredi 16/12/2026

## Consignes jusqu'au 16/12 (propriétaire, 13/12)
- Quota : surveillance technique légère seulement ; pas de gros travaux ni de recherches approfondies ; pas de nouvel audit.
- #251 et #253 restent en brouillon. Aucune fusion sans autorisation. Pas de migration Supabase. Pas de TestFlight. Aucune dépense.
- Rapports limités aux anomalies importantes. Gel SEO jusqu'au 24/12.

## État au 13/12 17 h 30
- **Site** : main = #252 en ligne (fusion 3eb9c28, sauvegarde 2026-12-13-1637). 745 pages, 0 erreur, registre SEO à 0 changement.
- **Branches de l'appli** :
  - `claude/app-publication` : 0 commit de retard sur main ; référence de travail.
  - `app-mobile` : 91 commits de retard (attend #251).
  - `claude/appli-images-1280` : à jour, superflue.
- **#251** (app-publication → app-mobile) : brouillon. Analyse complète dans `rapports/appli/analyse-251-13-12.md`.
- **Compilation CI du 13/12** (run 49138449400) : tous les jobs sont verts.
  - APK Android : 83 Mo.
  - iOS : compilé pour le simulateur ; artefact ios-captures vide (0 Mo), à vérifier.
- **Mesures émulées** (pas sur appareil) : 0 image cassée hors connexion, carte à 60 images par seconde, 10 Mo de mémoire.
- **#253** (sécurité, données internes dans Supabase) : brouillon, CI verte, 32 tests d'accès réussis en base locale. Procédure dans `supabase/INTERNE-MIGRATION.md`. Rien n'a été exécuté dans Supabase.
- **Monétisation** : AdMob test, Premium 2,99 €, restauration et consentement conservés sur la branche `claude/sauvegarde-monetisation-12-12` (ne jamais la supprimer).
- **19 h 51** : mode léger jusqu'au 16/12 ; contrôle de synchronisation des branches de l'appli ajouté.

## Décisions validées
- Applis : images embarquées 1280 px (WebP q82) ; images HD depuis le site ; garde-fou des builds stores.
- Version 1.0.0 sans publicité ni achat ; monétisation à réactiver plus tard, seulement avec accord.
- Sécurité : option B (Supabase, sans coût), uniquement en brouillon.
- Une seule source fiable suffit ; glitchs publics uniquement s'ils sont « fonctionnels » sur la dernière version.
- Corrections mineures fiables publiables en autonomie (PR séparée, sauvegarde, tests, CI, journal) — suspendu jusqu'au 16/12 sauf anomalie grave.

## Décisions en attente du propriétaire
1. Valider #253, puis exécuter `interne.sql`, créer les 2 jetons et ajouter le secret GitHub `INTERNE_JETON`.
2. Historique Git : l'accepter (recommandé), le réécrire, ou rendre le dépôt privé (payant).
3. Valider et fusionner #251 (app-mobile à niveau).
4. Autoriser une compilation TestFlight (testeurs internes seulement).

## Prochaines étapes (mercredi, par priorité)
1. **Applis** : fusionner main dans `claude/app-publication` si besoin → `app-bundle --images-1280` → `app-verifier`. Vérifier l'artefact ios-captures vide. Après accord : fusionner #251, puis TestFlight. Tests sur appareils physiques selon `app/PROTOCOLE-TESTS-MISES-A-JOUR.md`.
2. **Supabase** (après accord) : étapes 1 à 5 de `INTERNE-MIGRATION.md`, puis une PR de bascule (`git rm --cached` des rapports texte et de `data/glitchs.json`, `.gitignore`, `INTERNE_OBLIGATOIRE=1`). Mettre à jour la routine de 19 h 51 pour qu'elle utilise `scripts/interne.mjs`.
3. **Recherches** (légères) :
   - prix du treuil pour les autres pick-up ;
   - Police Bison (piste AlcastHQ non lue) ;
   - variante du glitch « à couvert » (Vice, non lue).
   - Sites illisibles ici : egamers.io, vice.com, comicbook.com, gamespot, altchar.

## Contrôle de 19 h 51
- Jusqu'au 16/12 : mode économie (surveillance légère, réponse « RAS » ou anomalies seulement).
- Mercredi : remettre la consigne complète de la tâche planifiée (version du 13/12 17 h 12 : points 1 à 10, dont 9 a « synchronisation des branches » et 10 « sécurité #253 »), conservée dans la conversation de cette session.
