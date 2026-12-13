-- Tests des règles d'accès des données internes (base locale de test uniquement, jamais dans Supabase).
-- Ordre : prelude-local.sql, ../schema.sql, ../admin.sql, ../glitchs.sql, ../interne.sql, puis ce fichier.
\set ON_ERROR_STOP 0
\pset format unaligned
\pset tuples_only on
-- données de départ
insert into auth.users(id,email) values ('11111111-1111-1111-1111-111111111111','admin@x'),('22222222-2222-2222-2222-222222222222','joueur@x');
insert into public.admins(user_id) values ('11111111-1111-1111-1111-111111111111');
insert into public.contenu(collection,cle,donnees) values ('glitchs','cache','{"publie":false}'),('glitchs','visible','{"publie":true}'),('astuces','a1','{}');
insert into public.interne_fichiers(chemin,contenu,sha256,taille) values ('rapports/x.json','{"secret":1}','x',12);
-- jeton
create temp table jt as with j as (select encode(extensions.gen_random_bytes(32),'hex') as jeton), ins as (insert into public.interne_jetons(empreinte,nom) select encode(extensions.digest(convert_to(jeton,'UTF8'),'sha256'),'hex'),'test' from j returning nom) select j.jeton, ins.nom from j, ins;
grant select on jt to anon, authenticated;
select 'jeton créé : ' || nom || ' (' || length(jeton) || ' car.)' from jt;
create or replace function pg_temp.t(nom text, q text) returns text language plpgsql as $$ declare r text; begin execute q into r; return nom || ' → AUTORISÉ (' || coalesce(r,'null') || ')'; exception when others then return nom || ' → REFUSÉ (' || sqlstate || ')'; end $$;
grant execute on function pg_temp.t(text,text) to anon, authenticated;

\echo === visiteur (anon), sans jeton
set role anon; select set_config('request.jwt.claim.sub','',false); select set_config('request.headers','{}',false);
select pg_temp.t('lire table interne', 'select count(*)::text from public.interne_fichiers');
select pg_temp.t('interne_lire()', 'select count(*)::text from public.interne_lire()');
select pg_temp.t('interne_ecrire()', $q$select public.interne_ecrire('rapports/y.json','{}')$q$);
select pg_temp.t('contenu_complet()', 'select count(*)::text from public.contenu_complet()');
select pg_temp.t('lire jetons', 'select count(*)::text from public.interne_jetons');
select pg_temp.t('insérer un jeton', $q$insert into public.interne_jetons(empreinte,nom) values ('a','b') returning nom$q$);
select pg_temp.t('lire historique', 'select count(*)::text from public.interne_historique');
select pg_temp.t('contenu public (lignes visibles)', $q$select string_agg(collection||'/'||cle, ',' order by cle) from public.contenu$q$);
\echo === visiteur avec un faux jeton
select set_config('request.headers','{"x-interne-token":"0000000000000000000000000000000000000000000000000000000000000000"}',false);
select pg_temp.t('interne_lire() faux jeton', 'select count(*)::text from public.interne_lire()');
select set_config('request.headers','{"x-interne-token":"court"}',false);
select pg_temp.t('interne_lire() jeton court', 'select count(*)::text from public.interne_lire()');
\echo === joueur connecté (non admin)
reset role; set role authenticated; select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false); select set_config('request.headers','{}',false);
select pg_temp.t('lire table interne', 'select count(*)::text from public.interne_fichiers');
select pg_temp.t('interne_lire()', 'select count(*)::text from public.interne_lire()');
select pg_temp.t('interne_ecrire()', $q$select public.interne_ecrire('rapports/y.json','{}')$q$);
select pg_temp.t('écrire table directement', $q$insert into public.interne_fichiers(chemin,contenu,sha256,taille) values ('rapports/z','a','a',1) returning chemin$q$);
select pg_temp.t('contenu_complet()', 'select count(*)::text from public.contenu_complet()');
select pg_temp.t('contenu (lignes visibles)', $q$select string_agg(collection||'/'||cle, ',' order by cle) from public.contenu$q$);
\echo === administrateur connecté
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select pg_temp.t('lire table interne', 'select count(*)::text from public.interne_fichiers');
select pg_temp.t('interne_lire()', 'select count(*)::text from public.interne_lire()');
select pg_temp.t('interne_ecrire()', $q$select public.interne_ecrire('rapports/x.json','{"secret":2}')$q$);
select pg_temp.t('historique (anciennes versions)', 'select count(*)::text from public.interne_historique');
select pg_temp.t('contenu (lignes visibles)', $q$select string_agg(collection||'/'||cle, ',' order by cle) from public.contenu$q$);
select pg_temp.t('lire jetons', 'select count(*)::text from public.interne_jetons');
\echo === publication GitHub (anon + bon jeton)
reset role; select set_config('request.headers', json_build_object('x-interne-token', (select jeton from jt))::text, false); set role anon; select set_config('request.jwt.claim.sub','',false);
select pg_temp.t('interne_lire()', 'select count(*)::text from public.interne_lire()');
select pg_temp.t('interne_lire(préfixe rapports/)', $q$select string_agg(chemin, ',') from public.interne_lire(array['rapports/'])$q$);
select pg_temp.t('interne_ecrire()', $q$select public.interne_ecrire('data/glitchs.json','{"glitchs":[]}')$q$);
select pg_temp.t('interne_ecrire() identique', $q$select public.interne_ecrire('data/glitchs.json','{"glitchs":[]}')$q$);
select pg_temp.t('interne_ecrire() chemin ../', $q$select public.interne_ecrire('../etc/passwd','x')$q$);
select pg_temp.t('contenu_complet()', 'select count(*)::text from public.contenu_complet()');
select pg_temp.t('lire table interne directement', 'select count(*)::text from public.interne_fichiers');
select pg_temp.t('lire jetons', 'select count(*)::text from public.interne_jetons');
select pg_temp.t('admin_comptes() (données des comptes)', 'select count(*)::text from public.admin_comptes()');
select pg_temp.t('espace (favoris, garages)', 'select count(*)::text from public.espace');
