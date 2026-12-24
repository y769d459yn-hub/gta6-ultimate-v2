-- Vérifications en LECTURE SEULE après application de espace-appli.sql (SQL Editor → Run) : aucune donnée modifiée.
select relname as table, relrowsecurity as rls_active, relforcerowsecurity as rls_forcee from pg_class where relname in ('espace', 'espace_appli', 'apple_jetons');
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where tablename in ('espace', 'espace_appli') order by 1, 2;
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants
  where table_name in ('espace', 'espace_appli', 'apple_jetons') and grantee in ('anon', 'authenticated') group by 1, 2 order by 2, 1;
select column_name, data_type, column_default from information_schema.columns where table_name = 'espace_appli' order by ordinal_position;
select count(*) as lignes from public.espace_appli;
