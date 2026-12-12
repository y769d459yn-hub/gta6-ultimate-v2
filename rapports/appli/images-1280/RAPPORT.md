# Appli : images embarquées en 1280 px (11/12/2026)

Option `node scripts/app-bundle.mjs --images-1280` (utilisée par `app.yml` seulement).
Le déploiement du site (`site.yml`) appelle `app-bundle.mjs` sans l'option : rien ne change pour le site.

## Résultats mesurés (build du 11/12 depuis main)
| | Avant | Après |
|---|---|---|
| app/www | 120,6 Mo | 101,7 Mo (−18,9 Mo) |
| catalogue/ | 44 Mo | 25 Mo |
| Images réduites | — | 170 (catalogue + photos, plus larges que 1280 px) |
| Mémoire décodée d'une photo de fiche | 7,9 Mo (1920×1080) | 3,5 Mo (1280×720) |
| Mémoire décodée des 170 images | 1 334 Mo | 598 Mo |

- Qualité : PSNR moyen 38,5 dB (minimum 37,1) à la largeur d'un iPhone 15 (1179 px), 39,2 dB à 1080 px (Android) ; aucune différence visible (`comparaison-1920-1280.jpg`, gauche = site, droite = appli).
- Captures réelles : `iphone-15-fiche.jpg`, `pixel-7-fiche.jpg` ; 0 erreur JS.
- Hors ligne : images toujours embarquées (seule la définition change).
- HD : `catalogue-hd/` et `photos-hd/` restent chargées depuis le site, à la demande (inchangé).

## Mise à jour différentielle
- Le manifeste garde l'empreinte de l'image **du site** (`manifeste(www, version, docs)`). Résultat : manifeste embarqué identique à celui de main (1 659 fichiers, 0 empreinte différente).
- Une image inchangée n'est donc jamais retéléchargée. Une image nouvelle ou modifiée arrive en version site, comme aujourd'hui.
- Compatibilité : aucun champ nouveau dans le manifeste, ce qui fonctionne avec les applis déjà installées. Le retour arrière (`etat.precedent`) est inchangé.
- `assets/images-reduites.json` liste les fichiers réduits (empreinte, taille) ; `app-verifier.mjs` les contrôle.
  - Un test d'altération (image remplacée) est bien détecté.
- `app-contenu.mjs` : paquet du site généré sans erreur (contrôle docs/manifeste réussi).

## Limites
- srcset des pages inchangé (« 1920w ») : modifier les pages changerait leurs empreintes et forcerait le retéléchargement de toutes les pages.
- Sur iPad en plein écran, la photo de fiche est légèrement agrandie ; la HD reste accessible.
- Le job CI installe Pillow (`pip install pillow`).
