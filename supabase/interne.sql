-- GTA 6 Facile : données internes (registre des glitchs, rapports SEO et Search Console, suivi quotidien).
-- À exécuter UNE fois dans Supabase (SQL Editor), après admin.sql et glitchs.sql. Sans effet sur les comptes,
-- les favoris, les garages virtuels ni les votes existants.
--
-- Accès :
--   * administrateur connecté sur le site (est_admin()) : lecture et écriture ;
--   * publication du site (GitHub Actions) et contrôle quotidien : jeton dédié envoyé dans l'en-tête
--     « x-interne-token ». Seule son empreinte SHA-256 est stockée ici ; il n'ouvre QUE ces données internes ;
--   * visiteurs (clé publique anon) : aucun accès.
-- Aucune clé de service n'est nécessaire.

create extension if not exists pgcrypto with schema extensions;

-- 1. Fichiers internes (texte ; chemins du dépôt, ex. « data/glitchs.json », « rapports/seo-suivi/gsc/2026-12-10.json »)
create table if not exists public.interne_fichiers (
  chemin text primary key check (chemin ~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,250}$' and chemin !~ '\.\.'),
  contenu text not null,
  sha256 text not null,
  taille integer not null,
  maj timestamptz not null default now(),
  par text not null default ''
);
-- historique : chaque version remplacée ou supprimée est conservée (retour arrière possible)
create table if not exists public.interne_historique (
  id bigserial primary key,
  chemin text not null,
  contenu text,
  sha256 text,
  maj timestamptz,
  remplace_le timestamptz not null default now(),
  par text not null default ''
);
-- empreintes des jetons autorisés (jamais le jeton lui-même)
create table if not exists public.interne_jetons (
  empreinte text primary key,
  nom text not null,
  cree timestamptz not null default now()
);

alter table public.interne_fichiers enable row level security;
alter table public.interne_historique enable row level security;
alter table public.interne_jetons enable row level security;
revoke all on public.interne_fichiers, public.interne_historique, public.interne_jetons from anon, authenticated;
revoke all on sequence public.interne_historique_id_seq from anon, authenticated;
-- lecture directe réservée à l'administrateur connecté (l'écriture passe par les fonctions ci-dessous)
grant select on public.interne_fichiers, public.interne_historique to authenticated;
drop policy if exists "admin lit les fichiers internes" on public.interne_fichiers;
create policy "admin lit les fichiers internes" on public.interne_fichiers for select to authenticated using (public.est_admin());
drop policy if exists "admin lit l'historique interne" on public.interne_historique;
create policy "admin lit l'historique interne" on public.interne_historique for select to authenticated using (public.est_admin());
-- interne_jetons : aucune politique, donc aucun accès depuis l'API (seules les fonctions security definer la lisent)

-- 2. Qui a le droit : administrateur connecté, ou jeton valide dans l'en-tête x-interne-token
create or replace function public.interne_autorise()
returns text language plpgsql stable security definer set search_path = '' as $$
declare j text; n text;
begin
  if public.est_admin() then return 'admin'; end if;
  j := coalesce(current_setting('request.headers', true)::json ->> 'x-interne-token', '');
  if length(j) < 32 then return null; end if;
  select t.nom into n from public.interne_jetons t
    where t.empreinte = encode(extensions.digest(convert_to(j, 'UTF8'), 'sha256'), 'hex');
  return n;
end $$;
revoke all on function public.interne_autorise() from public;

-- 3. Lecture : liste (sans contenu) ou fichiers demandés (chemins exacts ou préfixes terminés par « / »)
create or replace function public.interne_lire(chemins text[] default null, avec_contenu boolean default true)
returns table (chemin text, contenu text, sha256 text, taille integer, maj timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.interne_autorise() is null then raise exception 'accès refusé' using errcode = '42501'; end if;
  return query select f.chemin, case when avec_contenu then f.contenu end, f.sha256, f.taille, f.maj
    from public.interne_fichiers f
    where chemins is null or f.chemin = any(chemins)
       or exists (select 1 from unnest(chemins) p where right(p, 1) = '/' and left(f.chemin, length(p)) = p)
    order by f.chemin;
end $$;
revoke all on function public.interne_lire(text[], boolean) from public;
grant execute on function public.interne_lire(text[], boolean) to anon, authenticated;

-- 4. Écriture (création ou remplacement), avec archivage de l'ancienne version
create or replace function public.interne_ecrire(p_chemin text, p_contenu text)
returns text language plpgsql security definer set search_path = '' as $$
declare qui text; e text;
begin
  qui := public.interne_autorise();
  if qui is null then raise exception 'accès refusé' using errcode = '42501'; end if;
  if length(p_contenu) > 5000000 then raise exception 'fichier trop gros (5 Mo maximum)'; end if;
  e := encode(extensions.digest(convert_to(p_contenu, 'UTF8'), 'sha256'), 'hex');
  if exists (select 1 from public.interne_fichiers f where f.chemin = p_chemin and f.sha256 = e) then return 'inchangé'; end if;
  insert into public.interne_historique (chemin, contenu, sha256, maj, par)
    select f.chemin, f.contenu, f.sha256, f.maj, qui from public.interne_fichiers f where f.chemin = p_chemin;
  insert into public.interne_fichiers (chemin, contenu, sha256, taille, maj, par)
    values (p_chemin, p_contenu, e, octet_length(p_contenu), now(), qui)
    on conflict (chemin) do update set contenu = excluded.contenu, sha256 = excluded.sha256, taille = excluded.taille, maj = now(), par = qui;
  return 'enregistré';
end $$;
revoke all on function public.interne_ecrire(text, text) from public;
grant execute on function public.interne_ecrire(text, text) to anon, authenticated;

-- 5. Contenu de l'administration COMPLET (y compris les glitchs non publiés) : pour la publication du site
create or replace function public.contenu_complet()
returns setof public.contenu language plpgsql stable security definer set search_path = '' as $$
begin
  if public.interne_autorise() is null then raise exception 'accès refusé' using errcode = '42501'; end if;
  return query select * from public.contenu order by maj asc;
end $$;
revoke all on function public.contenu_complet() from public;
grant execute on function public.contenu_complet() to anon, authenticated;

-- 6. Table contenu : les visiteurs ne lisent plus les fiches de glitchs non publiées (registre interne).
--    Le reste du contenu publié reste lisible comme avant ; l'administrateur voit tout.
drop policy if exists "lire le contenu" on public.contenu;
create policy "lire le contenu" on public.contenu for select to anon, authenticated using (
  public.est_admin()
  or collection <> 'glitchs'
  or coalesce((donnees ->> 'publie')::boolean, false)
);

-- 7. Créer un jeton (à faire une fois par usage : « publication GitHub », « controle quotidien »).
--    Exécute ces deux lignes ensemble ; le jeton s'affiche UNE seule fois : copie-le directement dans
--    le secret GitHub (ou le formulaire de Claude), jamais dans une conversation ni un fichier.
-- with j as (select encode(extensions.gen_random_bytes(32), 'hex') as jeton),
--   ins as (insert into public.interne_jetons (empreinte, nom)
--           select encode(extensions.digest(convert_to(jeton, 'UTF8'), 'sha256'), 'hex'), 'publication GitHub' from j returning nom)
-- select j.jeton, ins.nom from j, ins;
--
-- Révoquer un jeton : delete from public.interne_jetons where nom = 'publication GitHub';
