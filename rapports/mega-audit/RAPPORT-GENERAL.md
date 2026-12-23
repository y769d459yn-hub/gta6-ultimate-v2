# Méga-audit GTA6Facile : rapport général (lots 1 à 24, 22–23/12/2026)
Périmètre : site (main 8cf08373 = production + 8 contenus admin), appli iOS/Android (code commun, claude/app-refonte-mobile). Méthode et limites : REPRISE.md. Détail : ANOMALIES.csv (24 anomalies), FIABILITE-*.csv.

## Ce qui a été fait réellement
- Lot 2 : 2 corrections de l’appli (erreur JS en écran large, marges latérales en paysage) avec un nouveau banc de non-régression. Origine des écarts SEO établie : contenus de l’administration du 28/11, déjà documentés. Rien n’a été modifié.
- Lots 3 à 11 : environ 600 pages de référence lues au rythme d’une requête toutes les 1,5 à 2 s, sans contournement, et 1 110 URL de sources testées :
  - 260 fiches véhicules GTABase ;
  - 203 armes ;
  - 136 missions ;
  - les codes PS5 et Xbox.
  - Comparaison champ par champ avec nos données.
- Lot 12 : 2 081 images analysées (poids, gains de compression, images non citées).
- Lot 7 : carte, avec 8 172 repères soumis à des contrôles automatiques (mer, bornes, doublons, coordonnées identiques, inversion x/y) et un registre par repère.
- Lots 13, 14 et 16 à 18 :
  - contrôles croisés site/appli : nombres identiques ; véhicules spéciaux seulement dans l’appli, par conception ;
  - rédaction : contrôles automatiques non concluants, la plupart des signalements étant des artefacts d’extraction ou des noms propres anglais ;
  - formats, longue session, analyse de la synchronisation.
- Lot 19 : dépendances. Lot 20 : SEO. Lot 22 : publication.
- Lot 23 : copie piégée, qui révèle 4 angles morts des tests.

## Résultats par plateforme
- Site :
  - 0 lien interne cassé ; 0 erreur de construction ;
  - prix des véhicules : 93 sur 93 comparables identiques à GTABase ;
  - armes : 130 variantes sur 132 confirmées ;
  - missions : 129 sur 134 confirmées ;
  - codes : 61 sur 61 identiques ;
  - RECTIFICATIF (23/12) : le constat « 126 résumés faux » venait d’une erreur de mon outil (données brutes lues au lieu des pages) ; l’exposition réelle était de 67 méta-descriptions avec un poids non vérifié (S01), corrigées sur branche.
- iOS : 2 défauts d’affichage corrigés sur la branche, non publiés. Aucun test sur un appareil réel ni sous WebKit. Risque de refus par Apple au titre des règles 4.2 et 5.2.1.
- Android : même code que l’appli iOS. Signature en attente ; il faudra 12 testeurs pendant 14 jours si le compte est personnel.

## Taux de couverture réels (pas de pourcentage global de fiabilité : les rubriques ne sont pas comparables)
| Rubrique | Vérifié contre une source externe | Reste |
|---|---|---|
| Véhicules (fiches GTABase lues) | 260 / 330 (79 %) | 52 pages en 404 (5 relocalisées), 18 sans adresse |
| Armes (modèles) | 83 / 99 | 16 sans page GTABase |
| Missions | 134 / 137 | prologue et 2 non trouvées |
| Codes | 61 / 61 séquences | effets non testés en jeu |
| Repères de carte (position) | 0 / 8 172 vérifiés en jeu | contrôles de cohérence seulement |
| Collections (totaux) | cartes à collectionner seulement | les autres totaux sont à recompter |
| Astuces, secrets, encyclopédie, actualités | non vérifiés un par un | lot à poursuivre |
