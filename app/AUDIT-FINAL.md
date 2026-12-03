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
| Mises à jour automatiques | ✅ réelles (site en ligne → appli) ; ✅ sur l'émulateur Android ; ⬜ sur iPhone |
| Sécurité des mises à jour | ✅ 5 tentatives d'injection de code refusées |
| Connexion Google | 🟡 lien de connexion correct ; ⬜ aller-retour complet sur téléphone |
| Favoris synchronisés | ⬜ (demande un vrai compte) |
| Notifications | ⬜ préparées, non actives (Firebase + compte Apple) |
| AdMob | non intégré (volontaire) |
| ⛔ Se connecter avec Apple | obligatoire sur l'App Store puisque Google est proposé : à activer avec le compte Apple |
| ⛔ Droits Rockstar / marque GTA | risque de refus ou de retrait : voir § 8 |

## 2. Connexion Google
- ✅ Supabase : fournisseur Google **activé** (vérifié sur le serveur), Apple désactivé, e-mail activé avec confirmation.
- 🟡 Dans l'appli, le bouton Google ouvre le **navigateur du téléphone** (pas une WebView), avec le retour `fr.gta6facile.app://auth` et la protection PKCE. Google interdit la connexion dans une WebView ; ce choix la rend possible.
- ✅ Tu as ajouté `fr.gta6facile.app://auth` aux Redirect URLs de Supabase. Supabase ne contrôle cette adresse qu'au retour : seul un essai réel le confirmera.
- ⬜ **À tester** : connexion Google complète, retour dans l'appli, compte affiché.

## 3. Favoris synchronisés
- ✅ Même code que le site (`compte.js`) : favoris, astuces faites, missions et objets trouvés sont envoyés au compte. Fusion sans perte à la première connexion.
- ✅ Suppression du compte présente (exigée par Apple et Google).
- ⬜ **À tester** : ajouter un favori sur le site, le retrouver dans l'appli, et inversement.

## 4. Carte interactive
- ✅ Émulateur Android : la carte s'ouvre sans erreur, et les tuiles s'affichent.
- 🟡 Simulation : la carte fonctionne aussi quand sa page vient d'une mise à jour.
- ⬜ **À tester** : fluidité au doigt (zoom à deux doigts, glisser), position des repères, partage d'un repère.

## 5. Mises à jour automatiques
- ✅ **Réel** : une ancienne version a récupéré le vrai paquet de gta6facile.fr : 683 pages en 101 s, 0 erreur. La page à jour s'est affichée depuis la mémoire du téléphone.
- ✅ **Émulateur Android** : une page du site en ligne a été vérifiée, écrite dans la mémoire du téléphone et affichée. Une page piégée a été refusée.
- 🟡 Simulation complète :
  - page nouvelle et index de recherche à jour ;
  - retour automatique à la version précédente ;
  - abandon du contenu téléchargé quand une nouvelle version de l'appli arrive ;
  - si le code du site change, seules les données sont prises.
- ⬜ **À tester sur iPhone** : même essai (WKWebView).
- Limite : une modification du **code** du site (design, fonctions) n'arrive dans l'appli qu'avec une nouvelle version sur les stores.

## 6. Notifications et AdMob
- Notifications : choix enregistrés dans Profil, **envoi non actif**. Il faudra un projet Firebase (gratuit) et une clé APNs (compte Apple). ⬜
- AdMob : **non intégré**. Sans identifiant AdMob, l'appli Android se fermerait au démarrage. Le plan (bannière discrète, consentement RGPD, ATT sur iOS) est dans `DROITS-ET-STORES.md`.

## 7. Sécurité
- ✅ Aucune clé privée, aucun certificat ni mot de passe dans le dépôt. La clé Supabase présente est la clé publique, prévue pour être visible.
- ✅ Mises à jour : HTTPS, types de fichiers limités (pages, `data/*.json`, images), taille et empreinte sha256 vérifiées. Aucune page n'est acceptée si elle ajoute un script, un événement, une iframe ou un lien `javascript:`.
- ✅ Liens profonds : chemins vérifiés, les adresses douteuses sont ignorées.
- ✅ Corrigé pendant l'audit : la sauvegarde système Android est désactivée, pour que les jetons de session ne partent pas dans les sauvegardes.
- ✅ Aucune mesure d'audience ni publicité dans l'appli (GoatCounter s'y désactive de lui-même).
- ✅ `npm audit` : 0 faille dans ce qui part dans l'appli. Les 7 alertes concernent un outil de fabrication des icônes (sharp), qui n'est pas embarqué.
- À savoir : le paquet n'est pas signé. Sa sécurité repose sur HTTPS et le contrôle des pages. Quelqu'un qui prendrait la main sur le site pourrait changer le texte, mais pas ajouter de code.

## 8. Droits Rockstar Games / GTA
- ⛔ **254 images** de véhicules et de lieux sont des captures **Rockstar Games / Take-Two** (via GTA Wiki, GTABase…). Aucune autorisation. La mention « non officiel » ne suffit pas.
- ⛔ **3 images** viennent de gta6guide.fr : tu as choisi de les garder.
- ⛔ **Nom « GTA 6 Facile »** : « GTA » est une marque de Take-Two. Apple (règle 5.2) et Google (propriété intellectuelle, usurpation) peuvent refuser l'appli ou la retirer sur plainte. Tu as choisi de garder ce nom ; le repli prévu est « Guide Facile pour GTA 6 ».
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
- ✅ Démarrage à froid sur l'émulateur : ≈ 7 s (émulateur lent, version de test). ⬜ à mesurer sur iPhone, où on attend nettement moins.
- ✅ Contenu embarqué : 93 Mo. Images HD chargées à la demande, et hors connexion l'image normale reste affichée.
- ✅ Mises à jour : seuls les fichiers changés sont téléchargés. Au-delà de 5 Mo, en Wi-Fi seulement.
- ⬜ À tester : fluidité de la carte sur un vieil iPhone, connexion lente.

## 11. Ce qui reste à tester sur ton iPhone (dès TestFlight)
1. Ouverture, barre du bas, retour, rotation.
2. Connexion Google, puis déconnexion, puis connexion par e-mail.
3. Favori ajouté sur le site → visible dans l'appli (et inversement).
4. Carte : zoom, glisser, repère, « trouvé », partage.
5. Mode avion : pages, carte et bandeau « Hors connexion ».
6. Lien `fr.gta6facile.app://vehicules/pegassi-infernus` collé dans Notes et touché.
7. Mise à jour : modifier un texte dans l'administration du site, attendre la publication, rouvrir l'appli deux fois.
8. Profil → Mon 100 %, Notifications (choix enregistrés).
