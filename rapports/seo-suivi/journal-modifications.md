# Journal des modifications mises en ligne

Ce journal sert à mesurer l'effet des changements sur le référencement. Le détail page par page est dans `registre/registre.jsonl`.

| Date | PR | Changement | Titres / descriptions / H1 / URL |
|---|---|---|---|
| 11/12 | #224 | 48 nouvelles fiches, 31 visuels représentatifs, 17 statuts, 265 repères rattachés | S23 CS → CCS (titre, description, H1) ; compteurs de la page Véhicules. 25 fiches figées par `data/seo-gel-vehicules.json` |
| 11/12 | #217 | Traçabilité de la revérification de 6 véhicules coupés (données internes) | aucun |
| 11/12 | #225 | Bouton Facebook dans l'en-tête, encarts Instagram et Facebook dans le pied de page (toutes les pages, environ +2,3 Ko de HTML) | aucun |

Pages dont les métadonnées viennent de l'administration (différentes du code, à ne pas modifier sans accord du propriétaire) : astuces/caches-argent, astuces/operations-gangs, dossiers/codes-coffres, glitchs/argent-infini-grange-rouge.

## En attente de validation (PR brouillons du 11/12 soir)
- #226 (en ligne 11/12, fusion e0668ec) : suivi des clics Instagram/Facebook et boutons mobiles plus grands. Aucun changement SEO.
- #227 (en ligne 11/12, fusion a522b9d) : `vehicules/brute-rental-bus/` change de titre, de description et de H1 (« Declasse Rental Bus », correction d'erreur). URL inchangée.
- #228 (en ligne 11/12, fusion 9987786) : description de `vehicules/` (« 206 » → « 203 ont un emplacement »). Les titres et descriptions des fiches Youga, Caracara et Windsor sont figés.

### Contrôle après #226-#228 (11/12)
- 750/754 pages en ligne identiques au build ; 4 écarts = pages admin connues (non modifiées).
- Registre : seuls changements = autorisés (#227, #228) ; les 20 fiches test changent uniquement de texte (liens réseaux du menu), titres/descriptions/H1/URL intacts.
- Menu mobile : liens 57 px de haut, aucun débordement (320 à 1366 px), événements reseau/*-menu envoyés, 0 erreur JS.

### Lots du 11/12 (soir)
- #229 (fusion 930a715) : missions, personnages présents (110), 14 conditions de déblocage, trophée lié (7) ; fiches personnages « Autres missions avec … ». Aucun changement SEO.
- #230 (fusion 9c1e071) : coffres, 29 repères de carte alignés sur GTABase (Sunrise RV Park corrigé, prêteurs sur gages en code variable) ; astuce codes-coffres centrée sur GTA 6. Aucun changement SEO. Le dossier codes-coffres reste la version admin en ligne.
- #231 (fusion 0771ac4) : prix d'immatriculation et traceur pour Emerus Royal Ruby, Stanier '55 et Tulip '72. Aucun changement SEO.
- Contrôle en ligne : 750/754 pages identiques au build, les 4 écarts sont les pages admin connues.
