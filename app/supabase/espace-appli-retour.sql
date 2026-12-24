-- Retour arrière de app/supabase/espace-appli.sql (À NE LANCER qu'avec l'accord du propriétaire)
-- Effet : les profils, repères, historiques, « plus tard » et préférences synchronisés sont effacés du serveur ;
-- chaque appareil garde sa copie locale et l'appli cesse de synchroniser ces rubriques (nouvel essai toutes les 24 h).
-- Favoris, missions, collections, garage et arsenal (table public.espace) ne sont pas concernés.
-- Facultatif avant : exporter la table (Table Editor → espace_appli → Export to CSV).
drop table if exists public.espace_appli;
