-- Newsletter: Spieler tragen ihre Mail ein, um bei Updates Bescheid zu bekommen. Einmal im SQL-Editor von Supabase ausführen.
-- Niemand kann die Liste von außen lesen. Ansehen in Supabase unter Table Editor, newsletter. Austragen: Zeile löschen.
create table if not exists public.newsletter (mail text primary key, zeit timestamptz not null default now());
alter table public.newsletter add column if not exists gemeldet boolean not null default false; -- schon als Issue gemeldet
alter table public.newsletter enable row level security;
revoke all on public.newsletter from anon, authenticated;
create or replace function public.newsletter_rein(p_mail text) returns json
language plpgsql security definer set search_path = public as $$
declare m text := lower(trim(p_mail));
begin
  if m !~ '^[^@\s]{1,64}@[^@\s]+\.[a-z]{2,}$' or length(m) > 120 then raise exception 'Das sieht nicht nach einer Mail-Adresse aus'; end if;
  if (select count(*) from newsletter where zeit > now() - interval '1 minute') > 20 then raise exception 'Gerade ist zu viel los, gleich nochmal'; end if;
  insert into newsletter(mail) values (m) on conflict do nothing;
  return json_build_object('ok', true);
end $$;
grant execute on function public.newsletter_rein(text) to anon, authenticated;
