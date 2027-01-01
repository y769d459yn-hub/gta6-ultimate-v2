# GF Facile — Audit Android, 31 décembre 2026

Référence inspectée : branche `chatgpt/android-gf-facile`, commit `af34cbb9b9ffce697dd6e0d1c61a5b8ae1ea4e16`.
Cet audit ne vaut pas validation Google Play ni autorisation d'utiliser des contenus tiers.

## Inventaire

Les arbres Git `app/`, `src/` et `docs/` recensent 3 920 chemins de médias (extensions images, polices, audio, vidéo et modèles 3D), dont 2 984 blobs distincts. Les doublons sont conservés dans le CSV pour assurer la traçabilité. Les sources, les archives et les anciens assets de fiche ne sont pas tous embarqués. `app/www` est généré et n'est pas disponible dans les arbres inspectés.

| Famille | Chemins | Décision |
|---|---:|---|
| Photos, rendus et dérivés | 2500 | Exclure sans preuve individuelle |
| Tuiles, carte et vignettes | 934 | Vérifier les licences et droits sous-jacents ; sinon désactiver |
| Illustrations et substituts | 214 | Candidats à revue, pas autorisés automatiquement |
| iOS, archives, anciennes fiches | 142 | Hors nouvelle application Android |
| Autres | 86 | Revue individuelle |
| Android natif | 29 | Identité originale de remplacement préparée |
| Polices | 8 | Contrôler licence et notices |
| Ancienne identité commune | 5 | Ne pas recopier dans Android |
| Nouveaux visuels GF | 2 | Vérifier au moment de la nouvelle fiche |

## Risques repérés

- Le mode existant APP_IMAGES=originales dans scripts/app-bundle.mjs remplace certaines familles de photos mais pas l'ensemble des illustrations, références dynamiques ni tuiles. Il ne suffit donc pas à établir la conformité. Ne pas changer le mode commun : iOS et le site doivent rester inchangés.
- Les documents de provenance (photos, cartes, illustrations) n'établissent pas à eux seuls tous les droits nécessaires à la distribution. Les images issues d'un tiers ne sont pas automatiquement autorisées même si le tiers permet de les utiliser ; vérifier ce qu'il est habilité à licencier. Un média sans preuve reste exclu, notamment les captures de jeu. Ne pas enregistrer de preuve fictive.
- Les cartes et données de repères ne doivent pas être rendues via un chemin distant pour contourner cette exclusion. Si les droits ou la qualité ne peuvent être établis, masquer cette fonctionnalité et ne pas la promouvoir.
- Examiner aussi les textes, les noms, l'identité visuelle, les dépendances, les images incorporées, les liens distants et l'authentification. Des mentions purement descriptives, exactes et non trompeuses du jeu peuvent être distinguées d'une identité de marque ; éviter toute prétention d'affiliation.
- La fiche et la bannière doivent correspondre aux fonctions effectivement disponibles dans la version finale.

## Ressources natives

Les dimensions des 29 PNG existants ont été lues directement dans leurs en-têtes sur GitHub : densités 36–192 px pour icônes et 120–480 px pour démarrage. Les 29 remplacements sont générés à partir de l'icône GF originale 512×512 déjà préparée. Les dimensions ont toutes été contrôlées. L'archive RESSOURCES-NATIVES-GF.zip contient les chemins exacts du dépôt et un manifeste (ancien blob Git, nouveau SHA-256). Les 29 PNG ont ensuite été intégrés à la branche Android et vérifiés individuellement (commit 49b448a4e5ff9c40af13a3dbf85780b049e59e29). Les dimensions sont conservées ; main et iOS n’ont pas été modifiés.

## Contrôle statique sans build

```sh
python3 app/android/audit-gf-facile.py --self-test
python3 app/android/audit-gf-facile.py --bundle /tmp/gf-facile-audit/www --registre app/android/REGISTRE-DROITS-GF.json --rapport /tmp/rapport-gf.json
```

L'autotest sur données fictives est réussi : média sans justification, ancienne identité, URL externe et référence intégrée, ressource manquante, ressource hors bundle, URL distante dans le code ; le registre est vérifié et la source reste intacte. Aucune exécution sur le vrai bundle, ni test d'appareil ni build. Les constats statiques sont des pistes à traiter et peuvent contenir des faux positifs. Le contrôle ne saurait autoriser la distribution à lui seul.

## Ordre de travail

1. Les 29 remplacements sont intégrés. Contrôler les anciens logos et chemins utilisés dans le vrai bundle isolé avec controler-gf-facile.py.
2. Préparer l'interface Android réelle avec médias et données autorisés, en conservant uniquement les fonctionnalités fiables et utilisables. Revoir la provenance et les crédits. Interdire les mises à jour distantes non auditées.
3. Vérifier le compte Play (courrier reçu : nouvelle application possible uniquement si compte en règle et app réellement conforme). Examiner les droits avant une nouvelle soumission, sans reprendre l'application suspendue sous une identité de façade.
4. Après revue, configuration Android séparée, OAuth du nouvel identifiant et tests fonctionnels. Aucun envoi sans vérifications. Blocage Gradle conservé.
5. Captures téléphone/tablette et fiche basées exclusivement sur l'application obtenue, puis examen Google Play.

Règle Google Play : https://support.google.com/googleplay/android-developer/answer/9888374?hl=fr

## Complément : contrôle des sources réelles et isolement

Le contrôle des fichiers réels à 49b448a4 confirme les dépendances suivantes : `app/natif.js` contient encore les chemins de mise à jour distante, la connexion Supabase, les liens vers l'ancien site et le repli des images HD. `app/ui/ui.js` contient les titres d'origine, les liens Instagram, les chargements dynamiques de vignettes et les données de carte. Le module Android Contenu n'est plus enregistré et la préparation remplace sa référence JavaScript par null. Le nouveau CSP de brouillon restreint les ressources et requêtes web à la même origine ; les liens/navigations externes et appels natifs doivent encore être revus avant utilisation. Pas de connexion réelle lors des tests. La configuration générée ne garde plus de serveur externe et les manifestes des vignettes absentes sont filtrés.

Tests effectués : autotests des deux scripts, syntaxe Python, préparation et syntaxe JS sur quatre fichiers réels ; chaîne d'instantané Git et audit testée sur un dépôt fictif. La copie réelle complète reste nécessaire pour contrôler les pages, les données embarquées et les références dynamiques. Ni les tests de l'application entière ni ceux d'appareils/Play Console n'ont été faits. Aucun feu vert de diffusion.

## Suite — reconstruction isolée avec les sources Git vérifiées (31/12/2026)

Commit de référence : 9e1e5772c83f18cb87df037fb3785ff60490f645. L'archive complète n'a pas été récupérée : **170 fichiers texte/code/données** ont été lus individuellement, avec vérification de leur empreinte Git ; 2 690 fichiers neutres de test (images et marqueurs de dossier) ont remplacé les ressources non récupérées pour cette expérience. Quatre polices source n'ont pas été téléchargées. Ces substituts ne sont pas les véritables médias du dépôt et ne sont ni distribués ni ajoutés à Git. Les statistiques de taille, de présence et d'apparence des médias ne représentent pas la vraie application. Aucune donnée administration distante n'a été récupérée.

- Le `docs/` versionné est ancien (03/12), avec des points d'ancrage JavaScript incompatibles avec app-bundle.mjs. Le runner corrigé génère d'abord docs/ depuis les sources de l'instantané temporaire, puis app/www. Aucun build natif ni site en ligne modifié.
- Résultat de la chaîne manuelle expérimentale : 916 pages web, 920 pages mobiles annoncées par le générateur, 9 206 repères, 362 véhicules, 99 armes, 206 missions, 21 garages. Ces chiffres sont des résultats techniques du commit, pas une validation éditoriale.
- Préparation : 2 816 médias/binaires exclus (incluant les substituts et vignettes générées de test), 9 fichiers de logo remplacés, aucun média tiers réintégré sur preuve. Ne pas utiliser les empreintes des fichiers neutres comme preuves relatives aux médias réels.
- Audit statique : 983 fichiers ; 15 346 constats avant filtrage des références dynamiques (7 458 URL à examiner, 6 021 références manquantes, 929 mentions anciennes, 928 fichiers avec SVG/média intégré, 9 médias générés à documenter, 1 référence intégrée/distance). Les constats incluent les icônes UI, les adresses de sources et des doublons : il ne s'agit pas de 15 346 violations. Les 1 838 références de polices manquantes reflètent notamment l'absence des polices dans la copie d'essai.
- Nouveau filtrage : 2 647 références dynamiques absentes retirées (359 véhicules, 72 armes, 130 variantes, 21 garages, 2 065 champs de repères). Les identifiants et nombres de véhicules, armes, garages, missions, astuces, codes, collections et repères ont été vérifiés avant/après ; les données de carte, hors champs média, sont identiques. Syntaxe ui.js/natif.js et autotests Python réussis. Les références HTML statiques et la carte sans tuiles restent à traiter.
- Preuve de provenance à examiner en priorité : vendor/gtadb/LICENSE-DATA indique CC BY 4.0, et vendor/opengta6map/LICENSE est présent. Vérifier la concordance avec chaque fichier réellement utilisé, les crédits, les modifications et les droits des éléments sous-jacents ; cela ne justifie pas automatiquement les photos Rockstar ou la carte. Le registre n'a pas été rempli sur cette seule base.

Ne pas publier ni lancer Gradle : l'audit n'est pas une validation des véritables médias et textes, de la sécurité native, du fonctionnement sur appareils ou de l'éligibilité Play Console. La génération complète avec les vrais médias et leurs justificatifs reste nécessaire.

## Suite — références statiques et fonctions non disponibles

Sur la même reconstruction expérimentale (170 sources Git vérifiées et médias de test non authentiques), le préparateur retire 6 094 occurrences de références statiques non disponibles (images, srcset, styles et polices), en plus des 2 647 références dynamiques déjà filtrées. Le visuel neutre « Visuel indisponible » est généré localement, pas une image du jeu. L'audit statique final relève 984 fichiers et 10 médias générés, 0 référence média manquante (contre 6 021), 7 455 URL à examiner, 926 mentions de l'ancienne identité à examiner et 921 fichiers à examiner pour SVG/médias intégrés. Les 10 ressources générées restent signalées par le registre vide. Les constats ne sont pas des violations avérées. Il reste des références calculées à l'exécution et des appels natifs à auditer.

Le brouillon affiche désormais l'indisponibilité de la carte et de la synchronisation, y compris depuis l'accueil et les paramètres ; les scripts de compte et de mesure sont neutralisés, le compteur natif d'ouverture est désactivé et les mises à jour distantes restent désactivées. Les JSON carte et UI sont identiques au brouillon précédent. Les données originales du dépôt ne sont pas modifiées. Les autotests Python et la syntaxe JS des deux fichiers modifiés passent. Il ne s'agit pas d'une validation d'appareil : carte, authentification, droits sur les médias et textes, dépendances et conformité Play sont encore à vérifier. La fiche courte ne promet plus la carte. Pas de compilation native ni de diffusion.

## Provenance vérifiée et récupération des illustrations de garages — 31/12/2026

Référence de lecture : `7653778fde31b886de53ba695d665d1f7ec37d40`. Les preuves ci-dessous ne valent pas autorisation globale de commercialisation ou de distribution.

| Source | Constat documentaire | Conséquence |
|---|---|---|
| Open GTA 6 Map, fbritoferreira/gta6 | Le fichier LICENSE des révisions 8e1c0aa100bf561b251dac5cf36014690efb4c11 et 5e217a2caa4d279928a0aaaa5a9962caae59b63e a le même blob Git 7040251985131fc7dfb40f80df9a5c256c19ce1a que la copie intégrée dans vendor/opengta6map. La licence CC BY 4.0 vise le contenu original ; les éléments Rockstar/Take-Two (marques, logos, art de la carte, captures) sont explicitement exclus. Les icônes Lucide relèvent de l'ISC. | Vérifier les éléments originaux, crédits et modifications séparément. Ne pas réintégrer les fonds de carte ni captures sur cette base. |
| GTADB, rolux/gtadb.org | LICENSE-DATA à d406fea099e1df2bce42fd6b87eed04bce646629, blob 438d8c3490af552e543d9f4350882b311c4a5aae, concorde avec vendor/gtadb/LICENSE-DATA ; CC BY 4.0 sauf indication contraire. | Pas de garantie que les données ou médias tiers dérivés bénéficient des mêmes droits. |
| Photos véhicules et armes, GTABase et autres | Les manifestes data/photos-armes.json, data/photos-gtabase-vehicules.json, data/photos-variantes.json mentionnent une autorisation déclarée par le propriétaire le 16/12. Aucun justificatif écrit n'a été retrouvé dans la messagerie accessible avec les recherches effectuées. | Exclure de la copie d'audit tant que les droits, notamment ceux des titulaires des captures, ne sont pas documentés ; ne pas conclure que l'autorisation existe ou n'existe pas. |
| Données de missions et repères | La compilation combine plusieurs sources ; des textes de missions sont traduits/résumés à partir de GTABase et les données de carte sont enrichies par d'autres sources. | Audit des textes, données, attribution et droits sous-jacents encore nécessaire ; pas de licence globale attribuée. |
| Illustrations des 21 garages | Le manifeste data/illustrations-garages.json documente l'autorisation du propriétaire du 29/12, les prompts d'architecture générique, les fichiers fournis, la validation préalable et une mention explicite qu'il ne s'agit pas de captures du jeu. | 42 fichiers autorisés **dans le brouillon d'audit** via registre lié aux empreintes réelles. |

Les 42 WebP ont été lus directement depuis les blobs Git d'origine, pas les substituts de l'expérience précédente. 21/21 fichiers principaux correspondent également aux préfixes SHA-256 du manifeste propriétaire. Dimensions identifiées : 21 × 1024 × 512 et 21 × 480 × 240. Les feuilles de contact ont été examinées : garages génériques distincts, sans logo de franchise visible, présence possible de détails décoratifs/inscriptions génériques, aucun examen de chaque droit de tiers n'est revendiqué. La revue des originaux est documentée et leur utilisation ne constitue pas un feu vert de publication.

Le registre `REGISTRE-DROITS-GF.json` contient les 42 SHA-256 entiers, les chemins et blobs Git et la référence documentaire. Dans la copie expérimentale (les autres médias sont encore des substituts ou absents), les 42 fichiers réels ont été réintroduits avant préparation. Tous les 21 garages ont retrouvé leur illustration et miniature, et le marquage `ia` et le libellé d'origine sont conservés. Le code de l'interface affiche explicitement « Illustration IA – aspect du lieu non vérifié · pas une capture du jeu » sur les fiches. Aucun nouveau média tiers n'est autorisé.

Mesures contrôlées : 42 médias du registre conservés et vérifiés par SHA-256 ; 2 774 binaires écartés ; 2 605 références dynamiques absentes filtrées ; 1 026 fichiers contrôlés, 52 médias/binaires dont 10 générés localement, 9 312 constats statiques à examiner. La diffusion reste bloquée. Aucun test visuel sur appareil, aucun build natif ni nouvelle soumission Google Play. Ne pas modifier main, le site ou iOS. Prochaine étape : établir les droits des textes et composants, remplacer les médias litigieux par des originaux et rétablir les fonctions légitimement disponibles, puis tester une vraie version Android.

## 31/12/2026 — illustrations décoratives de l'interface (lot suivant)

Les commits 2291570afd7f08f07b05dcd3722fd0c71c3ab080 et 9ba64b74b80d9788d81cd08b80d25737904a14cf contiennent les documents `rapports/appli/refonte/illustrations.md` et `illustrations-supplementaires.md`. Ces documents attestent l'autorisation interne du 22/12/2026 de 66 et 99 illustrations IA exclusivement décoratives, jamais comme capture ou preuve du jeu. 39 fichiers ont été sélectionnés pour revue, récupérés à ces commits, vérifiés par blob Git et SHA-256, puis examinés sur deux feuilles de contact. 33 illustrations génériques sont retenues : catégories, collections, avatars abstraits, médailles, progression et conseils. Six restent écartées par prudence (console/manette, véhicule ou moto reconnaissable, médaille automobile, montre et couverture avec personnage). Les cartes du jeu, logos et véritables captures n'ont pas été réautorisés.

Le registre contient maintenant 75 fichiers (42 garages + 33 visuels décoratifs). Le brouillon v6 conserve exactement les 75 SHA-256 ; son manifeste `assets/illu.json` annonce exactement les 33 visuels présents, sans substitution d'une photographie du jeu. 2 741 médias restent écartés, 2 605 références dynamiques et 6 010 références statiques filtrées. Audit : 1 059 fichiers, 85 médias/binaires (75 documentés, 10 générés localement), 9 312 constats à examiner. Autotest du préparateur réussi. La revue de provenance et d'apparence est une sélection conservatrice, pas une certification juridique ni une validation Google. La reconstruction locale est expérimentale, sans test natif ; la carte, les comptes/synchronisation, les mises à jour distantes et les statistiques restent indisponibles. Blocage de compilation et distribution maintenu ; aucun changement main/site/iOS.

## Revue ciblée de l'ancienne identité et des URL – v7 (31/12/2026)

Le préparateur retire désormais les blocs de promotion Instagram/Facebook hérités du site (en-tête, tiroir, pied) et le marqueur de statistiques historique, dans la copie d'audit uniquement. Il ne modifie pas les crédits éditoriaux ni les liens vers les sources. Autotest réussi ; reconstruction expérimentale v7 : 913 pages nettoyées, 4 565 blocs/marqueurs, 5 478 liens promotionnels supprimés. Comparaison v6/v7 : tous les autres href HTTP(S)/mailto préservés, données JSON inchangées, SHA-256 des 75 médias documentés exacts, vérification syntaxique de ui.js et natif.js réussie. Six PNG générés localement ont une nouvelle empreinte de fichier (régénération ; non réautorisés automatiquement).

Sur les 7 455 URL distinctes par fichier relevées par l'audit statique, 7 399 appartiennent à data/carte.json. Les 7 396 références du champ features[].properties.ext pointent vers des pages de sources (7 294 Open GTA 6 Map, 102 GTABase) ; carte.js les transforme en liens externes de consultation, pas en chargements directs d'images. Trois URL d'attribution distinctes complètent ce fichier. Préserver les crédits ; vérifier les licences effectives, les destinations et les accès à l'exécution avant activation de la carte. Les 56 autres constats URL se répartissent notamment entre les bibliothèques, les services natifs, les sources et les liens historiques : pas de conclusion automatique de conformité.

Les 9 305 constats restants comprennent 7 455 URL, 919 fichiers contenant l'ancienne identité (notamment liens canoniques, adresse de contact et mentions d'attribution), 921 fichiers avec SVG ou média incorporé (les pictogrammes d'interface font aussi partie de ce total) et 10 binaires non enregistrés (logos/visuel de remplacement générés localement). Le rapport n'est pas un décompte d'infractions. Revue des textes traduits/résumés, des droits des données de carte, des illustrations incorporées, du code natif et de la confidentialité toujours nécessaire. Le brouillon ne constitue pas un produit testé ou publiable ; aucun build ni diffusion.

## Typographie originale documentée — v8 (31/12/2026)

Les quatre WOFF2 d'origine (Anton, Inter, Inter Tight, JetBrains Mono) sont récupérés depuis src/fonts au commit 9e1e5772c83f18cb87df037fb3785ff60490f645. Leurs blobs Git et SHA-256 sont vérifiés. Les mentions de copyright incluses dans les tables name concordent avec les quatre notices officielles SIL OFL 1.1 récupérées depuis google/fonts ; décodage WOFF2 et reconnaissance des familles vérifiés. Le registre conserve les références de provenance, les empreintes des fichiers et celles des notices. Le préparateur embarque les notices complètes dans www/licenses pour chaque police retenue, refuse une notice absente ou altérée et le contrôleur d'instantané archive explicitement les quatre notices. L'audit statique contrôle également leur présence et leur empreinte.

Autotests réussis, notamment refus d'une notice absente ou altérée. La reconstruction expérimentale v8 conserve exactement les 79 médias documentés (75 illustrations + 4 polices) et les quatre notices, sans modifier les JSON de la v7. 1 825 préchargements de police sont rétablis ; les règles @font-face sont conservées. Les 2 741 médias non justifiés restent écartés. Audit : 1 067 fichiers, 89 médias/binaires (dont 10 générés localement), 9 305 constats à revoir, aucune référence média statique manquante et aucune notice manquante/altérée. Les limites de la reconstruction et les obligations de revue des droits et fonctionnalités restent les mêmes : carte, compte/synchronisation, mises à jour distantes et statistiques désactivés ; pas de test sur appareil ni de build natif. Aucune diffusion autorisée.

## Sauvegarde locale de progression — v9 (01/01/2027)

Une page fonctionnelle remplace l'écran Compte indisponible dans la reconstruction Android uniquement. Export textuel et restauration par liste explicite de neuf clés : missions, astuces lues, repères trouvés/collections/garages/inventaire, favoris, favoris épinglés, étapes, objectifs, profil local, véhicule vedette. Aucun jeton, compte, identifiant de session, historique de recherche, repère personnel ou synchronisation distante. Le format versionné valide chaque valeur et refuse les autres clés, liens dangereux, identifiants et données malformées. La restauration refuse tout conflit avec une progression existante ; les écritures sont annulées en cas d'erreur de stockage dans la mesure où celui-ci le permet. Elle ne lit pas automatiquement l'ancienne application suspendue. La copie du texte reste à la charge de l'utilisateur.

11 tests Node réussis (dont parcours interface simulé, vérification sans écriture, refus de conflits, restauration exacte avec clé privée exclue, erreur de quota et données malformées). Autotest du préparateur réussi ; syntaxe JS vérifiée. Le contrôleur d'instantané archive le module et les tests et exécute les tests avant préparation. Reconstruction expérimentale v9 : 1 068 fichiers, 89 binaires/médias, 9 305 constats statiques à revoir, aucune référence statique de média manquante. Les 79 SHA-256 du registre, quatre notices et tous les JSON de v8 demeurent inchangés. Hormis six PNG générés localement (régénération), seuls ui.js, compte/index.html et le nouveau JS de sauvegarde changent. La tentative de rendu Chromium n'a pas abouti (binaire absent) ; aucun essai sur appareil Android. Les fonctions réseau et carte restent désactivées et les droits des données et textes restent à établir. Aucun build natif ni distribution.

## Repères consultables hors ligne — v10 (01/01/2027)

Une liste filtrable remplace l'écran de carte indisponible dans la reconstruction d'audit uniquement. La recherche fonctionne sur le nom, les catégories et zones de l'index local existant, sans dessiner la carte, afficher les coordonnées, ni charger d'image ou de service réseau. Sur les 9 206 entrées de l'index, 33 libellés/doublons sont exclus ; 9 173 entrées restent consultables, dont 7 437 au réglage initial anti-spoiler et sans entrées masquées. Dix catégories ; 21 garages. Ces chiffres décrivent les données du brouillon, pas une validation des emplacements. Chaque résultat est explicitement signalé comme donnée à vérifier. Les filtres de progression et de catégorie, la recherche insensible aux accents et les liens ciblés fonctionnent ; les raccourcis non pris en charge affichent une indication plutôt que de retourner des résultats trompeurs. Marquer un repère trouvé ne change pas la possession d'un garage. Les écritures locales préservent les autres identifiants ; les données illisibles sont refusées sans écriture.

22 tests Node réussis (11 sauvegarde + 11 repères), autotest du préparateur et syntaxe JS réussis. Reconstruction v10 : 1 069 fichiers, 89 binaires/médias, 9 305 constats statiques à revoir, 2 741 médias exclus, 79 empreintes de registre et quatre notices conservées. Tous les JSON sont inchangés par rapport à v9. Seuls ui.js, carte/index.html, le nouveau module et six PNG régénérés diffèrent. Aucune carte graphique n'a été reconstruite. Les droits de l'index et des textes restent à établir ; aucun essai natif ou visuel sur appareil n'a été effectué et aucune diffusion autorisée.

## v11 — suppression des services inactifs du paquet web (01/01/2027)

Dans la préparation Android uniquement, la couche natif.js ne contient plus l'ancien téléchargement de contenu, ses règles, les fonctions OAuth Google/Apple, la révocation Apple, la gestion des retours de connexion, les appels au module Contenu, les avis iOS, les notifications inactives ni le comptage des ouvertures. L'ancien gestionnaire de préférences de téléchargement et de mesure est également retiré de ui.js. Retour Android, barre d'état, partage explicite (lien public), styles, historique, favoris et anti-spoiler locaux conservés. Les marqueurs d'adaptation et les dépendances sont vérifiés : une modification amont non reconnue arrête la préparation.

Cinq fichiers inutilisés (supabase.min.js, carte.js, appli-carte.js, contenu-manifeste.json, contenu-regles.json) retirés après recherche de références textuelles, soit 784 201 octets, en plus de la réduction de natif.js. Les empreintes des fichiers retirés figurent dans audit.json. La carte reste une liste locale ; aucune carte graphique recréée. Les 79 médias du registre restent à leurs empreintes exactes ; aucun ajout de contenu ni modification JSON dans data/. Reconstruction expérimentale v11 : 1 064 fichiers, 89 binaires/médias, 2 741 médias exclus, 9 266 constats statiques ; diffusion bloquée. Par rapport à v10, deux JS modifiés, six PNG locaux régénérés, cinq fichiers retirés. Les 22 tests de sauvegarde et repères, quatre tests supplémentaires du JS généré avec un pont natif simulé, l'autotest Python (dont refus des dépendances actives) et la syntaxe JS sont au vert.

Les liens publics de partage et les liens éditoriaux restent présents ; ce n'est pas une preuve d'isolation native complète. Le manifeste et le binaire Android réel n'ont pas été compilés ni testés ; les droits des textes, données, autres médias, les déclarations Play et l'éligibilité du compte restent à valider. Aucun nouveau nom de fiche ou application n'autorise à réutiliser des contenus litigieux. Aucun feu vert de diffusion.

## v12 — rapprochement des sources cartographiques (01/01/2027)

Le nouveau contrôle `audit-provenance-gf.py` rapproche les identifiants de l'index expérimental v11 avec cinq fichiers source : carte-ogm, carte-ajouts-wiki, flamants, cartes et carte-ogm-retouches. Il conserve les appartenances simultanées, l'étiquette src déclarée, les motifs de revue et l'empreinte SHA-256 de chaque objet généré. Il refuse les identifiants dupliqués, les rapports situés dans le paquet ou les sources et l'écrasement d'un rapport. Le contrôleur complet exécute l'autotest et génère le rapport à côté de www, jamais dedans. Les sources et l'index restent inchangés.

| Groupe de rapprochement | Repères |
|---|---:|
| OGM sans retouche identifiée dans le fichier séparé | 7 525 |
| OGM avec retouche identifiée | 816 |
| Cartes à sources mixtes, avec entrée OGM | 369 |
| Cartes à sources mixtes, sans entrée OGM | 231 |
| Flamants ajoutés, licence de l'ancienne révision à vérifier | 89 |
| Import explicitement Wiki | 19 |
| Étiquette Wiki, sans rapprochement dans les cinq fichiers | 4 |
| Sans rapprochement | 153 |
| Total (identifiants distincts) | 9 206 |

9 049 entrées portent src=ogm, mais 339 d'entre elles sont absentes du fichier carte-ogm : 231 cartes mixtes, 89 flamants et 19 imports Wiki. L'appartenance par identifiant n'est pas une preuve d'origine intégrale ; 600 entrées de cartes ont des sources mixtes déclarées, 816 repères ont des retouches identifiées et 157 ne sont pas rapprochés. Le fichier carte-ogm-retouches indique notamment des compléments de GTABase, Game8 et Dexerto. Les flamants proviennent, selon le manifeste, d'une révision 0ff21776 non vérifiée séparément. La licence OGM ne couvre pas les éléments de tiers exclus par son texte. Aucun repère n'est automatiquement réautorisé.

Autotest réussi ; rapport expérimental généré sur les 9 206 entrées sans duplication. Les mentions de source de l'écran Repères sont précisées dans le modèle Android, en signalant les limites de licence et les crédits mixtes. Le rapport détaillé reste hors de l'application. Aucun changement de données, aucun build, aucune publication. La provenance des textes, les droits sous-jacents, la fidélité des données et l'éligibilité Play restent à établir avant toute diffusion. Le test de bout en bout sur un dépôt complet et les tests sur appareils restent à effectuer.

## v13 — inventaire éditorial et priorités de révision (01/01/2027)

Nouveau contrôle `audit-editorial-gf.py` : croise les identifiants de 6 rubriques compactes, les collections dérivées de la carte et les pages éditoriales connues avec les JSON sources, les compléments d'armes/véhicules et le registre de références. Chaque ligne conserve l'identifiant, les provenances déclarées, les motifs de revue et les SHA-256 de la ligne compacte, de la source principale et de la page HTML quand elles existent. Le contrôle gère les références symboliques, libellés, URL directes et couples nom/URL. Il ne reporte pas les textes des guides ; ne fait aucune requête réseau. Il signale les pages non rapprochées et ne transforme aucune citation en preuve de droits. Le contrôleur complet génère le rapport à côté du paquet, jamais dedans.

Résultat expérimental sur les données du brouillon v11, inchangées en v12 : 965 enregistrements (206 missions, 362 véhicules, 99 armes, 61 codes, 65 astuces, 21 garages, 21 collections, 72 lieux, 15 dossiers, 31 encyclopédie, 11 actualités et une page de glitch). 889 pages HTML distinctes rapprochées, 32 autres pages listées à part. Les 138 guides détaillés de missions et les 74 fiches d'armes sont déclarés dans leurs manifestes comme issus de textes tiers traduits ou résumés ; parmi ces fiches d'armes 44 comportent une description. Les 330 véhicules du catalogue dépendent de sources tierces déclarées ; les 30 fiches hors catalogue rattachées à vehicules.json nécessitent aussi une revue ; les deux derniers véhicules sont générés par une section spécifique de scripts/build.mjs (non rapprochés automatiquement par ce contrôle). 16 armes n'ont pas de page individuelle au chemin attendu ; cela ne prouve pas une anomalie d'affichage. 61 codes signalés comme contrôlés sur documentation, non testés en jeu. Les références manquantes d’une astuce et d’un dossier ou les libellés sans URL résolue nécessitent un contrôle manuel. Les collections sont dérivées de la carte déjà auditée en v12, et les 32 autres pages ne sont pas couvertes par ce rapprochement.

Priorité : revoir les passages traduits/résumés, établir les droits réels de diffusion ou remplacer les contenus en cause par des éléments originaux documentés ; conserver les crédits appropriés. Les fiches sont identifiées pour cette revue, pas autorisées. Autotest éditorial et 26 tests Node réussis sur le brouillon v11. Aucun changement de contenu utilisateur ni nouvelle autorisation, compilations et diffusion bloquées. Aucun changement main/site/iOS.
