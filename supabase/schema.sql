create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '',
  category text not null check (category in
    ('music','comedy','art','market','books','wellness','food','film','party','workshop','tech','other')),
  start_at timestamptz not null,
  end_at timestamptz,
  recurrence text check (recurrence is null or recurrence ~ '^weekly-(sun|mon|tue|wed|thu|fri|sat)$'),
  venue_name text not null check (char_length(venue_name) between 2 and 120),
  address text not null default '',
  lat double precision not null check (lat between 12.7 and 13.3),
  lng double precision not null check (lng between 77.3 and 77.9),
  source_url text,
  price_tier text not null default 'free' check (price_tier in ('free','free_entry','rsvp')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table events enable row level security;

create policy "public read approved" on events
  for select using (status = 'approved');

create policy "public submit pending" on events
  for insert with check (status = 'pending');

-- newer Supabase projects don't expose new tables to the public roles by
-- default; grant only what the RLS policies above are meant to allow
grant select, insert on table events to anon, authenticated;

-- belt-and-braces on top of RLS default-deny: public roles can never
-- modify or remove listings, only read approved ones and add to the queue
revoke update, delete on table events from anon, authenticated;
