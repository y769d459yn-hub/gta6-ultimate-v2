# Les 20 alertes « page du test SEO modifiée : texte » déjà présentes sur main (analyse du 23/12/2026)

**Méthode :**
- la référence du registre (`etat-pages.json`) date du commit 0771ac46 (11/12, PR #231) ;
- j'ai reconstruit le site à ce commit et à main (8cf08373), puis comparé ligne à ligne le texte visible des 20 pages protégées (`donnees/b22-seo-20-pages-diff.json`) ;
- **titres, descriptions, H1 et URL : aucun changement sur les 20 pages** (comparaison directe des balises).

**Origine des changements de texte (contenu du corps, autorisé depuis le 11/12) :**
| Changement | Pages | Origine (PR fusionnée) |
|---|---|---|
| Ajout de la carte « Performances, fiche du jeu, sur 10 » (vitesse, accélération, tenue de route, tout-terrain, solidité) | 19 | #277 à #284 (17/12) |
| Poids et nombre de rapports retirés (non vérifiés pour GTA 6) | 12 | #235 (11/12, après la référence) |
| Crédit photo « via GTABase » → « via GTA Wiki » (nouvelle photo exacte de la variante) | 4 | #265 à #267 (16-17/12) |
| Nombre de places et transmission affichés (Infernus, Gauntlet Hellfire, Tailgater S) | 3 | #282 (performances lot 3) / complétion des fiches spéciales |
| Manchez : nom du repère « Pacific Manchez » et description précisée | 1 | #273-#276 (identifications de la carte, 17/12) |
| Comet '88 : ordre des véhicules « vus au même endroit » recalculé (Elegy '90 et Itali RSX inversés) | 1 | calcul automatique après l'ajout de repères |

**Conclusion :**
- les 20 alertes viennent de changements de contenu fusionnés **après** la date de la référence, avec ton accord sur chaque PR, et conformes à la règle du 11/12 (le contenu des fiches du test peut évoluer) ;
- aucune ne touche un titre, une description, un H1 ou une URL ;
- la référence n'a **pas** été mise à jour : elle ne l'est que par `seo_registre.py --enregistrer` après publication, à ta demande. Je ne l'ai pas modifiée pour faire disparaître les alertes.

Le registre signale aussi 9 pages de glitchs retirées : c'est la politique du 13/12 (#249, #250), avec une exception au gel validée pour les glitchs obsolètes.
