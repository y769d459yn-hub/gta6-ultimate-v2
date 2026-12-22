# Refonte mobile — lot D : progression et contenu (22/12/2026)

## Fait
- 09–10 Missions : onglets Histoire / Facultatives / Manquables / Toutes, chapitres réels, anti-spoiler (déjà en place) ; **objectifs cochables** dans la fiche (cocher/décocher, compteur « Objectifs · n / N », clé locale `gf:obj`), « Marquer comme faite » inchangé. Étapes floutées en mode sans spoiler.
- 14 Collections : « Voir les objets sur la carte », **À reprendre** (dernière collection ouverte, sinon la plus avancée non terminée), onglets Toutes / En cours / Terminées, compteurs calculés.
- 15 Album : vue « Album » dans chaque collection, cases numérotées dans l’ordre des données ; toucher = trouvé (même liste que la carte, donc synchronisée), révélation turquoise brève (désactivée en mouvement réduit), épingle → repère sur la carte. Filtres Tous / À trouver / Trouvés valables dans l’album.
- 16 Codes : console PS5 / Xbox mémorisée (`lg:prefs.pf`, aussi réglée à la bienvenue) ; activation affichée pour la console choisie ; séquences du projet inchangées.
- 17–18 Astuces : **pas à pas** (Étape n sur N, Retour / Étape suivante, Terminer = lue) ; l’étape est gardée (`gf:etapes`) et reprise en rouvrant la fiche, y compris après un passage par la carte.
- Carte (complément lot B) : voisins pris dans la **zone affichée**, conformément à la consigne en l’absence d’échelle validée.

## Non fait, motif
- 20 Glitchs « À vérifier » et « Corrigés » : interdits en public (règle du 13/12) ; la page du guide n’affiche que les méthodes fonctionnelles.
- Popularité des astuces : aucune mesure → pas de classement « Populaires ».
- 19 Secrets « découverts », 30–31 lecture différée / historique : pas d’identifiant stable par secret ni par article dans les données de l’appli ; pages du guide embarquées conservées. À prévoir avec le lot E si validé.
- Codes plein écran et lecture guidée : reportés au lot E.

## Tests (Chromium 390×844, pas d'appareil réel)
- Album 480 cases, bascule 1 → trouvée ; reprise « Cartes à collectionner » ; console Xbox enregistrée ; tutoriel repris à l’étape 2 sur 3 après retour à l’accueil, terminé → lue ; objectif 1 / 5 coché. Carte : seul 1, catégorie 13, tout 72 repères, fermeture → centre, zoom et filtres d’origine. Aucune erreur JS.
- `app-bundle` + `app-verifier` : 0 erreur.
