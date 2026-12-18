# Fiches App Store et Google Play : tout ce qu'il faut copier-coller

État au 03/12/2026 (nom des stores décidé, monétisation en mode test). Les éléments graphiques sont dans ce dossier (`app/store/`).

## 1. Nom de l'appli (décidé le 03/12/2026)
- **Nom sur les stores** : `Guide Facile : Carte & Astuces` (30 caractères, le maximum d'Apple). Aucune marque dans le nom : c'est le choix le plus sûr pour les règles 4.1(c) et 2.3.7 d'Apple et pour la règle « usurpation d'identité » de Google.
- **Nom sous l'icône** : `GTA 6 Facile`, conservé sous réserve des droits. S'il est refusé, il se change en une ligne : `appName` dans `capacitor.config.json`, `app_name` dans `strings.xml`, `CFBundleDisplayName` dans `Info.plist`.
- « GTA 6 » n'apparaît que dans la description, comme référence, avec la mention de non-affiliation.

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
• Aucun pistage, aucun cookie de mesure : seule l'ouverture de l'appli est comptée, de façon anonyme
• Suppression du compte en un geste, depuis l'appli

Le contenu est mis à jour régulièrement, sans attendre une nouvelle version de l'appli.

Guide Facile (GTA 6 Facile) est un guide de fan indépendant. Il n'est ni affilié, ni approuvé par Rockstar Games ou Take-Two Interactive. Grand Theft Auto et GTA sont des marques de Take-Two Interactive.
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
| Localisation → Localisation approximative (pays déduit par GoatCounter, si statistiques activées) | Analyses | Non | Non |

- Interaction avec le produit : Apple demande la liaison une fois par type de donnée ; la progression synchronisée étant liée au compte, le type entier est déclaré « lié », y compris la part GoatCounter (qui, elle, ne contient aucun identifiant).
- Localisation approximative : notre politique indique que GoatCounter déduit le pays de l'adresse IP. Si le propriétaire désactive la collecte du pays dans les réglages GoatCounter, cette ligne peut être retirée (et du manifeste).
- `PrivacyInfo.xcprivacy` déclare exactement ces six données ; présence et contenu vérifiés dans App.app par la CI.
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
| Position → Position approximative (pays, GoatCounter) | Oui | Oui | Analyse |

**Prestataires et journaux techniques (audit du 18/12)** :
- Code vérifié : aucune partie de l'appli, du SQL Supabase ni de la fonction « apple » ne lit, n'enregistre ni n'exploite une adresse IP. Nous n'utilisons pas les journaux pour localiser, identifier ou profiler.
- Journaux des prestataires : Supabase (authentification, API), GitHub Pages (mises à jour du contenu) et GoatCounter reçoivent l'adresse IP à chaque requête et peuvent conserver des journaux techniques pour la sécurité et le fonctionnement. Sans usage de notre part, rien de plus à déclarer (Apple : déclarer l'IP selon son usage).
- Rôle de prestataire de Supabase et GoatCounter (traitement pour notre compte uniquement) : non vérifié, leurs pages officielles (supabase.com/legal/dpa, goatcounter.com/help/privacy) étant inaccessibles depuis l'environnement d'audit. À vérifier par le propriétaire avant la soumission.
- Localisation approximative : à garder tant que l'appli envoie ses statistiques au site GoatCounter du site web (réglage commun : pays déduit de l'IP). Pour la retirer : créer un site GoatCounter dédié à l'appli avec la collecte du pays et de la région désactivée, faire pointer l'appli dessus, vérifier, puis retirer la ligne (questionnaires et manifeste).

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
- **Publicité** : **Non** tant que la publicité est en mode test (visible seulement des testeurs). Passe à **Oui** avec le mode commercial (voir `MONETISATION.md` § 6, et la description : remplacer la ligne « Aucun pistage… » par « Publicités discrètes, retirées par Premium (2,99 €, achat unique) »).
- **Achats intégrés** : Premium `fr.gta6facile.app.premium` (Apple) / `premium` (Google), 2,99 €, non consommable. À déclarer seulement au passage en mode commercial.
- **Accès aux fonctions** (Google Play, « Accès aux applications ») : tout est accessible sans compte. Le compte sert seulement à synchroniser.
- **Public cible** (Google Play) : 13 ans et plus, ou 16 ans et plus. **Ne pas** cocher « enfants ».

## 9. Note pour l'équipe de vérification d'Apple (App Review Information)
```
Guide Facile (GTA 6 Facile) est un guide de fan non officiel. Toutes les fonctions sont utilisables sans compte.
Le compte (facultatif : e-mail, Google ou « Se connecter avec Apple ») synchronise les favoris et la
progression avec le site gta6facile.fr. Suppression du compte : Profil > Mon espace > Supprimer mon compte.
Mises à jour du contenu : l'appli télécharge depuis gta6facile.fr uniquement des pages HTML, des données
JSON et des images, contrôlées (empreinte SHA-256, aucun script nouveau accepté). Aucun code exécutable
n'est téléchargé : toute évolution du code passe par une nouvelle version soumise à l'App Store.
Cette version ne contient ni publicité ni achat intégré.
Compte de démonstration : [à créer avant l'envoi : adresse et mot de passe]
```
Note du 12/12 : la version envoyée en vérification doit être construite avec `APP_COMMERCE=off` (workflow « Application mobile », choix « commerce : off »). Ne jamais mentionner ni laisser de mode testeur caché dans une version vérifiée (règle Apple 2.3.1).

Crée le compte de démonstration sur le site avec une adresse dédiée, puis indique-le ici. Il n'est pas obligatoire, puisque tout marche sans compte, mais il évite un aller-retour avec Apple.
