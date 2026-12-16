# Essayer l'appli sur de vrais téléphones avant publication (version 1.0.0)

Les essais automatiques (émulateur Android, simulateur iPhone, navigateur) **ne remplacent pas** un essai sur un vrai téléphone. Ce guide sert à faire ces essais, puis à noter le résultat avec une preuve (capture ou courte vidéo).

## A. Android : installer l'APK de test (gratuit, sans compte Google Play)
Il faut un téléphone Android (Android 7 ou plus récent), le tien ou un téléphone prêté.
1. Sur le téléphone, ouvre GitHub dans Chrome (connecté à ton compte) : dépôt → **Actions** → **Application mobile** → dernière exécution réussie de la branche `claude/app-publication`.
2. En bas, section **Artifacts** : touche **android-apk-test**. Le zip se télécharge.
3. Ouvre le zip dans l'appli **Fichiers**, puis touche `app-debug.apk`.
4. Android demande d'autoriser l'installation depuis Chrome ou Fichiers : accepte **pour cette fois**.
5. Ouvre **GTA 6 Facile**. Après les essais, tu pourras désinstaller l'appli et retirer l'autorisation.

## B. iPhone : TestFlight (nécessite le compte Apple Developer, 99 $/an)
Sans compte Apple Developer, il n'existe aucun moyen d'installer l'appli sur un iPhone. Le simulateur Appetize se lance dans Safari, mais ce n'est **pas** un vrai iPhone.
1. Une fois le compte et les secrets en place (`PUBLIER-DEPUIS-IPHONE.md`), lance le workflow avec la tâche **testflight**. Je peux le faire sur ta demande.
2. Après 10 à 30 minutes, App Store Connect → ton appli → **TestFlight** → **Testeurs internes** : ajoute ton adresse Apple.
3. Sur l'iPhone, installe l'appli **TestFlight** (App Store), ouvre l'invitation reçue par e-mail → **Installer**.

## C. Liste d'essais (à faire sur chaque téléphone)
Note pour chaque ligne : ✅ / ❌, le modèle du téléphone et la version du système, et une capture ou une vidéo.

| # | Essai | Comment | Résultat attendu |
|---|---|---|---|
| 1 | Premier lancement **sans réseau** | mode avion **avant** la première ouverture | l'accueil, la carte et les fiches s'affichent |
| 2 | Carte | zoomer, déplacer, toucher un repère, filtre « Véhicules », recherche « Penumbra » | repères visibles, fiche du repère, aucun blocage |
| 3 | Garage virtuel | Mon garage → Ajouter → un véhicule ; quitter et rouvrir l'appli | le véhicule est toujours là |
| 4 | Favoris | cœur sur une fiche, puis onglet Favoris ; rouvrir l'appli | favori conservé |
| 5 | Images HD | avec réseau : fiche véhicule → agrandir la photo | image nette ; sans réseau, l'image embarquée reste affichée |
| 6 | Connexion e-mail | Profil → se connecter avec une adresse de test | connecté |
| 7 | Connexion Google | Profil → Google | retour dans l'appli, connecté |
| 8 | Connexion Apple (iPhone) | Profil → Se connecter avec Apple | connecté (option « masquer mon e-mail » comprise) |
| 9 | Synchronisation | ajouter un favori sur gta6facile.fr avec le même compte, puis rouvrir l'appli | le favori apparaît dans l'appli, et inversement |
| 10 | Suppression du compte | Profil → Mon espace → Supprimer mon compte (compte de test) | compte supprimé, déconnexion ; sur iPhone, l'accès « Se connecter avec Apple » est révoqué (Réglages → ton nom → Connexion et sécurité → Se connecter avec Apple) |
| 11 | Mise à jour à distance | après une modification publiée sur le site (avec ton accord), rouvrir l'appli avec réseau | le nouveau contenu apparaît, sans nouvelle installation |
| 12 | Aucune publicité ni achat | parcourir Missions, Véhicules, Profil | aucune bannière, aucun bouton Premium, aucun « mode testeur » |
| 13 | Performance | démarrage à froid (appli fermée) ; 10 minutes d'utilisation | démarrage en moins de 3 s environ ; pas de chauffe ni de ralentissement notable |
| 14 | Rotation et tailles | tourner l'écran ; sur iPad si disponible | affichage lisible, rien de coupé |
| 15 | Liens externes | Instagram / Facebook / un lien du site | ouverture dans le navigateur, retour possible dans l'appli |

Envoie-moi ensuite le tableau rempli et les captures : je mettrai à jour le rapport de publication. Une ligne sans preuve reste « à tester ».
