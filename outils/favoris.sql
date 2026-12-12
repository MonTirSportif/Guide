-- Guide MonTirSportif : favoris des membres (pages des sites MonTirSportif).
-- À exécuter UNE fois dans Supabase (projet du groupe SQ Air, usubspvspiuqirugdurj) :
-- SQL Editor → New query → coller ce fichier → Run.
-- Chaque membre ne voit, n'ajoute et ne supprime que ses propres favoris (RLS).

create table if not exists public.favoris (
  membre_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url       text not null check (url ~ '^https://([a-z0-9-]+\.)?montirsportif\.com/' and length(url) <= 600),
  titre     text not null default '' check (length(titre) <= 300),
  site      text not null default '' check (length(site) <= 30),
  ordre     integer not null default 0,
  ajoute    timestamptz not null default now(),
  primary key (membre_id, url)
);

alter table public.favoris enable row level security;

drop policy if exists "favoris : lire les siens" on public.favoris;
drop policy if exists "favoris : ajouter les siens" on public.favoris;
drop policy if exists "favoris : modifier les siens" on public.favoris;
drop policy if exists "favoris : supprimer les siens" on public.favoris;

create policy "favoris : lire les siens" on public.favoris
  for select to authenticated using (membre_id = auth.uid());
create policy "favoris : ajouter les siens" on public.favoris
  for insert to authenticated with check (membre_id = auth.uid());
create policy "favoris : modifier les siens" on public.favoris
  for update to authenticated using (membre_id = auth.uid()) with check (membre_id = auth.uid());
create policy "favoris : supprimer les siens" on public.favoris
  for delete to authenticated using (membre_id = auth.uid());

grant select, insert, update, delete on public.favoris to authenticated;

-- Ensuite, dans Authentication → URL Configuration → Redirect URLs, ajouter :
--   https://guide.montirsportif.com/**
-- (sinon le lien de connexion reçu par mail ne revient pas sur le guide).
