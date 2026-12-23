# Plan d’action (propositions ; rien n’est appliqué sans ton accord)
| Priorité | Action | Anomalies | Où | Risque |
|---|---|---|---|---|
| 1 | Retirer du résumé automatique des fiches véhicules les poids et rapports non vérifiés, puis reprendre ceux de GTABase après contrôle | S01 | scripts/build.mjs (résumé), catalogue-correctifs.json | faible ; vérifier le registre SEO (descriptions non concernées) |
| 2 | Tester l’appli corrigée (paysage, iPad) sur un iPhone réel, puis compiler TestFlight si tu donnes ton accord | A01, A02 | claude/app-refonte-mobile f8ece01a | faible |
| 3 | Ajouter la mission « Blood Sweat and Gear » et aligner le classement des missions (Tyrone, Yasmani, Pool Day, Eddie Acosta ; activités de Tyrone en « Inconnus et détraqués ») | S02, S03 | data/missions.json | faible (compteurs) |
| 4 | Compléter les bancs de tests : compteurs, cibles des onglets, images en liste, correspondance photo/fiche ; banc-parcours doit signaler au lieu de planter | A05 | rapports/appli/refonte | nul |
| 5 | Arbitrer les 68 contradictions véhicules (places, constructeur, transmission, inspiration) | S04 | data/catalogue.json | faible |
| 6 | Revoir le statut des codes (séquences confirmées par GTABase) | S09 | data/codes.json | faible |
| 7 | Revoir les drapeaux de la carte en commençant par les repères « exacte » | S08 | AUDIT-CARTE.csv | faible |
| 8 | Recompter les collections par objet ; mettre à jour la note WAiNK | S07 | data/collection-notes.json | faible |
| 9 | Mettre à jour les 5 liens GTABase déplacés et rechercher les 47 autres | S06 | données internes | nul |
| 10 | Avant la migration espace_appli : fusion par élément et signalement des échecs d’envoi | A04 | scripts/app-bundle.mjs | moyen |
| 11 | Enrichir les 72 pages courtes « à enrichir » (corps seulement) | S11 | contenus | faible |
| 12 | Store : accord écrit de Take-Two, avis juridique, fiche App Store centrée sur les fonctions propres à l’appli, 12 testeurs Play | A03, D02 | — | — |
| 13 | Maintenance : @capacitor/assets 4.x, puis recompiler et retester | A06 | app/package.json | moyen |
| 14 | Différencier les 5 paires encyclopédie/lieux (après accord SEO) | S10 | — | moyen |
