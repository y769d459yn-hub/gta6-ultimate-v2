# Audit final de l'appli GTA 6 Facile (03/12/2026)

Branche `app-mobile`. Légende :
- ✅ **testé** : un essai automatique ou réel a été fait, et son résultat est donné ;
- 🟡 **testé en simulation** : navigateur qui imite l'appli ;
- ⬜ **à tester** : sur un vrai téléphone ;
- ⛔ **bloquant** avant publication.

## 1. Résumé
| Sujet | État |
|---|---|
| Compilation Android (API 36) et iOS (Xcode 26) | ✅ voir § 9 |
| Pages, carte, fiches dans l'appli | ✅ émulateur Android, 0 erreur JavaScript |
| Mises à jour automatiques | ✅ pages, données et images sur l'émulateur Android (module natif) ; ⬜ sur iPhone (compile, à essayer) |
| Sécurité des mises à jour | ✅ injections de code, mauvaise empreinte, chemins interdits : tous refusés |
| Affichage sous la barre d'état (iPhone, Android 15) | ✅ corrigé dans la couche appli ; vérifié en simulation et sur l'émulateur |
| Place des mises à jour | ✅ Android : 95 Ko par version au lieu de 100 Mo ; iPhone : copie APFS sans place en plus |
| Connexion Google | 🟡 lien de connexion correct ; ⬜ aller-retour complet sur téléphone |
| Connexion Apple (iPhone) | ✅ code natif prêt, compile (Xcode 26), testé avec Supabase simulé ; ⬜ configuration du compte Apple (`CONNEXION-APPLE.md`) |
| Favoris et progression synchronisés | ✅ testés avec Supabase simulé : fusion, envoi, site ↔ appli, hors connexion (bug corrigé, voir § 3) ; ⬜ vrai compte |
| Notifications | non actives (Firebase + compte Apple) ; réglage masqué tant qu'inactif |
| Publicités AdMob | ✅ intégrées **en mode test** (annonces de démonstration de Google, testeurs seulement), consentement RGPD + ATT ; vraie bannière de test chargée sur l'émulateur ; ⬜ annonces natives des listes sur un vrai téléphone — `MONETISATION.md` |
| Premium 2,99 € (achat unique) | ✅ code StoreKit 2 / Play Billing, relu à chaque lancement, restauration ; testé en simulation (achat, annulation, réinstallation) ; ⬜ bac à sable Apple et testeurs Google (comptes nécessaires) |
| Statistiques | ✅ ouverture de l'appli comptée sans identifiant (1 fois par jour) ; téléchargements, revenus et achats lus dans les consoles d'Apple, de Google et d'AdMob |
| Images Rockstar | ✅ mode « illustrations originales » prêt (553 images remplacées en une action) — `ILLUSTRATIONS.md` |
| Batterie, fluidité | ✅ processeur au repos sur l'accueil ÷ 20 environ, mise en page de la liste des véhicules ÷ 2 (§ 10) |
| Se connecter avec Apple | prêt ; il ne reste que la configuration du compte Apple |
| ⛔ Droits Rockstar / marque GTA | risque de refus ou de retrait : voir § 8 |

## 2. Connexion Google
- ✅ Supabase : fournisseur Google **activé** (vérifié sur le serveur), Apple désactivé, e-mail activé avec confirmation.
- 🟡 Dans l'appli, le bouton Google ouvre le **navigateur du téléphone** (pas une WebView), avec le retour `fr.gta6facile.app://auth` et la protection PKCE. Google interdit la connexion dans une WebView ; ce choix la rend possible.
- ✅ Tu as ajouté `fr.gta6facile.app://auth` aux Redirect URLs de Supabase. Supabase ne contrôle cette adresse qu'au retour : seul un essai réel le confirmera.
- ⬜ **À tester** : connexion Google complète, retour dans l'appli, compte affiché.

## 3. Favoris synchronisés
- ✅ Même code que le site (`compte.js`) : favoris, astuces faites, missions et objets trouvés sont envoyés au compte. Fusion sans perte à la première connexion.
- ✅ Suppression du compte présente (exigée par Apple et Google).
- ✅ Essai avec un faux serveur Supabase (iPhone simulé) : fusion à la première connexion, envoi automatique d'un favori, d'une mission et d'un objet trouvé, favori du site retrouvé dans l'appli.
- ✅ **Bug trouvé et corrigé** : un favori ajouté **sans réseau** était écrasé par le compte à la réouverture. Il est maintenant gardé puis envoyé. La correction touche le site (`src/compte.js`), elle est donc sur la branche du site et attend ton accord pour `main`.
- ⬜ **À tester** : avec un vrai compte, sur le site puis dans l'appli.

## 4. Carte interactive
- ✅ Émulateur Android : la carte s'ouvre sans erreur, et les tuiles s'affichent.
- ✅ Simulation contre le site en ligne : la carte s'affiche avec les données mises à jour, 0 erreur.
- ⬜ **À tester** : fluidité au doigt (zoom à deux doigts, glisser), position des repères, partage d'un repère.

## 5. Mises à jour automatiques
**Problème découvert pendant l'audit** : Capacitor bloque l'affichage d'une page HTML lue depuis la mémoire du téléphone. La première méthode ne pouvait donc mettre à jour que les données.

**Solution en place (ta décision du 03/12/2026)** : le mécanisme officiel de Capacitor, avec un petit module natif à nous (`ContenuPlugin`, Android et iOS) :
1. l'appli lit le paquet du site (`/appli/contenu/manifeste.json`) ;
2. elle prépare un dossier de version : sur Android, seulement les fichiers changés, servis par-dessus le contenu livré ; sur iPhone, une copie APFS instantanée ;
3. elle n'y remplace que les fichiers changés : pages contrôlées (aucun code nouveau), données JSON lisibles, images vérifiées par empreinte ;
4. ce dossier est servi au prochain démarrage, ou au retour dans l'appli après 15 min d'absence ;
5. une version qui ne s'affiche pas sans erreur après 3 démarrages est abandonnée : retour à la précédente, ou au contenu livré ;
6. une nouvelle version de l'appli sur le store repart toujours de son propre contenu.

Essais :
- ✅ **Émulateur Android** : page modifiée affichée, code de l'appli actif, image téléchargée et vérifiée, retour au contenu livré, 0 erreur JavaScript.
- ✅ Refus vérifiés sur l'appareil : mauvaise empreinte, chemin hors du dossier (`../`), écriture d'un fichier de code (`assets/natif.js`).
- ✅ Chaîne complète contre gta6facile.fr sur l'émulateur : 3 fichiers (page, donnée, image) téléchargés, vérifiés et installés en 5 s, puis 4 pages (accueil, carte, fiche, à propos) servies depuis cette version : 0 erreur.
- ⬜ **iPhone** : le module compile (Xcode 26) ; l'essai réel se fera sur TestFlight.

Place utilisée : **Android** environ 95 Ko pour une version de 3 fichiers (seuls les fichiers changés sont stockés, le reste est lu dans l'appli) ; **iPhone** : copie APFS instantanée, sans place en plus.

Limite : une modification du **code** du site (scripts, design) n'arrive qu'avec une nouvelle version sur les stores. Dans ce cas, l'appli prend quand même les données et les images.

## 6. Notifications et AdMob
- Notifications : choix enregistrés dans Profil, **envoi non actif**. Il faudra un projet Firebase (gratuit) et une clé APNs (compte Apple). ⬜
- AdMob : **intégré en mode test** (03/12/2026) avec les identifiants de démonstration de Google. Détails, garde-fous et passage en mode commercial : `MONETISATION.md`.

## 7. Sécurité
- ✅ Aucune clé privée, aucun certificat ni mot de passe dans le dépôt. La clé Supabase présente est la clé publique, prévue pour être visible.
- ✅ Mises à jour : HTTPS vers gta6facile.fr seulement, types de fichiers limités (pages, `data/*.json`, images), taille et empreinte sha256 vérifiées. Aucune page n'est acceptée si elle ajoute un script, un événement, une iframe ou un lien `javascript:`. Le module natif refuse tout chemin hors du dossier de version et tout fichier de `assets/` (le code).
- ✅ Liens profonds : chemins vérifiés, les adresses douteuses sont ignorées.
- ✅ Corrigé pendant l'audit : la sauvegarde système Android est désactivée, pour que les jetons de session ne partent pas dans les sauvegardes.
- ✅ Aucune mesure d'audience ni publicité dans l'appli (GoatCounter s'y désactive de lui-même).
- ✅ `npm audit` : 0 faille dans ce qui part dans l'appli. Les 7 alertes concernent un outil de fabrication des icônes (sharp), qui n'est pas embarqué.
- À savoir : le paquet n'est pas signé. Sa sécurité repose sur HTTPS. Quelqu'un qui prendrait la main sur le site pourrait changer des textes et des images, mais pas ajouter de code.

## 8. Droits Rockstar Games / GTA
- ⛔ **254 images** de véhicules et de lieux sont des captures **Rockstar Games / Take-Two** (via GTA Wiki, GTABase…). Aucune autorisation. La mention « non officiel » ne suffit pas.
- ⛔ **3 images** viennent de gta6guide.fr : tu as choisi de les garder.
- ⚠️ **Nom** : sur les stores, `Guide Facile : Carte & Astuces` (sans marque, décidé le 03/12/2026). Le nom sous l'icône reste « GTA 6 Facile », sous réserve des droits ; il se change en une ligne s'il est refusé.
- ✅ **Repli prêt** : mode « illustrations originales » (`ILLUSTRATIONS.md`), qui retire toutes les images Rockstar de l'appli en une action.
- ✅ Sans problème : la carte et les repères (CC BY 4.0, déjà crédités), les polices (OFL), l'icône et le logo originaux, les modèles 3D faits par le site.
- Conseil : pour réduire le risque sans tout changer, mettre la mention « Guide non officiel » dans le sous-titre des stores, et ne pas utiliser de captures Rockstar dans les captures d'écran des fiches App Store et Play.

## 9. Conformité App Store / Google Play
| Exigence | État |
|---|---|
| Google Play : cible Android 16 (API 36) depuis le 31/08/2026 | ✅ corrigé pendant l'audit (Capacitor 8) |
| Apple : Xcode 26 / SDK iOS 26 depuis le 28/04/2026 | ✅ corrigé : compilation iOS sur macOS 26 |
| Apple : manifeste de confidentialité (PrivacyInfo) | ✅ ajouté : aucun pistage ; e-mail et identifiant pour le compte |
| Apple : déclaration de chiffrement | ✅ `ITSAppUsesNonExemptEncryption = NO` (HTTPS standard) |
| Apple 4.8 : « Se connecter avec Apple » si Google est proposé | ⛔ à activer (compte Apple, puis Supabase) |
| Apple 4.2 : pas un simple site emballé | ⚠️ risque moyen. Atouts : barre native, hors connexion, partage natif, liens profonds, 100 %. Ajouter les notifications avant l'envoi aide beaucoup |
| Suppression du compte dans l'appli | ✅ |
| Politique de confidentialité | ✅ page « Données personnelles » du site, à compléter (notifications) |
| Google Play : formulaire « Sécurité des données » | à remplir : e-mail + identifiant (compte, facultatif), aucune donnée partagée |
| Google Play : test fermé, 12 testeurs pendant 14 jours | à organiser (compte personnel) |
| Classification d'âge | à remplir : guide de jeu, aucun contenu violent montré, probablement 12+ |
| Taille | APK de test ≈ 69 Mo (limite Play : 200 Mo) ✅ |

## 10. Performances
- ✅ Démarrage à froid sur l'émulateur : ≈ 5 s (émulateur lent, version de test). ⬜ à mesurer sur iPhone, où on attend nettement moins.
- ✅ Barre d'état : l'en-tête, la carte et le menu descendent sous l'heure et la batterie (iPhone, Android 15 récents). Sur l'émulateur (WebView plus ancienne), Capacitor décale déjà la vue de 73 px.
- ✅ Contenu embarqué : 93 Mo. Images HD chargées à la demande, et hors connexion l'image normale reste affichée.
- ✅ Mises à jour : seuls les fichiers changés sont téléchargés. Au-delà de 5 Mo, en Wi-Fi seulement.
- ✅ Optimisations propres à l'appli (03/12/2026), mesurées dans un mobile simulé avec un processeur ralenti 4 fois :
  - animations décoratives sans fin limitées à deux tours ;
  - boucle de secours de ScrollTrigger ralentie (de 60 à 1 fois par seconde) ;
  - flous en temps réel remplacés par des fonds opaques ;
  - longues listes dessinées à la demande.
  - Résultats : processeur au repos sur l'accueil (après 15 s) **10,9 → 1,9 ms/s**, et 37 → 9,5 ms/s sur les premières secondes ; style et mise en page de la liste des véhicules **0,72 → 0,30 à 0,46 s** ; liste des véhicules au repos 9,8 → 5,4 ms/s ; fiche véhicule au repos 6,7 → 4,2 ms/s.
- ✅ Annonces chargées seulement sur les pages concernées : le module des annonces natives (69 Ko) n'est chargé que par les 3 pages de listes.
- ⬜ À tester : fluidité de la carte sur un vieil iPhone, connexion lente, consommation réelle (Réglages → Batterie).

## 11. Ce qui reste à tester sur ton iPhone (dès TestFlight)
1. Ouverture, barre du bas, retour, rotation.
2. Connexion Google, puis déconnexion, puis connexion par e-mail.
3. Favori ajouté sur le site → visible dans l'appli (et inversement).
4. Carte : zoom, glisser, repère, « trouvé », partage.
5. Mode avion : pages, carte et bandeau « Hors connexion ».
6. Lien `fr.gta6facile.app://vehicules/pegassi-infernus` collé dans Notes et touché.
7. Mise à jour : modifier un texte dans l'administration du site, attendre la publication, ouvrir l'appli, puis la fermer complètement et la rouvrir.
8. Profil → Mon 100 %.
9. Publicités (mode testeur : Profil → 5 touches sur « Version ») :
   - formulaire de consentement en français ;
   - demande ATT ;
   - bannière en bas et barre du bas au-dessus ;
   - annonces dans les listes de véhicules et de guides ;
   - rien sur la carte.
10. Premium (compte de test du bac à sable) : achat, publicités disparues ; puis suppression et réinstallation de l'appli, Premium revenu ; puis « Restaurer mes achats ».

## 12. Résultats des essais automatiques (CI GitHub)
- Site intact (titres, URL, robots.txt) : ✅
- Fabrication de l'appli et vérification du contenu : ✅
- iOS : compilation Xcode 26.3 et lancement dans le simulateur : ✅
- Android (émulateur API 35) : 8 pages, images, carte, 0 erreur JavaScript : ✅ ; mise à jour des pages, données et images ✅ (module natif, voir § 5).
- Android (émulateur) : vraie bannière de démonstration de Google chargée ✅ ; carte sans publicité ✅ ; Premium sans publicité ✅ ; module d'achat ✅ ; annonces natives : « Internal error » renvoyé par Google sur l'émulateur ⬜.
- iOS : compilation avec AdMob, StoreKit 2 et « Se connecter avec Apple » ✅.
- Simulation iPhone et Android des publicités, de Premium et des statistiques : **74/74** ✅.
