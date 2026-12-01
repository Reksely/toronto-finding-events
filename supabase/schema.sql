-- Run once in the Supabase SQL editor. Contract described in DATA_MODEL.md.

create table if not exists public.events (
  id            uuid primary key default gen_random_uuid(),
  url           text not null unique,
  title         text not null,
  description   text not null default '',
  category      text not null check (category in
                  ('holiday','market','music','arts','outdoor','food','family','sports','other')),
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  schedule_text text,
  venue_name    text not null,
  address       text not null,
  lat           double precision check (lat between 43.0 and 44.5),
  lng           double precision check (lng between -80.5 and -78.5),
  is_free       boolean not null,
  price_text    text,
  image_url     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint events_run_order check (ends_at >= starts_at),
  constraint events_coords_pair check ((lat is null) = (lng is null))
);

-- The app's only query: upcoming events, soonest first.
create index if not exists events_ends_at_idx on public.events (ends_at);

-- The app reads with the anon key; GrokBot writes with the service-role key, which bypasses RLS.
alter table public.events enable row level security;

drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events
  for select to anon using (true);
