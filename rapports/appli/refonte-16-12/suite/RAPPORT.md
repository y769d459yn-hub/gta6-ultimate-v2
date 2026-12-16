# Suite du 16/12 : #259, #260, #261

Rien n'est fusionné ni publié. Gel SEO maintenu. Supabase non modifié.

## Armes (#259, e8b120c)
- 99 armes, 132 variantes : 114 ont un emplacement sur la carte, 18 n'en ont pas (monde 7, édition 4, histoire 3, opération 3, événement 1).
- 83 fiches. 16 armes n'ont pas de fiche (4 à confirmer et 12 avec données minimales) ; elles sont accessibles dans la liste par l'ancre `#arme-<id>`, avec leur condition.
- Statistiques GTABase + NiaDB pour 47 armes (crédit et lien discret).
- Morgan et W-22 confirmées. Restent à confirmer : couteau de chasse, shocker, marteau, cran d'arrêt, clé à tube, jerrican, club de mini-golf (fuites ou mention sans détail).
- Photos : 130/132 variantes, 76/99 armes. Les 23 armes sans photo n'ont pas de rendu exploitable (21 icônes dessinées, Bullhead, mini-golf).
- glr40 et wheee-disc (< 100 mots) : noindex, hors sitemap.
- SEO : titres, descriptions et canonicals uniques ; toutes les fiches sont dans le sitemap ; au moins 2 liens entrants par fiche ; 376 liens carte, 0 id manquant.
- Description après le gel : écart avec les données, voir la décision ci-dessous.

## Applis (#260)
- Les 99 armes et leurs variantes sont dans l'appli. Synchro testée site ↔ appli : favoris et « Je l'ai » dans les deux sens, 0 erreur.
- Poids du paquet : 136,0 Mo avec #259 (garde à 140 Mo).
  - main pèse 151,6 Mo parce qu'il est construit sans `--images-1280`.
  - Limite Google Play : 200 Mo compressés pour le module de base (150 Mo était l'ancienne limite APK).
- CI : Android OK. iOS relancée sur macos-15, toujours en file d'attente faute de Mac GitHub.
- `app/FINALISATION.md` mis à jour : comptes déjà payés, TestFlight interne, test fermé Play (12 testeurs pendant 14 jours).

## Corrections de données (#261, brouillon)
- Benson '97 : 6 250 kg, propulsion, 6 rapports, selon la fiche GTABase actuelle.
- MB2-10 : carrosseries selon GTA Wiki, sans dépanneuse.
- o-safe-120 : les coffres OGM ne sont plus masqués par un repère voisin du guide (+3 repères).
- Meta descriptions inchangées ; registre SEO identique à main.

## Écarts relevés avec GTABase (`ecarts-vehicules-gtabase.json`)
- 259 fiches comparées ; 53 pages n'ont pas pu être lues.
- Poids : 127 écarts sur 149. Rapports : 66 écarts. Ces deux valeurs sont déjà masquées sur le site (accord du 11/12), donc sans effet public.
- Transmission affichée : 16 écarts réels.
  - 13 véhicules terrestres : bus d'aéroport, ambulance, Blazer, bulldozer, bus, Dashound, Vectre, Walton '81, Asterope GZ, Bobcat XL '84, Lifta, Packer, Primo.
  - 3 avions (Nimbus, Shamal, Airtug), où la donnée GTABase « propulsion arrière » est peu crédible.
- Aucune correction appliquée : à valider.

## Autres carrosseries (5 véhicules)
Section prête à être ajoutée dès que la copie de l'autorisation est vérifiée. Les images restent hors du dépôt public.

## Suite du 16/12 (soir)
- **Emplacements** : 11 des 18 variantes sans repère ont été reliées à un repère OGM déjà sur la carte (Brontasaurus, Assassin Nipper, Smuggler Gorse, Conspiracist, Crabshack, Cockroach, Black Eagle M306, Marabunta Hobo, Scrapper VF5C, Kingfishers Laird et W-22). Résultat : 125/132 localisées.
  - Les 7 restantes n'ont pas de lieu par nature : 3 récompenses de mission, 4 exclusivités de l'Édition Ultimate.
- **Description après le gel** : « Découvrez les 92 armes confirmées de GTA 6 : prix, statistiques, boutiques, 132 variantes uniques et où les obtenir, carte interactive et comparateur. » (150 caractères).
  - Les 132 variantes appartiennent toutes à des armes confirmées. Le build signale tout écart de chiffres.
- **7 armes à confirmer** : rien de nouveau de fiable.
  - Les listes trouvées sont des agrégateurs, souvent d'avant la sortie. Fextralife n'est pas joignable depuis le réseau de la session ; l'accès n'a pas été élargi.
- **Photos** : aucune photo GTABase des deux Morgan exclusives (seul le Morgan standard existe). Rien de nouveau pour les 23 armes.
- **Transmissions des 13 véhicules** : GTA Wiki ne donne pas de transmission GTA VI exploitable (fiches techniques limitées à IV et V).
  - Sur 3 cas, la description du wiki contredit GTABase et va dans le sens de nos valeurs actuelles : Vectre 4 roues motrices, Bobcat XL et Primo propulsion.
  - La valeur « propulsion arrière » attribuée par GTABase à des avions laisse penser à une valeur par défaut. **Aucune correction préparée.**
- **3 avions** : transmission masquée, y compris dans le résumé (#261).
- **Autres carrosseries** : section ajoutée aux 5 fiches, sans photo (#261). L'appli la reprend automatiquement, car elle affiche les sections des fiches du site.
- **Anomalie corrigée dans l'appli (#260)** : les poids et rapports non vérifiés, masqués sur le site depuis le 11/12, s'affichaient encore dans l'appli. Ils suivent maintenant `catalogue-correctifs.json`.
- **CI iOS** : nouvel échec, aucun Mac attribué en 15 min (capacité GitHub). Android OK.

## Mise en production de #261 (16/12)
- **Avant la fusion** :
  - sauvegarde complète « 2026-12-16-1619 » (dépôt 359 Mo, site construit 197 Mo, release brouillon) ;
  - tag `production-avant-261` → 3eb9c28, posé automatiquement par le workflow « Sauvegarde avant mise en ligne » ;
  - gel SEO : registre identique à main.
- **Fusion** : da0efe3. Publication du site : succès.
- **Contrôles en ligne** :
  - carte : 8 175 → 8 178 repères (+ o-safe-120, o-safe-122, o-safe-164), aucun repère retiré ; `?focus=o-safe-120` affiche « Pawn City » sans erreur JS (`carte-o-safe-120.png`) ;
  - titres, descriptions et canonicals de 8 pages témoins identiques à avant ;
  - Benson '97 : 6 250 kg, propulsion, section « Autres carrosseries » ; MB2-10 : toupie présente ; Nimbus : transmission masquée ;
  - sitemap, robots, dossier des coffres, Biff, Mule, Rubble, glitchs, missions et armes répondent 200.
- **#223** : fermée, sa branche est conservée (24d857e déjà inclus dans #260).
