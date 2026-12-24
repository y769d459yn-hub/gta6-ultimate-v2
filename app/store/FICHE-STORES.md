# Fiches App Store et Google Play : tout ce qu'il faut copier-coller

État au 03/12/2026 (nom des stores décidé, monétisation en mode test). Les éléments graphiques sont dans ce dossier (`app/store/`).

## 1. Nom de l'appli (décision du propriétaire, 24/12/2026, remplace celle du 03/12)
- **Nom sur les stores et sous l'icône** : `GTA 6 Facile` (App Store, Google Play, iOS et Android). C'est le nom du build 97 : aucun nouveau build n'est nécessaire.
- **Risque accepté par le propriétaire** : règle 4.1(c) d'Apple (nom d'un autre éditeur dans le nom de l'appli) et règle « usurpation d'identité » de Google. En cas de refus, les corrections seront décidées d'après le motif précis.
- **Réduction de la confusion, sans changer le nom** :
  - sous-titre App Store : `Guide de fan non officiel` ;
  - début de la description courte Google Play : « Guide de fan non officiel » ;
  - mention de non-affiliation en tête et en fin de description ;
  - logo GF original, sans élément Rockstar.

## 2. Textes (français)
**Sous-titre App Store** (30 car.) : `Guide de fan non officiel` (24/12 ; ancien : `Carte, missions et astuces`)

**Texte promotionnel App Store** (170 car., modifiable sans nouvelle version) :
> La carte interactive, toutes les missions pas à pas, les codes et les astuces : ton guide de poche, qui fonctionne même sans réseau.

**Description courte Google Play** (80 car.) : `Guide de fan non officiel : carte, missions, codes et astuces, même hors ligne.`

**Description complète** (App Store et Google Play) :
```
Le guide en français pour avancer dans GTA 6, sans te perdre ni te spoiler.
Guide de fan non officiel, non affilié à Rockstar Games ni à Take-Two Interactive.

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
• Aucun pistage, aucune publicité : statistiques anonymes facultatives, désactivées par défaut
• Suppression du compte en un geste, depuis l'appli

Le contenu est mis à jour régulièrement, sans attendre une nouvelle version de l'appli.

GTA 6 Facile est un guide de fan indépendant et non officiel. Il n'est ni affilié, ni approuvé par Rockstar Games ou Take-Two Interactive. Grand Theft Auto et GTA sont des marques de Take-Two Interactive.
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
**Apple, « Confidentialité de l'app »** (réponses définitives du 18/12, RC2, source : developer.apple.com/app-store/app-privacy-details) :
- « Collectez-vous des données ? » : **Oui**. Pistage : **Non** pour toutes les données (aucune demande ATT, aucun SDK publicitaire).

| Catégorie → donnée | Finalités | Liée à l'utilisateur | Pistage |
|---|---|---|---|
| Coordonnées → Adresse e-mail | Fonctionnalité de l'app | Oui | Non |
| Coordonnées → Nom (si Apple ou Google le transmet) | Fonctionnalité de l'app | Oui | Non |
| Identifiants → Identifiant de l'utilisateur (Supabase) | Fonctionnalité de l'app | Oui | Non |
| Contenu de l'utilisateur → Autre contenu de l'utilisateur (favoris, cases cochées, missions, repères trouvés) | Fonctionnalité de l'app | Oui | Non |
| Données d'utilisation → Interaction avec le produit (progression synchronisée ; ouvertures GoatCounter si activées) | Fonctionnalité de l'app, Analyses | Oui | Non |

- Interaction avec le produit : Apple demande la liaison une fois par type de donnée ; la progression synchronisée étant liée au compte, le type entier est déclaré « lié », y compris la part GoatCounter (qui, elle, ne contient aucun identifiant).
- Localisation : aucune. L'appli n'utilise aucune API de localisation (ni permission iOS ou Android). Ses statistiques vont exclusivement au compteur `gta6facile-appli` (User-Agent seul ; pays, région et sessions désactivés) ; le script de mesure du site est neutralisé dans l'appli (`app/mesure-appli.js`, dans assets/, jamais remplacé par les mises à jour distantes). Contrôlé par la CI et par un essai avec une page de mise à jour distante réelle.
- `PrivacyInfo.xcprivacy` déclare exactement ces cinq données ; présence et contenu vérifiés dans App.app par la CI.
- Au passage en mode commercial, ajouter les données du SDK publicitaire (`MONETISATION.md` § 6).

**Google Play, « Sécurité des données »** (réponses définitives du 18/12, source : support.google.com/googleplay/android-developer/answer/10787469) :
- « Votre appli collecte-t-elle ou partage-t-elle des données ? » : **Oui**. Chiffrées en transit : **Oui**. Suppression sur demande : **Oui** (dans l'appli, sur le site, par e-mail).
- Partagées avec des tiers : **Non** pour toutes les données (Supabase et GoatCounter sont des prestataires qui traitent les données pour notre compte ; aucune publicité).

| Catégorie → donnée | Collectée | Facultative | Finalités |
|---|---|---|---|
| Informations personnelles → Adresse e-mail | Oui | Oui (compte facultatif) | Fonctionnalités de l'appli, Gestion du compte |
| Informations personnelles → Nom | Oui | Oui | Fonctionnalités de l'appli, Gestion du compte |
| Informations personnelles → ID utilisateur | Oui | Oui | Fonctionnalités de l'appli, Gestion du compte |
| Activité dans l'appli → Autre contenu généré par l'utilisateur | Oui | Oui | Fonctionnalités de l'appli |
| Activité dans l'appli → Interactions avec l'appli (progression ; ouvertures GoatCounter) | Oui | Oui (statistiques désactivées par défaut, compte facultatif) | Fonctionnalités de l'appli, Analyse |

**Prestataires et journaux techniques (audit du 18/12)** :
- Code vérifié : aucune partie de l'appli, du SQL Supabase ni de la fonction « apple » ne lit, n'enregistre ni n'exploite une adresse IP. Nous n'utilisons pas les journaux pour localiser, identifier ou profiler.
- Journaux des prestataires : Supabase (authentification, API), GitHub Pages (mises à jour du contenu) et GoatCounter reçoivent l'adresse IP à chaque requête et peuvent conserver des journaux techniques pour la sécurité et le fonctionnement. Sans usage de notre part, rien de plus à déclarer (Apple : déclarer l'IP selon son usage).
- Rôle de prestataire de Supabase et GoatCounter (traitement pour notre compte uniquement) : non vérifié, leurs pages officielles (supabase.com/legal/dpa, goatcounter.com/help/privacy) étant inaccessibles depuis l'environnement d'audit. À vérifier par le propriétaire avant la soumission.
- Compteurs GoatCounter : site `gta6facile` (historique conservé) ; appli `gta6facile-appli` depuis le 18/12. Country/Region peuvent être réactivés sur le compteur du site sans effet sur l'appli.

**Politique publique** : `https://gta6facile.fr/mentions-legales/#appli` (et `#confidentialite`), mise à jour le 18/12 (#286) : statistiques de l'appli désactivées par défaut, distinction site / application ; même texte que dans l'appli. URL vérifiée : réponse 200, indexable.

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
- **Publicité** : **Non** (la version 1.0.0 ne contient ni publicité ni SDK publicitaire). Passe à **Oui** seulement avec un futur mode commercial (voir `MONETISATION.md` § 6), après mise à jour de la description et des déclarations.
- **Achats intégrés** : Premium `fr.gta6facile.app.premium` (Apple) / `premium` (Google), 2,99 €, non consommable. À déclarer seulement au passage en mode commercial.
- **Accès aux fonctions** (Google Play, « Accès aux applications ») : « Certaines fonctionnalités sont restreintes » → la synchronisation demande un compte gratuit et facultatif ; fournir le compte de démonstration (section 9). Tout le reste est accessible sans compte.
- **Public cible** (Google Play) : 13 ans et plus, ou 16 ans et plus. **Ne pas** cocher « enfants ».

## 9. Note pour l'équipe de vérification d'Apple (App Review Information)
```
GTA 6 Facile est un guide de fan gratuit et non officiel, sans publicité ni achat. Il n'est pas affilié à Rockstar Games
ni à Take-Two Interactive. Les images du jeu sont créditées ; nous les retirons sous 24 h sur demande des ayants droit.
Toutes les fonctions sont utilisables sans compte.
Le compte (facultatif : e-mail, Google ou « Se connecter avec Apple ») synchronise les favoris et la
progression avec le site gta6facile.fr. Suppression du compte : Profil > Mon espace > Supprimer mon compte.
Mises à jour du contenu : l'appli télécharge depuis gta6facile.fr uniquement des pages HTML, des données
JSON et des images, contrôlées (empreinte SHA-256, aucun script nouveau accepté). Aucun code exécutable
n'est téléchargé : toute évolution du code passe par une nouvelle version soumise à l'App Store.
Cette version ne contient ni publicité ni achat intégré. Statistiques anonymes facultatives, désactivées
par défaut (Profil > Préférences).
Compte de démonstration : [à créer avant l'envoi : adresse et mot de passe]
```
Note du 18/12 : la version 1.0.0 est toujours construite sans publicité ni achat (`app/sans-commerce.js` livré à la place de `commerce.js` par `scripts/app-bundle.mjs`) ; aucun réglage à choisir.

Crée le compte de démonstration sur le site avec une adresse dédiée, puis indique-le ici. Il n'est pas obligatoire, puisque tout marche sans compte, mais il évite un aller-retour avec Apple.

## 10. Déclarations obligatoires (préparées le 24/12/2026)
- **Compte de démonstration** (Apple et Google) : à créer par le propriétaire sur gta6facile.fr/compte avec une adresse dédiée (alias iCloud), en confirmant l'e-mail. Mot de passe unique, saisi seulement dans App Store Connect et la Play Console, jamais dans le dépôt. Ajouter quelques favoris pour que l'examinateur voie la synchronisation.
- **Droits sur le contenu** (App Store Connect → Informations sur l'app → Droits sur le contenu) :
  - « Contient, affiche ou accède à du contenu de tiers » : **Oui** (images et noms du jeu).
  - « Vous avez tous les droits nécessaires » : réponse à donner **honnêtement** par le propriétaire. L'autorisation de Take-Two n'est pas obtenue (demande du 17/12, relance du 04/01) ; l'usage repose sur la tolérance de Rockstar pour les contenus de fans non commerciaux, qui n'est pas une licence.
- **Statut de commerçant (UE, DSA)** : App Store Connect → Entreprise → « Statut de commerçant ». Appli gratuite sans revenus d'un particulier : « non-commerçant » est l'option à vérifier. Si « commerçant » : adresse, téléphone et e-mail publics sur la fiche.
- **Confidentialité** : section 6 (App Store « Données collectées », Google « Sécurité des données ») ; URL https://gta6facile.fr/mentions-legales/#appli.
- **Âge** : section 7 (Apple 13+ attendu ; IARC PEGI 12 ou 16, public cible aligné sur le résultat).
- **Chiffrement** : déjà déclaré dans le build (exempté).
- **Prix** : gratuit, tous pays ; aucun achat intégré, aucune publicité, aucun identifiant publicitaire.
- **Coordonnées** : URL d'assistance et adresse de contact (section 4).
