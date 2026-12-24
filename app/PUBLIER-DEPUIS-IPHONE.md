# Publier « Guide Facile : Carte & Astuces » en n'utilisant que ton iPhone

Tout se fait dans **Safari**, dans les applis **GitHub**, **Apple Developer**, **App Store Connect** et **TestFlight**, et dans un téléphone Android **prêté** (pour une seule étape chez Google). La compilation et la signature sont faites par GitHub Actions.

Dans Safari, quand une page s'affiche mal : bouton **aA** → **Demander le site pour ordinateur**.

**Règles qui restent en vigueur jusqu'à ton feu vert :**
- les publicités et Premium restent en **mode test** (voir `MONETISATION.md`) ;
- rien n'est publié sur les stores sans ton action dans App Store Connect ou la Play Console ;
- aucune clé ni aucun mot de passe n'entre dans le dépôt : ils vont seulement dans les **secrets GitHub**.

Les étapes marquées 💶 coûtent de l'argent. Elles ne sont à faire que lorsque tu décides de payer.

---

## Étape 0 : avant de payer (gratuit, déjà fait ou faisable aujourd'hui)
- [x] Appli compilée pour Android et iOS à chaque envoi sur `main` qui touche l'appli (onglet **Actions** de GitHub).
- [x] Fiche des stores, icônes, captures, textes : `app/store/FICHE-STORES.md`.
- [x] Politique de confidentialité en ligne : https://gta6facile.fr/mentions-legales/#appli
- [ ] Essayer l'APK Android de test sur un téléphone Android prêté. GitHub → Actions → dernière exécution → **android-apk-test**.
- [ ] Envoyer l'e-mail de demande d'autorisation à Rockstar (modèle dans `DROITS-ET-STORES.md`). C'est la condition du passage en mode commercial.

## Étape 1 💶 : compte Apple Developer (99 € par an)
1. App Store → installe **Apple Developer** → onglet **Compte** → **Inscription**, en tant que **particulier**. Paie dans l'appli.
2. Attends l'e-mail de confirmation : de quelques heures à 2 jours.
3. Note ton **Team ID**, sur https://developer.apple.com/account → Abonnement (10 caractères).

## Étape 2 : déclarer l'appli chez Apple (Safari)
1. https://developer.apple.com/account/resources/identifiers/list → **+** → App IDs → App.
   - Description : `GTA 6 Facile` ; Bundle ID **explicite** : `fr.gta6facile.app`.
   - Capabilities : coche **Sign In with Apple**. **In-App Purchase** est déjà inclus d'office. Puis Continue → Register.
2. https://appstoreconnect.apple.com/apps → **+** → Nouvelle app.
   - Plateforme iOS ; nom **`Guide Facile : Carte & Astuces`** (30 caractères, le maximum) ; langue Français.
   - Bundle ID `fr.gta6facile.app` ; SKU `gta6facile` ; accès complet.
3. Le nom sous l'icône reste **GTA 6 Facile**, comme tu l'as demandé. Apple le vérifie aussi : s'il est refusé (règle 4.1), on le change en 2 minutes, sans nouveau compte.

## Étape 3 : TestFlight (installer l'appli sur ton iPhone)
Suis `INSTALLER-SUR-IPHONE.md`, parties 3 à 5 : clé d'API App Store Connect, 4 secrets GitHub, puis « envoie sur TestFlight ». Compte environ 30 minutes la première fois.

Ensuite, pour chaque nouvelle version : Actions → **Application mobile** → **Run workflow** → tâche **testflight**, ou dis-moi « envoie sur TestFlight ». La version arrive ensuite dans l'appli TestFlight.

Ces tâches ne partent **que** de cette façon : un envoi de code ne les lance jamais.

## Étape 4 : « Se connecter avec Apple »
Suis `CONNEXION-APPLE.md` (5 étapes, 20 minutes).

## Étape 5 💶 : compte Google Play Console (25 $ une seule fois)
1. Safari → https://play.google.com/console/signup → compte **Personnel** → paie 25 $.
2. **Vérification d'identité** : pièce d'identité, photographiée avec l'iPhone.
3. **Vérification avec un téléphone Android** (obligatoire pour un compte personnel) :
   - installe l'appli **Play Console** sur un téléphone Android (prêté) ;
   - connecte-toi avec le même compte Google et suis la vérification.
   L'iPhone ne peut pas faire cette étape.
4. Crée l'appli : **Créer une application**.
   - Nom **`Guide Facile : Carte & Astuces`** ; langue Français ; type **Application** ; **Gratuite**.

## Étape 6 : clé d'envoi Android (une fois)
**Depuis l'iPhone (proposé le 24/12, après accord et fusion)** : voir `app/ANDROID-CLE-IPHONE.md`. La clé est créée dans la machine de GitHub et va directement dans les secrets, sans artefact ni journal (la raison de la suppression du 12/12).

**Méthode de secours, sur un ordinateur** :
1. Sur un ordinateur (Mac, PC ou Linux) avec Java installé, ouvre un terminal et tape :
   `keytool -genkeypair -v -storetype PKCS12 -keystore envoi.p12 -alias envoi -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=GTA 6 Facile, C=FR"`
   Choisis un mot de passe d'au moins 16 caractères et garde-le dans ton gestionnaire de mots de passe.
2. Convertis la clé en texte : `base64 -i envoi.p12 -o envoi.txt` (Mac) ou `base64 -w0 envoi.p12 > envoi.txt` (Linux).
3. GitHub → dépôt → Settings → Secrets and variables → Actions → **New repository secret** :
   - `ANDROID_KEYSTORE_PASSWORD` = le mot de passe ;
   - `ANDROID_KEYSTORE_B64` = le contenu de `envoi.txt`.
4. Range `envoi.p12` dans un endroit sûr hors du dépôt (coffre de mots de passe ou clé USB), puis supprime `envoi.txt`. Ne la colle jamais dans une conversation.

Google Play garde ensuite sa propre clé de signature (« signature par Google Play », activée par défaut). Si la clé d'envoi est perdue, elle se remplace dans la Play Console.

## Étape 7 : premier paquet Google Play et test fermé (14 jours)
1. Actions → **Application mobile** → **Run workflow** → branche `main`, tâche **play** → Run workflow. Tu peux aussi me dire « **fais le paquet Play** ».
2. GitHub → Actions → artefact **google-play-aab** → télécharge-le, puis ouvre le zip dans Fichiers. Il contient `app-release.aab`.
3. Play Console → ton appli → **Tests → Test fermé** → Créer une version → **Importer** → choisis `app-release.aab`.
4. **Testeurs** : ajoute **au moins 12 personnes** (leurs adresses Gmail), par une liste d'e-mails ou un groupe Google.
   - Elles doivent accepter l'invitation et **garder l'appli installée 14 jours d'affilée**.
   - C'est obligatoire pour un compte personnel avant la production.
5. Pendant ce temps, remplis la fiche (étape 9).

## Étape 8 : AdMob en mode test (gratuit)
1. Safari → https://admob.google.com → connecte-toi avec ton compte Google → accepte les conditions.
2. **Applis → Ajouter une appli**, deux fois (Android et iOS) :
   - à la question « L'appli est-elle publiée ? », réponds **Non** ;
   - nom : `Guide Facile : Carte & Astuces`.
3. Dans chaque appli, crée **2 blocs d'annonces** :
   - **Bannière** : `Bannière bas` ;
   - **Native avancée** : `Natif listes`.
4. **Confidentialité et messages** :
   - **RGPD** → Créer un message → les deux applis → langue Français → **Publier**. Sans ce message, le formulaire de consentement ne s'affiche pas en Europe ;
   - **Message d'explication IDFA** (iOS) → Créer → **Publier**. Il s'affiche avant la demande d'Apple.
5. Ajoute ton téléphone comme **appareil de test** (Paramètres → Appareils de test) pour ne jamais cliquer sur une vraie annonce.
6. Note les identifiants : **ID d'appli** (avec `~`) et **ID des blocs** (avec `/`). **Ne les mets pas dans le dépôt maintenant** : l'appli reste sur les annonces de démonstration de Google tant que le mode commercial n'est pas validé.

**Essayer les publicités dans l'appli (TestFlight ou APK)** : Profil → touche **5 fois** la ligne « Version » en bas → « mode testeur ». Des annonces de démonstration de Google apparaissent alors, après le consentement. Elles ne rapportent rien et ne coûtent rien. Touche encore 5 fois pour quitter ce mode.

## Étape 9 : fiches des stores
Tout est prêt à copier-coller dans `app/store/FICHE-STORES.md` :
- textes, mots-clés, catégories ;
- captures et icônes (`app/store/`) : dans Safari, ouvre le fichier sur GitHub → **Download** → Enregistrer dans Fichiers ;
- questionnaires de confidentialité, classification par âge, note pour Apple.

## Étape 10 💶 : achats intégrés (Premium 2,99 €), en mode test
1. **Apple** → App Store Connect → **Accords, taxes et services bancaires** → accepte l'**accord des apps payantes**, puis renseigne la banque et les impôts. C'est obligatoire, même pour tester.
2. App Store Connect → ton app → **Monétisation → Achats intégrés** → **+** :
   - type **Non consommable** ;
   - référence `Premium` ; identifiant produit **`fr.gta6facile.app.premium`** (exactement) ;
   - prix **2,99 €** ; nom affiché « Premium – sans publicité » ; description « Retire toutes les publicités. Achat unique, sans abonnement. » ;
   - capture : la page Profil de l'appli.
3. Pour tester : App Store Connect → Utilisateurs et accès → **Comptes de test du bac à sable** → crée un compte avec une adresse e-mail neuve. Sur l'iPhone : Réglages → App Store → **Compte de test** → connecte-le. Les achats TestFlight ne sont **jamais facturés**.
4. **Google** → Play Console → **Paramètres → Profil de paiement** (compte marchand).
   Puis ton appli → **Monétiser → Produits → Produits intégrés** → Créer :
   - ID produit **`premium`** (exactement) ;
   - nom « Premium – sans publicité » ; prix **2,99 €** → Activer.
5. Play Console → **Paramètres → Test des licences** : ajoute ton adresse Gmail et celles des testeurs. Leurs achats sont des achats de test, jamais facturés.
6. Dans l'appli (mode testeur) : Profil → **Passer à Premium · 2,99 €**. Ensuite :
   - supprime et réinstalle l'appli ;
   - vérifie que Premium revient tout seul (aucune publicité) ;
   - essaie **Restaurer mes achats**.

## Étape 11 : vérifications sur ton iPhone (TestFlight)
Liste complète dans `AUDIT-FINAL.md`, partie « À tester sur un vrai téléphone ».

## Étape 12 : publication (seulement avec ton accord)
1. **Apple** : App Store Connect → ton app → version 1.0 → choisis la version TestFlight → remplis la fiche → **Ajouter pour vérification** → **Envoyer**. La vérification prend de 1 à 3 jours en général.
2. **Google** : après les 14 jours de test fermé, Play Console → **Demander l'accès à la production** (questionnaire sur le test) → puis Production → Créer une version (même `.aab`) → **Envoyer pour examen**.
3. Les publicités et Premium **restent en mode test** dans ces versions. Les passer en réel demande une **nouvelle version** (voir `MONETISATION.md`, « Passer en mode commercial »). Je ne le ferai qu'après ta validation écrite des droits.

## Étape 13 : suivre les chiffres
Voir `MONETISATION.md`, partie « Statistiques ».
