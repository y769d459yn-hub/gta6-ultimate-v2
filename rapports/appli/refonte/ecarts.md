# Écarts restants avec les 33 maquettes (22/12/2026, après finalisation)

Faits depuis la première liste : photo agrandissable (04), repères personnels (11–12), secrets découverts avec identifiants stables (19), pseudo, 8 avatars et 6 bannières déblocables (21, 29), signalement par e-mail (24 et bas de chaque fiche), lecture différée et historique (30, 31), anti-spoiler sur les fiches personnages / histoire de l'encyclopédie (31), dos de cartes par collection (15), pictogramme dessiné pour chaque objet sans photo.

| Réf. | Écart | Motif |
|---|---|---|
| 10, 18 | Indice puis solution séparés | les données ne découpent pas indice et solution ; rien n'est inventé |
| 13 | Rayon 250 m à 2 km | échelle de la carte non validée : zone affichée utilisée |
| 15 | Illustrations réelles des objets de collection | aucune image par objet ; dos de cartes aux couleurs de chaque collection |
| 20 | Glitchs « À vérifier » / « Corrigés » | interdit en public (règle du 13/12) |
| 26 | Connexion Apple | prête ; essai réel sur iPhone à faire (voir `app/CONNEXION-APPLE.md`) |
| 30 | Filtre Rockstar / GTA6Facile des actualités | pas de source structurée par article |
| 32 | Retirer les photos | photos incluses dans l'appli installée |
| Photos | 27 armes, 3 véhicules, 3 versions uniques | pictogrammes ; captures Rockstar interdites avant l'accord de Take-Two ; Wikimedia Commons limite l'accès (429), autres banques non autorisées dans l'environnement |
| Profil | Pseudo, avatar, repères, historique et « plus tard » | gardés sur l'appareil (non synchronisés : pas de nouvelle table Supabase) ; séparés par compte |

## Contrôle visuel final (22/12, 33 écrans, planches maquette | appli)
Structure, couleurs, typographie, barre d'onglets et parcours conformes. Écarts visibles :
- Cartes illustrées des maquettes (Guides 02, Collections 14, Album 15, Astuces 17, Secrets 19, Encyclopédie 31) : listes ou pictogrammes faute d'images autorisées.
- 06 Comparateur : jauges circulaires d'indice absentes (barres par statistique).
- 29 Badges : médailles illustrées remplacées par des pictogrammes.
- 30 Actualités : pas de puces de filtre ni de compteurs (page du guide intégrée).
- 31 Encyclopédie : pas de « Consultés récemment » ni d'interrupteur anti-spoiler sur l'accueil (historique dans Profil ; anti-spoiler sur les fiches personnages / histoire).

## Possibilités étudiées (non réalisées)
- Filtre des actualités : faisable sans nouvelle donnée. Chaque article a un statut (`officiel` = annonce Rockstar, 5 ; `a-verifier` = autres sources, 6) et le badge correspondant est dans la page. Libellés exacts proposés : « Officiel Rockstar » / « À confirmer » (« GTA6Facile » serait inexact : tous les articles sont rédigés par le site).
- Album : nom de la zone sur chaque carte (repère le plus proche des noms de régions de la carte), tri par zone, « manquantes près de moi » ; illustrations réelles toujours impossibles sans images autorisées.

## Mise à jour (22/12, soir)
Réalisés : puces « Tout / Officiel Rockstar / À confirmer » avec compteurs (30) ; zone de chaque objet (quartier ou région de la carte le plus proche) et filtre « manquants par zone » (14, 15) ; jauges circulaires par statistique du jeu (06, pas d'indice global inventé) ; médailles SVG originales (29) ; « Consultés récemment » et anti-spoiler sur l'accueil de l'encyclopédie (31) ; illustrations décoratives originales (scènes SVG) pour Guides, Collections, Astuces, Secrets et Encyclopédie ; synchronisation `espace_appli` prête (essai local 6 / 6, migration non appliquée).
Restent : photos réelles (Openverse et Commons bloqués sans clé : erreur 429) ; illustrations décoratives et non photographiques ; 10/18, 13, 20, 32 inchangés.
