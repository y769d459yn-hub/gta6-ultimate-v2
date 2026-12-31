# Préparation Android isolée — GF Facile

La branche est un brouillon non diffusable. Ne pas fusionner dans main, lancer Gradle, ni déclencher les workflows d'envoi.

## Fiche Play (proposition)
- Titre : GF Facile
- Description courte : Carte, guides et suivi de progression en français.
- Description longue : GF Facile est un guide communautaire indépendant en français consacré à GTA 6. Retrouvez vos guides, organisez votre progression et consultez les fonctionnalités de suivi disponibles dans l'application. Il ne s'agit pas d'un jeu, ni d'une application officielle. GF Facile n'est ni affilié à Rockstar Games ou à Take-Two Interactive, ni approuvé par ces sociétés. Toute mention de la franchise sert à identifier le sujet du guide.
- Icône : icone-play.png (512 x 512), originale, conforme à l'identité native.
- Bannière : banniere-play.png (1024 x 500), originale.
- Captures : à refaire à partir de la version Android réellement conforme, et uniquement après tests. La carte ne doit pas être annoncée si elle reste indisponible.

## Exécution locale, sans compilation
Depuis la racine du dépôt, disposer de Python 3 et ImageMagick. Un contenu app/www existant est nécessaire. Le script ne modifie pas cette source.
```sh
python3 app/android/preparer-gf-facile.py --self-test
python3 app/android/preparer-gf-facile.py --source app/www --destination /tmp/gf-facile-audit --registre app/android/REGISTRE-DROITS-GF.json
```
Le dossier d'audit séparé comprend www, la configuration Capacitor Android, les visuels et audit.json. Les médias non documentés sont exclus, pas certifiés et certains écrans seront donc incomplets. Ne pas synchroniser ce brouillon dans le projet natif. Le test utilise des données fictives. Pour autoriser un média, inscrire le chemin relatif exact, son SHA-256, sa source, sa licence et une référence documentaire de preuve, puis vérifier humainement les droits, notamment les droits sous-jacents aux cartes et prises de vue. Ne pas ajouter une licence supposée.

## Avant toute diffusion
1. Examiner audit.json sur le vrai contenu et les références aux médias, y compris les éléments intégrés dans le texte, les liens, les cartes, les polices et les dépendances.
2. Remplacer les éléments sans droits établis par des ressources originales ou dûment autorisées. Vérifier les écrans et fonctionnalités restants, les textes et les métadonnées. Préserver les crédits et les données de progression ; vérifier l'isolation du compte et les retours OAuth du nouvel identifiant.
3. Vérifier dans Play Console l'éligibilité du compte et les conditions du courriel reçu. Ne pas réutiliser l'identifiant suspendu, et ne jamais soumettre le même contenu litigieux sous un nom différent.
4. Après validation complète, préparer une configuration de compilation dédiée Android (sans toucher iOS ni site), tester sur appareils et préparer de vraies captures. Le blocage Gradle reste en place en attendant.
5. Présenter le résultat à l'utilisateur avant toute demande de validation Google Play.

Autotest local réussi sur une source fictive : identité, remplacement logo, blocage images non documentées, source intacte, destinations isolées et mise à jour distante désactivée. Aucun test de l'application entière ni build réalisé.
