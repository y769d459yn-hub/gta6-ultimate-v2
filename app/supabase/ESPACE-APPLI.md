# Synchronisation du profil de l'appli (préparée, non appliquée)

1. Supabase → SQL Editor → coller `app/supabase/espace-appli.sql` → Run (crée une table privée, sans toucher aux tables existantes).
2. Côté appli : code prêt dans le correctif `compte.js` de `scripts/app-bundle.mjs` (`syncAppli`). À chaque synchronisation du compte : lecture de la ligne, fusion (profil, repères, « plus tard » : la modification la plus récente l'emporte, dates `gf:ea-maj` ; historique : réunion, 40 plus récents), envoi. Table absente : aucune erreur, nouvelle tentative 24 h plus tard. Essai local (Supabase simulé) : 6 / 6.
3. Les clés locales `gf:profil`, `gf:reperes`, `gf:vus`, `gf:plustard` sont déjà séparées par compte (mises de côté à la déconnexion) : aucune fuite entre comptes avant ou après la migration.
4. Retour arrière : `drop table if exists public.espace_appli;` (l'appli continue de tout garder sur l'appareil).
