-- Durcissement des droits (24/12/2026, contrôle du propriétaire) : SQL Editor → Run.
-- Retire aux comptes et aux visiteurs les droits inutiles TRUNCATE, TRIGGER et REFERENCES (attribués par défaut par Supabase).
-- TRUNCATE n'est pas filtré par les règles RLS : il ne doit appartenir à aucun rôle de l'API.
-- Les droits utiles restent : lecture, ajout, modification, suppression de SA ligne (filtrés par RLS) ; contenu en lecture.
-- Aucune donnée n'est modifiée. Peut être relancé sans risque.
revoke truncate, trigger, references on public.espace, public.espace_appli, public.contenu, public.admins, public.apple_jetons from public, anon, authenticated;
-- les droits attendus, réaffirmés (sans effet s'ils existent déjà)
grant select, insert, update, delete on public.espace, public.espace_appli to authenticated;
revoke all on public.espace, public.espace_appli from anon;
revoke insert, update, delete on public.contenu from anon; -- les visiteurs lisent le contenu, seuls les administrateurs le modifient (RLS)

-- Contrôle (lecture seule) : il ne doit rester, pour authenticated, que DELETE, INSERT, SELECT, UPDATE sur espace et espace_appli,
-- et aucune ligne pour anon sur espace, espace_appli, admins, apple_jetons.
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as droits
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('espace', 'espace_appli', 'contenu', 'admins', 'apple_jetons')
  and grantee in ('public', 'anon', 'authenticated')
group by 1, 2 order by 2, 1;

-- Retour arrière (inutile en pratique, seulement si un service en dépendait) :
--   grant truncate, trigger, references on public.espace, public.espace_appli to authenticated;
