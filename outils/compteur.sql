-- MonTirSportif : nombre d'usagers de la base, affiché discrètement sous le tableau d'activité
-- de la page À propos du guide (js/a-propos.js) : membres du groupe SQ · total des comptes.
-- À exécuter UNE fois dans Supabase (projet usubspvspiuqirugdurj) :
-- SQL Editor → New query → coller ce fichier → Run.
-- La fonction ne renvoie que deux nombres, jamais une donnée personnelle.

drop function if exists public.nb_usagers();

create function public.nb_usagers()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'sq',    (select count(*) from public.membres),
    'total', (select count(*) from auth.users)
  );
$$;

revoke all on function public.nb_usagers() from public;
grant execute on function public.nb_usagers() to anon, authenticated;
