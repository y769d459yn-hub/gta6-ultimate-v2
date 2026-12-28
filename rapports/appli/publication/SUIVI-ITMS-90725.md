# Suivi Apple ITMS-90725 (SDK iOS 27 / Xcode 27)

Avertissement reçu à l'envoi TestFlight : « SDK version issue », appli compilée avec le SDK iOS 26.
**Ce n'est pas un refus** : les builds 126 et 131 (1.0.1) sont acceptées.

| Élément | État au 28/12/2026 |
|---|---|
| Exigence Apple | à partir d'**avril 2027** (jour exact non annoncé), tout envoi à App Store Connect doit être compilé avec le SDK iOS 27 (Xcode 27) ou plus récent (actualité développeurs Apple) |
| Notre compilation | Xcode 26 sur macos-15-intel (CI `app.yml`) |
| Scènes UIKit (UIScene, exigé avec le SDK 27) | déjà en place (`Info.plist` : `UIApplicationSceneManifest`, `SceneDelegate`) |
| Machines GitHub | `macos-26` (essai du 28/12, run 52309555665) : Xcode 26.0 à 26.6, **aucun Xcode 27** ; compilation iOS réussie, avertissement affiché |
| Xcode 27.2 | des envois échouent fin décembre (ITMS-90534, forums Apple) : **ne pas basculer maintenant** |
| Contrôle automatique | `app/scripts-ci/suivi-xcode.sh` : avertissement « Apple ITMS-90725 » à chaque compilation iOS tant que le SDK est < 27, avec la liste des Xcode 27 disponibles sur la machine |

## Plan (sans dépense, rien à soumettre)
1. Janvier 2027 : surveiller l'arrivée de Xcode 27 sur les machines GitHub (l'avertissement CI liste les Xcode 27 présents), vérifier que l'erreur ITMS-90534 de Xcode 27.2 est corrigée, puis essai sur une branche dédiée
   avec la machine `macos-26` (Xcode 27 exige macOS 26 Tahoe ; à confirmer à l'essai).
2. Vérifier la compatibilité de Capacitor 8 avec Xcode 27 (compilation, simulateur, essais de la carte).
3. Bascule de la CI vers Xcode 27 avant fin mars 2027, avec ton accord ; build TestFlight de contrôle.
4. Le Xcode retenu : remplacer `Xcode_26*` par `Xcode_27*` dans les deux étapes « Choisir le Xcode ».
