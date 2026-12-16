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
3. Taille : AAB intégré (armes + finalisation) 136 Mo avec `--images-1280` ; limite Google Play du module de base 200 Mo compressés (ancienne limite APK : 150 Mo). `app-verifier` refuse au-delà de 140 Mo pour éviter toute dérive.

## 5. Avant l'intégration définitive des photos
La copie de l'autorisation doit couvrir le site, les applications, la diffusion des fichiers et les captures promotionnelles des stores.
- Tant qu'elle n'est pas vérifiée, les fichiers images restent hors du dépôt public.
