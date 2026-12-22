# Inventaire (23/12/2026)
Référence : main 8cf08373 = version en ligne (assets/publication.json) + 8 lignes de contenu admin ; appli : claude/app-refonte-mobile f8ece01a.

| Élément | Volume | Remarque |
|---|---|---|
| Pages HTML construites (main) | 832 | 815 indexables, 17 noindex ; dont 6 pages de redirection et les pages admin/appli |
| Pages ouvertes dans le navigateur | 825 | 832 moins l’admin, l’appli et les pages sans H1 (redirections) |
| URL du sitemap en ligne | 811 | 809 du build de main + 2 dossiers créés par l’administration (dossiers/operations-gangs, dossiers/caches-argent) |
| Pages de l’appli embarquées | 831 | app/www : 2 301 fichiers, 127,5 Mo ; paquet distant : 3 038 fichiers, 48,8 Mo |
| Images du site (hors tuiles et appli) | 2 081 | 2 442 avec les tuiles du fond de carte |
| Repères de carte | 8 172 | + 6 étiquettes de région = 8 178 entrées dans carte.json |
| Véhicules | 330 au catalogue | 362 dans l’appli (catalogue + véhicules spéciaux de data/vehicules.json) |
| Armes | 99 modèles, 132 variantes avec fiche | 133 versions uniques annoncées = 132 + Deever Tech GLR40 (repère de carte sans fiche) ; 7 autres uniques (couteaux…) suivis à part |
| Missions | 137 | 107 principales (prologue compris) + 30 facultatives |
| Codes | 61 | 5 catégories |
| Collections (carte) | 20 sous-types, 3 357 repères | cartes à collectionner : 480 cartes, 602 repères (plusieurs emplacements possibles) |
| Glitchs | 16 au registre | 1 public (« fonctionnel ») |
| Astuces | 65 | 66 annoncées par l’appli |
| Sources citées | 1 110 URL distinctes | 902 accessibles, 65 introuvables, 142 erreurs, 1 restreinte |
| Branches | 170 | refonte : +872 commits par rapport à main ; finalisation +853 ; publication et app-mobile en retard de 46 sur main |

## Origine des écarts entre la production et main (lot 2)
- Les 8 lignes de contenu de l’administration (table `contenu`) ont été saisies le 28/11/2026 entre 06:03 et 08:27 UTC :
  - dossiers : argent-rapide, codes-coffres, operations-gangs, caches-argent ;
  - astuces : operations-gangs, code-argent, caches-argent ;
  - glitchs : argent-infini-grange-rouge.
- Elles ont été sauvegardées le 11/12 dans `rapports/admin-sauvegarde/contenu-admin-2026-12-11.json`.
- Elles sont déjà documentées dans `rapports/seo-suivi/journal-modifications.md` (commit ac04607f) comme « pages admin connues, à ne pas modifier sans accord ».
- Elles expliquent les titres et H1 en ligne de astuces/operations-gangs, astuces/caches-argent et dossiers/codes-coffres, ainsi que les 2 dossiers présents seulement en ligne.
- `assets/publication.json` indique toujours 8 modifications.
- La page glitch admin reste absente en ligne (404), ce qui est conforme : ce glitch est « à revérifier ».
- Conclusion : aucune modification récente ni inexpliquée. Rien n’a été modifié.
