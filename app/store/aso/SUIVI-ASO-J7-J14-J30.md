# Suivi ASO après la publication de la 1.0.2 : J+7, J+14, J+30

- **Point de départ (J0)** : le jour où la 1.0.2 est « Prête à la distribution ».
- **Sources** : uniquement des données réelles.
  - App Store Connect → Apps → GTA 6 Facile → **Analytics** : vue d'ensemble, Acquisition, Campagnes.
  - Pour les positions : relevé manuel dans l'App Store FR, ou API publique d'Apple (valeur indicative).
  - Pour le site : Search Console, sans aucune modification SEO.
- **Saisie** : dans `acquisition/suivi-hebdomadaire.csv`. Une case vide plutôt qu'un chiffre estimé.
- **Seuils** : Apple masque les chiffres trop faibles (confidentialité). Tant qu'ils sont masqués, on ne conclut rien.

## Référence J0 (à relever le jour de la publication)
- Positions du 29/12 (API, FR) : « gta 6 facile » 1 ; « gta 6 armes » 21 ; « gta 6 soluce » 43 ; « gta 6 véhicules » 45. Absente du top 50 ailleurs.
- Langue affichée sur la fiche : doit passer de « Anglais » à « Français » avec le build qui contient `fr.lproj`.
- Note : aucun avis au 29/12.

## J+7 : la nouvelle fiche est-elle bien prise en compte ?
1. **La fiche** :
   - langue « Français » ;
   - nouveau sous-titre ;
   - 8 captures dans le bon ordre ;
   - vidéo lue sans erreur ;
   - « Nouveautés » correctes.
2. **Indexation des mots-clés** : relever la position sur les 11 recherches suivies (gta 6, gta 6 carte, guide, astuces, codes, véhicules, armes, missions, secrets, soluce, gta 6 facile). Un mot qui n'apparaît pas du tout après 7 jours peut signaler un problème de saisie.
3. **Analytics** :
   - impressions, vues de la page produit, premiers téléchargements ;
   - taux de conversion (téléchargements / vues de la page), par pays : FR, BE, CH, CA ;
   - sources : recherche App Store, navigation, sites référents, campagnes.
4. **Avis** :
   - nombre et note ;
   - réponses aux avis : à rédiger, publiées seulement avec ton accord.
5. **Décision possible** : corriger le texte promotionnel. C'est le seul texte modifiable sans nouvelle version.

## J+14 : tendance
1. **Comparaison avec J+7** : impressions, conversion, positions.
2. **Liens de campagne** (si le jeton `pt` est en place) : téléchargements par canal (site, Instagram, TikTok, Facebook, QR code).
3. **Avis** : effet de la demande native.
   - On ne peut mesurer que le nombre d'avis.
   - Apple ne dit jamais si la fenêtre s'est affichée.
4. **Décisions à proposer** :
   - lancer un test de page produit (Product Page Optimization) sur la 1re capture : « carte » contre « codes » ;
   - créer les pages produit personnalisées « Codes » et « Carte » (voir `AUDIT-ASO-1.0.2.md`, § 7).

## J+30 : bilan
1. **Bilan du mois** : impressions, vues, téléchargements, conversion par pays et par source, positions sur les 11 recherches, avis.
2. **Résultat du test A/B**, s'il a atteint le seuil de confiance d'Apple. Sinon, le prolonger.
3. **Mots-clés** :
   - remplacer, à la version suivante, ceux qui n'apportent aucune impression ;
   - candidats : « voitures », « trophées », « 100% », « plan ».
4. **Chiffres de la description** : les revérifier si le contenu a été mis à jour, en ne gardant que des valeurs vérifiables.
5. **Compte rendu court** :
   - faits constatés d'un côté, hypothèses de l'autre ;
   - aucune cause présentée comme établie sans preuve.

Rappel : aucune dépense, aucun outil ASO payant, aucune publicité, aucune modification SEO ni Supabase, et aucune soumission sans ton accord.
