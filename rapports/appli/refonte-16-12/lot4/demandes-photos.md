# Demandes d'autorisation pour les photos d'armes et de véhicules (à envoyer par toi)

## Ce qu'on a établi (16/12)
- **GTA Life** (ARIA Solutions, Alexis Rotolo) héberge ses photos sur `img.gta6-life.com/wiki-photos/`, sans crédit pour chaque image. Leur page Contact affirme que leurs visuels sont des « images de presse officielles de Rockstar ». Leur base de photos n'en contient pourtant aucune.
- J'ai comparé leurs fichiers à ceux de GTABase, pixel par pixel. Ce sont **les mêmes images**, seule la compression diffère (écart moyen d'environ 1 sur 255) :
  - véhicules : Pegassi Tempesta et Declasse Parkland '71 ;
  - armes : batte de baseball (même format 900×450).
- La source d'origine est donc **GTABase** (captures du jeu, « © 2014-2026 GTABase.com. All Rights Reserved »). Notre site utilise déjà les mêmes photos de véhicules, avec le crédit « Rockstar Games, via GTABase ».
- Couverture par GTABase :
  - **armes** : 55 de nos 73 armes ont une fiche avec photo sous leur modèle de base. 12 autres n'y figurent que sous une version unique, avec une photo différente du modèle de base. 6 sont absentes.
  - **véhicules sans photo** : 55 des 59 avaient en fait déjà leur photo sur le site ; l'appli les affiche maintenant. Il en reste 4 : Fishing Boat, Rugger Hemming, Rugger Fortune et Bobcat 500 '55.
- Aucune image de GTA Life ni de GTABase n'a été intégrée. Les droits sur ces images ne sont pas établis.

## 1. GTABase (prioritaire, c'est l'auteur des captures)
Leur adresse e-mail est masquée sur le site (protection anti-spam, que je n'ai pas contournée). Envoie le message par leur **formulaire** : https://www.gtabase.com/contact. Cela se fait depuis Safari sur ton iPhone, en 2 minutes.

> Subject: Permission request – GTA 6 weapon & vehicle images in a free fan app
>
> Hello GTABase team,
>
> I run GTA6Facile.fr, a free French-language GTA 6 guide (no ads, no paid features in the app). We are preparing iOS and Android companion apps and would like to show your GTA 6 weapon images (about 55 weapons) and 4 vehicle images in our weapon and vehicle galleries.
>
> Each image would carry a visible credit "Image: GTABase.com". We would add a link to your site as well if you wish. The images would be stored inside the app so it can work offline. We would remove any image on simple request.
>
> Could you let us know whether this is acceptable, and under which conditions? We already credit GTABase on our website for vehicle images. If you prefer, we could also discuss a licence.
>
> Thank you for your work on GTABase.
> [Ton prénom], GTA6Facile.fr – [ton adresse e-mail]

## 2. GTA Life (pour confirmer la source, en français)
À : app@gta6-life.com (copie : contact@ariasolutions.fr)

> Objet : Origine des photos d'armes et de véhicules de GTA6 Life
>
> Bonjour,
>
> J'édite GTA6Facile.fr, un guide GTA 6 gratuit en français, et je prépare une appli compagnon sans publicité.
>
> Vos photos d'armes et de véhicules semblent identiques à celles de GTABase. Avez-vous un accord de licence avec GTABase, ou ces images viennent-elles d'une autre source (vos propres captures, Rockstar) ?
>
> Si certaines sont vos propres captures, accepteriez-vous que nous en utilisions une partie (armes en priorité) avec le crédit « Image : GTA6 Life » et un lien vers votre site ? Nous les retirerions sur simple demande.
>
> Merci d'avance,
> [Ton prénom], GTA6Facile.fr

## 3. Solution de repli entièrement sous notre contrôle : tes propres captures
Si tu as le jeu, tes captures sont la source la plus sûre. Les droits de Rockstar sur le contenu du jeu restent, avec la même tolérance pour les fans.
1. **Sur la PS5** : ouvre l'inventaire des armes chez Ammu-Nation, ou le garage pour les véhicules. Appuie sur le bouton Créer, puis Capture d'écran. Le mode photo fonctionne aussi, sur un fond neutre.
2. **Sur l'iPhone** : appli PlayStation, Bibliothèque de captures, puis Télécharger. Les images arrivent dans Photos.
3. **Pour me les transmettre** : sur github.com, dans Safari, va sur la branche `claude/app-refonte-lot4`. Crée le dossier `app/photos-proprietaire/`, puis Add file, Upload files. Nomme chaque fichier comme l'identifiant de l'arme (liste dans `correspondance-photos.json`), par exemple `akulus.jpg`. Tu peux aussi me les déposer en vrac : je les identifie, les recadre au format 16:9 et les convertis.
4. Je les intègre avec le crédit « Capture GTA6Facile ». Les pictogrammes restent affichés pour les armes qui n'ont pas encore de photo.
