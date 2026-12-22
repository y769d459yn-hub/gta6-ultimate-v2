# Corrections appli — anomalies vues sur iPhone (22/12/2026)

## Anomalies confirmées et corrigées
| Écran | Anomalie | Cause | Correction |
|---|---|---|---|
| Missions facultatives/Manquables/Toutes/recherche | « undefined » sur le nom ; fiche « undefined. … » | numéro `m.k` absent pour les 30 facultatives, affiché sans contrôle | numéro vide (ou « T » pour les tâches), titre sans numéro |
| Missions | chapitres sans repère, pas de recherche ni « tout déplier » | absent | chevrons, recherche, Tout déplier / Tout replier, message si aucun résultat |
| Missions | bouton anti-spoiler coupé à droite | puce placée en fin de rangée de filtres défilante | interrupteur pleine largeur au-dessus des filtres |
| Missions | progression principale et facultatives mélangées | un seul compteur | « Histoire principale 21/107 » + « Facultatives 13/30 (hors progression principale) » |
| Armes, arsenal, favoris | armes rognées (couteaux, battes, marteaux) ; « À confirmer » sur le nom | photo en `cover` dans une carte carrée, pastille sous le titre | photo 2:1 en `contain`, nom sous la photo, pastille en haut à gauche |
| Véhicules, garage | photos rognées 20–30 % ; « Visuel représentatif » sur le nom | `cover`, pastille en bas | 16:9 en `contain`, pastille en haut à gauche |
| Fiche véhicule | photo rognée 18 % | hauteur fixe 16:11 | 16:9 entier, sous l'encoche |
| Comparateur, recherche | vignettes rognées 17–44 % | vignettes carrées `cover` | 64×40 en `contain` |
| Armes possédées | coche invisible (couleur = fond) | règle de couleur écrasée | pastille turquoise, coche sombre |
| Carte | flèche retour qui dépasse ; barre de recherche sous l'encoche | en-tête de page conservé sur la carte plein écran ; `top:8px` fixe | en-tête masqué ; barre décalée de la zone de sécurité |
| Pages embarquées (glitchs, actualités…) | dernier élément sous la barre du bas | pied de page du site (menu, réseaux) | pied de page masqué dans l'appli, mention d'indépendance gardée |
| Haut de l'écran iOS | bande violette | couleur système `#140a22` | `#07090D` (prend effet au prochain build natif) |

## Pourquoi les tests précédents ne les voyaient pas
Captures limitées au haut des écrans, sans changement de filtre ni défilement ; aucun contrôle du texte affiché (undefined), des chevauchements, du rognage des photos ni de l'encoche ; un seul format (393 px) ; vérification visuelle d'échantillons seulement.

## Nouveaux tests (non-régression)
- `banc-audit-visuel.cjs` : 33 écrans + états (filtres missions, recherche, codes Xbox, secrets trouvés, arsenal obtenu), 4 formats (440×956, 375×667, 360×800, 820×1180), anti-spoiler activé/désactivé, encoche simulée (`SAFE=1`), installation neuve ou progression avancée (`DEMO=1`). Défile toute la page puis détecte : textes parasites, chevauchements réels (contenu masqué exclu), photos rognées > 15 % ou déformées, images non chargées, icônes invisibles, texte sous l'encoche, débordement horizontal, dernier élément sous la barre du bas, erreurs JS.
- `banc-missions-137.cjs` : 137 missions visibles depuis « Toutes », 137 fiches ouvertes une par une, 30 facultatives, recherche, tout déplier/replier, anti-spoiler, coche conservée après redémarrage.
- `banc-hors-ligne.cjs` : 11 écrans sans réseau.

## Limites
Tests en Chromium (formats iPhone/Android simulés), pas sur appareil réel ni simulateur iOS. La couleur de la barre d'état exige un nouveau build natif.

## Android — signature AAB en attente
Aucune clé générée, aucun secret modifié. Étapes restantes (propriétaire) : 1) créer le keystore avec `keytool` (étape 6 de `app/PUBLIER-DEPUIS-IPHONE.md`) et le conserver hors du dépôt ; 2) ajouter les secrets GitHub `ANDROID_KEYSTORE_B64` et `ANDROID_KEYSTORE_PASSWORD` ; 3) lancer le workflow « app » avec `tache=play` (compile et signe l'AAB, artefact `google-play-aab`, aucun envoi à Google Play) ; 4) créer l'appli dans la Play Console, test fermé 12 testeurs pendant 14 jours.
