# Garages premium + carte (29/12/2026) — branche claude/garages-premium (depuis main 4682d87a, build 150)

## Garages et propriétés (appli)
- Accès direct : tuile « Garages et propriétés » sur l'accueil (bloc personnalisable, raccourci disponible) et en tête des Guides, avec les vrais chiffres (21 garages, 25 places, répartition par type, anneau possédés).
- « Mon garage » (véhicules possédés, icône voiture) distinct de « Garages et propriétés » (lieux de stockage, icône garage).
- Rubrique : tableau de bord compact (possédés, places libres, reste à acheter) ; statistiques, trophée et BuckMe Gold dans un volet dépliable ; « Filtres et tri » repliable avec compteur ; vues Tous / Possédés / À avoir / Plus tard ; cartes avec prix, places, chapitre, type et état (Possédé / Non possédé / Acheter plus tard) ; « Acheter plus tard » depuis la liste.
- Exclusifs : le contenu requis remplace « Gratuit » partout (Édition Ultimate, Vintage Vice City Pack, Abonnement GTA+) : fiche, liste, comparateur, garages proches, carte (site et appli), page Garages du site.
- Fiche : en-tête aux couleurs de la catégorie (sans image tant qu'aucune photo autorisée), caractéristiques, « Localiser sur la carte » en bouton principal, conditions détaillées, statut et sources, « Point encore incertain » pour 7 garages (data/garages.json → champ `incertain`), garages proches en vignettes défilantes ; rangement, comparateur et favoris conservés.
- Illustration générique de porte de garage retirée (aucune image de remplacement).
- Photos : voir PHOTOS-GARAGES.md — 0/21 autorisée à ce jour ; circuit prêt (data/photos-lieux.json).

## Carte (site et appli)
- Panneau « Mes repères trouvés » : compteurs, réinitialiser (tout ou une catégorie, confirmation), restaurer la dernière réinitialisation, masquer les trouvés, export/import, liste de ce qui est toujours protégé.
- Accès : Filtres > Progression, Ma progression (en tête), Profil et Paramètres de l'appli, page Mon compte du site, lien `carte/?gerer=1`.
- « Réinitialiser » → « Réinitialiser les filtres » (panneau et barre).
- Filtres : en-tête collant (titre et bouton défilent ensemble, plus de chevauchement), pied sans fuite, libellés de catégories sur deux lignes au besoin.
- Bouton flottant « Sources » retiré ; « Sources et licences de la carte » en bas des filtres ; mention minimale « © GTADB · Open GTA 6 Map · CC BY 4.0 » en petit texte non cliquable dans le coin de la carte (licence CC BY).
- Catégorie « Propriétés » → « Garages et propriétés » dans l'appli.
- Progression des collections : comptée en objets uniques (3 615, comme l'appli et la page Collections) ; 3 735 emplacements indiqués à côté (120 = 600 emplacements possibles de cartes regroupés en 480 cartes, + 76 repères de cartes hors des listes de collections, comptés comme emplacements).

## Tests
npm test, app-bundle, app-verifier (0 erreur) ; SEO : 0 changement de titre/description/H1/canonical/robots, sitemap et robots identiques ; essai-carte (393, 1032, 320, hors ligne, connecté) ; zoom ; navigation ; essai garages (46 contrôles) ; synchro réinitialisation ; compatibilité 1.0.0, 1.0.1, build 150 → nouveau contenu : 25/25 chacun ; débordements 320/393/852 paysage/1032 : 0 ; parcours tactile complet réinitialisation + restauration (iPhone, iPad, 320, paysage) ; site bureau et mobile.
