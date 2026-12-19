# Installer et tester GTA 6 Facile sur ton iPhone (sans Mac)

Procédure complète, du compte développeur à la publication : `PUBLIER-DEPUIS-IPHONE.md`.

Tout se fait depuis l'iPhone : Safari, l'appli **Apple Developer**, l'appli **TestFlight** et l'appli **GitHub**. La compilation et la signature sont faites par GitHub Actions (des Mac dans le cloud, gratuits pour un dépôt public).

## Ce qui est possible aujourd'hui, sans payer
- **Essayer l'appli dans le navigateur** avec Appetize (un iPhone virtuel dans Safari). La formule gratuite est limitée (environ 30 min par mois, sessions de 3 min, à vérifier sur appetize.io/pricing). Elle accepte l'appli « simulateur » que GitHub fabrique déjà.
  1. GitHub → Actions → **Application mobile** → dernière exécution réussie → Artifacts → **ios-simulateur** (un .zip qui contient `GTA6Facile-simulateur.zip`).
  2. Dans Fichiers, touche le .zip téléchargé pour l'ouvrir : il en sort `GTA6Facile-simulateur.zip`. Puis appetize.io → Upload → choisis ce fichier → ouvre le lien obtenu.
- **Installer la vraie appli sur ton iPhone n'est pas possible sans compte Apple Developer** quand on n'a pas de Mac : Apple n'autorise l'installation d'une appli non publiée que par TestFlight (compte payant) ou par Xcode (Mac).

## Procédure TestFlight (compte Apple Developer, 99 €/an) : la plus simple
Environ 30 minutes de manipulations, puis chaque nouvelle version arrive toute seule dans TestFlight.

### 1. Créer le compte (une fois)
1. App Store → installe l'appli **Apple Developer** → onglet Compte → **Inscription** (Enroll), en tant que particulier. Paiement de 99 € dans l'appli.
2. Attends l'e-mail de confirmation d'Apple (quelques heures à 2 jours).

### 2. Déclarer l'appli (une fois, dans Safari)
Astuce : dans Safari, bouton **aA** → **Demander le site pour ordinateur** si une page s'affiche mal.
1. https://developer.apple.com/account/resources/identifiers/list → **+** → App IDs → App → Description `GTA 6 Facile`, Bundle ID **explicite** `fr.gta6facile.app` → Continue → Register.
2. https://appstoreconnect.apple.com/apps → **+** → Nouvelle app → iOS, nom `Guide Facile : Carte & Astuces`, langue Français, Bundle ID `fr.gta6facile.app`, SKU `gta6facile`.
3. Note ton **Team ID** : https://developer.apple.com/account → Détails de l'abonnement (10 caractères, ex. `AB12CD34EF`).

### 3. Créer la clé d'envoi (une fois)
1. https://appstoreconnect.apple.com/access/integrations/api → **Generate API Key** (si demandé, demande d'abord l'accès à l'API) → nom `GitHub`, accès **Admin** (nécessaire pour que GitHub signe l'appli tout seul).
2. Note **Issuer ID** (en haut) et **Key ID**. Touche **Download API Key** : le fichier `AuthKey_XXXX.p8` arrive dans Fichiers → Téléchargements. **Il ne se télécharge qu'une fois.**
3. Dans l'appli **Fichiers** : appui long sur le fichier → Renommer → remplace `.p8` par `.txt` → ouvre-le → sélectionne tout → Copier.

### 4. Donner les secrets à GitHub (une fois)
Safari → https://github.com/y769d459yn-hub/gta6-ultimate-v2/settings/secrets/actions → **New repository secret**, quatre fois :

| Nom | Valeur |
|---|---|
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8` | tout le texte copié (de `-----BEGIN PRIVATE KEY-----` à `-----END PRIVATE KEY-----`) |
| `APPLE_TEAM_ID` | Team ID |

**Certificat de distribution (signature App Store, sans appareil enregistré)** : créé une seule fois par la première compilation TestFlight, puis réutilisé. Pour cette première fois seulement, ajoute le secret `GH_SECRETS_TOKEN` : github.com → photo de profil → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token ; Repository access : *Only select repositories* → `gta6-ultimate-v2` ; Permissions → Repository → **Secrets : Read and write** (rien d'autre) ; expiration 7 jours. Copie le jeton dans le secret `GH_SECRETS_TOKEN`. La compilation enregistre alors elle-même `DIST_CERT_P12_B64` et `DIST_CERT_PASSWORD` (clé privée générée sur la machine de compilation, jamais affichée). Ensuite, supprime `GH_SECRETS_TOKEN` et le jeton.

Puis supprime le fichier `.txt` de ton iPhone. Les secrets ne sont jamais visibles dans le dépôt public.

### 5. Recevoir l'appli
1. GitHub → Actions → **Application mobile** → **Run workflow** → branche `app-mobile`, tâche **testflight** (ou dis-moi « **envoie sur TestFlight** »). GitHub compile, signe et dépose l'appli (environ 30 minutes, plus 10 à 30 minutes de traitement par Apple).
2. App Store Connect → ton app → **TestFlight** → Test interne → ajoute-toi comme testeur (ton identifiant Apple). Pas de validation d'Apple pour le test interne.
3. Installe l'appli **TestFlight** depuis l'App Store → ouvre l'invitation reçue par e-mail → **Installer**.

## Ce qu'il faudra tester sur l'iPhone (liste dans AUDIT-FINAL.md, partie « À tester »)
Connexion Google, synchronisation des favoris entre le site et l'appli, carte au doigt (zoom, glisser), partage, liens `fr.gta6facile.app://…`, mode avion, mise à jour du contenu.

## Android (pour mémoire)
L'APK de test (`android-apk-test`) s'installe sur n'importe quel téléphone Android (autoriser « sources inconnues »). Pour Google Play : compte à 25 $, vérification avec un téléphone Android physique, puis test fermé de 12 testeurs pendant 14 jours.
