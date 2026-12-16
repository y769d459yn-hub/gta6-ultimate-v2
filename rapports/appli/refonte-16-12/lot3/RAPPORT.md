# Lot 3 de la refonte de l'appli (16/12/2026)

Branche `claude/app-refonte-lot3`, PR #256 en brouillon (base : lot 2). Rien n'a été fusionné, publié ni payé. Le site, le SEO et Supabase n'ont pas été modifiés (`docs/` est intact).

## Réalisé

| Écran | Contenu | Stockage (le même que sur le site) |
|---|---|---|
| Guides (onglet) | 14 rubriques, avec la progression de chacune | — |
| Collections | 21 types et 3 246 emplacements : progression globale et par type ; détail par secteur avec les filtres Tous, À trouver et Trouvés ; lien vers la carte pour chaque objet | `lg:carte-trouves` |
| Codes | 61 codes : procédure d'activation (PS5 et Xbox), avertissement, recherche, catégories, croix directionnelle dessinée, condition de déblocage, favori | `lg:favs` |
| Astuces | 65 astuces : recherche, catégories, « lue », fiche avec la réponse, les étapes et « À savoir », favori | `lg:done`, `lg:favs` |
| Secrets | 96 secrets répartis en 11 volets : recherche, étapes numérotées, lien vers la carte (69 secrets), divergences entre sources, FAQ | — |
| Profil (onglet) | État du compte, progression (histoire, collections, armes, astuces), garage, favoris, mode sans spoiler, compte et synchronisation, actualités, fiabilité, confidentialité, Instagram | `lg:prefs` |

- La fiabilité des codes reprend exactement le libellé de la page Codes du site. Aucun code n'est présenté comme plus sûr que sur le site.
- Navigation sur iPad : les pages du guide ont la même barre latérale que la nouvelle interface. Les liens du site et les réseaux sociaux sont masqués de l'en-tête. La recherche, les favoris, les notifications et le menu restent visibles.
- Toutes les tailles d'écran : un bouton Retour a été ajouté dans l'en-tête des pages du guide. Les transitions animées entre pages sont désactivées dans l'appli, car elles produisaient une erreur.
- L'accueil mène aux nouveaux écrans. Les onglets Guides et Profil sont actifs selon l'écran affiché.

## Tests (navigateur Chromium qui simule les appareils ; ce ne sont pas des appareils physiques)

- `app-bundle` + `app-verifier` : 749 pages, 120,8 Mo, 0 erreur, 0 alerte. `npm test` : 0 erreur.
- Interactions sur iPhone et iPad (`test-lot3.cjs`) : tout est conforme.
  - Un objet marqué trouvé dans l'appli apparaît trouvé sur la page du site.
  - Un code mis en favori et une astuce marquée lue sont repris par le site.
  - Le mode sans spoiler est enregistré.
  - Le bouton Retour fonctionne, et la barre latérale iPad mesure 88 px.
  - 0 erreur JavaScript, 0 appel externe.
- Régressions des lots 1 et 2 : conformes, 0 erreur.
- Captures (27) : iPhone, Android, iPad portrait et iPad paysage, dans `captures/`.

## Données manquantes (état actuel)

| Rubrique | Disponible | Manquant |
|---|---|---|
| Véhicules | photo 303/362, statistiques 137/362, prix 106/362, repères 192/362 | 59 photos, 225 statistiques, 256 prix |
| Armes | stats 26/73, prix 53/73, lieu sur carte 55/73, présence confirmée 55/73 | 73 photos (pictogrammes conservés), 47 statistiques |
| Codes | combinaison connue 61/61 | 1 seul code recoupé ; 34 « à vérifier », 23 documentés non testés, 3 contradictoires |
| Astuces | confirmées 12/65 | 49 à vérifier, 4 provisoires |
| Secrets | lien carte 69/96 | 27 sans emplacement sur la carte |

Photos : aucune nouvelle source autorisée trouvée pour ce lot. GTA Wiki (402), GTABase (403) et l'API fandom (refusée) n'ont pas été contournés. Les images de NiaDB appartiennent à des tiers. Les pictogrammes restent en place, et aucune image n'est inventée ni générée.
