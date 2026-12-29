# Kit d'acquisition : rien n'est publié sans l'accord du propriétaire

## 1. Liens vérifiés (29/12/2026)
| Usage | Lien | Contrôle |
|---|---|---|
| Lien officiel App Store | `https://apps.apple.com/fr/app/gta-6-facile/id6848823019` | répond 200 |
| QR code vers ce lien | `qr-app-store.png` (984 px) et `qr-app-store.svg` | relu par un décodeur : même lien |

## 2. Badge « Télécharger dans l'App Store »
- **Source** : à prendre uniquement sur l'outil officiel d'Apple, Marketing Tools.
  - Adresse : https://toolbox.marketingtools.apple.com/fr-fr/app-store/fr/app/6848823019
  - Choisir la version noire, en français, en SVG.
- **Pourquoi il n'est pas fourni ici** : ce site est bloqué dans l'environnement de travail. Aucun badge recopié ailleurs n'est fourni : Apple interdit de le modifier.
- **Règles d'Apple** : ne pas changer les couleurs ni les proportions ; garder une marge autour ; même hauteur que les autres badges éventuels.

## 3. Liens de campagne (suivi gratuit dans App Store Connect → Analytics → Acquisition → Campagnes)
- **Modèle** : `https://apps.apple.com/app/apple-store/id6848823019?pt=JETON&ct=CAMPAGNE&mt=8`.
- **JETON** : le « jeton du fournisseur » (pt), propre à ton compte.
  - Il se trouve dans App Store Connect → Analytics → Acquisition → Campagnes → « Générer un lien de campagne ».
  - Il ne peut pas être deviné ; ce générateur donne directement le lien complet.
- **CAMPAGNE** : 30 caractères au plus.
- **Données** : elles apparaissent sous 24 h, et seulement pour les utilisateurs qui partagent les données d'analyse avec les développeurs.

| Canal | ct proposé |
|---|---|
| Site GTA6Facile.fr (bouton) | `site-bouton` |
| Site (bannière d'accueil, si acceptée) | `site-accueil` |
| Instagram (bio) | `instagram-bio` |
| Instagram (story) | `instagram-story` |
| TikTok (bio) | `tiktok-bio` |
| Facebook (page) | `facebook-page` |
| QR code (affiche, vidéo) | `qr-code` |

Une fois le jeton connu, je peux régénérer le QR code avec `ct=qr-code`.

## 4. Bouton sur le site : proposition sans changement SEO
- **Emplacement** : bas des fiches et du menu, et petite carte « Disponible sur iPhone et iPad » sur la page d'accueil. Le pied de page est commun à toutes les pages.
- **Contenu** : badge officiel + lien de campagne `site-bouton`, en `rel="noopener"`, ouvert dans un nouvel onglet.
- **Ce qui ne change pas** : titres, descriptions, H1, URL, canonicals, robots.txt et sitemap. C'est un ajout dans le corps des pages, autorisé par le gel du 11/12.
- **iPhone** : la bannière native d'Apple est une autre option, mais elle passe par une balise `<meta name="apple-itunes-app" content="app-id=6848823019">` dans l'en-tête des pages. Proposition à valider séparément.
- **Mise en œuvre** : sur une branche du site, après ton accord ; aucune publication sans validation.

## 5. Plan de lancement sur les réseaux (brouillon : rien n'est publié)
| Jour | Instagram | TikTok | Facebook |
|---|---|---|---|
| J0 | Carrousel des 8 visuels + lien en bio | Vidéo d'aperçu (29 s), avec la carte en premier | Publication + lien de campagne |
| J+2 | Story « Codes PS5 / Xbox » (visuel 3) | Vidéo courte : « Les 61 codes, hors ligne » | — |
| J+5 | Story « Ne manque aucune mission » | Vidéo « Carte : 9 199 repères » | Rappel « gratuit, sans pub » |
| J+10 | Bilan, invitation à laisser un avis | — | — |

Règles :
- Captures de l'appli uniquement, aucune image du jeu.
- Mention « Guide de fan non officiel ».
- Aucune publicité payante.

## 6. Tableau de suivi hebdomadaire
Fichier `suivi-hebdomadaire.csv`.
- **Remplissage** : chaque lundi, avec les chiffres réels d'App Store Connect → Analytics (et de la Search Console pour le site). Aucune donnée n'est inventée ; une case reste vide si le chiffre n'est pas disponible.
- **Positions** : à relever à la main dans l'App Store, ou avec l'API publique (valeur indicative).
