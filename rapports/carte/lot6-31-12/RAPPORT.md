# Lot 6 — finitions premium carte (site + appli) — 31/12/2026

Base : `claude/carte-fiches-lot5` @ b5ee95ac (PR #316, brouillon, inchangée). Branche : `claude/carte-fiches-lot6`.
Aucune fusion, publication, soumission aux stores, distribution aux testeurs, migration serveur, modification de workflow ni surveillance programmée.

## 1. Changements du lot 6 (isolés)

| Fichier | Nature |
|---|---|
| `app/ui/appli-carte*.{js,css}` → `src/` | déplacés (`git mv`) : moteur commun chargé par la page carte du site **et** par l'appli (même page) ; aucune dépendance native |
| `src/carte-site.css` (nouveau) | règles site uniquement (`html:not([data-appli])`) : colonne de travail ≥ 900 px, mobile, paysage, plein écran |
| `src/carte.js` | crochets natifs (`__CARTE_*`), colonne 380–420 px, cadrage du repère choisi dans la partie libre, bouton « Quitter » du plein écran, lignes « Secret à découvrir » |
| `src/atlas.js` | secrets masqués dans les groupes et les étiquettes de carte |
| `src/appli-carte.js` | visionneuse photo (04/05), partage précis (06), anti-spoiler (11), vignette agrandissable, liens propres sur le site |
| `src/appli-carte-l4.js` | colonne « Zone visible » (07), collecte avec pause/arrêt (08), Mes vues (02) |
| `scripts/build.mjs`, `scripts/app-bundle.mjs` | chargement des 4 fichiers sur le site ; l'appli ne recopie plus, elle vérifie leur présence et les crochets |
| `app/scripts-ci/essai-l6.cjs` (nouveau), `essai-fiches.cjs` | parcours du lot 6 ; sélecteur de visionneuse |

Les écrans 01, 03, 04, 05, 06, 09 et 10 existaient en partie : ils ont été repris selon les maquettes. Les écrans 02, 07, 08 (colonne du site) et 11 sont nouveaux.

## 2. Résultats des contrôles (simulation Chromium / Playwright)

| Essai | Résultat |
|---|---|
| `npm test` | 918 pages · 0 erreur · 0 alerte · lastmod 27/27 |
| essai-carte (appli, 7 tailles + hors ligne + connecté) | 30/30 · 31/31 connecté |
| essai-fiches (320, 390, 1024, 1440, 844×390) | 35/35 · 35/35 · 32/32 · 32/32 · 32/32 |
| navigation | 18/18 |
| migration 1.0.2 → lot 6 | 8/8 (202/202 repères trouvés relus, 7 clés intactes) |
| essai-panneau · zoom | conformes · image médiane 16,7 ms, p95 33,4 ms (CPU ×4) |
| essai-l4 (appli, 9 configurations) | 68/68 partout |
| essai-l5 (appli, 8 configurations) | 36/36 partout ; a11y 10/10 (390 et 300×650) |
| essai-l6 appli (320, 390, 430, 768, 1024, 1440, 844×390) | 31/31 partout |
| essai-l6 site (320, 390, 430, 768, 899, 844×390) | 31/31 · colonne (900, 1024, 1440) 33/33 |
| app-bundle + app-verifier | 923 pages, 124,8 Mo · 0 erreur · marge 15,2 Mio sous 140 Mio |
| SEO (seo-diff) | 0 changement titre/description/H1/canonical/robots ; seul le texte de `carte/` change ; sitemap.xml et robots.txt identiques ; canonical et robots de la carte identiques |
| seo_registre | mêmes alertes qu'au lot 5 (référence ancienne : `vapid-stanier-55`, « > 10 titres ») — aucune nouvelle |

Parcours demandés : 07→08→pause→rechargement→reprise ✓ · 02→appliquer→annuler ✓ · 04→05→retour ✓ · 06→lien→11 (lien reçu avec filtres contraires + anti-spoiler du destinataire) ✓ · 10→objets manquants ✓ · hors ligne ✓ · invité/compte ✓.

Défauts trouvés et corrigés pendant le lot : repère couvert par la fiche à 320 × 568 (site et appli ; la fiche défile désormais en elle-même), téléphone en paysage (fiche à gauche dans l'appli, à droite sur le site, cadrage adapté), bouton Partager qui faisait passer la fiche sur deux lignes à 320 px, noms de secrets visibles dans les groupes, en-tête du site masqué par une règle de l'appli, barre de la visionneuse invisible.

### Restent ouverts (signalés, non corrigés)
- Lien reçu dans l'appli vers 1.0.2 : la migration lot 6 → 1.0.2 n'a pas pu être rejouée (l'ancien script d'essai lit `C.trouves`, absent de 1.0.2) ; le sens 1.0.2 → lot 6 est vérifié. Aucune clé de stockage n'a été renommée par le lot 6.
- Site sur téléphone en paysage (844 × 390) : les essais propres à l'appli (gestes corrigés uniquement dans le paquet de l'appli, annulation « trouvé ») ne passent pas tous sur le site. C'était déjà le cas sur le site avant ce lot, mais ce n'est pas mesurable : le site du lot 5 n'expose pas l'interface d'essai.
- En-tête du site à 1024 px : débordement horizontal de 99 px, présent sur toutes les pages au lot 5 (hors périmètre de la carte, non modifié).
- Photo du Paradise Garage : donnée existante marquée « Illustration IA – aspect du lieu non vérifié ». Elle est affichée comme telle ; elle n'a pas été modifiée.

## 3. Mesures (appli, 2 passages, comparées au lot 5)

| | Lot 5 | Lot 6 |
|---|---|---|
| Démarrage | 26 requêtes · 6,03 Mo | 27 requêtes · 6,07 Mo |
| Zoom p95 | 29,8–35,9 ms | 32,6–33,6 ms |
| Recherche (affichage médian) | 186–198 ms | 183–187 ms |

La requête en plus correspond à `carte-site.css` (1,8 Ko compressé), nécessaire au plein écran commun au site et à l'appli. L'écart est négligeable.

## 4. Fiabilité des données (aucune donnée ajoutée : pas de nouvelle source vérifiée)

Repères visibles : **9 094**.

Totaux par critère (non additionnables, un repère peut cumuler plusieurs critères) :
- sans image : 8 147 ;
- sans indice précis : 2 349 ;
- secteur estimé : 7 648.

Recouvrements :
- image + indice : 2 019 ;
- image + secteur : 7 320 ;
- indice + secteur : 1 989 ;
- les trois : 1 941 ;
- au moins un critère : 8 757.

**Prioritaires : 2 349**. Ils sont répartis ainsi :
- collection : 928 ;
- activités : 462 ;
- véhicules : 357 ;
- commerces : 178 ;
- argent : 140 ;
- services : 118 ;
- missions : 73 ;
- armes : 71 ;
- secrets : 22.

Le détail est dans `reperes-prioritaires.csv` (séparateur `;`). Colonnes : id, catégorie, sous-type, secteur, données manquantes, source interne, action proposée.

Les quatre cas demandés :
- **Saw** (`o-easter-egg-035`) : position à l'échelle d'une zone, une seule source communautaire, sans image. Il reste « à vérifier ».
- **Chariot de Red Dead Redemption** (`o-easter-egg-283`) : relevé sur capture, position à l'échelle d'une zone, source communautaire unique.
- **Cache du club de motards** (`o-random-event-837`) : relevé sur capture, position à l'échelle d'une zone, source communautaire unique.
- **Caisses jaunes** : 1 040 au total (732 relevées sur capture, 308 relevées sans capture). Toutes sont en « Position approximative ». 329 n'ont pas d'indice précis et aucune n'a d'image.

## 5. Captures et vidéo

Les fichiers sont dans le dossier `captures/` :
- `c07-site1440` : comparaison avant/après du site sur ordinateur ;
- `c-site390` : comparaison avant/après du site sur mobile ;
- `c01`, `c04`, `c05` : comparaisons avant/après de l'appli à 390 px ;
- `c10` : comparaison avant/après sur tablette (1024 × 768) ;
- `apres-mobile` : écrans 01 à 06 et 11 ;
- `apres-site` : écrans 07, 08 et 09 ;
- `apres-tablette` : écran 10 ;
- `lot6-appli.mp4` : vidéo du parcours complet dans l'appli, 40 s.

## 6. Plan de retour arrière
Rien n'est fusionné. Pour revenir en arrière, il suffit de ne pas fusionner la PR. Si elle était fusionnée plus tard : `git revert` du commit du lot 6. Dans ce cas :
- `app/ui/appli-carte*` reviennent à leur emplacement ;
- `scripts/app-bundle.mjs` redevient le recopieur du lot 5 ;
- aucune donnée ni clé de stockage n'est à migrer.

## 7. Simulation et appareils réels
Tout ce qui précède a été obtenu en simulation : Chromium, émulation tactile, tailles d'écran. **Aucun essai sur iPhone ni sur Android n'a été réalisé.**

Points à vérifier sur appareil, sans les présumer :
- plein écran sur iOS (l'API Fullscreen est absente dans WKWebView ; c'est le mode CSS « explorer » qui est utilisé) ;
- feuille de partage native (`Capacitor.Plugins.Share`) : sa présence dans le binaire 1.0.2 n'est pas vérifiée. À défaut, l'appli bascule sur `navigator.share`, puis sur la copie du lien ;
- bouton retour système d'Android : il n'est pas traité spécifiquement, seule la touche Échap l'est ;
- pincement dans la visionneuse avec de vrais doigts ;
- zones sûres (encoche, barre d'accueil).

### Fiche d'essai iPhone / Android (à remplir par le testeur)

| # | Étape | Attendu | iPhone | Android |
|---|---|---|---|---|
| 1 | Toucher une caisse jaune | Fiche sans photo, pictogramme, « Prochain à trouver » | ☐ | ☐ |
| 2 | Filtres → Mes vues → Enregistrer, Renommer, Appliquer, Annuler | La vue est restaurée ; l'annulation rétablit les filtres et la caméra | ☐ | ☐ |
| 3 | Plein écran → Quitter | La carte occupe tout l'écran ; « Quitter » est atteignable sous l'encoche | ☐ | ☐ |
| 4 | Garage avec photo → vignette → pincer, double toucher, fermer | Zoom centré sous les doigts ; 100 % ↔ 250 % | ☐ | ☐ |
| 5 | Partager → Partager le lien / Copier | Feuille native ou « Lien copié » ; le lien ouvre la fiche du site | ☐ | ☐ |
| 6 | Ouvrir un lien de secret avec l'anti-spoiler actif | Nom caché, « Révéler ce secret » | ☐ | ☐ |
| 7 | Collecte de 5 étapes → pause → fermer l'appli → rouvrir → Reprendre | La collecte reprend à l'étape suivante | ☐ | ☐ |
| 8 | Hors ligne (mode avion) : carte, Mes vues, partage | Carte et vues fonctionnent ; le partage propose la copie | ☐ | ☐ |
| 9 | Retour système (Android) dans la visionneuse et le partage | Fermeture du dialogue, pas de sortie de l'appli | — | ☐ |
| 10 | Mise à jour depuis 1.0.2 | Repères trouvés, favoris et progression conservés | ☐ | ☐ |

## 8. Conclusion
- **Publiable sur le site** (après votre accord) : tout le lot 6 web (07, 08, 09, 11, Mes vues, visionneuse, partage, plein écran). Seul le texte de la page `carte/` change ; aucune page indexable n'est ajoutée ; titre, description, H1, canonical, sitemap et robots sont inchangés.
- **Données seules compatibles 1.0.2** : aucune. Le lot 6 ne modifie aucune donnée. Ses apports sont du code (JS/CSS), qui n'est jamais livré par mise à jour de contenu.
- **Nouvelle version native nécessaire** pour l'appli : le nouveau code est intégré au paquet `www`, il faut donc une nouvelle compilation iOS/Android. Aucun plugin natif n'est ajouté : le partage natif utilise `Capacitor.Plugins.Share` s'il est présent, sinon une solution de repli.
