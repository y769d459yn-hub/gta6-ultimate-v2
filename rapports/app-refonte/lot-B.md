# Refonte mobile — lot B : carte (22/12/2026)

Le site est inchangé : `src/carte.js` et `src/atlas.js` ne sont pas modifiés. Le paquet de l'appli ajoute deux points d'accroche à **sa copie** de `carte.js` (l'assemblage échoue s'ils disparaissent) et charge `assets/appli-carte.js` + `.css` sur la seule page carte de l'appli.

## Fait
- Repère choisi (toucher, recherche, liste, lien d'une fiche `?focus=`) : **lui seul** est affiché, pastille « 1 repère affiché ».
- Bloc « Autour de ce repère » dans le panneau : Lui seul · <catégorie du repère> · Tout, liste des voisins (8 au plus, du plus proche au plus loin), « Choisir les catégories » (ouvre les filtres existants). Toucher un voisin l'affiche seul à son tour.
- Fermer le panneau rend les filtres, catégories, options, le centre et le zoom d'avant le premier repère choisi.
- Fond de carte, coordonnées, régions, catégories, regroupement des repères, filtres à compteurs réels, liste, plein écran, favoris, « masquer les trouvés » : ceux du site, conservés tels quels.
- Pages embarquées : surfaces et textes aux couleurs de l'appli (thème nuit) ; le bandeau « seul le lieu de ta mission » du site est remplacé par la pastille.

## Écart assumé
- Rayon : **aucune échelle en mètres validée** (ni dans les données ni dans une source officielle). La zone proche = 3,5 % de la largeur de la carte, affichée « zone proche » sans chiffre. 250 m / 500 m / 1 km / 2 km resteront masqués tant que l'échelle n'est pas validée.

## Tests (Chromium 390×844, pas d'appareil réel)
- Lui seul : 1 repère ; catégorie : 5 ; tout : 30 ; voisin → 1 ; fermeture → filtres, centre et zoom identiques à l'état initial (vérifié par script).
- Arrivée `?focus=o-ammu-nation-004` : 1 repère, panneau ouvert. Carte prête en ~0,4 s (serveur local). Aucune erreur JS.
- `app-bundle` + `app-verifier` : 0 erreur.
