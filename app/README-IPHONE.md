# Appli GTA6Facile : tout piloter depuis l'iPhone

L'appli (iOS + Android) est construite **à partir du site** : aucune page n'est écrite deux fois.
`data/` + `src/` → `scripts/build.mjs` → `docs/` (le site, inchangé) → `scripts/app-bundle.mjs` → `app/www/` (l'appli).

## Où se trouve quoi
| Élément | Emplacement |
|---|---|
| Branche de référence de l'appli | `main`, commune au site et à l'appli depuis le 24/12/2026 (les anciennes branches `app-*` ne servent plus) |
| Projet Capacitor (Android, iOS, icônes, réglages) | dossier `app/` |
| Fabrication du contenu de l'appli | `scripts/app-bundle.mjs` |
| Contrôle des liens et fichiers de l'appli | `scripts/app-verifier.mjs` |
| Compilation et essais automatiques | `.github/workflows/app.yml` (« Application mobile ») |

## Lancer une compilation
1. Appli **GitHub** → dépôt `gta6-ultimate-v2` → onglet **Actions**.
2. Choisis **Application mobile** : chaque envoi sur `main` qui touche l'appli lance automatiquement le travail.
   Pour la relancer : ouvre la dernière exécution → **Re-run all jobs**.
3. Lien direct : https://github.com/y769d459yn-hub/gta6-ultimate-v2/actions/workflows/app.yml

Le bouton « Run workflow » n'apparaîtra qu'une fois ce fichier présent sur `main` (règle de GitHub) : d'ici là, la relance se fait par « Re-run all jobs ».

## Ce que fait chaque compilation (environ 15 à 25 min)
| Étape | Rôle | Résultat |
|---|---|---|
| Le site n'est pas modifié | refuse toute modification d'un fichier du site, reconstruit le site et lance ses contrôles | ✅ ou ❌ |
| Contenu de l'appli | fabrique `app/www` et vérifie chaque lien et fichier | ✅ ou ❌ |
| Android | compile l'APK de test, l'installe sur un téléphone Android virtuel, ouvre 8 pages | APK + captures |
| iOS | compile l'appli pour le simulateur (sans signature), la lance sur un iPhone virtuel | captures |

## Voir les résultats sur l'iPhone
Ouvre l'exécution terminée → en bas, **Artifacts** :
- `android-captures` et `ios-captures` : captures d'écran et rapport (`rapport.txt`) ;
- `android-apk-test` : l'APK (installable seulement sur un téléphone Android).

Astuce : sur iPhone, les artifacts se téléchargent en .zip ; l'app **Fichiers** les ouvre d'un toucher.

## Sécurité
- Aucune clé, aucun certificat, aucun mot de passe dans le dépôt (il est public). Le fichier `app/.gitignore` refuse `*.keystore`, `*.jks`, `*.p12`, `*.p8`, `*.mobileprovision`.
- Les clés de signature (phase suivante) iront dans **Settings → Secrets and variables → Actions** du dépôt, jamais dans un fichier.

## Prochaines étapes qui demanderont ton intervention
| Quand | Quoi | Où |
|---|---|---|
| Avant TestFlight | compte Apple Developer (99 €/an) | https://developer.apple.com/programs/enroll/ |
| Avant TestFlight | clé API App Store Connect (rôle « App Manager ») ajoutée en secret GitHub | https://appstoreconnect.apple.com/access/integrations/api |
| Avant Google Play | compte Google Play Console (25 $) | https://play.google.com/console/signup |
| Une seule fois | vérifier l'accès à un **téléphone Android physique** (Android 10+, une minute, un téléphone emprunté suffit) | appli Play Console sur ce téléphone |
| Avant la production Android | test fermé : **12 testeurs pendant 14 jours** (compte personnel) | Play Console → Tests → Test fermé |

## Phase 2 : ce que l'appli sait faire en plus
| Fonction | Détail |
|---|---|
| Barre du bas | Accueil, Carte, Guides, Favoris, Profil (la recherche reste en haut) |
| Partage natif | feuille de partage du téléphone, avec le lien public `https://gta6facile.fr/…` |
| Hors connexion | toutes les pages, cartes et images normales sont dans l'appli ; un bandeau prévient quand le réseau manque |
| Connexion | e-mail (déjà en place) et Google via le navigateur du téléphone ; Apple prêt mais désactivé (`APPLE_ACTIF` dans `app/natif.js`) |
| Liens profonds | `fr.gta6facile.app://vehicules/pegassi-infernus` ouvre la fiche dans l'appli |
| Mises à jour du contenu | **données seulement** (`data/*.json`), jamais de code ; chaque fichier est vérifié (taille, empreinte sha256, JSON lisible) ; la version précédente est gardée et l'appli y revient seule si la nouvelle pose problème |

## À faire de ton côté (gratuit, plus tard)
1. **Supabase** → Authentication → URL Configuration → *Redirect URLs* : ajouter `fr.gta6facile.app://auth` (sinon Google ne revient pas dans l'appli).
2. **Mises à jour du contenu à distance** : rien n'est en ligne pour l'instant. Quand tu le voudras, `node scripts/app-contenu.mjs` prépare le paquet (`app/contenu-distant/`) à publier dans `https://gta6facile.fr/appli/contenu/` : cela ajoute un dossier au site, donc seulement avec ton accord.
3. **Apple** (avec le compte payant) : activer « Sign in with Apple » dans Supabase, puis `APPLE_ACTIF = true`. Obligatoire pour l'App Store puisque Google est proposé.

## Phase 3
- **Profil → Mon 100 %** : pourcentage global (missions, objets, astuces) et détail par type d'objet, hors connexion, synchronisé avec le compte.
- **Profil → Notifications** : choix enregistrés ; envoi à activer plus tard (voir `app/DROITS-ET-STORES.md`).
- **Droits, nom de l'appli, AdMob** : inventaire et recommandations dans `app/DROITS-ET-STORES.md`.

## Mises à jour automatiques du contenu (en service depuis le 03/12/2026)
- À chaque mise en ligne du site (« Publier le site »), le paquet `https://gta6facile.fr/appli/contenu/` est refait.
- L'appli prépare un dossier de version complet avec son module natif `ContenuPlugin` (Android et iOS), n'y remplace que les fichiers changés, et l'affiche au prochain démarrage (mécanisme officiel de Capacitor, « serverBasePath »). Environ 100 Mo de place en plus. Voir `AUDIT-FINAL.md` § 5.
- **Si le code du site change** (nouvelle fonction, nouveau design) : l'appli prend les données et les images, mais pas les pages, jusqu'à la version suivante sur les stores.
- L'appli consulte le paquet au démarrage, au retour dans l'appli et au plus toutes les heures. Elle télécharge seulement ce qui a changé.
- Plus de 5 Mo à télécharger : attente du **Wi-Fi**.
- **Jamais de code** : toute page qui ajoute un script, un événement, une iframe ou un lien `javascript:` est refusée. Les fichiers `.js`, `.css` et `.svg` ne sont jamais pris.
- **Retour arrière** : l'appli garde la version précédente. Une version qui ne s'affiche pas sans erreur après 3 démarrages, ou une donnée illisible, est abandonnée.
- Côté site : `/appli/` est exclu des moteurs (`robots.txt`, pages en noindex avec leur canonique). Si l'étape échoue, le site est publié quand même, sans paquet.
