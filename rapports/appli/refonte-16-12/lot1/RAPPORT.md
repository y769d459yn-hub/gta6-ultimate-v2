# Lot 1 : nouvelle interface de l'appli (16/12/2026)

PR brouillon vers `app-mobile`, branche `claude/app-refonte-lot1`. Site, données de production et SEO : inchangés.

## Ce qui est livré
- **Accueil** : anneau de progression de l'histoire, 4 compteurs (missions, objets, garage, astuces), 8 raccourcis, bandes « Mon garage » et « Les plus rapides », favoris. L'ancienne accueil reste accessible (`guide.html`).
- **Véhicules** : galerie photo de 330 modèles, recherche (nom, marque, vraie voiture), filtres par groupe, tri (vitesse, prix, repères, nom), filtres (repère connu, prix connu, statistiques, garage).
- **Fiche** : photo plein écran avec crédit, badges (classe, statut du repère, nombre de repères, variantes), caractéristiques en pastilles, statistiques en barres, « Voir sur la carte », « Dans mon garage », favori, volets repliables issus de la fiche du site (donc toujours à jour).
- **Garage** et **Recherche** : la recherche unifiée affiche les véhicules en photos.
- **Tablette** (≥ 900 px) : barre latérale et affichage liste + fiche côte à côte. C'est la vraie mise en page de l'iPad 13", testée en portrait et en paysage.
- **Une seule source** : `scripts/app-donnees.mjs` lit les données du site (catalogue, statistiques, compléments, carte) à chaque bundle. Favoris, progression, garage et compte restent partagés avec le site et synchronisés.

## Tests (4 formats : iPhone 6,9", Android 412 px, iPad 13" portrait et paysage)
| Contrôle | Résultat |
|---|---|
| Erreurs JavaScript | 0 sur 4 formats |
| Requêtes externes (hors ligne) | 0 |
| Pages et images manquantes | 0 |
| Galerie / filtre prix / tri prix | 330 / 95 / 66 250 $ en tête |
| Garage, favori, volets | OK sur 4 formats |
| Compteurs = données du jour | 137 missions, 3 246 objets, 66 astuces, 330 véhicules, 8 175 repères |
| `npm test` | 743 pages, 0 erreur, 0 alerte |
| `app-bundle --images-1280` + `app-verifier` | 749 pages, 120,2 Mo, 0 erreur, 0 alerte |

Limites :
- tests faits sur un navigateur simulé, **pas sur un appareil physique** ;
- poids inchangé, autour de 120 Mo : la cible de 50–60 Mo relève du lot 4, sans réduire la qualité ni le fonctionnement hors ligne ;
- les rubriques pas encore refaites (carte, armes, missions, collections, codes, astuces, profil) ouvrent les pages actuelles.

## Données manquantes (registre `../registre-donnees-manquantes.json`)
- Véhicules (330) : photo 59, prix 235, statistiques 230, repère 167, places 52, poids 124.
- Armes (73) : aucune photo ni statistique dans nos données ; achat ou prix manquant pour 20 ; 18 à confirmer.
- Rien n'est affiché sans source. Une donnée absente n'apparaît simplement pas.

## Préparés, non envoyés
- `../courriel-take-two.md` : demande d'autorisation en français et en anglais, à envoyer par toi.
- `../guide-connexion-apple.md` : 5 étapes (Apple n'est toujours pas activé dans Supabase).
