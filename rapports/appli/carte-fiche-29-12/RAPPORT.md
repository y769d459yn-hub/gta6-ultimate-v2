# Carte : fiche du repère et visibilité (retour testeur, 29/12/2026) — branche claude/carte-panneau

## Existant vérifié (pas de doublon)
- Site mobile : panneau à trois niveaux, poignée, glissement et bouton agrandir/réduire déjà présents ; mais le niveau « réduit » d'un véhicule faisait 34 % de l'écran (≈ intermédiaire, 38 %).
- Appli : fiche propre à l'appli (`.acs`) à deux états seulement ; commandes fixes, parfois cachées par la fiche ; plein écran sans bouton de sortie visible ni commandes.

## Modifications
- Appli : trois niveaux (réduit ≈ 10-12 % de l'écran, intermédiaire, développé) ; poignée (toucher ou glisser) + commande « Réduire / Développer la fiche » (lecteur d'écran) ; la fiche suit le doigt puis se cale ; vers le bas depuis réduit : fermeture.
- Carte déplacée avec la fiche à mi-hauteur : réduction automatique, repère conservé ; repère suivant choisi en réduit : reste réduit.
- Gestes : un seul doigt, gestes de la fiche jamais transmis à la carte, contenu défilant respecté.
- Commandes plus petites (40 px), toujours juste au-dessus de la fiche, masquées en développé ; recherche 44 px, filtres 34 px ; pastille « N repères affichés » masquée quand la fiche est ouverte.
- Plein écran : bouton « Quitter » visible (turquoise), commandes gardées, fiche posée en bas de l'écran.
- iPad portrait : fiche en carte centrée (560 px).
- Site mobile : niveau réduit = en-tête + lieu (22 % au lieu de 34 %).
- Sources retirées de la carte (décision du propriétaire du 29/12) : crédit « © GTADB… », bouton « Sources », section « Sources et licences », ligne « Source » des repères. Crédits sur la page À propos.

## Tests
- Nouvel essai `app/scripts-ci/essai-panneau.cjs` (17 contrôles, ajouté à l'essai de l'émulateur Android) : iPhone 390×844, iPhone SE 375×667, Android 412×915, iPad 810×1080 et 1080×810 : 17/17 partout.
- Non-régression : carte 29/29, relance + zoom 18/18, navigation 18/18, garages et réinitialisation 46/46, synchro « tout est bon », compatibilité ancienne appli + nouveau paquet 25/25 (données utilisateurs conservées), npm test 0 erreur, app-verifier 0 erreur (136,9 Mo).
- SEO vs main : inchangé par cette branche (mêmes 15 titres validés, 20 pages du test intactes).

Captures : appli-iphone, appli-android, appli-ipad, appli-plein (plein écran), site-mobile, appli-avant.
