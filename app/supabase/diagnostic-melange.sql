-- Diagnostic en LECTURE SEULE : comptes dont la progression pourrait contenir celle d'un autre compte
-- (défaut du site corrigé le 24/12 : après déconnexion, la progression restée sur le navigateur était versée dans le compte suivant).
-- Ne supprime rien. Un résultat est un indice, pas une preuve : deux joueurs peuvent avoir les mêmes favoris.
with f as (
  select user_id,
    coalesce((select array_agg(distinct (x->>'type') || ':' || (x->>'id')) from jsonb_array_elements(coalesce(donnees->'favs', '[]')) x), '{}') as favs,
    coalesce((select array_agg(distinct v) from jsonb_array_elements_text(coalesce(donnees->'trouves', '[]')) v), '{}') as trouves
  from public.espace)
select a.user_id as compte_inclus, b.user_id as compte_qui_le_contient,
  cardinality(a.favs) as favoris_communs, cardinality(a.trouves) as trouves_communs
from f a join f b on a.user_id <> b.user_id
where cardinality(a.favs) + cardinality(a.trouves) >= 5
  and a.favs <@ b.favs and a.trouves <@ b.trouves
order by cardinality(a.favs) + cardinality(a.trouves) desc
limit 50;
