# Méga-audit — fichier de reprise (mis à jour le 23/12, nuit)
Branche : `claude/mega-audit`. Audit en lecture seule, sauf corrections appli autorisées (lot 2, sur `claude/app-refonte-mobile`).
Outils : `outils/` (lancer depuis la racine du dépôt après `node scripts/build.mjs`, puis restaurer `docs/` et `data/lastmod.json`).
Cache des pages externes : hors dépôt (scratchpad `ext/`), à recréer si besoin (les scripts le reconstruisent à 1 requête / 1,5–2 s).

## Fait
| Lot | Résultat | Fichier |
|---|---|---|
| 2 Corrections appli | commits 436d43ad + f8ece01a sur claude/app-refonte-mobile ; banc paysage 248/248 ; témoin 121 anomalies | rapports/appli/refonte/CORRECTIONS-22-12.md |
| 2 Origine SEO | 8 lignes admin du 28/11 (sauvegarde du 11/12), déjà documentées dans journal-modifications.md ; rien à modifier | RAPPORT-GENERAL.md § SEO |
| 4 Véhicules | 330 fiches ; 260 pages GTABase lues ; poids/rapports/places/transmission/fabricant/inspiration comparés | FIABILITE-VEHICULES.csv, donnees/b1*, b2* |
| 5 Armes | 99 modèles + 132 variantes vs 203 pages GTABase | FIABILITE-ARMES.csv, donnees/b3*, b8* |
| 6 Missions | 137 vs 135 pages GTABase | FIABILITE-MISSIONS.csv, donnees/b4*, b7* |
| 7 Carte | registre des 8 172 repères avec drapeaux | AUDIT-CARTE.csv, donnees/b5* |
| 9 Codes | 61/61 séquences PS5 et Xbox identiques à GTABase | donnees/b6-codes.json |
| 11 Sources | gta6guide.fr : 33 pages bloquées par Cloudflare (503) ; GTABase véhicules : recherche des nouvelles adresses | donnees/b9*, b1b* |
| 12 Images | 2 081 images ; gain de recompression estimé | AUDIT-IMAGES.csv |

## Fait (suite, 23/12)
- Lots 11, 13, 14, 16 à 20, 22 et 23 ; fichiers de synthèse du lot 24 : RAPPORT-GENERAL, INVENTAIRE, ANOMALIES, FIABILITE-INFORMATIONS, AUDIT-SOURCES, AUDIT-SEO, AUDIT-APPLICATION, AUDIT-PUBLICATION, CONTENUS-MANQUANTS, PLAN-ACTION.
- Nouveaux outils :
  - b11_seo.py (pages courtes, profondeur, H1 identiques) ;
  - banc-longue-session.cjs (branche appli, non commité sur main).
- Lot 23 : copie piégée de app/www (supprimée après usage).

## Fait (23/12, suite : corrections autorisées sur branches dédiées)
- claude/corrections-vehicules :
  - 885dbf32 : poids non vérifiés retirés de 67 méta-descriptions ;
  - b40a57b3 : contrôle bloquant ;
  - 3ef05761 : 68 contradictions tranchées avec GTA Wiki ;
  - npm test : 0 erreur ; registre SEO : 0 changement non autorisé (entrées d'autorisation datées du 23/12, à valider).
- claude/corrections-missions :
  - 5dff6d05 : ajout de Blood Sweat and Gear ;
  - d4f4f838 : Tyrone classée principale ;
  - npm test : 0 erreur.
- claude/app-refonte-mobile :
  - 35dddb69 : banc-coherence (4 angles morts) ;
  - 16a5530e : banc-parcours signale au lieu de planter ;
  - validés sur 6 copies piégées.
- Audit : rectificatif S01 (erreur de l'outil b2), RECONCILIATION-VOLUMES.md, analyse Apple 4.1/4.2/5.2, liens GTABase (b16), GTA Wiki (b13, b17).

## Restant
1. 32 fiches spéciales : 8 pages GTABase trouvées (b18) ; Zorrusso : transmission masquée (cv) ; 24 sans page au même nom : ce sont surtout des variantes uniques (ex. 1010 Cheetah, Wyman Dominator Buggy), à rapprocher une par une après contrôle de la variante.
2. Lot 8 : banc-progression fait (missions principales, facultatives, armes : 24 contrôles OK, piège détecté) ; reste véhicules, collections ; repères de collections manquants (S15).
3. Lot 10 : actualités faites (AUDIT-ACTUALITES.md) ; reste les 65 astuces, 96 secrets, l'encyclopédie, les actualités, les coffres, le glitch public, les guides et dossiers (non fait).
4. Lot 15 : 50 scénarios utilisateurs (banc-parcours : 31 contrôles sur un seul parcours ; non fait).
5. Lot 21 : comparaison concurrentielle détaillée (non faite).
6. Lot 6 (carte) : vérification documentaire des positions par objet (aucune seconde base de coordonnées exploitable trouvée ; GTA Wiki ne donne que des cartes intégrées).
7. Lot 14 : relecture rédactionnelle contextuelle (non faite).
8. Hors environnement : WebKit, iPhone réel, aide Play Console (support.google.com non autorisé).
