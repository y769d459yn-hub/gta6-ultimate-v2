# Finalisation des applis — 16/12 (PR brouillon #260, branche claude/app-finalisation)

## 5 véhicules « en conflit » : il s'agit de carrosseries, pas d'erreurs de modèle
Vérification sur GTA Wiki (pages GTA VI des 5 véhicules) et sur les fiches GTABase (modèle réel, description).
- Les deux photos de chaque paire montrent la même cabine, donc le même modèle.
- Seule la carrosserie change, et GTA Wiki liste ces carrosseries pour GTA VI.
- Planche de comparaison : `carrosseries-5-vehicules.jpg`.

| Véhicule (cabine réelle) | Notre photo | GTABase | Carrosseries GTA VI listées (GTA Wiki) |
|---|---|---|---|
| Benson '97 (International 4700) | plateau dépanneuse | fourgon | fourgon, plateau, ridelles, benne, nacelle |
| Biff (Kenworth T800) | benne Cutlass Construction | plateau | benne (dont Cutlass Construction), plateau, fourgon, toupie, citerne, tracteur |
| Mule (Fuso Canter) | fourgon | plateau | fourgon, plateau, ridelles, frigorifique, panneau publicitaire, paysagiste |
| Rubble (Peterbilt 359) | plateau avec grue | citerne | benne, nacelle, fourgon, plateau, plateau à grue, toupie, citerne |
| MB2-10 (Freightliner M2) | nacelle | toupie | nacelle, fourgon, plateau, benne à ordures, toupie, citerne |

Décision appliquée : nos photos restent provisoirement en photo principale, comme demandé.
- Proposition à valider : ajouter la photo GTABase comme « autre carrosserie » une fois l'autorisation vérifiée.
- Le choix ne repose pas sur la beauté des photos : les deux sont exactes.

Écarts de données relevés, sans correction pendant le gel :
- Benson '97 : nos données indiquent 7 000 kg, quatre roues motrices et 5 rapports. GTABase indique 6 250 kg, propulsion et 6 rapports. À arbitrer.
- MB2-10 : notre résumé cite une « dépanneuse », absente de la liste GTA Wiki (qui cite plateau, benne à ordures, nacelle, fourgon, toupie, citerne). À corriger lors d'une prochaine mise à jour des fiches.

## Les 3 photos manquantes : aucune source autorisée utilisable
- **Fishing Boat** : GTABase (page FR) n'a que la même scène floue et sombre que GTA Life (fichier « temp »). Pictogramme conservé.
- **Bullhead** : l'image GTA Life a des halos roses, et l'image GTABase est un dessin stylisé, pas une photo du jeu. Pictogramme conservé.
- **Club de mini-golf** : aucune page GTABase ; GTA Life montre un club de golf. Pictogramme conservé ; l'arme reste « à confirmer ».

## Crédits et qualité
- Crédit « Photo : GTABase (via GTA Life) » affiché sur les fiches véhicules et armes.
- Contrôle visuel des photos une par une, déjà fait au lot 5 ; il n'est pas refait.

## Code (PR #260)
- Favoris d'armes synchronisés avec le site (`lg:favs`, type `arme`).
- Statistiques lues dans le fichier partagé `data/armes-stats.json` dès la fusion de #259.
- Statistiques de la M306 masquées (relevé incohérent).
- Version 1.0.0 gratuite, sans publicité ni Premium : vérifié dans `app-bundle`, seul `sans-commerce.js` est livré.
- Tests :
  - `npm test` OK ;
  - paquet de 128,2 Mo (images 1280), `app-verifier` sans erreur ;
  - essai iPhone simulé : 0 erreur JS, aucune requête externe.

## CI iOS
- Android : APK de test et essai sur émulateur réussis sur #260.
- iOS : depuis 13 h, GitHub n'attribue plus de machine macOS. Annotation : « The job was not acquired by Runner of type hosted even after multiple attempts ».
  - Constaté 2 fois sur `macos-15-intel` (lot 5 et #260), puis encore en attente sur `macos-15` (ARM).
  - Il ne s'agit pas d'une erreur du projet : le même job a réussi sur les lots 1 à 4 aujourd'hui.
- Ajout : option `mac` au lancement manuel (Intel par défaut, `macos-15` ou `macos-26` en secours). La valeur par défaut est inchangée.
- À relancer plus tard avec `tache = aucune`.
- Le contrôle « site non modifié » a détecté un ajout involontaire de `docs/` dans un commit intermédiaire. Il a été annulé par le commit suivant, et le contrôle repasse au vert.

## Préparation des stores
Check-list `app/FINALISATION.md` : essais sur vrais appareils, connexion Apple, TestFlight, Google Play, autorisation des photos. Rien n'est lancé : ces étapes demandent des comptes payants et l'accord du propriétaire.
