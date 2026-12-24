-- GTA6Facile — synchronisation des données personnelles de l'appli (À NE PAS APPLIQUER sans l'accord du propriétaire)
-- Pseudo, avatar, bannière, repères personnels, historique et lectures différées, aujourd'hui gardés sur l'appareil (gf:*).
-- Table distincte de public.espace : le site n'est pas concerné, et le format de la progression existante ne change pas.
-- Rien n'est public : chaque compte ne lit et n'écrit que sa ligne (RLS). Suppression du compte : effacement en cascade.

create table if not exists public.espace_appli (
  user_id  uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  profil   jsonb not null default '{}'::jsonb,  -- {"p": pseudo (20 car. max), "av": avatar 0-7, "ban": bannière 0-5, "_maj": dates de modification par rubrique}
  reperes  jsonb not null default '[]'::jsonb,  -- [{"id","n","x","y","ts"}] repères posés sur la carte
  vus      jsonb not null default '[]'::jsonb,  -- 40 dernières fiches consultées [{"h","t","s","i","ts"}]
  plustard jsonb not null default '[]'::jsonb,  -- lectures différées [{"h","t","s","i","ts"}]
  perso    jsonb not null default '{}'::jsonb,  -- {"etapes": {astuce: [étapes]}, "obj": {mission: [objectifs]}, "epingles": [...], "vedette": véhicule du garage}
  maj      timestamptz not null default now()
);

-- version du 24/12 : colonne « perso » ajoutée (sans effet si elle existe déjà ; aucune donnée existante modifiée)
alter table public.espace_appli add column if not exists perso jsonb not null default '{}'::jsonb;

alter table public.espace_appli enable row level security;
drop policy if exists "lire mon espace appli" on public.espace_appli;
create policy "lire mon espace appli" on public.espace_appli for select to authenticated using (user_id = auth.uid());
drop policy if exists "créer mon espace appli" on public.espace_appli;
create policy "créer mon espace appli" on public.espace_appli for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "modifier mon espace appli" on public.espace_appli;
create policy "modifier mon espace appli" on public.espace_appli for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "vider mon espace appli" on public.espace_appli;
create policy "vider mon espace appli" on public.espace_appli for delete to authenticated using (user_id = auth.uid());
revoke all on public.espace_appli from anon, authenticated;
grant select, insert, update, delete on public.espace_appli to authenticated;

-- Garde-fous (taille et forme)
alter table public.espace_appli drop constraint if exists espace_appli_forme;
alter table public.espace_appli add constraint espace_appli_forme check (
  jsonb_typeof(profil) = 'object' and jsonb_typeof(reperes) = 'array' and jsonb_typeof(vus) = 'array' and jsonb_typeof(plustard) = 'array' and jsonb_typeof(perso) = 'object'
  and coalesce(length(profil->>'p'), 0) <= 20
  and coalesce((profil->>'av')::int, 0) between 0 and 7 and coalesce((profil->>'ban')::int, 0) between 0 and 5
  and jsonb_array_length(reperes) <= 300 and jsonb_array_length(vus) <= 40 and jsonb_array_length(plustard) <= 300
  and pg_column_size(profil) + pg_column_size(reperes) + pg_column_size(vus) + pg_column_size(plustard) + pg_column_size(perso) < 200000
);

-- Retour arrière : app/supabase/espace-appli-retour.sql (l'appli garde tout sur l'appareil et cesse d'essayer pendant 24 h)
