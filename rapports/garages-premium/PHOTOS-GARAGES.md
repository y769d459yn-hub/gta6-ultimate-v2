# Photos des 21 garages — registre (29/12/2026)

**Résultat : 0 / 21 garage n'a aujourd'hui une capture en jeu authentique dont l'utilisation est autorisée.** Aucune image n'est donc affichée : les cartes et fiches utilisent une présentation typographique aux couleurs de la catégorie (l'illustration générique de porte de garage a été retirée).

Règle appliquée : captures en jeu authentiques de GTA 6 uniquement, utilisation autorisée ; ni IA, ni illustration de remplacement, ni photo réelle, ni autre GTA, ni association approximative.

## Garages avec un candidat identifié (autorisation nécessaire)

| Garage | Source | Nature | Droits | Statut |
|---|---|---|---|---|
| Port Gellhorn Station Garage | GTA Wiki — File:PortGellhornStationGarage-GTAVI.png | capture PS5 d'un joueur | « fair use » sur le wiki, aucune licence de réutilisation ; contenu du jeu (Take-Two) + auteur de la capture | candidat — autorisation Take-Two et de l'auteur requises |
| Paradise Garage | GTA Wiki — File:OfficialScreenshots-GTAVI-PromotionalWebsite-UltimateEdition-VapidBuggy04.jpg | capture officielle Rockstar (site promotionnel, Édition Ultimate), associée au garage par la page du wiki : contrôle visuel à faire | contenu Rockstar/Take-Two présenté en « fair use » sur le wiki ; politique Rockstar (10/01/2025) : pas de réutilisation hors vidéo non commerciale ; licence à demander à Take-Two | candidat — autorisation Take-Two requise |
| Shore Court Garage | GTA Wiki — page Shore Court Garage (captures « Exterior » et « Interior ») | captures PS5 d'un joueur (façade, intérieur) | aucune licence ; contenu du jeu (Take-Two) + auteur | candidat — autorisations requises |

## Garages sans capture exploitable trouvée (18)

- Mitchel Auto Center
- Persistence Road Garage
- 7th Avenue Garage
- Store n' Bolt
- Wyatt Motors
- Vela Rota Drive Garage
- Bonita Court Garage
- Atlantic Court Garage
- Thompson Court Garage
- NE 15th Street Garage
- Pegassi Residences Garage
- Del Rio Boulevard Garage
- Southside Storage
- Domestic Timbers
- Caledonia Boulevard Garage
- Scuttlebutt Drive Garage
- Diablo Roofing Garage
- McClane Garage

Les guides (PowerPyx, Beebom, RankedBoost, GTABase, LibertyCity) publient des captures pour plusieurs de ces garages, mais sans licence : chaque image demanderait l'accord de son auteur **et** de Take-Two. LibertyCity interdit expressément la copie.

## Sources examinées

| Source | Droits | Statut |
|---|---|---|
| LibertyCity.net — carte et pages des garages | conditions du site : « Copying to other sites is prohibited » | interdit |
| Open GTA 6 Map (fbritoferreira) — LICENSE | CC BY 4.0 pour les données et tuiles, mais « in-game screenshots belong to Rockstar Games and Take-Two Interactive and are not licensed here » | non couvert par la licence |
| Rockstar Newswire — captures officielles | aucune légende de garage, aucune condition de réutilisation ; politique Rockstar : licence via Take-Two | aucun garage identifié hors Paradise |
| PowerPyx, Beebom, RankedBoost, GTABase (guides) | captures de leurs auteurs, sans licence | autorisation de chaque auteur + Take-Two requise ; PowerPyx inaccessible le 29/12 (503) |

## Mise en ligne d'une photo autorisée

Une photo autorisée s'ajoute dans data/photos-lieux.json sous l'identifiant du repère (photo principale) ou « <repère>#facade », « #entree », « #interieur » (photos supplémentaires), fichier dans src/photos-lieux/ ; elle apparaît alors automatiquement dans la fiche, la liste, la carte, les garages proches et le comparateur.

Champs de l'entrée : `fichier`, `legende`, `credit`, `source`, `type: "lieu"`, et la preuve d'autorisation (date, auteur) à conserver dans ce registre. Contrôle visuel obligatoire (bon garage, bonne façade) avant publication.

## Mise à jour du 29/12 — illustrations IA intégrées (décision du propriétaire)
- 21 illustrations ChatGPT fournies par le propriétaire (WebP 1024 × 512, 2:1), associées par nom aux identifiants ; registre `data/illustrations-garages.json` (fichier fourni, empreinte, date, `valide: true`).
- Fichier d'origine conservé tel quel (pas de recompression) + miniature 480 × 240 ; `srcset` : la version 1024 est chargée dès que l'affichage est large (téléphone en une colonne, fiches), la miniature ailleurs. 2,8 Mo pour les 42 fichiers.
- Mention partout : « Illustration IA – aspect du lieu non vérifié » (badge « Illustration IA », légende de fiche, carte, site, ligne Fiabilité).
- Affichage en 2:1 (fiches, garages proches, comparateur, site) : image entière, sans recadrage latéral ; 21:8 sur téléphone en paysage.
- Contrôle : 21/21 associations exactes (site, carte du site, carte de l'appli, données de l'appli, 21 fiches ouvertes) ; 0 image cassée ; 0 requête externe (hors ligne) ; iPhone, iPad portrait/paysage, Android, site ; appli 136,7 Mo (limite 140) ; 0 changement SEO.
- Netteté : aucune image floue à l'affichage (1024 px affichée sur ~1 070 px sur iPhone, ~1 000 px sur la fiche iPad). Une version 1536 × 768 améliorerait seulement l'iPad en plein écran.
- Une capture authentique autorisée (data/photos-lieux.json) remplace l'illustration automatiquement.
