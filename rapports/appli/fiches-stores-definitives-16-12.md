# Fiches stores 1.0.0 — textes définitifs (16/12/2026, à valider)
Décisions du propriétaire (16/12) : titre « Carte & Astuces pour GTA 6 », développeur Guide Facile Studio, gratuit, sans publicité ni Premium, mentions de non-affiliation conservées.
Captures : rapports/appli/store-16-12/captures-pro/ (18 fichiers). Détails, procédures TestFlight et test fermé : fiches-stores-16-12.md.

## Textes communs
- **Nom (Apple et Google, 26/30)** : `Carte & Astuces pour GTA 6`
- **Développeur** : Guide Facile Studio · **Copyright** : © 2026 Guide Facile Studio
- **Sous-titre App Store (25/30)** : `Guide de fan non officiel`
- **Description courte Google Play (78/80)** : `Missions, carte hors ligne, codes et astuces pour GTA 6. Guide de fan gratuit.`
- **Texte promotionnel App Store (129/170)** : `Missions pas à pas, carte hors ligne, codes PS5 et Xbox : chaque astuce indique si elle est confirmée. Gratuit et sans publicité.`
- **Mots-clés App Store (100/100, sans marque ; les mots du nom sont déjà indexés)** : `guide,soluce,missions,codes,triche,collection,trophées,hors ligne,secrets,argent,véhicules,100%,vice`

**Description complète (les deux stores)** :
```
Le guide de fan gratuit et en français pour avancer dans GTA 6 : missions, carte, astuces et codes, même sans réseau.

MISSIONS PAS À PAS
• Chaque mission avec son objectif, les étapes et les erreurs à éviter
• « J'en suis là » : l'appli t'indique la mission suivante
• Spoilers masqués si tu le souhaites

CARTE INTERACTIVE HORS LIGNE
• Lieux, véhicules, objets à collectionner, coffres et activités
• Recherche, filtres par catégorie et par région
• Coche ce que tu as trouvé et suis ta progression jusqu'au 100 %

ASTUCES FIABLES
• Argent, véhicules, statistiques, secrets et trophées
• Chaque astuce indique clairement « Confirmé » ou « À vérifier »
• Les méthodes corrigées par une mise à jour du jeu sont retirées

CODES DE TRICHE PS5 ET XBOX
• Les codes recensés, avec la façon de les saisir
• Avertissements sur les sauvegardes et les trophées

TA PROGRESSION, PARTOUT
• Favoris, missions terminées, objets trouvés
• Compte facultatif (e-mail, Google ou Apple) pour retrouver ta progression sur gta6facile.fr et sur tous tes appareils

GRATUIT, SANS PUBLICITÉ
• Aucune publicité, aucun achat, aucun pistage
• Suppression du compte en un geste depuis l'appli

Le contenu est mis à jour régulièrement, sans attendre une nouvelle version de l'appli.

Application non officielle. « Carte & Astuces pour GTA 6 » est un guide de fan indépendant, édité par Guide Facile Studio. Il n'est ni affilié, ni approuvé, ni sponsorisé par Rockstar Games ou Take-Two Interactive. Grand Theft Auto, GTA et les noms associés sont des marques de Take-Two Interactive Software, Inc., citées uniquement pour indiquer le jeu concerné.
```
ASO : « GTA 6 » apparaît dans le nom (en fin, comme référence au jeu), dans la description courte et dans la description complète. Il n'est jamais utilisé comme nom de marque de l'appli, et il n'y a pas de bourrage de mots-clés.

## Classification d'âge (questionnaires officiels, réponses honnêtes)
Contenu réel :
- textes de guide sur un jeu pour adultes ;
- missions criminelles, braquages et armes (rubrique Armes) ;
- références fréquentes à la drogue : butins, flamants à cocaïne, trafic ;
- aucune image violente ou sexuelle, aucun jeu d'argent ;
- pas de discussion entre utilisateurs, pas de navigation web libre.

**Apple** (nouvelle grille, iOS 26) :
| Question | Réponse |
|---|---|
| Violence réaliste | Rare (descriptions textuelles, aucune image) |
| Armes | Fréquente |
| Alcool, tabac, drogues (usage ou références) | **Fréquente** |
| Thèmes matures / suggestifs | Fréquente (criminalité) |
| Grossièretés, sexualité, nudité, horreur, jeux d'argent | Aucune |
| Contenu généré par les utilisateurs, messagerie, réseaux sociaux, partage de position, publicité | Non |
| Accès libre au web | Non (pages du guide seulement) |
| Médical, bien-être, contrôle parental, vérification d'âge | Non |

Résultat attendu : **18+**, à cause des références fréquentes à la drogue. C'est cohérent avec la classification du jeu lui-même (PEGI 18).

**Google Play (questionnaire IARC)** :
- catégorie « Référence, actualités ou éducation » ;
- mêmes réponses : références à la violence, aux armes, aux drogues et à la criminalité ;
- pas d'interaction entre utilisateurs, pas d'achat, pas de publicité ;
- résultat calculé par l'IARC, attendu **PEGI 16 ou 18** ;
- public cible déclaré : **18 ans et plus**.

## Confidentialité : ce que fait réellement l'appli (vérifié dans le code 1.0.0 le 16/12)
| Flux | Données | Où |
|---|---|---|
| Compte facultatif, Supabase (connexion par e-mail, Google ou Apple) | e-mail, nom (si Google ou Apple le transmet), identifiant utilisateur ; adresse IP dans les journaux techniques de Supabase | Supabase (sous-traitant) |
| Données du compte, Supabase (`espace`, `glitch_votes`) | favoris, progression, garage virtuel, votes sur les méthodes | Supabase, liées au compte |
| Suppression | `supprimer_mon_compte` depuis l'appli, sur le site ou par e-mail | — |
| Statistiques (GoatCounter) | au plus 1 ouverture par jour : système (iOS ou Android) et version, sans cookie ni identifiant ; refus possible (bouton de la page Confidentialité) | GoatCounter (sous-traitant) |
| Mesure des pages du site (`mesure.js`) | **désactivée dans l'appli** (adresse « localhost ») | — |
| Publicité, AdMob, achats, outil de plantage, localisation | aucun | — |

**Apple, « Confidentialité de l'app »** :
- pistage : **Non** ;
- liées à l'utilisateur, pour la fonctionnalité de l'app : adresse e-mail, nom, identifiant utilisateur, autre contenu utilisateur ;
- **non liées**, analytique : Données d'utilisation → Interaction avec le produit. Je recommande de les déclarer par transparence, puisque le comptage est envoyé et conservé par GoatCounter.

**Google, « Sécurité des données »** :
- collectées :
  - informations personnelles (e-mail, nom, identifiants utilisateur) : fonctionnalités de l'app et gestion du compte, facultatives ;
  - activité dans l'appli (autre contenu généré par l'utilisateur ; interactions avec l'appli) : analyse, facultative ;
- partage : **Non** (Supabase et GoatCounter sont des sous-traitants : ce n'est pas un « partage » au sens de Google) ;
- chiffrées en transit : **Oui** ; suppression sur demande : **Oui**.

**Écart relevé** : le manifeste iOS (`PrivacyInfo.xcprivacy`) ne déclare pas encore l'« Interaction avec le produit » non liée, alors que le comptage GoatCounter est envoyé et conservé.
- Pour aligner le manifeste et le questionnaire Apple, il faut une petite modification de l'appli (une PR séparée, avec votre accord).
- À défaut, on déclare le comptage comme non collecté, ce qui se défend mais est moins prudent.

**Nom sous l'icône** : il reste « GTA 6 Facile », une marque en tête du nom, moins prudent que le nouveau titre. Je propose « Guide GTA 6 » ou « Astuces GTA 6 » (3 fichiers de l'appli, dans la même PR que l'écart ci-dessus).
