# Fiabilité des contenus : contrôle du 23/12/2026
Le contrôle distingue :
- les **contrôles automatiques** : statut, source résolue, cohérence interne ;
- les **recoupements factuels** : comparaison à une source externe consultée le 23/12.

Un lot n'est déclaré terminé que si chaque entrée a reçu un recoupement factuel.

| Lot | Total | Recoupés individuellement (source externe) | Confirmés | Incorrects | Incertains / non retrouvés | Restant | Corrections préparées |
|---|---|---|---|---|---|---|---|
| Coffres à code (carte) | 326 coffres, dont 55 avec code | 55 codes comparés à Dexerto, 326 positions comparées à la carte de GTA Wiki | 21 codes fixes concordants | 0 code contredit | 11 codes donnés comme certains sans seconde source ; 2 contradictions déjà affichées (Kingpin 0300/0330, Palmer 1886/1887 : Dexerto donne 0300 et 1886) ; 22 codes variables déjà présentés comme tels | 271 coffres sans code (rien à vérifier côté code) | 11 mentions « non recoupé » (claude/corrections-collections, 0a7b7f6c) |
| Secrets (dossier) | 96 | 96 rapprochés de « Easter Eggs in GTA VI » (GTA Wiki) | 33 par la carte du wiki (repère à < 60 unités), 33 par au moins deux noms propres du texte | 0 démontré faux | 22 avec un simple mot-clé commun (preuve faible) ; 8 non retrouvés : radio du Vault, fantôme de Rockledge Road, sosies, injection de Lucia (choix du chapitre 4), bout du monde, trophée du tank de Mile Zero, tueur de Collateral, trésors de Kenton (ce dernier est documenté sur la page « Underwater Discoveries ») | 30 à recouper un par un | aucune |
| Astuces | 65 (12 confirmées, 49 à vérifier, 4 provisoires) | 12 confirmées relues : chiffres et combinaisons recoupés avec nos données vérifiées (397 cascades = 130 + 202 + 40 + 25 ; 61 codes ; code d'argent) | 12 | 0 | 1 astuce sans source (vitello-cyberlines, affichée « à vérifier ») | 53 « à vérifier » ou « provisoires » : affichées comme telles, non recoupées une par une | aucune |
| Glitchs | 16 au registre, 1 public | 1 public : version 01.003.001 = dernière version connue (mise à jour du 8/12 ; aucune version plus récente trouvée le 23/12), vérifié le 13/12 | 1 | 0 | 15 non publiés (non confirmés, corrigés, à revérifier) : conforme à la règle | revérification en jeu impossible ici | aucune |
| Encyclopédie | 31 (19 confirmées, 12 à vérifier) | 8 personnages confirmés relus : présentations officielles de Rockstar | 8 | 0 | 0 | 23 entrées (lieux, gameplay, histoire) non recoupées une par une ; toutes ont des sources résolues | aucune |
| Lieux | 72 (9 confirmés, 48 à vérifier, 15 provisoires) | 0 recoupement externe individuel | — | — | — | 72 | aucune |
| Dossiers (hors secrets et coffres) | 13 dossiers, 586 entrées | 0 recoupement externe individuel ; contrôle des sources : 0 source non résolue | — | — | — | 586 | aucune |
| Actualités | 11 | 11 (AUDIT-ACTUALITES.md) | 9 | 0 | 2 améliorations proposées | 0 | aucune |

Contrôles automatiques sur tous les lots :
- **sources** : astuces, encyclopédie et lieux : 0 référence non résolue (registre `data/sources.json`, 176 sources) ;
- **statuts** : les entrées « à vérifier » et « provisoires » sont affichées comme telles. Aucune n'est présentée comme confirmée.

## Non terminé (à faire)
- **Lieux, activités, propriétés, guides et dossiers :** pas de recoupement factuel individuel (environ 660 entrées). Les conditions de déclenchement, horaires, récompenses et prérequis n'ont pas été relus contre un pas-à-pas.
- **Astuces :** 53 entrées « à vérifier » ou « provisoires ».
- **Secrets :** 30 entrées sans corroboration solide.
