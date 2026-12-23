# Finalisation 1.0.0 : ce qui reste avant les stores

Version 1.0.0 : **gratuite, sans publicité, sans achat ni Premium**.
- Le paquet n'embarque que `sans-commerce.js`.
- `commerce.js` et AdMob restent dans le dépôt sans être livrés ; voir aussi la branche `claude/sauvegarde-monetisation-12-12`.

Rien n'est publié, payé ou envoyé aux stores sans l'accord du propriétaire. La CI se lance toujours avec `tache = aucune`.

## 1. Essais sur vrais appareils (les simulateurs ne comptent pas)
| Étape | Coût | Détail |
|---|---|---|
| Android : APK de test de la CI | gratuit | `ESSAIS-SUR-TELEPHONE.md` § A |
| iPhone : TestFlight (test interne) | compte Apple déjà payé | `PUBLIER-DEPUIS-IPHONE.md` étapes 1 à 3 |
| Android : test fermé Play | compte Google déjà payé | § 4 ci-dessous |
| Liste d'essais | — | `ESSAIS-SUR-TELEPHONE.md` § C, à compléter avec les points ci-dessous |

Points ajoutés par la refonte (à cocher sur chaque appareil) :
- [ ] Photos véhicules et armes : affichage, crédit « Photo : GTABase (via GTA Life) », hors ligne
- [ ] Armes : « Je l'ai » et favori ❤ synchronisés avec le site (même compte)
- [ ] Carte hors ligne : boutons « Voir sur la carte » des armes et des véhicules
- [ ] iPad 13" portrait et paysage : liste et fiche côte à côte
- [ ] Mise à jour des contenus sans réinstaller (`PROTOCOLE-TESTS-MISES-A-JOUR.md`)

## 2. Se connecter avec Apple (obligatoire avant la soumission iOS)
Suivre `CONNEXION-APPLE.md` étapes 1 à 5.
- Aucune clé ni aucun secret ne va dans le dépôt : uniquement dans les secrets GitHub ou le tableau de bord Supabase, par le propriétaire.
- La modification de Supabase demande l'accord du propriétaire.

## 3. TestFlight puis App Store
Suivre `PUBLIER-DEPUIS-IPHONE.md` étapes 2 à 4 (l'étape 1, achat du compte, est faite).
1. App Store Connect : créer l'app `fr.gta6facile.app`, prix « Gratuit », aucun achat intégré.
2. Secrets de signature dans GitHub (par le propriétaire), puis CI `tache = testflight` sur accord.
3. Test interne TestFlight (jusqu'à 100 testeurs du compte, sans revue Apple) : dérouler le § 1 sur iPhone et iPad.
4. Confidentialité de l'app : « Données non collectées à des fins de suivi », pas de publicité.
- La CI « TestFlight (sur demande) » ne se lance qu'avec `tache = testflight`, et seulement sur accord.

## 4. Google Play
Suivre `PUBLIER-DEPUIS-IPHONE.md` étapes 5 et 6 (compte déjà payé).
1. Play Console : créer l'app, « Gratuite », sans annonces, questionnaire de classification et sécurité des données.
2. Envoyer l'AAB de la CI en **test fermé** sur accord. Un compte personnel récent doit tenir un test fermé avec au moins 12 testeurs pendant 14 jours avant de demander la production : prévoir la liste des testeurs (adresses Google).
3. Taille mesurée par la CI le 17/12 (soir) : AAB 89,3 Mo ; téléchargement initial Google Play 88,1 Mo (bundletool `get-size total`) ; contenu brut 128,0 Mo. Avant : appli 127,2 Mo au 17/12 (`--images-1280`, miniatures 720 px, WebP q78) ; avant : 136 Mo ; limite Google Play du module de base 200 Mo compressés (ancienne limite APK : 150 Mo). `app-verifier` refuse au-delà de 140 Mo pour éviter toute dérive.

## 5. Avant l'intégration définitive des photos
La copie de l'autorisation doit couvrir le site, les applications, la diffusion des fichiers et les captures promotionnelles des stores.
- Tant qu'elle n'est pas vérifiée, les fichiers images restent hors du dépôt public.

## 6. Prêt pour TestFlight et Google Play (état au 17/12, rien n'est soumis)
Fait :
- Compilations iOS (sans signature, simulateur) et Android (APK de test) vertes dans la CI.
- Contenu de l'appli contrôlé à chaque compilation. Essais émulés (iPhone 15, Pixel 7) : favoris, garage, carte hors ligne, images.

Reste, dans l'ordre, chaque étape sur accord du propriétaire :
1. Apple : validation d'identité en cours. Ensuite, étape 2 de `PUBLIER-DEPUIS-IPHONE.md` (créer l'app `fr.gta6facile.app` dans App Store Connect).
2. Secrets GitHub de signature, saisis par le propriétaire uniquement : `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, clé `ASC_KEY_P…`. Pour Android : `ANDROID_KEYSTORE_B…`, `ANDROID_KEYSTORE_PASSWORD`.
3. TestFlight : CI `tache = testflight`, test interne, puis essais du § 1 sur un vrai iPhone et un vrai iPad.
4. Google Play : création de l'app, puis AAB de la CI (`tache = play`) en test fermé (12 testeurs pendant 14 jours).
5. Décisions encore ouvertes : nom sur les stores (§ 3 de `DROITS-ET-STORES.md`) et droits des images Rockstar (demande envoyée à Take-Two le 17/12, réponse attendue ; relance préparée le 04/01/2027).

## 7. Performances des véhicules (chantier clos provisoirement le 17/12)
- Site et appli identiques : 184 véhicules avec statistiques, dont 158 avec la solidité ; contrôle valeur par valeur entre les fiches en ligne et `ui-donnees.json` : 0 écart.
- L'appli n'a plus de repli de statistiques propre (NiaDB/GTABase) : elle reprend uniquement les données recoupées du site (`data/vehicules-stats-jeu.json`).
- Restent en interne (`rapports/vehicules/stats-a-confirmer-17-12.json`) : 26 véhicules GTA 6 Life seul, 18 contradictions entre sources, 8 pistes au nom différent, 151 fiches sans source.

## 8. Performances des armes (17/12)
- Carte « Performances » (chargeur, Dégâts, Précision, Maniabilité, Portée, note globale) sur les fiches armes et chaque variante, même source que le site : `data/armes-perf.json`.
- Lot 2 (17/12 nuit) : 166 armes et variantes sur 231 avec barres (71,9 %), 166 avec chargeur, note globale sur les 166 ; 8 contradictions GTABase/Dexerto masquées (conservées en interne). Véhicules : 187 fiches avec performances. Site = appli : 0 écart (231 armes, 187 véhicules).

## 9. Candidate RC2 (17/12 nuit)
- Branche `claude/app-candidate-1.0.0-rc2` = état d'app-finalisation après synchronisation avec main (#280 à #284) et CI verte. Remplace la RC1 (86255e9) pour les essais.
- Contenu ajouté depuis la RC1 : cartes Performances des véhicules (187, dont solidité) et des armes (166 avec barres, 166 chargeurs), design identique au site ; paquet 127,7 Mo (--images-1280).
- Mise à jour 17/12 (audit #284) : 198 véhicules avec performances (solidité 172) ; site = appli : 0 écart (231 armes, 198 véhicules) ; CI 50152469299 verte (Contenu, Site non modifié, Android, iOS).
- Mise à jour 18/12 (confidentialité, #285) : manifeste iOS à 5 données (dont Interaction avec le produit, non liée, Analyses), présence et contenu vérifiés dans App.app par la CI ; réponses Apple et Google Play définitives dans `store/FICHE-STORES.md` § 6 ; CI 50223589181 verte (Contenu, Site non modifié, Android, iOS).
- Mise à jour 18/12 (statistiques facultatives) : GoatCounter désactivé par défaut, interrupteur « Statistiques anonymes » dans Profil > Préférences ; politique affichée dans l'appli corrigée ; manifeste iOS à 6 données (Interaction avec le produit liée : Fonctionnalité + Analyses ; Localisation approximative non liée : Analyses). Page publique du site mise à jour (#286).
- Mise à jour 18/12 (sans localisation) : pays et région désactivés dans GoatCounter ; localisation approximative retirée du manifeste (5 données) et des questionnaires ; mentions légales #287.
- Mise à jour 18/12 (compteur dédié) : statistiques de l'appli vers gta6facile-appli.goatcounter.com uniquement ; mesure du site neutralisée dans l'appli (assets/mesure.js = app/mesure-appli.js) ; aucun appel au compteur du site, vérifié aussi avec la page de mise à jour distante en ligne.
- Audit final 18/12 : permissions (Android INTERNET seule ; iOS aucune), chiffrement exempté, sauvegarde Android désactivée, suppression de compte (appli, site, e-mail ; révocation Apple), Sign in with Apple présent, manifeste 5 données ; kit stores corrigé (description, publicité, note de vérification) ; essai Android hors connexion (mode avion) et contrôle « aucun appel au compteur du site » ajoutés à la CI. Restent : décisions nom et images (Take-Two), configuration Apple/Supabase, compte de démonstration, testeurs Google.
- Aucun envoi TestFlight ni Google Play : compilation de test seulement (app.yml, tache=aucune). Publicités et Premium désactivés.
- Essais sur appareils physiques : même protocole que la RC1 (rapports/appli/candidate-rc1-essais-appareils.md) ; points à regarder en plus : cartes Performances (fiche arme, variantes, fiche véhicule) sur iPhone, Android et iPad.
