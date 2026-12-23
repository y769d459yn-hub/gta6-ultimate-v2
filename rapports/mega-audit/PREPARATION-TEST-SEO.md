# Test SEO des 20 fiches : préparation de la comparaison (24/12/2026)

## Dates (faits constatés)
- **Validation du test** : 10/12/2026.
- **Déploiement réel** : **11/12/2026 à 18 h 42 (Paris)**.
  - PR #231 fusionnée à cette heure (commit 0771ac46).
  - Action « Publier le site » réussie sur ce commit à 17 h 42 UTC.
  - Cette date est enregistrée **dans ce rapport seulement** : `data/seo-test.json` (champ `debut`) n'est pas modifié.
- **Jalons à compter du déploiement** : J+7 le 18/12, J+14 le 25/12, J+28 le 08/01.
- **Réexploration par Google** : **inconnue**.
  - À relever fiche par fiche : inspection d'URL, « Dernière exploration ».
  - Les jalons de chaque fiche partent de sa propre date de réexploration, pas du 11/12.

## Ce qui a changé sur les 20 fiches depuis le déploiement (build du 11/12 comparé à main et à l'intégration)
Détail : `donnees/b31-test-seo-evolution.json`.
- **Titres, H1, URL et canonicals** : identiques sur les 20 fiches, dans main comme dans l'intégration.
- **Méta-descriptions** : identiques dans main.
  - **Exception dans l'intégration : témoin Pfister Comet '88** (branche `corrections-vehicules`).
  - Avant : « inspiré de Rauh-Welt Porsche 911 930…, 1 200 kg ». Après : « inspiré de Porsche 911 Turbo (930)… », sans le poids.
  - Il s'agit de la correction de l'inspiration (tranchée avec GTA Wiki) et du retrait du poids non vérifié. Elle fait partie des 67 descriptions EN ATTENTE.
  - **À signaler** : une fiche témoin ne doit pas changer pendant le test.
- **Corps des pages**, modifié sur les deux groupes après 18 h 42 le 11/12, par les fusions autorisées du même soir et des jours suivants :
  - bloc « Performances » (statistiques du jeu, PR #239) : 10 fiches test sur 10 et 9 témoins sur 10 ;
  - transmissions et poids corrigés ou retirés : la plupart des fiches des deux groupes ;
  - images ou crédits : 4 fiches test (Manchez, Tailgater S, Mesa, Rebla GTS) et 3 témoins (Gauntlet Hellfire, Manana '77, Comet '88). Infernus et Banshee ont une image de plus ;
  - nombre de mots : de −3 à −7 sur les fiches test ; jusqu'à −44 sur les témoins (Tulip '72, Manana '77, Comet '88).
- **Conséquence** : les changements sont **à peu près symétriques** entre les deux groupes. La différence propre au test (réponse en tête, comparatif réduit) reste la seule différence voulue. La comparaison est moins nette, mais pas invalidée. À mentionner dans tout bilan.

## Méthode prévue dès réception des exports
1. **Exports Search Console** :
   - « Performances › Pages », en mode Comparer : 28 jours après contre 28 jours avant le 11/12 (ou les fenêtres J+14 et J+28) ;
   - inspection d'URL des 20 fiches (date de dernière exploration).
2. **Calcul** : `python3 tools/seo_test_bilan.py <export.xlsx> --jours N` (lecture seule).
   - Il compare chaque groupe à `reference-2026-12-10.json`.
   - Il donne la médiane des variations par fiche et le calcul sans Dubsta, Manchez et Tailgater S.
3. **Ajustements** :
   - écarter les 2 ou 3 derniers jours (données provisoires) ;
   - ne compter qu'à partir de la réexploration de chaque fiche ;
   - noter les fiches réexplorées tard ou pas encore.
4. **Lecture** :
   - comparer position moyenne, impressions par jour et CTR, test contre témoins ;
   - conclure seulement sur un écart net et durable ;
   - séparer les faits (chiffres) des hypothèses (cause).
5. **Aucune action automatique** : propositions seulement, et ton accord avant toute modification.

## Exception validée le 24/12 : témoin Pfister Comet '88
- **Décision du propriétaire** : la fiabilité prime. La correction de la méta-description est **conservée** sur `claude/corrections-vehicules`.
  - Inspiration corrigée : Porsche 911 Turbo (930) au lieu de Rauh-Welt Porsche 911 930.
  - Poids non vérifié retiré.
- **Prise d'effet** : à la publication de la branche, pas avant. Ni le registre ni l'autorisation ne sont validés pour le moment.
- **Conséquence pour le test** : à partir de cette publication, la Comet '88 n'est plus un témoin inchangé.

## Bilan J+28 (08/01) : deux comparaisons prévues
1. **10 fiches modifiées contre 10 témoins** : comparaison complète, comme prévu au départ.
2. **10 fiches modifiées contre 9 témoins**, sans la Comet '88.
   - Retirer `pfister-comet-88` de la liste des témoins dans une copie de travail de `data/seo-test.json`, jamais dans le fichier publié.
   - Relancer `tools/seo_test_bilan.py` avec le même export.
   - Recalculer aussi la référence de départ des témoins sans elle (`reference-2026-12-10.json`).
- **Indiquer pour chacune** : médiane des variations par fiche, calcul sans Dubsta, Manchez et Tailgater S, et date de publication de la correction de la Comet si elle tombe avant le 08/01.
- **Lecture** : si les deux comparaisons divergent, conclure sur la seconde (témoins réellement inchangés) et le signaler.
