# Méga-audit GTA6Facile — rapport d'étape (22/12/2026)

Audit en lecture seule. Rien n'a été corrigé, fusionné, publié ou compilé. Aucun accès à Supabase ni aux données de production (seulement des lectures HTTP publiques).
Référence : main 8cf08373 (= version en ligne, d'après `assets/publication.json`) + appli `claude/app-refonte-mobile` 7b4dfe2e (TestFlight 93).
Moteur : Chromium uniquement. WebKit est bloqué par le proxy (non contourné). Pas de simulateur iOS. Aucun appareil réel.

## 1. Volumes réels
| Élément | Volume | Couverture du contrôle |
|---|---|---|
| Pages HTML construites | 832 (815 indexables, 17 noindex) | 100 % statique ; 825 ouvertes dans le navigateur ×2 formats (les 7 autres : admin, appli, redirections) |
| URL du sitemap en ligne | 811 (808 en 200 ; 3 en 503 au 1er passage, 200 au 2e) | 100 % |
| Images du site (hors appli) | 2 442 fichiers, 193 Mo | 100 % présence et poids ; 459 photos comparées par empreinte visuelle |
| Repères de carte | 8 172 (+ 6 étiquettes) | 100 % contrôles automatiques ; 0 % vérification de position en jeu |
| Véhicules / armes / missions / codes / cartes / glitchs / astuces | 330 / 99 (+132 variantes) / 137 / 61 / 480 (18 séries) / 16 / 65 | 100 % traçabilité interne ; vérification externe par **échantillon** seulement (§ 3) |
| URL de sources internes | 1 110 | 100 % testées (accès simple, sans contournement) |
| Branches distantes | 170 | 4 branches appli comparées à main |
| Écrans de l'appli | 42 états × 8 formats | 100 % de la liste du banc |

## 2. Anomalies (P0 bloquant → P3 mineur)
| # | Prio | Où | Problème | Preuve | Cause probable | Correction proposée | Risque de régression |
|---|---|---|---|---|---|---|---|
| 1 | P1 | Appli, fiche arme, iPad et iPhone en paysage | Erreur JS à l'ouverture d'une fiche arme quand l'écran est large : le comparateur liste + fiche ne se branche pas | `TypeError … brancherArmes (ui.js:322)` à 1024×1366 et 956×440 | `brancherArmes($('.md'))` alors que `.md` est absent de l'écran « a » | Tester l'existence de `.md` ou générer la vue maître-détail comme pour les véhicules | Faible (code isolé) |
| 2 | P1 (à confirmer sur appareil) | Appli, iPhone en paysage | Le rail de navigation et les contenus ne tiennent pas compte de l'encoche latérale (Dynamic Island) | Paysage autorisé dans Info.plist ; `viewport-fit=cover` ; aucun `safe-area-inset-left/right` dans app/ui | Mise en page pensée pour le portrait | Ajouter les marges latérales sûres, ou bloquer le paysage sur iPhone | Moyen (toutes les vues larges) |
| 3 | P2 | Production, 4 pages | Titres/H1 changés en ligne par l'administration (contenu Supabase), absents du registre d'autorisations SEO : astuces/operations-gangs (titre, description, H1), astuces/caches-argent (titre, H1), dossiers/codes-coffres (H1) ; 2 pages créées : dossiers/operations-gangs, dossiers/caches-argent | a2-production.json | Modifications faites via l'admin, hors dépôt | Confirmer qu'il s'agit de tes modifications ; si oui, les inscrire au registre | Nul (constat) |
| 4 | P2 | Données missions | 30 missions facultatives contre 27 chez GTABase (107 principales identiques) ; 3 facultatives sans GTABase (Tyrone, Take Out Kitty Litter, Spin On This) | missions.json, recherche du 22/12 | Sources secondaires | Classer ces 3 en « À confirmer » si ce n'est pas déjà affiché | Faible |
| 5 | P2 | Sources internes | 55 pages GTABase citées n'existent plus (404) ; 10 images gta.wiki citées en 404 ; 33 pages gta6guide.fr en 503 | a4b-urls-sources.json | Pages déplacées ou renommées | Remplacer ou réarchiver les liens dans `data/*.json` (traçabilité seulement, rien de public) | Nul |
| 6 | P2 | Carte | 8 150 repères sur 8 172 ont le statut interne « à vérifier » (source communautaire OGM) ; 6 919 ont une précision « zone » et 1 238 « exacte » | a3-carte.json | Import communautaire | Montrer la précision dans la bulle du repère (proposition, aucune modification) | Faible |
| 7 | P2 | Site, SEO (lecture) | H1 identiques entre encyclopedie/<lieu> et lieux/<lieu> (5 lieux) : risque de cannibalisation | a1-site-statique.json | Deux rubriques pour le même lieu | Proposition seulement (gel SEO) | — |
| 8 | P3 | Site | 182 pages indexables de moins de 200 mots (véhicules 95, astuces 33, armes 22…) | a1 | Fiches courtes | Enrichir le corps du texte (autorisé par le gel) | Faible |
| 9 | P3 | Site | 145 images de plus de 400 Ko (maximum 1 009 Ko : catalogue-hd/ped-scorcher.webp) ; 8 photos de fiche de moins de 640 px de large (hvy-mixer 299 px) | a1, a5 | Sources d'origine | Recompresser les images lourdes | Faible |
| 10 | P3 | Site | Environ 20 images jamais citées (assets/m-*.webp, hx-*.webp, 6 photos-lieux) | calcul indexé | Restes d'anciennes versions | Nettoyage après validation | Faible |
| 11 | P3 | Carte | 46 repères au large, hors du fond de carte déclaré (épaves, pêche, îlots) mais atteignables (marge de 1 200) ; 6 paires de doublons de même nom à moins de 15 unités (épaves/plongées, doublon d'or/trésor, Hamlet Pawn) ; 35 groupes de coordonnées identiques | a3 | Données communautaires superposées | Fusionner ou décaler les doublons après vérification | Faible |
| 12 | P3 | Appli, iPhone en paysage, fiche véhicule | Photo du héros rognée de 51 % (grotti-cheetah-95) | banc audit 844×390 | Cadrage 16:9 sur une hauteur réduite | `contain` en paysage | Faible |
| 13 | P3 | Site | 6 pages de redirection (meta refresh + canonical) sans noindex | a1 | Redirections statiques | Aucune action requise (GitHub Pages) | — |
| 14 | P3 | Outils de compilation de l'appli | 16 alertes npm (1 critique : tar ; 10 élevées) dans @capacitor/cli, @capacitor/assets, sharp | npm audit | Dépendances de compilation, **non embarquées** dans l'appli | Mettre à jour lors d'une prochaine maintenance | Moyen (chaîne de compilation) |

Aucune anomalie P0 trouvée.

## 3. Fiabilité des informations
- Interne (100 %) :
  - véhicules : 290 « confirmé », 36 « non confirmé », 4 « à confirmer » ; prix et obtention presque toujours absents (327 sur 330 sans méthode d'obtention), donc rien d'inventé ;
  - armes : 92 confirmées, 7 à confirmer ;
  - codes : 1 confirmé, 60 publiés avec la mention « Code documenté, non testé » ou « Code à vérifier » (vérifié sur la page) ;
  - glitchs : 1 seul public, « fonctionnel » (conforme à la règle) ;
  - astuces : 12 confirmées, 49 à vérifier, 1 sans source (vitello-cyberlines).
- Externe, **échantillon de 4 points, non exhaustif** :
  - **Confirmées** :
    - 480 cartes en 18 séries (Red Bull, The Droid Guy, MeowDB) ;
    - 61 codes de triche (TrueAchievements) ;
    - 39 opérations de gangs, 8 gangs + « autres criminels » (GTABase, egw.news).
  - **Contradictoire** : le nombre de missions facultatives (voir anomalie 4). Rockstar n'a publié aucun total officiel.
- Pour aller plus loin, il faut vérifier élément par élément sur GTABase ou GTA Wiki (lot suivant, plusieurs milliers de requêtes à cadencer).

## 4. Fonctionnel et visuel
- Site, 825 pages × 2 formats (mobile 390×844, ordinateur 1280×800), après défilement complet de chaque page :
  - 0 erreur JS, 0 fichier manquant, 0 image cassée, 0 texte parasite, 0 débordement horizontal ;
  - 0 page avec CLS > 0,1 et 0 page avec LCP > 2,5 s (serveur local, donc sans latence réseau) ;
  - le détecteur a été validé sur une page témoin piégée (5 défauts injectés, 5 détectés).
- Appli, 42 états, formats 440×956, 375×667, 360×800, 820×1180 : 0 anomalie (banc du 22/12).
- Appli, formats 412×915, 1024×1366 (iPad), 956×440 et 844×390 (paysage) : 22 signalements.
  - 2 sont réels : anomalies 1 et 12.
  - Les 20 autres sont de faux positifs du banc : son encoche simulée en haut ne s'applique pas à la mise en page large, et il cherche la barre du bas alors que l'écran large utilise un rail latéral.
- Comptes : maquette locale uniquement (banc sep du 22/12 : aucune erreur). Aucun compte réel touché.
- Hors ligne : banc hors-ligne OK (22/12).

## 5. Sécurité et confidentialité (revue défensive)
- Aucun secret dans le dépôt : recherche par motifs (clés AWS, Google, Stripe, clés privées, jetons service_role). Une seule occurrence, dans la documentation (`INSTALLER-SUR-IPHONE.md`), et ce n'est pas une valeur.
- Supabase (lecture des fichiers SQL) :
  - RLS activé sur `espace`, `admins`, `contenu` et `glitch_votes` ;
  - chaque utilisateur n'accède qu'à ses propres lignes ;
  - `contenu` est modifiable par les seuls admins (`est_admin`, security definer) ;
  - suppression de compte en libre-service.
- Appli :
  - Android ne demande que la permission INTERNET ;
  - le manifeste de confidentialité iOS déclare e-mail, nom, identifiant, contenu utilisateur et interactions, sans suivi publicitaire ;
  - aucun traceur publicitaire sur le site (0 gtag/AdSense chargé).

## 6. Préparation App Store / Google Play
- Constaté dans le code :
  - connexion Apple proposée au-dessus de Google ;
  - suppression de compte dans l'appli, avec révocation Apple ;
  - manifeste de confidentialité présent ;
  - `ITSAppUsesNonExemptEncryption` renseigné ;
  - Android cible le SDK 36 ;
  - mentions légales et confidentialité en ligne.
- Risques :
  - anomalies 1 et 2 (iPad et paysage sont déclarés pris en charge ; les testeurs d'Apple utilisent souvent un iPad) ;
  - signature AAB en attente.
- À faire valider par un juriste : l'usage des marques et des visuels Rockstar/Take-Two (réponse de Take-Two attendue) et la conformité RGPD de la politique de confidentialité.

## 7. Limites
- Pas de WebKit ni de simulateur iOS, et aucun appareil réel : le rendu Safari et l'appli native ne sont pas prouvés ici.
- Vérification externe des données limitée à un échantillon déclaré.
- Positions de la carte non vérifiables sans le jeu.
- Performances mesurées en local.

## 8. Plan de correction proposé (après ton accord)
1. Anomalies 1, 2 et 12 dans l'appli, puis un banc dédié iPad/paysage (correction de ses faux positifs).
2. Anomalies 3 et 5 : registre SEO et liens de sources.
3. Anomalies 4, 6 et 11 : données et carte.
4. Anomalies 8 à 10 : contenu et images.
5. Anomalie 14 : maintenance des dépendances.

Prêt pour publication ? Le site en ligne : aucun blocage constaté. L'appli : pas avant la correction des anomalies 1 et 2 (iPad et paysage).
