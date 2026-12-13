# Protocole de test sur appareils physiques : mises à jour distantes, hors connexion, pages retirées

Ce protocole est à suivre sur **un iPhone réel** (build TestFlight) et **un téléphone Android réel** (APK de test ou piste de test interne Google Play). Un test sur simulateur ou émulateur ne compte pas comme un test sur appareil physique.

Pour chaque essai, note : l'appareil, la version du système, la version de l'appli, la date, le résultat (OK / KO) et une capture d'écran.

## 0. Préparation
1. Installe la version à tester. Si une ancienne version est déjà installée, garde-la : le test 6 l'utilise.
2. Ouvre l'appli une première fois en Wi-Fi et attends 10 secondes sur l'accueil.
3. Ferme complètement l'appli (balayage dans le sélecteur d'applis), puis rouvre-la.

## 1. Contenu embarqué (avant toute mise à jour)
- Ouvre Guides, puis Glitchs : seuls les glitchs fonctionnels s'affichent (au 13/12, « double transfert du sac »).
- Ouvre une fiche véhicule : l'image est nette (1280 px dans l'appli). Le bouton « HD » ou l'agrandissement charge la version HD du site quand il y a du réseau.
- Résultat attendu : aucune page blanche, aucun lien mort.

## 2. Mise à jour distante (contenu seulement)
1. Une publication du site a eu lieu après la date de fabrication de l'appli : vérifie que `https://gta6facile.fr/appli/contenu/manifeste.json` affiche une `version` plus récente.
2. En Wi-Fi, ouvre l'appli, attends 10 secondes, ferme-la complètement, puis rouvre-la.
3. Résultat attendu : une page modifiée récemment (exemple au 13/12 : Astuces, « Comment voler un distributeur de billets ? », qui mentionne le pick-up 4x4 et le prix de 1 615 $) affiche le nouveau texte.
4. En 4G/5G, une grosse mise à jour ne doit pas se télécharger (elle attend le Wi-Fi). Une petite mise à jour peut passer.

## 3. Hors connexion
1. Après le test 2, active le mode Avion.
2. Ferme complètement l'appli, puis rouvre-la.
3. Ouvre l'accueil, la carte, 3 fiches véhicules, la page Glitchs, les Favoris et le Profil.
4. Résultat attendu : tout s'affiche avec le contenu mis à jour, avec le bandeau « hors connexion » quand c'est prévu. Les images HD absentes sont remplacées par la version embarquée. Aucune page d'erreur.

## 4. Pages retirées du site (glitchs corrigés)
1. Avec une appli fabriquée **avant** le 13/12 (contenant encore une fiche de glitch retirée, par exemple « Conserver le Police Bison »), fais d'abord le test 2 en Wi-Fi.
2. Ouvre l'ancienne fiche depuis un lien interne, depuis l'historique ou depuis un favori.
3. Résultat attendu : l'appli ouvre la page Glitchs (la rubrique), pas l'ancienne fiche. Le résultat doit être le même en mode Avion.
4. Favoris : un favori de glitch retiré affiche « retiré : plus fonctionnel sur la dernière version du jeu », avec un bouton « Glitchs actifs ».
5. L'ancienne adresse « duplication des sacs » ouvre directement « double transfert du sac ».

## 5. Retour arrière
1. Si une mise à jour distante provoque une erreur d'affichage, ferme et rouvre l'appli deux fois.
2. Résultat attendu : l'appli revient au contenu précédent qui fonctionnait. Note le message affiché dans le Profil (état du contenu).

## 6. Mise à jour depuis le store
1. Installe la nouvelle version par-dessus l'ancienne (TestFlight ou piste interne).
2. Résultat attendu : favoris, progression et connexion conservés. Le contenu plus récent de l'appli remplace l'ancien contenu téléchargé, et aucune page retirée ne réapparaît.

## Critères de validation
Tous les tests sont OK sur les deux appareils physiques, avec des captures à l'appui. Sinon, la fonctionnalité n'est pas déclarée validée.
