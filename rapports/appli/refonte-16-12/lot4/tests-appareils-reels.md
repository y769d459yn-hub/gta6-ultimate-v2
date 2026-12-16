# Tests sur appareils réels : préparation (lot 4)

Rien n'est publié. Aucune build TestFlight ni Google Play n'est lancée sans ton accord explicite.

## Comment installer l'appli de test
| Appareil | Méthode | Ce qu'il faut |
|---|---|---|
| **Android** (téléphone ou tablette) | 1. Télécharger l'APK de test produit par la CI : GitHub, onglet Actions, dernier run « app.yml » de la branche lot 4, artefact « android-apk-test ». 2. L'installer en autorisant les « sources inconnues ». | Rien de payant. Possible dès maintenant. |
| **iPhone / iPad** | **TestFlight**. Il faut ton accord pour lancer la build (`tache=testflight`), plus les secrets App Store Connect déjà listés comme manquants. | Ton accord, et les secrets ajoutés par toi dans GitHub. |
| iPhone / iPad (autre voie) | Un Mac avec Xcode : ouvrir `app/ios`, brancher l'appareil, puis Run. Valable 7 jours avec un compte gratuit. | Un Mac. |

## Liste de contrôle (environ 20 minutes par appareil)
Coche chaque point et note l'appareil et la version d'iOS ou d'Android.

1. **Démarrage** : écran d'accueil affiché en moins de 2 s, sans écran blanc ; la barre d'état ne recouvre rien.
2. **Hors ligne** : mode avion, puis relancer l'appli. Les sections Véhicules, Armes, Missions, Collections, Codes, Astuces, Secrets et la carte s'ouvrent.
3. **Galerie véhicules** : défilement de toute la liste (362 fiches) sans saccade ni image vide. Filtres et tri fonctionnent. La fiche s'ouvre avec sa grande photo.
4. **Armes** : la fiche affiche les statistiques ; le bouton « Je l'ai » fonctionne ; « Boutique la plus proche » ouvre la carte.
5. **Missions** : cocher une mission fonctionne ; le mode sans spoiler floute la suite.
6. **Collections** : cocher un objet fonctionne ; la page du site le montre aussi comme trouvé.
7. **Codes et astuces** : les favoris fonctionnent ; l'astuce cochée « lue » apparaît sur le site.
8. **Compte** : connexion par e-mail, puis Google, puis Apple (après activation du fournisseur Apple dans Supabase). Ce qui est coché sur un appareil apparaît sur l'autre après la synchronisation.
9. **iPad** : barre latérale présente sur toutes les pages ; vue liste et fiche côte à côte ; tester en portrait puis en paysage.
10. **Retour** : le bouton Retour des pages du guide fonctionne. Sur Android, le geste retour du système aussi.
11. **Mémoire** : ouvrir 10 fiches de suite, puis revenir à la galerie. L'appli ne doit pas redémarrer toute seule (signe d'un manque de mémoire).
12. **Mise à jour à distance** : au deuxième lancement avec réseau, le contenu reste le même ou se met à jour, sans erreur.

## Où me signaler un problème
Une capture et une phrase suffisent, par exemple « iPhone 13, iOS 18, galerie : saccade après 100 véhicules ».
