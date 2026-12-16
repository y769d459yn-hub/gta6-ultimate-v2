# Finalisation 1.0.0 : ce qui reste avant les stores

Version 1.0.0 : **gratuite, sans publicité, sans achat ni Premium**.
- Le paquet n'embarque que `sans-commerce.js`.
- `commerce.js` et AdMob restent dans le dépôt sans être livrés ; voir aussi la branche `claude/sauvegarde-monetisation-12-12`.

Rien n'est publié, payé ou envoyé aux stores sans l'accord du propriétaire. La CI se lance toujours avec `tache = aucune`.

## 1. Essais sur vrais appareils (les simulateurs ne comptent pas)
| Étape | Coût | Détail |
|---|---|---|
| Android : APK de test de la CI | gratuit | `ESSAIS-SUR-TELEPHONE.md` § A |
| iPhone : TestFlight | compte Apple Developer, 99 €/an | `PUBLIER-DEPUIS-IPHONE.md` étapes 1 à 3 |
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
Suivre `PUBLIER-DEPUIS-IPHONE.md` étapes 2 à 4.
- La CI « TestFlight (sur demande) » ne se lance qu'avec `tache = testflight`, et seulement sur accord.

## 4. Google Play
Suivre `PUBLIER-DEPUIS-IPHONE.md` étapes 5 et 6 : compte à 25 $, une seule fois.
- Le paquet construit avec `--images-1280` pèse 128 Mo, sous la limite de 150 Mo.

## 5. Avant l'intégration définitive des photos
La copie de l'autorisation doit couvrir le site, les applications, la diffusion des fichiers et les captures promotionnelles des stores.
- Tant qu'elle n'est pas vérifiée, les fichiers images restent hors du dépôt public.
