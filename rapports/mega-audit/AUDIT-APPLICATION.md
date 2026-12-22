# Audit de l’application (iOS et Android, code commun)
Moteur : Chromium uniquement (WebKit bloqué par le proxy, non contourné ; pas de simulateur iOS ; aucun appareil réel). Encoche simulée par variables CSS.

## Corrections du lot 2 (branche claude/app-refonte-mobile, commits 436d43ad et f8ece01a, non publiées, aucune compilation TestFlight)
- Fiches en écran large : garde sur `.md` et `.md .liste` dans `ui.js` (fiches arme, véhicule, mission, astuce ; identifiant inconnu et retour arrière).
- Paysage : marges sûres latérales dans `ui.css`, `appli.css` et `appli-carte.css`. Portrait inchangé (marges nulles).
- Banc `banc-paysage.cjs` : 31 écrans × 8 formats, 248 contrôles, 0 anomalie. Le témoin sans correction donne 121 anomalies.
- Non-régression :
  - audit visuel en portrait sur 4 formats : 0 ;
  - déplacements tardifs : 0 ;
  - parcours : 20/20 ;
  - caméra et carte : OK ;
  - npm test et app-verifier : 0 erreur.

## Compatibilité (lot 16)
- Formats contrôlés par les bancs :
  - portrait 320, 360, 375, 393, 412, 430 et 440 px ;
  - iPad 820×1180 et 1024×1366 ;
  - paysage 667×375, 844×390, 956×440 et 1366×1024.
- 320×568, 393×852 et 430×932 : aucune anomalie (`donnees/appli-l16-audit.log`).
- Non couvert : taille de texte agrandie (Dynamic Type n’a pas d’équivalent dans Chromium), Firefox (non installé), WebKit.

## Performance et stabilité (lot 17, local)
- 300 navigations (fiches, recherches, listes) en 53 s :
  - mémoire JS stable après nettoyage, de 2,8 Mo au départ à 4,7–4,9 Mo ;
  - temps de navigation de 95 à 138 ms, sans tendance à la hausse ;
  - 0 erreur JS.
- 40 ouvertures de la carte avec déplacement : 0 erreur. Limite : chaque ouverture recharge la page, une fuite entre pages ne serait donc pas mesurée.
- Taille hors ligne : 127,5 Mo embarqués ; paquet de mise à jour 48,8 Mo.

## Sauvegardes et synchronisation (lot 18, lecture seule ; migration NON appliquée)
- Sans la migration `espace_appli`, profil (pseudo, avatar, bannière), repères personnels, historique et « plus tard » restent sur l’appareil. Ils sont perdus en cas de réinstallation ou de changement d’appareil. La progression (table `espace`) est déjà synchronisée.
- Le SQL prévu est sain :
  - RLS par utilisateur, aucun accès anonyme ;
  - suppression en cascade avec le compte ;
  - limites de taille et de forme.
- Retour arrière : `drop table`, qui perd les données synchronisées entre-temps.
- Risques de la fusion prévue (anomalie A04) :
  - « dernier modifié l’emporte » par rubrique entière : des repères posés sur deux appareils peuvent se perdre ;
  - échec d’envoi silencieux ;
  - cast `::int` fragile sur l’avatar.
- Si la table est absente, l’appli attend 24 h avant de réessayer : après la migration, le premier envoi peut donc être retardé d’un jour.
- Procédure future proposée :
  1. corriger la fusion par élément ;
  2. tester avec le banc `essai-espace-appli.cjs` et deux contextes simulés ;
  3. appliquer le SQL avec l’accord du propriétaire ;
  4. vérifier une ligne de test, puis la supprimer.
- Mise à jour distante : les pages ne sont acceptées que si l’empreinte du code de l’appli égale celle du paquet publié par main. Tant que la branche appli n’est pas fusionnée, l’appli installée ne reçoit pas les pages (voir `rapports/appli/refonte/synchronisation.md`).

## Validation des tests (lot 23) : copie piégée de l’appli
| Défaut injecté | Détecté ? | Par |
|---|---|---|
| Texte « undefined » | oui | banc-audit-visuel |
| Images rognées (cadrage forcé) | oui (768 signalements) | banc-audit-visuel |
| Barre de navigation hors écran | oui, mais le banc plante au lieu de le signaler | banc-parcours |
| Dérive automatique de la carte | oui (4 KO) | banc-carte-camera, banc-parcours |
| Compteur faux (100 armes au lieu de 99) | **non** | — |
| Onglet « Guides » cassé (lien vers un écran inexistant) | **non** | — |
| Image manquante dans une liste | **non** | — |
| Photo d’un autre véhicule | **non** | — |

- Cause des anomalies passées inaperçues :
  - le banc ouvrait une arme inexistante (`#/a/pistolet`) ;
  - aucun banc ne couvrait la vue large ni l’encoche latérale ;
  - les bancs vérifient la mise en page, pas le sens (compteurs, cibles des liens, correspondance photo/fiche).
- Remarque : le premier piège de dérive était mal écrit et n’avait aucun effet ; il a été corrigé et revalidé.
