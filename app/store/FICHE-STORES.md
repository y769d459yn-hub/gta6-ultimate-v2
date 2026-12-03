# Fiches App Store et Google Play : tout ce qu'il faut copier-coller

État au 03/12/2026. Les éléments graphiques sont dans ce dossier (`app/store/`).

## 1. Nom de l'appli (à décider)
| Choix | App Store (30 car. max) | Risque |
|---|---|---|
| A. Ton choix actuel | `GTA 6 Facile` | **élevé** : Apple 4.1(c) interdit le nom du produit d'un autre éditeur dans le nom de l'appli sans son accord ; Apple 2.3.7 interdit les marques dans les métadonnées |
| B. Recommandé | `Guide Facile pour GTA 6` | moyen : la forme « … pour [jeu] » montre que l'appli n'est pas officielle, c'est la plus tolérée |
| C. Le plus sûr | `Guide Facile : carte & soluces` | faible : aucune marque dans le nom, « GTA 6 » seulement dans la description |

Le nom sous l'icône (`GTA 6 Facile`) peut rester différent du nom sur le store. Il est vérifié aussi, mais moins sévèrement.

## 2. Textes (français)
**Sous-titre App Store** (30 car.) : `Carte, missions et astuces`

**Texte promotionnel App Store** (170 car., modifiable sans nouvelle version) :
> La carte interactive, toutes les missions pas à pas, les codes et les astuces : ton guide de poche, qui fonctionne même sans réseau.

**Description courte Google Play** (80 car.) : `Carte interactive, missions, codes et astuces. Guide de fan, même hors ligne.`

**Description complète** (App Store et Google Play) :
```
Le guide en français pour avancer dans GTA 6, sans te perdre ni te spoiler.

CARTE INTERACTIVE
• Les lieux, véhicules et objets à collectionner sur une carte claire
• Recherche, filtres, et « trouvé » pour suivre ta collection
• Fonctionne même sans réseau

MISSIONS PAS À PAS
• Chaque mission avec son objectif, ce qu'il faut faire et les erreurs à éviter
• « J'en suis là » pour savoir quoi faire ensuite
• Option pour masquer les spoilers

ASTUCES ET CODES
• Astuces pour l'argent, les véhicules et la progression
• Codes de triche PS5 et Xbox, avec la façon de les saisir
• Chaque information est marquée « confirmée » ou « à vérifier »

TON 100 %
• Favoris, missions faites, objets trouvés
• Compte facultatif pour retrouver ta progression sur le site et sur tous tes appareils
• Connexion par e-mail, Google ou Apple

RESPECT DE TA VIE PRIVÉE
• Aucune publicité, aucun pistage, aucune mesure d'audience dans l'appli
• Suppression du compte en un geste, depuis l'appli

Le contenu est mis à jour régulièrement, sans attendre une nouvelle version de l'appli.

GTA 6 Facile est un guide de fan indépendant. Il n'est ni affilié, ni approuvé par Rockstar Games ou Take-Two Interactive. Grand Theft Auto et GTA sont des marques de Take-Two Interactive.
```

**Mots-clés App Store** (100 car., sans marque, règle 2.3.7) :
`guide,soluce,carte,missions,astuces,codes,triche,véhicules,trophées,collection,hors ligne,100%`

## 3. Catégories
- App Store : principale **Référence**, secondaire **Divertissement**.
- Google Play : **Divertissement** (type : Application, pas Jeu).

## 4. Adresses
| Champ | Adresse |
|---|---|
| Politique de confidentialité | `https://gta6facile.fr/mentions-legales/#confidentialite` (partie « Application mobile » : à publier avec ton accord, voir la branche du site) |
| Assistance (Support URL) | `https://gta6facile.fr/a-propos/#contact` |
| Site marketing | `https://gta6facile.fr/` |
| Suppression du compte (Google Play, hors de l'appli) | `https://gta6facile.fr/compte/` (se connecter, puis « Supprimer mon compte ») ou e-mail `contact@gta6facile.fr` |
| Copyright | `© 2026 GTA 6 Facile` |

## 5. Éléments graphiques (dans `app/store/`)
| Fichier | Usage | Taille |
|---|---|---|
| `icone-app-store-1024.png` | App Store (sans transparence) | 1024 × 1024 |
| `icone-google-play-512.png` | Google Play | 512 × 512 |
| `banniere-google-play-1024x500.png` | Google Play, « image de présentation » | 1024 × 500 |
| `captures/iphone-6.9-*.jpg` | App Store, iPhone 6,9" (obligatoire) | 1320 × 2868 |
| `captures/ipad-13-*.jpg` | App Store, iPad 13" (obligatoire : l'appli fonctionne sur iPad) | 2064 × 2752 |
| `captures/android-*.jpg` | Google Play, téléphone (2 à 8) | 1080 × 1920 |

Les captures ne montrent **aucune image Rockstar** : carte (licence libre CC BY), missions, astuces, collections, codes, compte. Apple exige d'avoir les droits sur tout ce qui apparaît dans les captures (règle 2.3.9).

## 6. Confidentialité : réponses aux questionnaires
**Apple, « Confidentialité de l'app »** :
- Pistage : **Non**.
- Données collectées, toutes **liées à l'utilisateur**, utilisées pour la **fonctionnalité de l'app**, jamais pour le pistage ni la publicité :
  - Coordonnées → **Adresse e-mail** ;
  - Coordonnées → **Nom** (seulement si Google ou Apple le partagent) ;
  - Identifiants → **Identifiant utilisateur** ;
  - Contenu utilisateur → **Autre contenu utilisateur** (favoris, progression).
- Le fichier `PrivacyInfo.xcprivacy` de l'appli déclare la même chose.

**Google Play, « Sécurité des données »** :
- Données collectées : **Informations personnelles** (adresse e-mail, nom, identifiants utilisateur) et **Activité dans l'appli** (autre contenu généré par l'utilisateur : favoris, progression).
- Partagées avec des tiers : **Non**.
- Facultatives : **Oui** (le compte est facultatif).
- Finalité : **Fonctionnalités de l'appli** et **Gestion du compte**.
- Chiffrées en transit : **Oui**.
- Suppression sur demande : **Oui** (dans l'appli, sur le site, par e-mail).

## 7. Classification par âge (proposition, à confirmer honnêtement)
Le contenu est un guide en texte. Il parle d'un jeu pour adultes (missions criminelles, armes dans les codes de triche), sans images violentes ni contenu sexuel.
- **Apple** :
  - violence réaliste : « Rare ou modérée » ;
  - références à l'alcool, au tabac ou aux drogues : « Rare ou modérée » ;
  - tout le reste : « Aucune ».
  - Résultat attendu : **13+**.
- **Google Play (questionnaire IARC)** : catégorie « Référence, actualités ou éducation ».
  - Réponses : références textuelles à de la violence et à des crimes, sans images réalistes.
  - Résultat attendu : **PEGI 12 ou 16**.

## 8. Autres réponses
- **Chiffrement (export)** : HTTPS standard seulement. Déjà déclaré dans l'appli (`ITSAppUsesNonExemptEncryption = NO`), donc aucune question à la publication.
- **Publicité** : l'appli **ne contient pas de publicité** (Google Play le demande).
- **Accès aux fonctions** (Google Play, « Accès aux applications ») : tout est accessible sans compte. Le compte sert seulement à synchroniser.
- **Public cible** (Google Play) : 13 ans et plus, ou 16 ans et plus. **Ne pas** cocher « enfants ».

## 9. Note pour l'équipe de vérification d'Apple (App Review Information)
```
GTA 6 Facile est un guide de fan non officiel. Toutes les fonctions sont utilisables sans compte.
Le compte (facultatif : e-mail, Google ou « Se connecter avec Apple ») synchronise les favoris et la
progression avec le site gta6facile.fr. Suppression du compte : Profil > Mon espace > Supprimer mon compte.
Mises à jour du contenu : l'appli télécharge depuis gta6facile.fr uniquement des pages HTML, des données
JSON et des images, contrôlées (empreinte SHA-256, aucun script nouveau accepté). Aucun code exécutable
n'est téléchargé : toute évolution du code passe par une nouvelle version soumise à l'App Store.
Compte de démonstration : [à créer avant l'envoi : adresse et mot de passe]
```
Crée le compte de démonstration sur le site avec une adresse dédiée, puis indique-le ici. Il n'est pas obligatoire, puisque tout marche sans compte, mais il évite un aller-retour avec Apple.
