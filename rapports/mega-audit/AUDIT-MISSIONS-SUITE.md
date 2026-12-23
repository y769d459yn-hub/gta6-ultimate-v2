# Missions : contradictions approfondies et sauvegardes (23/12/2026)

## Contradictions
| Mission | Nos données | Sources | Verdict |
|---|---|---|---|
| Pool Day (journée piscine) | principale, n° 74 | GTA Wiki : chaîne de l'histoire (Another Life → Pool Day → Lawyer Up) ; GTABase : « Mandatory Mission », n° 77 (consulté le 23/12 ; l'indication « facultative et manquable » relevée au lot précédent ne figure plus) | **confirmée principale** |
| Yasmani's Jewelry Jobs | facultative, chapitre 3 | GTABase : page « Strangers » (mission facultative, requise pour le 100 %) ; GTA Wiki : rubrique Yasmani Cabrera, avec les autres « jobs » ; PowerPyx et Keengamer : facultative, débloquée après Boobie Time | **confirmée facultative** (aucune correction) |
| La fête d'Eddie Acosta | facultative, non manquable | GTABase seul la marque manquable ; PowerPyx et d'autres guides : invitation par SMS quelques jours après Pool Day, aucune mention de perte définitive | **incertain** : ni « manquable » ni « non manquable » n'est démontré ; donnée conservée |
| Tyrone | corrigé en principale (branche missions) | GTABase n° 49 ; GTA Wiki : entre Dubious Provenance et Here, Kitty Kitty | corrigé |
| Take Out Kitty Litter, Spin On This | facultatives | GTA Wiki : activité secondaire, Strangers and Freaks | confirmées |
| Blood Sweat and Gear | ajoutée (branche missions) | GTA Wiki + GTABase | corrigé |

## Sauvegardes : passage de 137 à 138 missions
Test sur une copie locale d'intégration : appli + branches véhicules, missions et collections fusionnées **localement** (non poussée). Banc `banc-sauvegarde-missions.cjs`.
- **Situation testée :** un joueur a coché les 137 missions dans l'ancienne appli. Sa sauvegarde (`lg:missions`) est copiée à l'identique dans la nouvelle appli.
- **Résultats :**
  - 0 validation perdue ; aucun identifiant retiré ni renuméroté ;
  - Blood Sweat and Gear n'est **pas** cochée d'office ;
  - progression principale 108 / 109 : Tyrone, cochée comme facultative, compte maintenant dans les principales ;
  - progression facultative : 29 / 29 ;
  - progression globale : l'appli n'a pas de compteur global ; le profil affiche « Histoire 108 / 109 » (principale) ;
  - aucune erreur JavaScript.
- **Validation du banc :** sur une copie piégée où la nouvelle mission est cochée d'office, 3 anomalies sont détectées.
- **Sur la même copie d'intégration :**
  - site : 827 pages, 0 erreur ;
  - `app-bundle --images-1280` + `app-verifier` : 0 erreur, 127,6 Mo ;
  - banc-coherence : 22/22 ;
  - banc-progression : 24/24.
- **Conséquence pour l'utilisateur :** un joueur à 100 % passe à 108 / 109 sur l'histoire, sans perte. Il lui suffit de faire ou de cocher Blood Sweat and Gear.

## Bilan du lot
| Total | Vérifiés individuellement | Confirmés | Incorrects corrigés | Incertains | Restant |
|---|---|---|---|---|---|
| 138 missions | 138 rapprochées de GTABase (lot 4), 9 approfondies ici | 134 + 3 sans page GTABase confirmées par GTA Wiki | 2 (Blood Sweat and Gear, Tyrone) | 1 (caractère manquable de la fête d'Eddie Acosta) | étapes et récompenses des 138 non relues une par une contre un pas-à-pas |
