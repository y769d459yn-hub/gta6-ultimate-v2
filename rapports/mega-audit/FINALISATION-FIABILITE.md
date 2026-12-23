# Finalisation de l'application : tableau de fiabilité (23/12/2026)

Base : intégration locale de toutes les branches (`$S/integ`) + corrections du jour. Aucune fusion, publication, compilation ni modification Supabase. Aucun taux global de 100 % n'est revendiqué.

## Tableau par rubrique

| Rubrique | Total | Confirmés (source fiable) | Incertains / à confirmer | Manquants | Photos authentiques exactes | Représentatives signalées | Sans photo | Doublons légitimes | Doublons injustifiés corrigés | À vérifier en jeu |
|---|---|---|---|---|---|---|---|---|---|---|
| Véhicules (fiches appli) | 362 (330 modèles) | 290 existences | 40 non vérifiables (dont 31 « non confirmée ») | stats 164, prix 231, places 108 | 327 | 32 | 3 | 5 (fiches génériques et visuels partagés signalés) | 1 image trompeuse (Moto sportive) | apparitions |
| Armes | 99 modèles + 132 variantes | 83 modèles, 130 variantes | 16 modèles sans page GTABase | 55 descriptions | 202 photos, 0 anomalie | 0 | 27 (objets, ballons, outils) | photos partagées entre écritures du même objet | 0 | — |
| Missions | 138 | 129 | 5 contradictoires, 3 non vérifiables | — | sans objet | — | — | 2 tâches proches (Lorena) : distinctes | 0 | ordre |
| Codes | 61 | 61 séquences | effets ; condition du 250 000 $ | — | — | — | — | 0 | 0 | effets |
| Collections | 21 | totaux des cartes (480) | autres totaux à recompter | 2 flamants, 2 magazines, 1 coffre | illustrations décoratives | — | — | 7 écartées volontairement | 0 | positions |
| Glitchs | 1 | 0 sur la version actuelle | 1 en page d'attente | — | — | — | — | — | — | revérification 19 h 51 |
| Carte (repères) | 8 197 | 0 vérifié en jeu | 8 197 (1 238 « exacte » selon la source) | 5 positions | 933 avec photo | inclus (« Visuel représentatif ») | 7 264 (dont 124 véhicules et 103 armes à photographier) | 29 marqués doublons, 6 paires même nom | 3 noms corrigés (Sea Sparrow, Sedna, SMS-01) | 22 véhicules + 385 armes approximatifs |
| Illustrations décoratives | 166 | autorisées (IA, 22/12) | — | — | sans objet | — | — | répétitions voulues (bannières) | 0 | — |
| Astuces, secrets, encyclopédie, actualités | 65 astuces, 3 rubriques secrets, actualités | lots 26 à 31 | reste non vérifié un par un | — | — | — | — | 14 paragraphes répétés : mentions standard | 0 | — |

## Bloquants avant publication (par priorité)

1. **Droits d'image** : réponse écrite de Take-Two (toutes les photos sont des captures © Rockstar). Sans elle : mode de remplacement `claude/app-remplacement-images`.
2. **Tests sur appareils réels** : protocole `app/PROTOCOLE-TESTS-MISES-A-JOUR.md` (mise à jour distante, hors connexion, pages retirées, retour arrière, mise à jour du store) jamais exécuté sur iPhone et Android physiques.
3. **Accord SEO** : autorisations du registre en attente (74 descriptions véhicules dont Comet '88, 2 titres collections, 1 page glitch en noindex).
4. **Ordre de fusion** : sources → glitch → véhicules → missions → collections → appli (simulation OK, aucune compilation entre 4 et 6).
5. **Signature Android** : en attente (aucune clé générée).
6. Non bloquant mais à afficher honnêtement : positions de carte non vérifiées en jeu, 40 véhicules non vérifiables, commandes « à confirmer en jeu ».

## Mises à jour : distant ou recompilation

| Change | Voie |
|---|---|
| Pages, `data/*.json` (dont `ui-donnees.json` de la nouvelle interface), images hors `assets/` | mise à jour distante (`/appli/contenu/manifeste.json`), Wi-Fi au-delà de 5 Mo |
| Scripts, styles, polices, SVG, illustrations `assets/illu`, plugins natifs, format du paquet (FORMAT/APP_MIN) | nouvelle version de l'appli |
| Contenu retiré | l'ancienne page n'est plus dans le manifeste ; les liens et favoris renvoient vers la rubrique |
| Ancienne donnée embarquée | ne remplace jamais une version distante plus récente (comparaison des versions horodatées) ; une version de store plus récente repart de son contenu livré |
| Mise à jour interrompue | dossier de version incomplet jamais activé ; retour automatique à la dernière version fonctionnelle |
| Progression, favoris, compte | stockés hors contenu (Préférences), jamais touchés par une mise à jour |
