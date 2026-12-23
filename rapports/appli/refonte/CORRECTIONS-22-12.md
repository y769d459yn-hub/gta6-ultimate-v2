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

# Deuxième série (22/12 soir) — carte, repères, catégories, audit approfondi

## Anomalies confirmées et corrigées
| Anomalie | Cause | Correction |
|---|---|---|
| Carte qui glisse vers l'océan ~1 s après l'ouverture | position enregistrée toutes les 1,5 s même sans geste (vols automatiques, liens vers un repère, états transitoires), sans contrôle, puis rejouée 450 ms après l'ouverture | position enregistrée seulement après un geste volontaire (glisser, pincer, molette, zoom, recentrage) et une fois la carte immobile ; vérifiée (centre sur Leonida, zoom valide) ; appliquée dès la création de la carte, sans animation ; ancienne clé ignorée |
| Pas de retour rapide à Leonida | absent | bouton « Recentrer sur Leonida » |
| Repères et regroupements tous turquoise | feuille de l'appli imposait le turquoise | couleur par catégorie (Véhicules orange, Argent vert, Armes rouge, Secrets rose, Collections violet, Missions jaune, Activités bleu, Propriétés brun, Commerces ivoire, Services gris) ; regroupement homogène = anneau plein ; mixte = anneau multicolore + liseré blanc ; mêmes couleurs dans la barre, les Filtres et la légende |
| 3 catégories seulement, « Réinitialiser » tronqué | barre limitée, sans défilement | les 10 catégories dans une barre défilante (Véhicules, Argent, Armes, Secrets, Collections, Missions en tête), sélection multiple, Tout afficher / Tout masquer, Réinitialiser en fin de barre, Filtres fixe à droite |
| « Aucun repère avec ces filtres » sous une carte pleine de repères | aperçu lu dans la liste du site, fermée | aperçu tiré des repères de la zone visible ; « Voir la liste » ouvre la liste complète |
| Noms différents entre barre et Filtres (Objets/Collections, Planques/Propriétés) | libellés du site | mêmes noms courts et même ordre partout |

## Tests ajoutés
- `banc-carte-camera.cjs` : caméra relevée à 0,25 / 1 / 3 / 5 s (1re ouverture, réouverture, position invalide, lien profond, recentrage).
- `banc-deplacements-tardifs.cjs` : 30 écrans ouverts, relevés à 0,3 / 1 / 3 / 5 s ; tout élément qui bouge de plus de 6 px, défilement spontané ou caméra déplacée est signalé.
- `banc-parcours.cjs` : parcours réels (raccourci, filtre, défilement, fiche, favori, retour, onglets répétés, recherche au clavier, mission cochée puis réouverture, carte multi-catégories, aller-retour carte/accueil).
- `banc-carte.cjs` mis à jour : la mémoire de position exige désormais un geste volontaire.

## Limites
WebKit et le simulateur iOS ne sont pas disponibles ici (téléchargement de WebKit refusé par le réseau de l'environnement, pas de macOS) : tests en Chromium avec émulation tactile et formats iPhone/Android. La vidéo mentionnée n'a pas été reçue : analyse faite à partir de la description.

## Troisième série (23/12) : iPad et paysage
- Fiches arme, véhicule, mission et astuce en écran large (iPad, iPhone en paysage ≥ 900 px) : plus d'erreur JS quand l'identifiant est inconnu (ancien lien), ni au retour depuis une telle fiche (`ui.js`, garde sur `.md` et sur `.md .liste`).
- Cause de la non-détection : le banc ouvrait `#/a/pistolet`, une arme qui n'existe pas ; la fiche arme réelle n'était donc jamais testée. Le banc utilise désormais `#/a/38`.
- Marges sûres latérales (encoche ou Dynamic Island à gauche ou à droite) : contenu, barre de navigation, rail latéral, écran de bienvenue, plein écran des codes, carte, crédits de la carte et lien d'évitement (`ui.css`, `appli.css`, `appli-carte.css`). Aucun effet en portrait (marges nulles).
- Nouveau banc `banc-paysage.cjs` : 31 écrans (dont fiches réelles et identifiants inconnus) × 8 formats (956×440 et 844×390 avec encoche à gauche puis à droite, 667×375, iPad 1024×1366 et 1366×1024, 820×1180) ; 248 contrôles, 0 anomalie. Témoin (marges désactivées) : 121 anomalies, donc le banc détecte bien le défaut.
- Non-régression portrait : audit visuel (4 formats, encoche simulée) 0 anomalie ; déplacements tardifs 0 ; parcours 20/20 ; caméra et carte OK ; npm test et app-verifier 0 erreur.
- Limite : Chromium seulement (WebKit bloqué par le proxy), encoche simulée par variables CSS ; à confirmer sur iPhone réel en paysage.
