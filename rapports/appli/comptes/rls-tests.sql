-- Tests RLS et isolation des comptes (base locale jetable) : chaque ligne affiche ok ou KO
\set ON_ERROR_STOP 0
\set QUIET 1
create or replace function pg_temp.en(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', coalesce(u, ''), false); end $$;
-- A écrit ses données
set role authenticated; select pg_temp.en('aaaaaaaa-0000-0000-0000-000000000001');
insert into public.espace (user_id, donnees) values (auth.uid(), '{"favs":[{"type":"vehicule","id":"x"}],"missions":["prologue"]}');
insert into public.espace_appli (user_id, profil, reperes, perso) values (auth.uid(), '{"p":"Tommy","av":2,"ban":1}', '[{"id":"r1","n":"Cache","x":1,"y":2,"ts":5}]', '{"vedette":"obey-8f-drafter"}');
select case when count(*) = 1 then 'ok' else 'KO' end || '  A lit sa ligne espace' from public.espace;
-- A tente d'écrire au nom de B
insert into public.espace (user_id, donnees) values ('bbbbbbbb-0000-0000-0000-000000000002', '{}');
select 'info  (l''erreur ci-dessus est attendue : écriture au nom de B refusée)';
-- B ne voit rien de A et ne peut rien modifier
select pg_temp.en('bbbbbbbb-0000-0000-0000-000000000002');
select case when count(*) = 0 then 'ok' else 'KO' end || '  B ne voit pas l''espace de A' from public.espace;
select case when count(*) = 0 then 'ok' else 'KO' end || '  B ne voit pas l''espace appli de A' from public.espace_appli;
with u as (update public.espace set donnees = '{}' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' returning 1) select case when count(*) = 0 then 'ok' else 'KO' end || '  B ne peut pas modifier A' from u;
with u as (delete from public.espace_appli returning 1) select case when count(*) = 0 then 'ok' else 'KO' end || '  B ne peut pas effacer A' from u;
-- garde-fous de forme
insert into public.espace_appli (user_id, profil) values (auth.uid(), '{"p":"un pseudo beaucoup trop long pour passer"}');
select 'info  (erreur attendue : pseudo de plus de 20 caractères refusé)';
insert into public.espace_appli (user_id, vus) values (auth.uid(), (select jsonb_agg(jsonb_build_object('h', i)) from generate_series(1, 41) i));
select 'info  (erreur attendue : historique de plus de 40 éléments refusé)';
insert into public.espace_appli (user_id, perso) values (auth.uid(), '[]');
select 'info  (erreur attendue : perso doit être un objet)';
-- anonyme et jetons Apple
reset role; set role anon; select pg_temp.en(null);
select 'KO  anonyme lit espace' from public.espace limit 1;
select 'info  (erreur attendue : anonyme refusé sur espace)';
select 'KO  anonyme lit espace_appli' from public.espace_appli limit 1;
select 'info  (erreur attendue : anonyme refusé sur espace_appli)';
reset role; set role authenticated; select pg_temp.en('aaaaaaaa-0000-0000-0000-000000000001');
select 'KO  utilisateur lit apple_jetons' from public.apple_jetons limit 1;
select 'info  (erreur attendue : jetons Apple inaccessibles aux comptes)';
-- suppression du compte par A : seules ses données disparaissent
select public.supprimer_mon_compte();
reset role;
select case when (select count(*) from public.espace where user_id = 'aaaaaaaa-0000-0000-0000-000000000001') = 0 and (select count(*) from public.espace_appli where user_id = 'aaaaaaaa-0000-0000-0000-000000000001') = 0 then 'ok' else 'KO' end || '  suppression du compte A : espace et espace_appli effacés en cascade';
select case when (select count(*) from auth.users where id = 'bbbbbbbb-0000-0000-0000-000000000002') = 1 then 'ok' else 'KO' end || '  compte B intact';
set role anon; select public.supprimer_mon_compte(); reset role;
select 'info  (erreur attendue : suppression impossible sans connexion)';
