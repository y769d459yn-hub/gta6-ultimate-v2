# Vérification quotidienne de 19 h 51 — instructions v2 (validées le 10/12/2026)

Ce fichier documente les instructions de la tâche programmée « Vérification quotidienne GTA 6 Facile ». Il complète CLAUDE.md : économie de tokens, règle de fiabilité du 10/12 et gel du 10/12.

## Ce qui change par rapport à la v1
1. **Gel** : la tâche 7c (enrichir jusqu'à 10 pages courtes par jour) est suspendue pendant le gel. Pas de modification des titres, descriptions ou modèles. Les données de jeu (carte, statuts, flamants, cartes) continuent.
2. **Fiabilité** : la règle du 08/12 (« une seule source peut suffire ») est remplacée par celle du 10/12 (voir CLAUDE.md).
3. **Registre SEO** : après chaque build, `python3 tools/seo_registre.py` signale les changements de titre, description, H1, canonical, robots, redirection et plan du site, ainsi que les écarts de mots de plus de 20 %. `--enregistrer` dans la PR du jour.
4. **Search Console** : analysé seulement quand le propriétaire envoie un export, puisqu'il n'y a pas d'accès direct.
   - Fenêtres glissantes de 7 jours de même durée, en écartant les 3 derniers jours (données provisoires).
   - Chiffres hors marque (« gta6facile », « gta 6 facile ») et par rubrique.
   - Panel fixe de requêtes stratégiques (voir plus bas).
   - Test des 10 fiches : `python3 tools/seo_test_bilan.py <export> --jours N`, en comparant les deux groupes, jamais un seul.
5. **Règle d'alerte** :
   - impressions en baisse avec une position stable (écart de moins d'une place) : baisse de la demande, pas d'alerte ;
   - position du panel en recul de plus de 3 places sur deux fenêtres consécutives, ou plus de 30 % des requêtes du panel sans impression : « ⚠️ Déclassement » en premier ;
   - jamais de modification automatique en réponse à une fluctuation : proposer, et attendre l'accord du propriétaire.
6. **Veille** :
   - mises à jour de Google : tableau de bord officiel (status.search.google.com), une recherche par jour au maximum ; l'absence d'annonce ne prouve pas l'absence de changement ;
   - concurrence : une fois par semaine (le lundi), 10 requêtes du panel ; signaler seulement les changements notables (nouveau site en tête, nouvelle carte en français) ;
   - nouveautés GTA 6 : inchangé.
7. **Carte interactive** : suivre les impressions de carte/ et des requêtes « carte » ou « map » dans chaque export.
8. **Bilans du test** : à J+7, J+14 et J+28 après la mise en ligne de la PR du test, comptés depuis la réexploration de chaque fiche. Demander au propriétaire l'inspection d'URL et un export si nécessaire.

## Panel de requêtes stratégiques
manchez gta 6 · benefactor dubsta gta 6 · tailgater s gta 6 · pegassi infernus gta 6 · billet marque gta 6 · lectro gta 6 · ocelot jugular gta 6 · stanier 1955 · tulip 1972 · vigero zx gta 6 · map gta 6 · carte gta 6 · carte interactive gta 6 · flamants roses gta 6 · cartes à collectionner gta 6 · codes gta 6 · liste de randy gta 6 · receleur gta 6 · code coffre gta 6 · 100 % gta 6
