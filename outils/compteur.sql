-- MonTirSportif : nombre d'usagers de la base, affiché discrètement sous le tableau d'activité
-- de la page À propos du guide (js/a-propos.js).
-- À exécuter UNE fois dans Supabase (projet usubspvspiuqirugdurj) :
-- SQL Editor → New query → coller ce fichier → Run.
-- La fonction ne renvoie qu'un nombre (les comptes créés), jamais une donnée personnelle.

create or replace function public.nb_usagers()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from auth.users;
$$;

revoke all on function public.nb_usagers() from public;
grant execute on function public.nb_usagers() to anon, authenticated;
