-- « Se connecter avec Apple » : jeton de rafraîchissement Apple, gardé uniquement pour pouvoir révoquer
-- l'accès quand l'utilisateur supprime son compte (exigence d'Apple). Aucun accès depuis l'appli ou le site :
-- seule la fonction « apple » (clé service) lit et écrit cette table.
create table if not exists public.apple_jetons (
  user_id uuid primary key references auth.users (id) on delete cascade,
  refresh_token text not null,
  cree_le timestamptz not null default now()
);
alter table public.apple_jetons enable row level security;
revoke all on public.apple_jetons from anon, authenticated;
