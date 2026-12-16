# Lot 2 : armes, missions, carte, données (16/12/2026)

PR brouillon #255 (base : lot 1 #254), branche `claude/app-refonte-lot2`. Site, SEO et Supabase inchangés.

## Livré
- **Armes** : galerie de 73 modèles (familles, recherche, tri dégâts/prix, filtres boutique/statistiques/uniques/obtenues), progression « obtenues », fiches avec prix, boutiques et versions uniques reliées à la carte, « Je l'ai » (même enregistrement que le site). Statistiques du jeu pour 26 modèles.
- **Missions** : chapitres repliables avec barre de progression, case « faite » d'un toucher, prochaine mission, vues Histoire / Facultatives / Manquables / Toutes, mode sans spoiler (noms suivants floutés, un toucher pour lire ; même réglage que le site), fiche compacte avec étapes numérotées, « Si tu bloques », précédente/suivante.
- **Carte** (toutes les fonctions conservées) : en plein écran sur téléphone sans l'en-tête du site, boutons et puces plus contrastés, message d'aide réduit. Sur tablette, l'en-tête du site reste, car il porte la navigation.
- **Navigation** : la même barre du bas (Accueil, Carte, Recherche, Guides, Profil) sur les 742 pages du guide.
- **Accueil** : la progression de l'histoire est désormais calculée comme dans l'écran Missions (107 étapes).

## Données (uniquement des sources fiables, valeurs lues mot pour mot)
| | Avant | Après | Source |
|---|---|---|---|
| Statistiques véhicules | 100 | 137 | NiaDB (menu de personnalisation du jeu) |
| Prix véhicules | 95 | 106 | NiaDB (prix d'immatriculation) |
| Statistiques armes | 0 | 26 | NiaDB (menu des armes) |

- **Recoupement** : nos 100 statistiques existantes et nos 95 prix concordent avec NiaDB, sauf 3 écarts sur des statistiques.
  - Bison 900 '95 : tout-terrain 6,7 chez nous, 4,4 chez NiaDB. Nos valeurs sont gardées, à revérifier en jeu.
  - Greta et Tulip '72 : écarts de 0,1.
- **Exclusions** : versions modifiées, relevés « rapportés » et livrées. Rien n'est inventé.
- **Fichiers** : `app/donnees/*.json` (branche lot 2), copies dans `enrichissements/`. Le CSV brut est conservé.
- **Condition de NiaDB** : un crédit « Données : NiaDB » avec un lien vers leur site. L'appli l'affiche sous les statistiques concernées.

## 330 contre 362
- Le catalogue (`data/catalogue.json`) compte 330 modèles.
- Le site publie 32 fiches de plus : 30 fiches « véhicules uniques et repères » (`data/vehicules.json`, par exemple Infernus du commissariat, Jet-ski, Jets militaires) et 2 fiches spéciales (BF '77 Bandito, Declasse '74 Vamos).
- Le lot 1 ne lisait que le catalogue. L'appli affiche maintenant les 362, avec un groupe « Uniques et spéciaux ».

## Photos manquantes
- **GTA Life** : l'App Store, Google Play et leur site restent inaccessibles à nos outils. La source de leurs images n'est donc pas vérifiable : aucune réutilisation possible.
- **NiaDB** : ses images d'armes sont des captures de vidéos YouTube et des visuels Rockstar. Le site indique qu'elles appartiennent à leurs auteurs, donc elles ne sont pas réutilisables.
- **GTA Wiki** : ses pages ont refusé la lecture automatique (paiement exigé), et l'accès direct a été refusé par les règles de sécurité de cette session. Rien n'a été contourné.
- **Résultat** : aucune photo d'arme autorisée pour l'instant. L'appli montre un pictogramme par famille, sans le présenter comme une photo.
- **Pistes** : réponse de Take-Two (courriel prêt), ou captures faites par toi en jeu, qui relèvent des mêmes droits Rockstar.
- 59 véhicules restent sans photo (registre du lot 1).

## Contrôles GitHub
- **Cause du non-lancement sur #254** : le contrôle de l'appli ne se lance que sur `app-mobile` ou à la main, et celui du site seulement pour les PR vers `main`. Je l'ai lancé à la main, sans fusion.
- **iOS** : échec réseau (téléchargement de la bibliothèque d'images sharp), sans lien avec le code.
- **Résultat final** : tout vert sur les deux branches après relance de l'iOS (contenu, site intact, Android émulateur, iOS simulateur).
- **Android** : vrai échec. L'essai sur émulateur cherchait l'en-tête de l'ancienne accueil ; il est adapté.
- **Corrigé au passage** : un conflit de classe `.top` avec `natif.js` (règle appliquée seulement sur téléphone réel).

## Tests (iPhone, Android, iPad portrait et paysage, navigateur simulé)
- 0 erreur, 0 requête externe, 0 page ou image manquante.
- Armes : filtre statistiques 26, tri dégâts (Boomer en tête), « Je l'ai » enregistré.
- Missions : case faite enregistrée, mode sans spoiler partagé avec la page du site (105 noms floutés), 137 missions.
- Non-régression du lot 1 : 362 véhicules, garage et favoris OK. `app-verifier` : 0 erreur.
- Limite : tests sur navigateur simulé, pas sur appareil physique.

## Décisions à prendre
1. Crédit NiaDB avec lien dans l'appli (exigé par NiaDB ; la règle « pas de liens vers les sources » vise le site) : oui ou non ? Sans accord, on retire les 37 statistiques, les 11 prix et les 26 statistiques d'armes ajoutés.
2. Photos d'armes : attendre Take-Two, ou fournir tes propres captures ?
