-- 1) Sauvegarde AVANT la migration du 24/12 (SQL Editor → Run). Copie dans un schéma privé, non exposé par l'API :
--    ni l'appli, ni le site, ni un visiteur ne peuvent la lire. Aucune donnée existante n'est modifiée.
create schema if not exists sauvegarde;
revoke all on schema sauvegarde from public, anon, authenticated;
create table if not exists sauvegarde.espace_20261224 as select * from public.espace;
revoke all on sauvegarde.espace_20261224 from public, anon, authenticated;
-- contrôle : les deux nombres doivent être égaux
select (select count(*) from public.espace) as espace, (select count(*) from sauvegarde.espace_20261224) as sauvegarde;
-- Restauration éventuelle (seulement si nécessaire, sur décision) :
--   insert into public.espace select * from sauvegarde.espace_20261224 on conflict (user_id) do update set donnees = excluded.donnees, maj = excluded.maj;
-- Suppression de la sauvegarde, plus tard et sur décision : drop schema sauvegarde cascade;
