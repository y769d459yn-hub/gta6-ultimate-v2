# Refonte mobile — lot E : compte et stockage (22/12/2026)

## Fait
- 21 Profil : mode invité / compte connecté, niveau et XP, progression (histoire, collections, armes, astuces), badges obtenus, Mon garage, Mes favoris, arsenal, personnalisation, hors ligne, paramètres (engrenage).
- 24 Paramètres : PS5 / Xbox (même préférence que la bienvenue et les codes), personnaliser l’accueil, hors ligne, favoris, anti-spoiler, statistiques anonymes (désactivées par défaut, inchangé), compte, confidentialité, assistance. Méthodes de connexion existantes conservées (page Compte du guide).
- 26 Connexion : page Compte existante conservée ; fusion invité → compte déjà assurée par `compte.js` (union favoris, missions, astuces lues, objets trouvés ; aucun doublon ni écrasement ; modifications hors ligne fusionnées au retour réseau).
- 27 Favoris : recherche, catégories (Véhicules, Armes, Guides, Lieux, Codes), tri récents / A → Z, **épinglage** (groupe « Épinglés » en tête, local), retrait avec **Annuler**.
- 29 Badges et XP : calculés uniquement à partir des validations existantes (ensembles d’identifiants) : un élément ne compte qu’une fois, même après synchronisation ou re-validation ; décocher retire les points. 9 badges, 10 niveaux ; barème et seuils centralisés (`XP`, `NIVEAUX`, liste des badges dans ui.js), ajustables. Sans lien avec les trophées du jeu.
- 32 Hors ligne : volumes **mesurés sur le paquet de l’appli** à la compilation (`assets/app-tailles.json` : guides 49,2 Mo, données 5,6 Mo, photos 72,5 Mo, appli 1,3 Mo) ; version du contenu (livré / mis à jour), dernière vérification, version précédente gardée, échec éventuel ; vérification manuelle ; **mises à jour automatiques** et **Wi-Fi uniquement** désactivables (respectés par `natif.js`). Progression et favoris jamais touchés.

## Limites, motifs
- Retrait des photos : impossible, elles font partie du paquet signé (pas de médias facultatifs retéléchargeables) ; indiqué à l’écran.
- Changement de compte sur un même appareil : la déconnexion garde les données locales, la connexion suivante les fusionne dans le nouveau compte (comportement actuel du site, `src/compte.js` partagé). Correction possible (proposer « garder / effacer » à la déconnexion) : modification du site, non faite.
- Espace insuffisant, paquet incomplet, retour à la dernière version valide : logique existante de `natif.js` (vérification SHA-256, essai au démarrage puis retour arrière) inchangée ; testable seulement sur appareil.
- Photo de profil, partage du garage, notifications, retours communautaires : services supplémentaires, non activés (voir validation.md).

## Tests (Chromium, 390×844, 360×740, 1024×1366 ; pas d'appareil réel)
- Profil vierge : niveau 1, 0 XP (aucune activité fictive). 6 objets trouvés + décocher/recocher → 12 XP, badge « As des cartes » (5 cartes), compté une seule fois.
- Favoris : 3 groupes, épinglé en tête, filtre véhicules 1, retrait 3 → 2 puis Annuler → 3.
- Hors ligne : 128,6 Mo, préférence Wi-Fi enregistrée ; Paramètres : Xbox enregistré. Aucune erreur JS.
- `app-bundle` + `app-verifier` : 0 erreur.
