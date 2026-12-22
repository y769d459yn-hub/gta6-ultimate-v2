# Synchronisation du profil de l'appli (préparée, non appliquée)

1. Supabase → SQL Editor → coller `app/supabase/espace-appli.sql` → Run (crée une table privée, sans toucher aux tables existantes).
2. Côté appli (à faire après accord, dans le correctif `compte.js` de `scripts/app-bundle.mjs`) : à la synchronisation, lire puis fusionner la ligne `espace_appli` (repères, « plus tard » : union par `id`/`h` ; historique : 40 plus récents ; profil : le plus récent l'emporte), puis l'envoyer.
3. Les clés locales `gf:profil`, `gf:reperes`, `gf:vus`, `gf:plustard` sont déjà séparées par compte (mises de côté à la déconnexion) : aucune fuite entre comptes avant ou après la migration.
4. Retour arrière : `drop table if exists public.espace_appli;` (l'appli continue de tout garder sur l'appareil).
