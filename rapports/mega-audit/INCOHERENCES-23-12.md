# Priorité 1 : incohérences expliquées (contrôle du 23/12/2026, soir)

**Magazines de style : 18 + 10 = 28, mais 25 annoncés**
- Les 18 repères d'origine comprenaient 3 magazines de **tatouage**. Ils ont été reclassés en « Magazine ou BD » : 18 − 3 + 10 = **25**.
- Le jeu en compte **28** : 13 pour Jason et 15 pour Lucia (infobox de GTA Wiki ; listes de PowerPyx et de Beebom).
- La carte de GTA Wiki ne place que 25 magazines : 12 pour Jason et 13 pour Lucia. Ce sont nos 25.
- **Les 3 restants :**
  - Lilac-Brown 90s Beachy Waves (Lucia) : Starlet Motel, Port Gellhorn, au sud-est de la piscine. Beebom le décrit précisément (capture vidéo) et PowerPyx le place dans le comté de Kelly. **Ajouté** sur claude/corrections-collections (57bde52a), à la position du motel, en position indicative. Le total passe à 26.
  - High Bun & MyMy Clip (Lucia) : manoir de Coconut Cove Court, ouest de Capri, près de l'antenne radio, dernier étage (Beebom). **Non ajouté** : aucune coordonnée fiable, et je n'invente pas de position.
  - Red Braided Cornrows Top Knot (Jason) : comté de Mariana (Keys), « sur le toit » (PowerPyx). **Non ajouté** : lieu imprécis.
  - Notre repère « Jason Hair Style » (Vice City) correspond au Rose Buzz Cut de Vice-Dale selon PowerPyx.

**Flamants : « 7 manquants »**
- Le chiffre 7 désigne les entrées **écartées volontairement** comme doublons (`data/flamants.json` → `ecartes`) : même position ou épave déjà couverte. Ce ne sont pas des manques.
- **Compte réel :** 118 repères, dont 4 regroupent plusieurs flamants (3 + 2 + 2 + 2), soit 123 flamants situés.
- PowerPyx (liste rédigée indépendamment) et GTA Wiki en annoncent 125. **Il en manque donc 2, pas 7.**
- Répartition par comté, nous / PowerPyx :
  - Mariana : 35 / 37 ;
  - Vice-Dale : 40 / 39 ;
  - Leonard : 12 / 13 ;
  - Kelly et Lummox ensemble : 36 / 36.
- Les 2 manquants sont probablement dans le comté de Mariana. On ne peut pas les identifier un par un : les positions de PowerPyx sont sur des cartes en image.

**Coffres : 55 annoncés, 34 répartis dans le bilan**
- Recomptage exact : **57 repères** affichent un code chiffré (`donnees/b23-coffres-codes.txt`). Le « 55 » venait d'un comptage approximatif.

| Catégorie | Repères |
|---|---|
| Confirmés par Dexerto (code identique) | 20 |
| Contradictions affichées, maintenant tranchées | 2 |
| Codes variables (exemples de joueurs) | 9 |
| Confirmé par GTABase (Delights 2008) | 1 |
| Une seule source, marqués « non recoupé » ou « non vérifié » | 17 |
| Codes ou listes de codes déjà signalés « non vérifiés » ou « variables » dans le texte | 8 |
| **Total** | **57** |

- **Contradictions tranchées :**
  - Kingpin **0300** : Dexerto et GTABase, lus directement ; MeowDB et plusieurs guides, vus seulement dans les résultats de recherche. Le 0330 n'apparaît que sur GTA Wiki.
  - Palmer **1886** : Dexerto, et Beebom, avec une capture de l'écran qui affiche 1886. Le 1887 est isolé.
- **Nouvelle anomalie relevée chez Dexerto :** sa table attribue 4242 à l'épave de Belpoint. Plusieurs guides donnent 4242 pour la chambre 115 du Big Day Motel, comme notre carte, et 731997 pour l'épave. Notre carte est correcte. Le 731997 n'est **pas ajouté** : je n'ai trouvé aucune source lisible (MeowDB et followchain sont refusés par le proxy).

**Astuces : 12 confirmées alors qu'une astuce est sans source**
- L'astuce sans source (vitello-cyberlines) est classée « à vérifier ». Elle ne fait **pas** partie des 12 confirmées.
- Le vérificateur interdit déjà « confirmé » sans deux sources indépendantes ou une source officielle (`scripts/verifier.mjs`, ligne 98).

**Repères : de 8 172 à 8 178, puis 8 197**
- 8 172 = registre AUDIT-CARTE.csv du 22/12. Il excluait les 6 étiquettes de région (Mount Kalaga, Port Gellhorn, Vice City, Ambrosia, Grassrivers, Leonida Keys). Aucun repère n'a été ajouté ni retiré entre les deux chiffres.
- 8 197 = 8 178 + 19 sur claude/corrections-collections : 8 découvertes sous-marines, 10 magazines de GTA Wiki et 1 magazine de Beebom.
- **Conséquences :**
  - compteurs : découvertes sous-marines 25 → 33, magazines de style 18 → 26, « Magazine ou BD » 162 → 165 ;
  - les titres et descriptions des 2 pages collection changent (EN ATTENTE) ;
  - la progression existante est conservée : les nouveaux repères sont non cochés ;
  - l'appli reçoit les repères (copie d'intégration : app-verifier, voir REPRISE).

**Faggio**
- GTA Wiki ne liste pas le Faggio dans GTA VI.
- L'ancienne page GTABase « vehicles/gta-6/faggio », créée avant la sortie à partir des bandes-annonces, **redirige aujourd'hui vers la Taci Ragno**. GTABase a donc identifié ce scooter comme le Ragno, qui a sa propre fiche confirmée.
- Le classement « à confirmer » est justifié. Une fusion ou une suppression serait un changement d'URL : proposition seulement, gel SEO.

**Glitch public (double transfert du sac)**
- Les sources du 9 et du 10/12 (games.gg, libertycity.net, ComicBook) le décrivent comme fonctionnel en version 01.003.001.
- Aucune version plus récente n'a été trouvée au 17/12 (Push Square, Insider Gaming, Game Rant).
- **Aucune source postérieure au 10/12 ne confirme qu'il fonctionne encore**, et une absence de correctif ne le prouve pas.
- Statut réel : fonctionnel le 10/12, non démontré depuis. Seule une vérification en jeu peut le confirmer.
- Décision au propriétaire : le maintenir jusqu'au contrôle de 19 h 51, ou le retirer par précaution.

## Compteurs et pages (contrôle du 23/12, fin de nuit)
- **8 197 repères** = 8 191 repères utilisables + **6 étiquettes de région** : Vice City, Leonida Keys, Grassrivers, Port Gellhorn, Ambrosia, Mount Kalaga, toutes avec `label: true`.
  - Correct : la page carte, l'accueil et les compteurs par catégorie affichent déjà **8 191**.
  - Erroné : le bloc « Nos sources en chiffres » (encyclopedie/methode-verification), la recherche interne et le total de l'appli affichaient 8 197. Corrigé sur cc (e1a0fc8b) et dans l'appli (wt b1e91376) : 8 191 partout.
- **832 contre 827 pages.**
  - 827 = pages générées par le build sur l'intégration d'avant le retrait du glitch.
  - 833 = fichiers HTML : les 827 pages et 6 pages de redirection (5 anciennes adresses de l'encyclopédie et duplication-sacs-butin).
  - 832 = compte du registre SEO, qui inclut les redirections et exclut admin/.
  - Comparaison des fichiers entre main et l'intégration : **aucune page disparue**, une ajoutée (missions/blood-sweat-and-gear).
  - Avec le retrait du glitch : 826 pages, car double-transfert-sac est retirée volontairement et duplication-sacs-butin n'est plus redirigée.
