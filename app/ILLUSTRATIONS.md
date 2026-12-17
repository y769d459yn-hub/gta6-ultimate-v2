# Remplacer les images Rockstar par des illustrations originales

L'appli peut être fabriquée **sans aucune image d'origine Rockstar Games**, en une seule action. Le site, lui, ne change pas.

## Ce que fait le mode « originales »
Quand l'appli est fabriquée (`scripts/app-bundle.mjs`) :
- toute image d'origine Rockstar est remplacée. C'est le cas des véhicules, des photos, des photos de lieux, des vignettes, des bannières et des images des glitchs ;
- chaque image est remplacée par **ton illustration** si elle existe dans `app/illustrations/` au même chemin. Sinon, elle est remplacée par une illustration neutre (« Illustration à venir »).
- la mention « Image : Rockstar Games… » devient « Illustration : GTA 6 Facile » ;
- les images HD ne viennent plus du site : l'appli affiche sa version locale ;
- les mises à jour à distance ne téléchargent jamais ces images. Une règle de sécurité (CSP) bloque aussi toute image du site ;
- le vérificateur (`scripts/app-verifier.mjs`) contrôle que plus aucune image d'origine ne reste.

Ces éléments restent : la carte (licence libre CC BY), les icônes et tous les textes.

Essai fait le 03/12/2026 : 553 images remplacées, 0 image d'origine restante, 0 erreur. Sans les images HD, l'appli passe de 93 Mo à 53 Mo.

Mise à jour du 17/12/2026 : le mode couvre désormais aussi les photos de variantes (`variantes/`), les miniatures de la carte (`carte-mini/`), les vignettes des galeries (`assets/vg/`) et l'image d'actualité (`assets/actu-…`). Essai : 2 229 images remplacées, 0 image d'origine restante, 0 erreur, appli de 89,7 Mo. Essais émulés (iPhone 15, Pixel 7) : 0 image cassée, 0 erreur JavaScript.

## L'activer
Ajoute un fichier `app/illustrations/MODE` contenant le mot `originales`, puis pousse sur `app-mobile`. La CI fabrique l'appli dans ce mode. Pour revenir aux images du site, supprime ce fichier, ou écris `site` dedans.

Depuis l'iPhone : github.com → dépôt → branche `app-mobile` → dossier `app/illustrations` → **Add file → Create new file** → nom `MODE`, contenu `originales` → **Commit changes**.

## Ajouter tes illustrations
Dépose chaque image au **même chemin** que l'image du site, avec le même format :

| Image du site (dans l'appli) | Ton illustration |
|---|---|
| `catalogue/pegassi-infernus.webp` | `app/illustrations/catalogue/pegassi-infernus.webp` |
| `catalogue-mini/pegassi-infernus.webp` | `app/illustrations/catalogue-mini/pegassi-infernus.webp` |
| `assets/m-banniere.webp` | `app/illustrations/assets/m-banniere.webp` |

- **Format** : WebP de préférence (`.webp`), en 16:9 (par exemple 1280 × 720) pour les véhicules.
- **Droits** : seulement des images dont tu as les droits (créées par toi, commandées à un illustrateur, ou sous licence libre qui autorise l'usage commercial). Note l'auteur et la licence dans `app/illustrations/CREDITS.md`.
- Une image sans illustration garde l'illustration neutre : tu peux avancer petit à petit.

Depuis l'iPhone : github.com → dossier `app/illustrations` → **Add file → Upload files**. Crée d'abord le sous-dossier en tapant son nom dans le chemin (par exemple `catalogue/`).

## Quand l'utiliser
- Si Rockstar ou Take-Two refuse ou ne répond pas, et avant tout passage en mode commercial (publicités ou Premium réels).
- Si Apple ou Google refuse l'appli pour les règles 5.2 (Apple) ou « Propriété intellectuelle » (Google).

Les captures des stores (`app/store/captures/`) ne montrent déjà aucune image Rockstar.
