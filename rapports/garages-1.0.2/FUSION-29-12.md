# Préparation de la fusion (29/12/2026) — en attente de l'accord du propriétaire

## Ordre
1. `claude/garages-premium` → main (avance rapide : contient main 4682d87a, aucun conflit).
2. `claude/seo-audit-garages` → main (contient garages-premium ; avance rapide après l'étape 1).
3. Après accord séparé : un unique build TestFlight 1.0.2 (workflow « Application mobile », lancement manuel seulement ; une fusion ne déclenche aucun build). Rien soumis à Apple ni à Google Play.
La fusion dans main publie le site (déploiement) : à faire seulement avec l'accord.

## Contrôle final sur la branche finale (9e5c8969)
- npm test : 847 pages, 830 dans le plan du site, 0 erreur (alerte armes/ 92/98 déjà présente sur main).
- app-bundle --images-1280 + app-verifier : 852 pages, 136,9 Mo (limite 140), 0 erreur, 0 alerte ; app-contenu : 3 100 fichiers, aucune page retirée.
- Essais : carte 29/29, carte relance + zoom 18/18, navigation 18/18, garages premium + réinitialisation des repères 46/46, synchro réinitialisation « tout est bon ».
- Compatibilité : appli embarquée (e80b60ee) + nouveau paquet : 25/25 (sauvegardes invité, missions 138, garage possédé, arme favorite, favoris, retour arrière, 0 erreur JS, 0 erreur 404).
- SEO vs main : exactement 15 titres modifiés (autorisés), 21 fiches ajoutées, robots inchangé, 20 pages du test SEO inchangées.

## Corrections 1.0.2 présentes
Garages et propriétés (21, sources vérifiées), réinitialisation des repères trouvés (tous / par catégorie) et accès « Gérer mes repères trouvés », carte entière à chaque lancement et regroupements recalculés pendant le zoom, ASO / langue française / demande d'avis (#302), refonte premium des garages, 21 illustrations IA identifiées, fiches garages confirmé / incertain explicites (site et appli).
