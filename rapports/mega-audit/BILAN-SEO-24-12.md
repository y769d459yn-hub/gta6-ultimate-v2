# Bilan SEO de fin de gel (préparé le 23/12, à présenter le 24/12) — aucune modification appliquée

**Faits disponibles.**
- **Aucune nouvelle donnée Search Console** dans le dépôt depuis le relevé du 10/12 (dernier fichier : `rapports/seo-suivi/gsc/2026-12-10*.json`). Le bilan des performances (impressions, positions, indexation au 24/12) demande un nouvel export de ta part. Sans lui, aucune conclusion sur l'effet du gel n'est possible.
- **Test des 20 fiches** (`data/seo-test.json`, champ `debut` vide) :
  - test validé le 10/12 ;
  - **déploiement réel le 11/12/2026 à 18 h 42 (Paris)** : PR #231 fusionnée, action GitHub « Publier le site » réussie sur le commit 0771ac46 le 11/12 à 17 h 42 UTC ;
  - **calendrier réel** : J+7 le 18/12, J+14 le 25/12, J+28 le 08/01. Le calendrier indicatif du 10/12 (17/12, 24/12, 07/01) a un jour d'avance ;
  - **réexploration par Google** : inconnue. Aucune date de dernière exploration n'est dans le dépôt. Il faut l'inspection d'URL ou l'export Search Console, fiche par fiche, pour les 20 fiches ;
  - limite : les 20 fiches (témoins compris) ont reçu des changements de corps après le 11/12 (images, repères, autorisés depuis le 11/12), ce qui fragilise la comparaison.
- **Registre** (référence du 11/12, non modifiée) : 246 changements sur la copie intégrée (85 pages ajoutées, 79 descriptions, 3 titres, 2 H1, 10 pages retirées), dont :
  - pré-existants sur main (déjà en ligne) : 86 pages armes ajoutées, 9 glitchs retirés, H1 de astuces/codes-coffres, renommage de brute-rental-bus (autorisé dans le registre), texte des 20 fiches test ;
  - apportés par les branches, tous EN ATTENTE :
    - titres et descriptions des 2 collections (compteurs 33 et 26) ;
    - descriptions de véhicules sans poids non vérifié ;
    - retrait de glitchs/double-transfert-sac et de la redirection duplication-sacs-butin.
- **Fiches à étudier** (25 peu reliées et 21 aux contenus proches, relevé du 10/12) : liens entrants remesurés sur main et sur l'intégration.
  - Médiane : 6 liens.
  - Seul changement : `vehicules/mammoth-patriot-92/` passe de 7 à 6 liens. La Streamer216 est désormais classée Lapwing (correction sourcée), donc le bloc « Autres véhicules Mammoth » ne la relie plus. Effet attendu, sans erreur.
- **URL `carte/?focus=…`** : étude seulement. Rien n'a été touché (fonctionnement, canonicals, robots.txt).

**Propositions pour le 24/12, une par une, chacune à ton accord.**
1. Me transmettre un export Search Console (Performances et Pages) au 24/12, pour comparer avec le 07/12 et le 10/12.
2. Renseigner la date de début du test SEO.
3. Décider des autorisations EN ATTENTE par branche, dans l'ordre du tableau consolidé :
   - titres des 2 collections ;
   - méta-descriptions des 67 véhicules ;
   - retrait du glitch (404) ;
   - corps des pages (Sources, titres originaux).
4. Missions « détectées, non indexées » (diagnostic du 10/12, propositions A1 à A3) : demandes d'indexation **manuelles**, 5 à 10 au plus, faites par toi. Rien d'automatisé.
5. Fiches proches (Stanier LE, Lorena, Impaler, Montagne) : différencier par des faits sourcés, fiche par fiche, ou laisser en l'état. Pas de fusion.

**Hypothèses (non prouvées).** File d'attente d'exploration ; volume de pages semblables. Aucune cause de baisse n'est établie.

## Exception documentée (24/12) : méta-description de la Pfister Comet '88 (témoin du test)
- Correction conservée sur `corrections-vehicules` par décision du propriétaire : la fiabilité des informations prime.
- Changement signalé conformément au gel : 1 page protégée. Registre non validé, rien de publié.
- Bilan J+28 prévu en deux comparaisons (10 contre 10, puis 10 contre 9 sans la Comet) : voir PREPARATION-TEST-SEO.md.
