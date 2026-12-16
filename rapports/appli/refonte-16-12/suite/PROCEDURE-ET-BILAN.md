# Fusion, retour arrière et bilan avant les stores — 16/12

Rien n'est fusionné ni publié sans l'accord du propriétaire. Gel SEO jusqu'au 24/12.

## 1. Cohérence #259, #260, #261 (essai local, rien n'est poussé)
- main + #261 + #259 + #260 fusionnent **sans conflit**.
- Site : 826 pages, 809 dans le sitemap. `verifier` : 0 erreur ; `npm test` : OK.
- `seo_registre` : changements titre, description, H1, canonical et redirection **identiques à main seul** (anciens écarts des glitchs et de brute-rental-bus, déjà connus). Aucun ajout des 3 PR. Les 84 pages Armes sont de nouvelles pages.
- Appli intégrée : 136,0 Mo avec `--images-1280` ; `app-verifier` : 0 erreur (seuil 140 Mo).
- Dépendances :
  - #260 repose sur la chaîne #254 → #258 (lots 1 à 5) et sur `app-mobile`, soit 73 commits d'avance sur main et aucun de retard.
  - #223 (`appli-images-1280`) n'est pas dans #260 ; l'option `--images-1280` y est déjà. À fermer si tu le confirmes.

## 2. Ordre de fusion proposé
1. **#261 Corrections de données** : petite, indépendante, sans effet SEO. Possible avant le 24/12.
2. **#259 Rubrique Armes** : après le 24/12, ou plus tôt sur ton accord. Elle ajoute 84 pages et ne modifie aucune page existante.
   - La nouvelle description reste en attente (`appliquer: false`) jusqu'à ta validation après le gel.
3. **#260 Appli** : base à changer vers main (elle contient les lots 1 à 5).
   - La fusion ne modifie pas le site ; la CI vérifie « Le site n'est pas modifié ».
   - Fermer ensuite #254 à #258, devenues sans objet.

Chaque fusion se fait seule, avec contrôle en ligne avant la suivante.

## 3. Sauvegarde, déploiement, retour arrière (par fusion)
**Avant**
1. Lancer Actions → « Sauvegarde complète » (`ref = main`). On obtient une release brouillon avec le dépôt entier en `.bundle` et le site construit en `docs.zip`.
2. Poser le tag `production-avant-<n° PR>` sur main, comme pour #248 à #252.
3. Vérifier la CI verte de la PR et relancer en local `build`, `verifier`, `npm test`, `seo_registre`, `app-bundle --images-1280` et `app-verifier`.

**Déploiement**
- Fusion « merge commit » sur main.
- `site.yml` construit et publie GitHub Pages, ainsi que le paquet de mise à jour à distance de l'appli dans `/appli/contenu/`.

**Contrôles en ligne (15 min après)**
- 5 pages témoins répondent 200 ; une page témoin du test SEO garde exactement son titre et sa description.
- `sitemap.xml` à jour ; carte : `carte.json` chargée et un repère `?focus=` fonctionne.
- Pour #259 : `/armes/` répond, deux fiches et le comparateur s'affichent.

**Retour arrière (si anomalie)**
1. `git revert -m 1 <commit de fusion>` sur une branche, puis PR « Retour arrière #n ». Les sauvegardes restent intactes.
2. Si c'est urgent et que tu l'autorises : remettre main sur le tag `production-avant-<n>`.
3. En dernier recours : republier le `docs.zip` de la sauvegarde complète.
- Les applis installées reçoivent le contenu précédent à la publication suivante du site, car le paquet distant est reconstruit depuis main.

## 4. Bilan avant TestFlight et Google Play
**Ce que je peux faire (sur ton accord pour chaque lancement)**
- Relancer la CI iOS de compilation sans signature, au plus une fois par plage creuse. Le dernier essai sur macos-15 a échoué faute de Mac chez GitHub, pas à cause du projet.
- Corriger toute erreur de compilation iOS ou Android et maintenir le seuil de 140 Mo.
  - La CI des paquets stores refuse déjà un paquet construit sans `--images-1280`.
- Une fois tes secrets en place : lancer `tache = testflight` puis `tache = play`, et vérifier les paquets produits (taille, aucune publicité, aucun achat).
- Préparer les textes des fiches stores, déjà faits ; les captures v3 sont prêtes. Préparer aussi les notes de version 1.0.0 et les réponses aux questionnaires de confidentialité.
- Mettre à jour les procédures et dérouler la liste d'essais au retour de tes tests.

**Ce que tu dois faire toi-même (comptes déjà payés)**
| # | Action | Où | Document |
|---|---|---|---|
| 1 | Déclarer l'appli `fr.gta6facile.app`, gratuite, sans achat | App Store Connect | `PUBLIER-DEPUIS-IPHONE.md` étape 2 |
| 2 | Clé d'API App Store Connect + 4 secrets GitHub | App Store Connect, GitHub | `INSTALLER-SUR-IPHONE.md` parties 3 à 5 |
| 3 | Connexion avec Apple : App ID, clé, **activation dans Supabase** (modification Supabase) | Apple Developer, Supabase | `CONNEXION-APPLE.md` étapes 1 à 4 |
| 4 | Me donner l'accord pour le premier envoi TestFlight, puis installer TestFlight sur iPhone et iPad | — | étape 3 |
| 5 | Essais sur appareils réels : liste `FINALISATION.md` § 1 | iPhone, iPad, Android | `ESSAIS-SUR-TELEPHONE.md` |
| 6 | Créer l'appli dans la Play Console (gratuite, sans annonces) ; classification ; sécurité des données | Play Console | étape 5 |
| 7 | Clé d'envoi Android sur un ordinateur + secrets GitHub | ordinateur, GitHub | étape 6 |
| 8 | Liste d'au moins 12 testeurs, puis test fermé de 14 jours | Play Console | étape 7 |
| 9 | Copie de l'autorisation photos (site, applis, diffusion des fichiers, captures) | ici | — |

- **À ne pas faire pour la 1.0.0** : étapes 8 (AdMob) et 10 (Premium) de `PUBLIER-DEPUIS-IPHONE.md`. La version reste gratuite, sans publicité et sans achat.
- **Bloquants actuels** : CI iOS (capacité GitHub), secrets de signature (toi), autorisation photos (toi), fusion de #260 (ton accord).
