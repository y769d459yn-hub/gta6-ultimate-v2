# Refonte mobile — lot A (22/12/2026)

Branche : `claude/app-refonte-mobile` (depuis `claude/app-finalisation`). Site, SEO et hébergement inchangés (seuls `app/`, `scripts/app-bundle.mjs`, `scripts/app-contenu.mjs` modifiés).

## Fait
- Thème : fond #07090D, surfaces #14181F, texte #FAFAF6 / #B9C1CA, accent #12EBD0 ; titres Anton condensés légèrement inclinés, corps Inter droit ; marges 16, rayons 14–18 ; focus visible.
- Barre : Accueil · Carte · Chercher · Guides · Profil, loupe centrale surélevée (cercle turquoise), aussi sur les pages du guide embarquées. Chaque onglet rouvre son dernier écran ; position de défilement gardée au retour.
- 01 Accueil : logo GF, recherche, vraie carte (aperçu du site), 4 raccourcis personnalisables, blocs Reprendre (dernière fiche réellement ouverte, sinon masqué) / Astuces à lire / Ma progression / Mon garage / Mes favoris / Collections / Actualités (blocs vides masqués). « Astuces populaires » renommé « Astuces à lire » : aucune donnée de popularité.
- 22 Personnalisation : Automatique / Manuel, interrupteurs, flèches accessibles, 4 raccourcis, Réinitialiser (confirmé), Enregistrer. L'ordre manuel n'est jamais écrasé (stocké à part, clé `gf:accueil`).
- 02 Guides : tuiles illustrées (photos réelles véhicule/arme, pas d'illustration générée), filtre local, état hors ligne réel (`navigator.onLine`), listes Aide de jeu / Explorer avec compteurs réels.
- 23 Recherche globale hors ligne : accents, fautes (distance 1–2), synonymes bidirectionnels, filtres, meilleur résultat avec « Voir la fiche » / « Sur la carte », historique effaçable (`gf:hist`), missions à venir masquées en mode sans spoiler (sauf nom exact).
- 25 Bienvenue : une seule fois, facultatif, PS5/Xbox, sans spoiler activé par défaut, accès invité, « Se connecter ». Utilisateur existant (données `lg:*`) : écran sauté, préférences intactes.
- 33 Ouverture : ville nocturne + logo GF, ~1,2 s, silencieuse, passée d'un toucher, démarrage à froid seulement, absente en mouvement réduit.
- Mises à jour à distance : la coquille `index.html` est exclue du manifeste et refusée par l'appli → une mise à jour de contenu ne peut pas rétablir l'ancienne interface (le code `assets/` n'était déjà jamais mis à jour à distance).

## Tests (navigateur Chromium, pas d'appareil réel)
- 390×844, 360×740, 430×932, 1024×1366 (barre latérale), 844×390 paysage : aucune erreur JS.
- Recherche : « bagnole » → 211 véhicules (synonyme), « cheetah » → Grotti Cheetah ’95 en tête, « Ammu » → Phil's Ammu-Nation en tête.
- `npm test` : 826 pages, 0 erreur ; `app-bundle` + `app-verifier` : 0 erreur, 128,5 Mo.

## Retour arrière
`git revert` des commits du lot, ou reconstruire depuis `claude/app-finalisation` (inchangée).
