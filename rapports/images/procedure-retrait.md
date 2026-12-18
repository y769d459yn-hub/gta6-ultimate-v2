# Retrait rapide d'une image à la demande d'un ayant droit

Objectif : retirer une image en moins de 24 h, sans page cassée, sans changement de titre, de description, de H1 ni d'URL (gel SEO respecté).

## Étapes
1. **Réception** (courriel du site ou mentions légales) : noter la date, le demandeur, les images ou pages visées. Accuser réception le jour même.
2. **Identifier les fichiers** : chemin relatif à `src/` (ex. `catalogue/albany-emperor-85.webp`, `photos/armes/x.webp`, `variantes/y.webp`). Pour une page entière : relever les images qu'elle affiche.
3. **Déclarer le retrait** dans `data/images-retirees.json` :
   ```json
   {"chemin": "catalogue/albany-emperor-85.webp", "date": "2026-12-17", "demandeur": "Take-Two Interactive", "motif": "demande de retrait"}
   ```
4. **Construire et vérifier** : `node scripts/build.mjs && node scripts/verifier.mjs`, `python3 tools/seo_registre.py`. Le build remplace le fichier et ses dérivés (`catalogue-hd`, `catalogue-mini`, `photos-hd`, `carte-mini`) par l'image neutre « Image retirée à la demande de l'ayant droit », à la même adresse, et les retire du plan d'images du sitemap. Un chemin inexistant bloque le build.
5. **Sauvegarde, PR, fusion, contrôle en ligne** (l'ancienne adresse doit servir l'image neutre).
6. **Applications** : elles sont construites à partir du site ; la prochaine version les reprend automatiquement. En cas de demande visant toutes les images : activer le mode `originales` (branche `claude/app-remplacement-images`).
7. **Registre** : consigner la demande et la date de retrait dans `rapports/images/inventaire-droits-17-12.json` (ou son successeur) et répondre au demandeur.

Le fichier source reste dans le dépôt (historique) mais n'est plus publié. Pour une suppression définitive demandée, retirer aussi le fichier de `src/` puis lancer `python3 tools/controle_photos.py`.
