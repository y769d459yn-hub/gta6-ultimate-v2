# Appli GTA6Facile : droits, stores, notifications et publicité

État au 03/12/2026. Ce document fait l'inventaire des contenus tiers et des risques. Ce n'est pas un avis juridique : pour un usage commercial (publicité, abonnement), une consultation d'un juriste en propriété intellectuelle reste recommandée.

## 1. Inventaire des contenus tiers
| Contenu | Volume | Origine indiquée dans le dépôt | Droits | Risque |
|---|---|---|---|---|
| Fond de carte | tuiles, vignettes | « Yanis v18 — GTA VI Community Map », GTADB | **CC BY 4.0** : usage commercial permis avec crédit et mention des modifications (déjà affichés sur la carte et dans « À propos ») | faible |
| Lieux de la carte | 3 632 repères | GTADB (CC BY 4.0) et Open GTA 6 Map (CC BY 4.0) | crédit déjà affiché | faible |
| Textes rédigés à partir de GTA Wiki | fiches véhicules, trophées | GTA Wiki | les textes du wiki sont sous licence libre avec attribution ; nos textes sont réécrits en français et la source est citée | faible |
| Polices | Anton, Inter, Inter Tight, JetBrains Mono | Google Fonts | SIL Open Font License : usage libre, y compris dans une appli | aucun |
| Modèles 3D des véhicules | fiches véhicules | fabriqués par le site (`data/modeles3d.json`) | à nous ; ils imitent toutefois des véhicules du jeu | faible |
| Icône, écran de démarrage, logo « soleil néon » | `app/assets/` | création originale, sans logo Rockstar | à nous | aucun |
| **Images de véhicules** | 254 images du catalogue | captures **Rockstar Games**, récupérées via GTA Wiki (124), GTABase (114), Tracker.gg (3), site officiel (12)… | **droits de Rockstar / Take-Two.** Les sites relais n'ont pas le droit d'en accorder l'usage. La mention « non officiel » ne vaut pas autorisation. | **élevé** |
| **Photos de lieux et photos HD** | 30 + 6 | Rockstar Games (site officiel), via GTA Wiki ; 1 capture via PC Gamer | mêmes droits Rockstar / Take-Two ; PC Gamer : droits de la capture à vérifier | **élevé** |
| **3 images créditées « gta6guide.fr »** | `grotti-bestia-gts`, `western-cliffhanger`, `vysser-neo` | site concurrent | aucun droit connu | **à retirer ou remplacer avant toute publication** |
| Noms « GTA », « Grand Theft Auto », « Vice City », « Leonida » | nom de l'appli, textes | marques de Take-Two Interactive | l'usage descriptif dans les textes est courant ; l'usage **dans le nom et l'icône d'une appli** est le point le plus souvent refusé par les stores | **élevé** |

## 2. Ce que disent les stores (à relire au moment de publier)
- **Apple App Store, règle 5.2 (propriété intellectuelle)** : une appli ne doit pas utiliser de contenus ou de marques protégés sans autorisation. Le titulaire peut faire retirer l'appli.
- **Google Play, règles « Propriété intellectuelle » et « Usurpation d'identité »** : même principe, avec un risque de suspension du compte en cas de récidive.
- Un guide de jeu non officiel est souvent accepté **si** son nom et son icône ne laissent pas croire à une appli officielle, et si les images de l'éditeur sont limitées.

## 3. Recommandations, par ordre de priorité
1. **Décision du 03/12/2026 : les 3 images créditées `gta6guide.fr` sont conservées.** Risque accepté par le propriétaire ; à remplacer si un refus de store ou une réclamation le demande.
2. **Décision du 03/12/2026 : nom de l'appli « GTA 6 Facile »** (affiché sous l'icône, Android et iOS). Risque accepté par le propriétaire : si un store refuse le nom, solution de repli prévue, « Guide Facile pour GTA 6 ».
3. **Images Rockstar** : deux voies possibles.
   - Prudente : n'embarquer dans l'appli que les images sous licence libre et nos modèles 3D, et afficher les captures Rockstar **depuis le site, à la demande** (comme les images HD aujourd'hui). Le risque diminue mais ne disparaît pas.
   - Complète : demander une autorisation écrite à Rockstar / Take-Two. Elle est rarement accordée aux guides, mais c'est la seule voie sûre.
4. Garder partout : « Appli indépendante, non affiliée à Rockstar Games ni Take-Two » (utile, mais **pas suffisant** à lui seul).
5. Informations GTA 6 : continuer à distinguer **confirmé** / **à vérifier** (champ `statut` déjà affiché sur la carte et les fiches).

## 4. Notifications (préparées, pas actives)
- Dans l'appli : **Profil → Notifications**. Trois choix (actualités confirmées, véhicules, guides), tous sur « Non » par défaut et enregistrés sur le téléphone seulement.
- Pour les activer plus tard, sans service payant :
  1. créer un projet **Firebase** (gratuit) et y ajouter l'appli Android `fr.gta6facile.app` ; le fichier `google-services.json` ira dans un **secret GitHub**, jamais dans le dépôt ;
  2. avec le compte Apple payant : créer une clé **APNs** et l'ajouter au projet Firebase ;
  3. ajouter le module `@capacitor/push-notifications` ou `@capacitor-firebase/messaging` (abonnement par sujet) et passer `PUSH_ACTIF = true` dans `app/natif.js` ;
  4. envoi : depuis la console Firebase (gratuite) ou par une GitHub Action à chaque nouvel article.
- RGPD :
  - le jeton de notification est une donnée personnelle ;
  - il est supprimé quand on coupe les notifications ou qu'on supprime son compte ;
  - le traitement est à ajouter à la page « Données personnelles » au moment de l'activation.

## 5. Publicité AdMob (plus tard, non intégrée)
- **Rien n'est intégré maintenant** : le module AdMob exige un identifiant d'appli, sans lequel l'appli Android se ferme au démarrage.
- Règles prévues :
  - une seule bannière discrète en bas de certaines pages, au-dessus de la barre du bas ;
  - **jamais** de publicité plein écran, ni sur la carte, ni pendant la recherche ;
  - aucune publicité dans le Profil.
- RGPD : formulaire de consentement **Google UMP** (gratuit) au premier lancement, et publicités non personnalisées si l'utilisateur refuse.
- iOS : demande de suivi **App Tracking Transparency** obligatoire.
- Les images Rockstar (point 3) pèsent plus lourd dès qu'il y a des revenus : à régler **avant** d'activer la publicité.
