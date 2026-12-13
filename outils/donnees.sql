-- MonTirSportif : données des membres enregistrées par les sites (ex. actu : « Mes séries » du plan de tir).
-- À exécuter UNE fois dans Supabase (projet du groupe SQ Air, usubspvspiuqirugdurj) :
-- SQL Editor → New query → coller ce fichier → Run.
-- Une ligne par membre et par clé (ex. « actu:pdt-cdf10-2027 »). Chaque membre ne voit,
-- n'ajoute et ne supprime que ses propres données (RLS). Utilisée par js/donnees-pont.js.

create table if not exists public.donnees_membre (
  membre_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cle       text not null check (cle ~ '^[a-z0-9][a-z0-9:._-]{0,79}$'),
  valeur    jsonb not null default '{}'::jsonb check (pg_column_size(valeur) <= 60000),
  maj       timestamptz not null default now(),
  primary key (membre_id, cle)
);

alter table public.donnees_membre enable row level security;

drop policy if exists "donnees : lire les siennes" on public.donnees_membre;
drop policy if exists "donnees : ajouter les siennes" on public.donnees_membre;
drop policy if exists "donnees : modifier les siennes" on public.donnees_membre;
drop policy if exists "donnees : supprimer les siennes" on public.donnees_membre;

create policy "donnees : lire les siennes" on public.donnees_membre
  for select to authenticated using (membre_id = auth.uid());
create policy "donnees : ajouter les siennes" on public.donnees_membre
  for insert to authenticated with check (membre_id = auth.uid());
create policy "donnees : modifier les siennes" on public.donnees_membre
  for update to authenticated using (membre_id = auth.uid()) with check (membre_id = auth.uid());
create policy "donnees : supprimer les siennes" on public.donnees_membre
  for delete to authenticated using (membre_id = auth.uid());

grant select, insert, update, delete on public.donnees_membre to authenticated;
