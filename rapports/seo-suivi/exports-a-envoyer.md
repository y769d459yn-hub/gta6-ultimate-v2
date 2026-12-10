# Exports Search Console à envoyer avant chaque bilan SEO

Bilans prévus : 14/12/2026, 21/12/2026, 07/01/2027 (10 h).
À faire la veille ou le matin du bilan, depuis Safari sur iPhone, puis envoyer les fichiers dans la conversation.

## 1. Indexation des pages (le plus important)
1. Ouvrir https://search.google.com/search-console/index?resource_id=sc-domain%3Agta6facile.fr
2. Faire une capture d'écran du haut de la page (nombre de pages indexées / non indexées et graphique).
3. Toucher « Exporter » → « Télécharger le fichier Excel ».
4. Dans la liste « Pourquoi les pages ne sont pas indexées », ouvrir chaque motif puis « Exporter » → Excel :
   - « Détectée, actuellement non indexée » (les 248 pages) ;
   - « Explorée, actuellement non indexée » (les 5 pages) ;
   - « Exclue par la balise noindex » ;
   - tout nouveau motif (erreur 404, page avec redirection, autre page avec balise canonique correcte, page en double, erreur serveur…).

## 2. Plan du site
1. Ouvrir https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Agta6facile.fr
2. Capture d'écran de la ligne « sitemap.xml » (état, date de dernière lecture, pages détectées).

## 3. Performances en France (deux exports)
Lien : https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Agta6facile.fr

**Export A, comparaison de périodes de même durée :**
1. Toucher « Date » → onglet « Comparer ».
2. Choisir :
   - bilan du 14/12 et du 21/12 : « Comparer les 7 derniers jours à la période précédente » ;
   - bilan du 07/01 : « Comparer les 28 derniers jours à la période précédente ».
3. Ajouter un filtre « Pays » = France.
4. Cocher « CTR moyen » et « Position moyenne » en plus des clics et des impressions.
5. « Exporter » → « Télécharger le fichier Excel ». Le fichier contient les deux périodes pour chaque requête et chaque page.

**Export B, historique jour par jour :**
1. « Date » → « 3 derniers mois », sans comparaison, filtre « Pays » = France.
2. « Exporter » → Excel. La feuille « Graphique » donne chaque jour : elle permet de comparer des fenêtres de même durée (les 2 derniers jours, incomplets chez Google, sont écartés).

## Rappel (07/12)
L'export comparatif du 07/12 ne contenait pas la feuille « Graphique » : l'export B (jour par jour) est indispensable pour dater une baisse. Penser au filtre « Pays » = France sur les deux exports. Audit correspondant : `audit-trafic-2026-12-07.md`.

## 4. Facultatif
- Expérience → « Signaux Web essentiels » : capture d'écran s'il y a des URL « Lentes » ou « À améliorer ».
- Sécurité et actions manuelles : capture seulement si un problème est signalé.

Si un lien ne s'ouvre pas (propriété de type « Préfixe d'URL »), aller sur https://search.google.com/search-console, choisir gta6facile.fr, puis le menu correspondant.
