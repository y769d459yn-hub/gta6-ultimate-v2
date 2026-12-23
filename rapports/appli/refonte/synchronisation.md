# Synchronisation site → appli sans nouvelle version (22/12/2026)

## Constat
- Les pages ne sont reprises que si l'empreinte du code de l'appli est celle du paquet publié avec le site (`/appli/contenu/`, construit par la publication du site avec les scripts `scripts/app-*.mjs` de `main`). La refonte modifie ces scripts : tant que `main` construit le paquet avec les anciens, l'appli refondue ne reçoit que données et images.
- Les fiches de la nouvelle interface (`assets/ui-donnees.json`) étaient du « code » : jamais mises à jour à distance.

## Correctif (branche `claude/app-refonte-mobile`, aucun fichier du site modifié)
- Fiches de l'interface déplacées en donnée : `data/ui-donnees.json`, produite par `app-bundle` à partir des données du site, publiée par `app-contenu` avec les autres données (type déjà accepté : JSON sous `data/`, aucun code exécutable, conforme aux règles des stores).
- Horodatage retiré : fichier identique tant que rien ne change (pas de téléchargement inutile).
- Vignettes : liste locale `assets/vg.json` ; une fiche reçue à distance sans vignette prend l'image du site (téléchargée comme les autres images).
- Retour arrière, contrôle des pages (aucun code nouveau), Wi-Fi et limites de taille : inchangés.

## Simulation locale d'une publication du site (copie jetable, annulée)
| Modification du site | Reçu par l'appli installée |
|---|---|
| Aucune | rien (0 fichier) |
| Titre d'actualité | 4 pages d'actualités + `data/index.json` |
| Texte d'une fiche véhicule | sa page |
| Nom d'un code | page Codes + `data/ui-donnees.json` (visible dans l'écran Codes) |
Empreinte du code identique entre l'appli et le paquet : pages acceptées. Images : reprises par empreinte du site (aucun retéléchargement des images réduites).

## Pour que cela fonctionne en production (à valider)
Le paquet distant doit être construit avec ces scripts : il faut que `scripts/app-*.mjs` et `app/` de la branche soient sur `main`. Effets en production : nouveau fichier public `/data/ui-donnees.json` (≈ 430 Ko) et paquet `/appli/contenu/` reconstruit ; pages, URL et SEO du site inchangés. Les versions TestFlight construites avant ce commit ne recevront que données et images (empreinte différente).
