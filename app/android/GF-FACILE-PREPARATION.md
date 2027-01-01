# Préparation Android isolée — GF Facile

La branche est un brouillon non diffusable. Ne pas fusionner dans main, lancer Gradle, ni déclencher les workflows d'envoi.

## Fiche Play (proposition)
- Titre : GF Facile
- Description courte : Guides et suivi de progression en français.
- Description longue : GF Facile est un guide communautaire indépendant en français consacré à GTA 6. Retrouvez vos guides, organisez votre progression et consultez les fonctionnalités de suivi disponibles dans l'application. Il ne s'agit pas d'un jeu, ni d'une application officielle. GF Facile n'est ni affilié à Rockstar Games ou à Take-Two Interactive, ni approuvé par ces sociétés. Toute mention de la franchise sert à identifier le sujet du guide.
- Icône : icone-play.png (512 x 512), originale, conforme à l'identité native.
- Bannière : générer à nouveau avec le script corrigé (1024 x 500), texte sans promesse de carte. L’ancienne bannière enregistrée dans le dépôt ne doit pas être publiée tant que la carte n’est pas validée.
- Captures : à refaire à partir de la version Android réellement conforme, et uniquement après tests. La carte ne doit pas être annoncée si elle reste indisponible.

## Exécution de bout en bout sur une copie Git complète, sans compilation native
Python 3.12+, Node, ImageMagick et les dépendances Python de la génération des vignettes doivent être déjà installés. Récupérer la branche Android dans une copie locale complète si nécessaire, sans fusionner main. Depuis le dépôt :

```sh
python3 app/android/controler-gf-facile.py --destination /tmp/gf-facile-audit-complet
```

Le script extrait un instantané **Git de la branche Android** dans un répertoire temporaire, reconstruit `docs/` exclusivement dans cet instantané depuis les sources Git (sans données administration distantes), génère le contenu web mobile, filtre les médias et produit une copie d’audit ainsi qu’un rapport. Aucune modification du site, d’iOS, du dépôt de travail, aucun build natif ni publication. Le dossier final est obligatoirement extérieur au dépôt. L’échec d’une étape n’autorise pas à publier. Ne jamais synchroniser ce dossier par Capacitor vers une application distribuable.

## Exécution locale sur un app/www existant, sans compilation
Depuis la racine du dépôt, disposer de Python 3 et ImageMagick. Un contenu app/www existant est nécessaire. Le script ne modifie pas cette source.
```sh
python3 app/android/preparer-gf-facile.py --self-test
python3 app/android/preparer-gf-facile.py --source app/www --destination /tmp/gf-facile-audit --registre app/android/REGISTRE-DROITS-GF.json
```
Le dossier d'audit séparé comprend www, la configuration Capacitor Android, les visuels et audit.json. Les médias non documentés sont exclus, pas certifiés et certains écrans seront donc incomplets. Le brouillon impose un CSP local pour les ressources et les requêtes web, les formulaires et les cadres sont désactivés ; aucune configuration de serveur distant n'est conservée. Ce n'est pas un bac à sable contre les navigations externes ou appels natifs : ne pas se connecter avec un vrai compte et ne pas ouvrir les liens externes depuis le brouillon. Les listes de vignettes sont filtrées, mais des liens calculés et des références JSON peuvent encore manquer. Ne pas synchroniser ce brouillon dans le projet natif. Le test utilise des données fictives. Pour autoriser un média, inscrire le chemin relatif exact, son SHA-256, sa source, sa licence et une référence documentaire de preuve, puis vérifier humainement les droits, notamment les droits sous-jacents aux cartes et prises de vue. Ne pas ajouter une licence supposée.

## Avant toute diffusion
1. Examiner audit.json sur le vrai contenu et les références aux médias, y compris les éléments intégrés dans le texte, les liens, les cartes, les polices et les dépendances.
2. Remplacer les éléments sans droits établis par des ressources originales ou dûment autorisées. Vérifier les écrans et fonctionnalités restants, les textes et les métadonnées. Préserver les crédits et les données de progression ; vérifier l'isolation du compte et les retours OAuth du nouvel identifiant.
3. Vérifier dans Play Console l'éligibilité du compte et les conditions du courriel reçu. Ne pas réutiliser l'identifiant suspendu, et ne jamais soumettre le même contenu litigieux sous un nom différent.
4. Après validation complète, préparer une configuration de compilation dédiée Android (sans toucher iOS ni site), tester sur appareils et préparer de vraies captures. Le blocage Gradle reste en place en attendant.
5. Présenter le résultat à l'utilisateur avant toute demande de validation Google Play.

Autotest local réussi sur une source fictive : identité, remplacement logo, blocage images non documentées, source intacte, destinations isolées et mise à jour distante désactivée. Aucun test de l'application entière ni build réalisé.

## État du 31/12/2026

- 29 PNG natifs remplacés aux vrais chemins Android et vérifiés par empreinte Git ; aucune modification de main ou d’iOS.
- Le contrôle de préparation a été exécuté sur les quatre vrais fichiers d’interface accessibles (index.html, ui.js, ui.css, natif.js) ; identité GF, CSP et désactivation de Contenu contrôlés, deux JS syntaxiquement valides. Ce fragment n’est pas une application fonctionnelle.
- Chaîne de génération isolée vérifiée sur un dépôt de test fictif ; le véritable app/www complet reste à générer et contrôler dans une copie intégrale. Le téléchargement de l’archive complète n’a pas abouti dans l’environnement de travail.
- Le registre demeure vide. Ni l’origine ni les droits de tous les médias ou données ne sont établis ; le blocage de compilation est inchangé.

## Suite du contrôle — 31/12/2026

Le dossier `docs/` du commit 9e1e5772 n'était pas synchronisé avec les sources (publication du 03/12). Le contrôle complet repart donc de `src/`, `data/`, `vendor/` et `tools/traductions/` dans un espace temporaire. Aucun accès à l'administration ni publication. Le nouveau contrôle de préparation supprime aussi les liens dynamiques vers médias absents dans les données véhicules, armes, variantes, garages et repères ; les identifiants et autres données sont conservés. Les références retirées sont enregistrées dans audit.json. Les tuiles non justifiées restent indisponibles : la carte ne doit pas être annoncée prête. Aucun feu vert de diffusion. Voir AUDIT-GF-FACILE.md.

## Brouillon local : nettoyage statique et limites fonctionnelles

Le nouveau préparateur traite aussi les références des balises média, les listes srcset et les URL CSS de la copie d'audit. Les images absentes reçoivent un visuel neutre explicitement identifié comme indisponible ; les polices manquantes ne sont plus préchargées. Le texte éditorial, les liens d'attribution et les données de progression ne sont pas supprimés par ce traitement. Les pages Carte et Compte affichent un état d'indisponibilité ; l'accueil, le profil et les paramètres ne présentent plus ces services comme prêts. L'authentification web, les mises à jour de contenu et les statistiques sont désactivées dans ce brouillon. Aucune garantie de blocage global des appels natifs ou navigations externes : ne pas utiliser de compte réel. La fiche, les captures et l'application restent non publiables en l'état.

## Registre initial de droits (usage dans le brouillon uniquement, 31/12/2026)

Le registre contient désormais 42 fichiers originaux de décoration des 21 garages (plein format et miniature), avec SHA-256 exacts et référence au manifeste d'autorisation du propriétaire. Ne pas étendre cette autorisation aux autres images générées ou aux captures du jeu. Le test sur la reconstruction expérimentale a conservé les 42 fichiers et les 21 mentions d'illustration IA dans les données ; aucune capture du jeu n'a été réautorisée. Les licences communautaires ont été rapprochées des versions Git ; elles ne couvrent pas les images et cartes Rockstar. Le contrôle complet des textes, droits, fonctionnalités, sécurité native et du compte Play reste nécessaire. La carte et la synchronisation sont toujours indisponibles dans le brouillon. Blocage de compilation et de diffusion inchangé.

## Illustrations décoratives de l'interface — suite du 31/12

Le registre d'audit passe à 75 entrées : 42 fichiers de garages et 33 illustrations décoratives supplémentaires du 22/12/2026 (preuves documentaires et empreintes exactes, voir AUDIT-GF-FACILE.md). Les originaux sélectionnés sont déjà présents dans l'historique du dépôt aux chemins source indiqués par le registre ; ne jamais élargir automatiquement cette autorisation aux autres fichiers du dossier. La préparation v6 de la reconstruction locale conserve les 75 fichiers et filtre correctement le manifeste de l'interface. Les droits des autres éléments, les fonctions non testées et l'éligibilité Play restent à vérifier. Aucune publication ou compilation autorisée.

## Nettoyage de la promotion historique (v7)

Dans la copie d'audit Android, le préparateur retire les blocs de promotion des réseaux sociaux hérités du site et le marqueur de mesure historique ; aucun lien éditorial ou crédit n'est supprimé. Test sur reconstruction expérimentale : 913 pages, 5 478 liens promotionnels retirés, 75 médias documentés intacts. Les mentions d'origine, liens de sources et droits sous-jacents font toujours l'objet d'une revue. Aucun changement de main, du site ou d'iOS ni compilation native. Le blocage reste en vigueur.

### Typographie (v8)
Les quatre polices d'origine sont admissibles au registre d'audit uniquement à leur empreinte exacte. Les notices complètes OFL-anton.txt, OFL-inter.txt, OFL-intertight.txt et OFL-jetbrainsmono.txt doivent accompagner le registre dans app/android ; le préparateur les copie dans www/licenses et refuse les notices absentes/altérées. Le contrôle statique vérifie aussi ces notices. Ne pas supprimer ces notices dans un futur paquet. Le contrôle de droits global et le verrou de diffusion restent obligatoires.

### Sauvegarde locale (v9)
Le brouillon Android propose désormais dans Profil et Paramètres un écran de sauvegarde textuelle, sans serveur ni compte. La restauration ne remplace jamais une progression différente. Ne pas supprimer l'ancienne application en supposant qu'une sauvegarde sera automatiquement récupérée : cette fonction n'est pas un mécanisme de migration inter-applications. Le contrôleur exécute les tests Node dédiés. Voir AUDIT-GF-FACILE.md pour le périmètre et les limites. Aucun changement de main, iOS ni site ; blocage de compilation et distribution maintenu.

### Repères locaux (v10)
L'entrée Carte devient Repères dans le brouillon uniquement : liste sans fond de carte, recherche, filtres, anti-spoiler et progression locale. Les données existantes ne sont ni déclarées vérifiées ni réautorisées pour la distribution. Les fonctions cartographiques réelles, comptes distants et mise à jour distante demeurent bloqués. Le contrôleur exécute les 22 tests dédiés ; voir AUDIT-GF-FACILE.md. Pas de modification main/site/iOS et pas de compilation ni publication Android.

### Retrait des services inactifs (v11)
Le préparateur retire physiquement l'ancienne couche de mise à jour, les connexions OAuth, la mesure et les appels Contenu de natif.js, ainsi que cinq ressources sans dépendance détectée. Un changement inattendu des marqueurs ou une référence restante bloque la préparation. Les quatre nouveaux tests Node exécutés sur le JS généré contrôlent le démarrage web, le retour et le partage avec pont simulé et l'absence des services retirés. Total : 26 tests Node dédiés. Cela ne remplace ni les tests d'un vrai paquet Android, ni les vérifications de droits, de confidentialité et de compte Play. Le verrou de compilation et de diffusion demeure.

### Provenance des repères (v12)
Le contrôleur exécute désormais `audit-provenance-gf.py` pour rapprocher les cinq manifestes de données et produire `rapport-provenance.json` à côté de www. Seuls des rapprochements d'identifiants sont établis ; le champ src n'est pas une preuve de licence. Les 9 206 entrées de la reconstruction expérimentale sont analysées, dont 339 étiquettes OGM sans entrée dans le fichier source OGM principal (19 imports Wiki). Les 600 cartes à provenance mixte et 157 entrées non rapprochées exigent également une revue. Ne jamais intégrer le rapport dans le paquet, modifier les crédits d'origine ni considérer une appartenance comme autorisation de diffusion. Le modèle d'écran précise les sources et les exclusions. Verrou de diffusion et de compilation inchangé ; voir AUDIT-GF-FACILE.md.

## Inventaire éditorial avant validation
Le contrôle complet produit aussi `rapport-editorial.json` hors de www. Exécution autonome sur le brouillon : `python3 app/android/audit-editorial-gf.py --source-data data --app-data app/donnees --bundle /tmp/gf-facile-audit/www --rapport /tmp/rapport-editorial.json`. Le rapport ne reproduit pas les textes ; ses empreintes permettent de reprendre une revue à données constantes. Les fiches déclarées traduites de guides tiers, les données dont les références ne sont pas résolues et les pages hors périmètre restent à examiner. Aucun nombre de fiches rapprochées ne représente un nombre de fiches autorisées.

## Prototype autonome de suivi personnel GF — v14 (01/01/2027)
Une piste réellement indépendante des catalogues et cartes tiers : `gf-carnet.html`, `gf-carnet.css`, `gf-carnet.js`. Interface française sombre/turquoise, six rubriques vierges (missions, garages, véhicules, équipement, collections, repères), saisie personnelle, recherche, filtres, progression, capacité des garages et affectation des véhicules obtenus. Un garage plein refuse une affectation ; supprimer un garage conserve les véhicules. Les notes sont rendues en texte, jamais comme HTML. Stockage local séparé (`gf:carnet-v1`) et sauvegarde textuelle additive typée ; refus de conflit, de surcapacité, de sauvegarde invalide et d'écrasement concurrent détecté. Aucun contenu GTA, image, carte, police, catalogue ou texte tiers n'est intégré ; aucune connexion, mise à jour distante, publicité, compte ou télémétrie. CSP locale restrictive. Le prototype ne prétend pas rétablir les guides de jeu, la carte ni les données de l'application précédente. Il ne remplace pas le brouillon historique ni l'ancienne application. Aucun changement de publication ou de configuration native.

Test local indépendant :
```sh
node --test app/android/gf-carnet.test.js
python3 app/android/preparer-gf-carnet.py --destination /tmp/gf-carnet-prototype
python3 -m http.server 18743 --bind 127.0.0.1 --directory /tmp/gf-carnet-prototype/www
# Dans un autre terminal, si Python Playwright et Chromium sont installés :
python3 app/android/test-gf-carnet-navigateur.py --chromium /usr/bin/chromium
```
Le préparateur ne copie que les trois fichiers d'interface autonomes, produit un manifeste d'empreintes et refuse toute destination existante ou dans un dépôt Git. Ne pas synchroniser ces fichiers par Capacitor et ne pas les présenter à Google Play avant revue du périmètre, test réel sur appareils et validation de la configuration Android. Les 17 tests Node, dont un parcours d'interface simulé, sont passés ; les 26 tests du brouillon historique passent toujours. Le test Chromium a été préparé mais son exécution n'a pas démarré : le binaire Chromium manque dans l'environnement. Aucun résultat de rendu d'écran réel, aucun paquet Android ni migration n'a donc été validé. Préserver le compte suspendu et les données de l'application précédente ; toute future soumission doit respecter les instructions de Google et le droit d'utilisation des contenus éventuellement réintroduits.

## Plan personnel sur grille libre — v15 (01/01/2027)
Le prototype autonome permet maintenant de placer des repères personnels sur une grille originale 0–100 (sans géographie, fond de carte, données de jeu ni réseau) : toucher un emplacement vide ou entrer les coordonnées au clavier, sélectionner un repère, modifier ses notes ou sa position, retirer la position sans supprimer l'entrée. Les repères superposés à la même coordonnée sont regroupés et le détail présente chaque entrée ; les repères visuellement voisins restent également accessibles dans la liste. La recherche et les filtres À visiter/Visité s'appliquent aux marqueurs et à la liste. Aucun changement de fonctionnalité ou de données dans le brouillon historique ni dans la version publiée.
Schéma v1 conservé avec champ optionnel `point:{x,y}` uniquement pour les repères, coordonnées entières validées de 0 à 100. Les anciennes sauvegardes sans position restent lisibles par v15 ; une sauvegarde contenant des positions ne sera pas reconnue par v14. Les conflits de position lors d'un import sont refusés sans modifier les données. 24 tests Node réussis pour le prototype, dont parcours simulé de placement/édition/retrait et contrôles d'intégrité. Le parcours de test Chromium inclut ces fonctions ; aucun test navigateur réel ni sur Android n'a été exécuté, faute de binaire disponible. La grille n'est pas une carte du jeu. Aucun build ou publication, verrou de diffusion inchangé.
