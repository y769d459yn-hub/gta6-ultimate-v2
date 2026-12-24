-- Imitation minimale de Supabase pour tester les règles RLS en local (jamais en production)
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
create schema auth; grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key, email text, created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
insert into auth.users (id, email) values ('aaaaaaaa-0000-0000-0000-000000000001', 'a@test'), ('bbbbbbbb-0000-0000-0000-000000000002', 'b@test');
