# Carte de l'appli : relance et zoom (essais iPhone 1.0.2 build 141, 29/12/2026)

Branche `claude/carte-relance-zoom`. Le site, les données, les coordonnées, Supabase et le SEO ne changent pas :
seules les copies embarquées dans l'appli (`app/ui/appli-carte.js`, copie d'`atlas.js` modifiée par `scripts/app-bundle.mjs`) sont touchées.

## 1. Carte rétablie à chaque lancement
- Cause : la dernière position (zoom, centre) était enregistrée dans le stockage permanent de l'appareil (`localStorage`, clé `gf:carte-cam2`) et rejouée à chaque ouverture, y compris après fermeture de l'appli.
- Correction : la position n'est plus gardée que dans le stockage de session, vidé à chaque lancement. L'ancienne clé est effacée.
  - Chaque lancement affiche Leonida entière, centrée, avec le zoom initial adapté à l'écran.
  - Pendant la session (fiche ouverte puis retour, connexion, passage en arrière-plan), la carte revient à la position exacte. Avant, un recadrage la décalait en paysage et sur iPad, de 68 à 125 px.
  - Les liens directs vers un repère restent prioritaires.
  - Filtres, favoris, repères trouvés et progression restent sur l'appareil.

## 2. Repères pendant le zoom
Causes constatées :
- Pendant un geste (pincement, animation des boutons ou du double appui, inertie), la couche des repères n'était que déplacée. Les regroupements n'étaient recalculés qu'au lâcher complet.
- Pincements successifs avec un doigt resté posé : aucun recalcul avant le lâcher de tous les doigts.
- Geste interrompu par le système sans « pointerup » (appel, centre de contrôle, arrière-plan) : un doigt fantôme restait enregistré. La carte se croyait touchée et ne recalculait plus les regroupements, jusqu'à fausser le pincement suivant.

Corrections :
- Recalcul pendant le geste dès que le zoom a varié de 20 %, à une cadence adaptée au coût mesuré sur l'appareil (au plus 1/6 du temps). Pas de recalcul pendant un simple glissement : le déplacement d'un bloc de la couche est conservé.
- Les doigts d'un pincement sont capturés par la carte : un repère remplacé sous le doigt ne coupe pas le geste.
- Recalcul à la fin de chaque pincement, même si un doigt reste posé.
- Les doigts fantômes sont oubliés au passage en arrière-plan et au premier appui d'un nouveau geste.

## Essais (`app/scripts-ci/essai-carte-zoom.cjs`, 20 contrôles, ajouté à l'essai de l'émulateur Android avec une vraie relance)

| Écran | Avant | Après | Image médiane / 95e centile (CPU ×4), avant → après |
|---|---|---|---|
| iPhone portrait 390×844 | 6 échecs | 0 | 33 / 200 → 17 / 100 ms |
| iPhone paysage 844×390 | 8 | 0 | 33 / 100 → 17 / 33 ms |
| petit iPhone 320×568 | 7 | 0 | 17 / 83 → 17 / 33 ms |
| iPad portrait 820×1180 | 7 | 0 | 67 / 233 → 50 / 217 ms |
| iPad paysage 1180×820 | 8 | 0 | 67 / 217 → 33 / 167 ms |
| hors ligne 390×844 | — | 0 | — |

- Non-régression : essai carte existant 29/29 sur les 5 formats, navigation 18/18, app-verifier 0 erreur (133,8 Mo).
- Compatibilité :
  - banc 1.0.1 → correctif : 25/25 ;
  - banc 1.0.2 build 141 → correctif : le contenu du paquet est identique à celui de la build 141 (0 fichier différent, seul le code change), donc il n'y a rien à télécharger. Les 7 scénarios de téléchargement sont sans objet, les 18 autres sont conformes.
- Limites : essais simulés dans Chromium, et dans la WebView Android de la CI. Le simulateur iOS de la CI lance l'appli sans pouvoir piloter sa WebView. Seul l'iPhone réel confirme le comportement de WebKit.
