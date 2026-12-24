# Comptes et synchronisation : contrôle et corrections du 24/12/2026 (branche claude/finalisation-24-12, non fusionnée)

## État réel de Supabase (lecture seule, clé publique, aucune écriture)
| Élément | Production |
|---|---|
| `espace` (favoris, missions, collections, garage, arsenal) | en place, RLS active |
| `espace_appli` (profil, avatar, bannière, repères, historique, plus tard) | **absente** : migration jamais appliquée |
| `apple_jetons` + fonction `apple` | en place ; sans session, la fonction répond 401 « non connecté » |
| `contenu`, `admins` | en place |
| Fournisseurs | Apple, Google, e-mail (confirmation d'e-mail obligatoire) |

Conséquence aujourd'hui : profil, avatar, bannière, repères, historique et « plus tard » restent sur l'appareil. L'appli réessaie toutes les 24 h, sans erreur visible.

## Anomalies trouvées et corrigées
1. **Site : progression mélangée entre deux comptes.** A se déconnecte, puis B se connecte sur le même navigateur : les favoris et missions de A sont versés dans le compte de B. Même chose après une session expirée. Reproduit sur le site en production (banc ci-dessous : 4 KO).
   - Correction (`src/compte.js`) : les données d'un autre compte sont mises de côté sur l'appareil (`lg:sauve:<compte>`), jamais versées ailleurs, et rendues quand ce compte revient. Les données d'un invité restent reprises par le compte. Avant de se déconnecter, une modification encore en attente est envoyée.
   - L'appli était déjà protégée sur ce point.
2. **Suppressions annulées.** Une fusion après utilisation hors ligne faisait réapparaître un favori, une mission ou un repère retiré sur l'autre appareil.
   - Correction : fusion à trois sources avec le dernier état commun (`lg:sync-base`, `gf:ea-base`). Un élément retiré d'un côté reste retiré.
3. **Appli : ajouts perdus.** Deux appareils ajoutent chacun un repère ou un « plus tard » hors ligne : l'un des deux était perdu (le plus récent remplaçait toute la liste).
   - Correction : fusion élément par élément ; l'élément le plus récent l'emporte.
4. **Rubriques non synchronisées.** Le véhicule en vedette du garage, les étapes des astuces, les objectifs des missions et les épingles n'étaient pas synchronisés.
   - Correction : colonne `perso` ajoutée à la migration. Si la colonne manque, l'appli fonctionne quand même.
5. **Confidentialité.** La page des mentions légales ne citait que les favoris et la progression. Elle cite maintenant les rubriques de l'appli.
   - Corps du texte seulement : titre, description, H1 et canonical inchangés. À publier en même temps que la migration.

Les badges sont calculés à partir des validations : rien à stocker.

## Migration prête, NON appliquée
- `app/supabase/espace-appli.sql` : peut être relancée sans risque. Elle ajoute `perso` sur une ancienne version sans toucher aux données.
- `app/supabase/espace-appli-verifier.sql` : contrôles en lecture seule après application.
- `app/supabase/espace-appli-retour.sql` : retour arrière. La table de l'appli est supprimée ; `espace` n'est pas touchée et chaque appareil garde sa copie.

## Tests (tous SIMULÉS, aucun test natif sur iPhone)
- **RLS, PostgreSQL 16 local jetable** (Supabase imité : `rls-stub-supabase.sql`, `rls-tests.sql`) :
  - 8/8 OK et 8 refus attendus ;
  - B ne lit, ne modifie ni ne supprime rien de A ; écriture au nom d'un autre refusée ;
  - anonyme refusé ; jetons Apple inaccessibles ;
  - suppression du compte en cascade, sans toucher les autres comptes ;
  - garde-fous de taille et de forme ;
  - migration appliquée 2 fois, mise à niveau sans perte, retour arrière et script de vérification validés.
- **Deux appareils, Chromium, Supabase imité** (`banc-synchro.cjs`) :
  - site 10/10, appli 14/14 : invité → compte, second appareil, hors ligne puis reconnexion, conflit, A → B → A, session expirée, suppression du compte ;
  - même banc sur le site en production : 4 KO, ce qui confirme l'anomalie 1.
- **Non-régression** :
  - essai espace_appli 6/6 ; bancs compte, progression (0 KO) et hors ligne (11 écrans) ;
  - `npm test` 0 erreur ; app-bundle `--images-1280` + app-verifier 0 erreur (133,8 Mo) ;
  - site comparé à main : seuls `compte.js`, la page mentions légales et les fichiers dérivés changent (`sw.js`, `publication.json`).
- **Non testé (natif)** : Apple, Google et e-mail réels, révocation Apple réelle, expiration réelle des jetons. Ces essais demandent TestFlight et des comptes d'essai.

## Effet sur les versions installées
- Le code de l'appli change (empreinte du paquet différente). Les builds ≤ 94 refuseront les pages d'un paquet fabriqué depuis cette branche : c'est le garde-fou prévu, sans perte.
- La correction de l'appli n'arrive qu'avec un nouveau build TestFlight. Celle du site arrive dès sa publication.

## Ordre conseillé (chaque étape sur accord)
1. Fusionner la branche.
2. Appliquer `espace-appli.sql` dans le SQL Editor, puis `espace-appli-verifier.sql`.
3. Publier le site.
4. Nouveau build TestFlight.
5. Essais natifs : Apple, Google, e-mail, deux appareils, suppression d'un compte d'essai.
