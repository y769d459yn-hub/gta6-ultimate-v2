# Appli GTA6Facile : droits, stores, notifications et publicité

État au 03/12/2026 (mis à jour après l'étude des règles). Ce document fait l'inventaire des contenus tiers et des risques. Ce n'est pas un avis juridique : pour un usage commercial (publicité, abonnement), une consultation d'un juriste en propriété intellectuelle reste recommandée.

## 1. Inventaire des contenus tiers
| Contenu | Volume | Origine indiquée dans le dépôt | Droits | Risque |
|---|---|---|---|---|
| Fond de carte | tuiles, vignettes | « Yanis v18 — GTA VI Community Map », GTADB | **CC BY 4.0** : usage commercial permis avec crédit et mention des modifications (déjà affichés sur la carte et dans « À propos ») | faible |
| Lieux de la carte | 3 632 repères | GTADB (CC BY 4.0) et Open GTA 6 Map (CC BY 4.0) | crédit déjà affiché | faible |
| Textes rédigés à partir de GTA Wiki | fiches véhicules, trophées | GTA Wiki | les textes du wiki sont sous licence libre avec attribution ; nos textes sont réécrits en français et la source est citée | faible |
| Polices | Anton, Inter, Inter Tight, JetBrains Mono | Google Fonts | SIL Open Font License : usage libre, y compris dans une appli | aucun |
| Modèles 3D des véhicules | fiches véhicules | fabriqués par le site (`data/modeles3d.json`) | à nous ; ils imitent toutefois des véhicules du jeu | faible |
| Icône, écran de démarrage, bannière Google Play : logo « GF » (depuis le 19/12/2026, fourni par le propriétaire) | `app/assets/`, `app/store/` | création originale, sans logo Rockstar | à nous | aucun |
| **Images de véhicules** | 254 images du catalogue | captures **Rockstar Games**, récupérées via GTA Wiki (124), GTABase (114), Tracker.gg (3), site officiel (12)… | **droits de Rockstar / Take-Two.** Les sites relais n'ont pas le droit d'en accorder l'usage. La mention « non officiel » ne vaut pas autorisation. | **élevé** |
| **Photos de lieux et photos HD** | 30 + 6 | Rockstar Games (site officiel), via GTA Wiki ; 1 capture via PC Gamer | mêmes droits Rockstar / Take-Two ; PC Gamer : droits de la capture à vérifier | **élevé** |
| **3 images créditées « gta6guide.fr »** | `grotti-bestia-gts`, `western-cliffhanger`, `vysser-neo` | site concurrent | aucun droit connu | **à retirer ou remplacer avant toute publication** |
| Noms « GTA », « Grand Theft Auto », « Vice City », « Leonida » | nom de l'appli, textes | marques de Take-Two Interactive | l'usage descriptif dans les textes est courant ; l'usage **dans le nom et l'icône d'une appli** est le point le plus souvent refusé par les stores | **élevé** |

## 2. Ce que disent Rockstar et les stores (étude du 03/12/2026)
**Rockstar / Take-Two :**
- La « Policy on posting copyrighted Rockstar Games material » (support.rockstargames.com) vise un usage **occasionnel et non commercial** par des fans.
- Elle ne couvre pas les livres, magazines ou la **publication numérique**. Une appli sur un store en relève, même gratuite.
- Aucune règle publique n'autorise l'usage du nom « GTA » dans le nom d'un produit. Take-Two défend activement ses marques (oppositions à l'USPTO, procès contre la BBC en 2015 pour un titre).
- La seule voie sûre est une autorisation écrite. Contact indiqué par Rockstar : `copyright@take2games.com`.

**Apple (règles de l'App Store) :**
- **4.1 (c)** : pas le nom ou la marque du produit d'un autre éditeur dans le nom ou l'icône de l'appli sans son accord.
- **2.3.7** : pas de marques dans les métadonnées (nom, mots-clés) pour attirer des recherches.
- **2.3.9** : il faut avoir les droits sur tout ce qui apparaît dans l'icône, les captures et les vidéos.
- **5.2.1** : pas de contenu protégé de tiers sans autorisation.
- Cas connu : une appli de codes GTA 5 a été refusée au titre de la règle **4.2.2** (contenu trop « catalogue », proche d'un site).

**Google Play :**
- Pas de marque d'autrui créant une confusion sur l'auteur.
- Pas de suggestion de lien avec l'éditeur.
- La forme « … pour [jeu] » et la mention « non officiel » sont la pratique la plus tolérée.

**Conclusion :**
- **Refus possible** sur le nom « GTA 6 Facile » : probable chez Apple, possible chez Google.
- **Retrait sur plainte** : possible à tout moment pour les 254 images Rockstar. Le risque augmente avec la publicité.
- Les captures et l'icône des fiches ne contiennent rien de Rockstar (déjà fait dans `app/store/`).

## 3. Recommandations, par ordre de priorité
1. **Décision du 03/12/2026 : les 3 images créditées `gta6guide.fr` sont conservées.** Risque accepté par le propriétaire ; à remplacer si un refus de store ou une réclamation le demande.
2. **Décision du 03/12/2026 : nom de l'appli « GTA 6 Facile »** (affiché sous l'icône, Android et iOS). Risque accepté par le propriétaire.
   - Conseil après l'étude : sur les stores, utiliser **« Guide Facile pour GTA 6 »** (risque moyen) ou **« Guide Facile : carte & soluces »** (risque faible). Le nom sous l'icône peut rester « GTA 6 Facile ».
   - Les trois choix sont détaillés dans `store/FICHE-STORES.md`.
3. **Images Rockstar** : deux voies possibles.
   - Prudente : n'embarquer dans l'appli que les images sous licence libre et nos modèles 3D, et afficher les captures Rockstar **depuis le site, à la demande** (comme les images HD aujourd'hui). Le risque diminue mais ne disparaît pas.
   - Complète : demander une autorisation écrite à Rockstar / Take-Two. Elle est rarement accordée aux guides, mais c'est la seule voie sûre.
4. Garder partout : « Appli indépendante, non affiliée à Rockstar Games ni Take-Two » (utile, mais **pas suffisant** à lui seul).
5. Informations GTA 6 : continuer à distinguer **confirmé** / **à vérifier** (champ `statut` déjà affiché sur la carte et les fiches).

## 4. Notifications (préparées, pas actives)
- Le réglage **Profil → Notifications** existe dans le code, mais il est **masqué** tant que l'envoi ne fonctionne pas (`PUSH_ACTIF = false`). Apple refuse les fonctions visibles mais inactives (règle 2.1).
- Aucun module de notification n'est embarqué aujourd'hui : rien à déclarer aux stores.
- Pour les activer plus tard, sans service payant :
  1. créer un projet **Firebase** (gratuit) et y ajouter l'appli Android `fr.gta6facile.app` ; le fichier `google-services.json` ira dans un **secret GitHub**, jamais dans le dépôt ;
  2. avec le compte Apple payant : créer une clé **APNs** et l'ajouter au projet Firebase ;
  3. ajouter le module `@capacitor/push-notifications` ou `@capacitor-firebase/messaging` (abonnement par sujet) et passer `PUSH_ACTIF = true` dans `app/natif.js` ;
  4. envoi : depuis la console Firebase (gratuite) ou par une GitHub Action à chaque nouvel article.
- RGPD :
  - le jeton de notification est une donnée personnelle ;
  - il est supprimé quand on coupe les notifications ou qu'on supprime son compte ;
  - le traitement est à ajouter à la page « Données personnelles » au moment de l'activation.

## 5. Publicité AdMob et Premium (intégrés en mode test le 03/12/2026)
- Intégrés avec les **identifiants de démonstration de Google** uniquement, visibles seulement en mode testeur. Achats Premium (2,99 €) seulement dans le bac à sable d'Apple ou par les testeurs de Google.
- Règles appliquées :
  - bannière adaptative en bas ;
  - annonces natives discrètes entre les rubriques des listes ;
  - **jamais** de plein écran, ni sur la carte, la recherche, le Profil, les favoris ou l'accueil.
- Consentement : formulaire Google UMP (RGPD) puis ATT sur iPhone, avant toute annonce.
- Détails, garde-fous et passage en réel : `MONETISATION.md`.
- **Condition du mode commercial** : accord écrit de Rockstar/Take-Two, **ou** appli passée en illustrations originales (`ILLUSTRATIONS.md`). Le nom sur les stores ne contient déjà plus « GTA ».
