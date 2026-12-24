-- Examen en LECTURE SEULE des comptes signalés par diagnostic-melange.sql (SQL Editor → Run). Ne modifie ni ne supprime rien.
-- Reprend automatiquement la paire la plus forte du diagnostic ; adresses e-mail masquées.
-- Lecture : si le compte « inclus » a été créé APRÈS l'autre et que ses favoris datent d'avant sa création,
-- le mélange est probable (progression héritée d'un navigateur partagé). Sinon, coïncidence possible.
with f as (
  select user_id, donnees, maj,
    coalesce((select array_agg(distinct (x->>'type') || ':' || (x->>'id')) from jsonb_array_elements(coalesce(donnees->'favs', '[]')) x), '{}') as favs,
    coalesce((select array_agg(distinct v) from jsonb_array_elements_text(coalesce(donnees->'trouves', '[]')) v), '{}') as trouves,
    coalesce((select array_agg(distinct v) from jsonb_array_elements_text(coalesce(donnees->'missions', '[]')) v), '{}') as missions,
    (select min((x->>'ts')::bigint) from jsonb_array_elements(coalesce(donnees->'favs', '[]')) x where x ? 'ts') as fav_plus_ancien
  from public.espace),
paire as (
  select a.user_id as inclus, b.user_id as contenant from f a join f b on a.user_id <> b.user_id
  where cardinality(a.favs) + cardinality(a.trouves) >= 5 and a.favs <@ b.favs and a.trouves <@ b.trouves
  order by cardinality(a.favs) + cardinality(a.trouves) desc limit 1)
select r.role, left(u.email, 1) || '…@' || split_part(u.email, '@', 2) as email_masque,
  u.created_at as compte_cree, u.last_sign_in_at as derniere_connexion,
  (select string_agg(i.provider, ', ') from auth.identities i where i.user_id = u.id) as connexions,
  f.maj as derniere_synchro, to_timestamp(f.fav_plus_ancien / 1000.0) as favori_le_plus_ancien,
  cardinality(f.favs) as favoris, cardinality(f.trouves) as trouves, cardinality(f.missions) as missions,
  (select count(*) from public.espace_appli e where e.user_id = u.id) as espace_appli
from paire p
cross join lateral (values ('inclus', p.inclus), ('contenant', p.contenant)) as r(role, id)
join auth.users u on u.id = r.id join f on f.user_id = r.id;
-- Écart entre les deux comptes (ce que le compte « contenant » a en plus)
with f as (
  select user_id,
    coalesce((select array_agg(distinct (x->>'type') || ':' || (x->>'id')) from jsonb_array_elements(coalesce(donnees->'favs', '[]')) x), '{}') as favs,
    coalesce((select array_agg(distinct v) from jsonb_array_elements_text(coalesce(donnees->'trouves', '[]')) v), '{}') as trouves
  from public.espace),
paire as (
  select a.favs as fa, a.trouves as ta, b.favs as fb, b.trouves as tb from f a join f b on a.user_id <> b.user_id
  where cardinality(a.favs) + cardinality(a.trouves) >= 5 and a.favs <@ b.favs and a.trouves <@ b.trouves
  order by cardinality(a.favs) + cardinality(a.trouves) desc limit 1)
select cardinality(fa) as favoris_communs, cardinality(fb) - cardinality(fa) as favoris_en_plus_chez_contenant,
  cardinality(ta) as trouves_communs, cardinality(tb) - cardinality(ta) as trouves_en_plus_chez_contenant from paire;
