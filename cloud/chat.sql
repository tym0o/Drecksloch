-- Globaler Chat für Drecksloch. Braucht vorher einrichten.sql (Konten). Einmal komplett im SQL-Editor von Supabase ausführen (wie einrichten.sql).
-- Niemand kommt direkt an die Tabelle, alles läuft über die zwei Funktionen. Es bleiben nur die letzten 300 Nachrichten.
create table if not exists public.chat (
  id bigserial primary key,
  name text not null,
  text text not null,
  zeit timestamptz not null default now()
);
alter table public.chat enable row level security;
revoke all on public.chat from anon, authenticated;

-- Schreiben nur mit Konto: Name und Schlüssel wie bei konto_laden. Die alte Fassung ohne Konto fliegt raus.
drop function if exists public.chat_schreiben(text, text);
create or replace function public.chat_schreiben(p_name text, p_schluessel text, p_text text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := trim(p_name); t text := trim(regexp_replace(p_text, '\s+', ' ', 'g')); i bigint;
begin
  if not exists(select 1 from konten where name = lower(n) and encode(digest(coalesce(p_schluessel, ''), 'sha256'), 'hex') = any(schluessel)) then raise exception 'Zum Chatten brauchst du ein Konto. Bitte neu anmelden'; end if;
  if n is null or length(n) < 2 or length(n) > 16 then raise exception 'Der Name braucht 2 bis 16 Zeichen'; end if;
  if t is null or length(t) < 1 then raise exception 'Schreib erst was'; end if;
  if length(t) > 120 then t := left(t, 120); end if;
  if exists(select 1 from chat where lower(name) = lower(n) and zeit > now() - interval '3 seconds') then raise exception 'Nicht so schnell'; end if;
  if (select count(*) from chat where zeit > now() - interval '10 seconds') > 30 then raise exception 'Gerade ist zu viel los, gleich nochmal'; end if;
  insert into chat(name, text) values (n, t) returning id into i;
  delete from chat where id < i - 300;
  return json_build_object('id', i);
end $$;

create or replace function public.chat_lesen(p_nach bigint) returns json
language sql security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', id, 'name', name, 'text', text, 'zeit', (extract(epoch from zeit) * 1000)::bigint) order by id), '[]'::json)
  from (select * from chat where id > coalesce(p_nach, 0) order by id desc limit 50) x;
$$;

grant execute on function public.chat_schreiben(text, text, text) to anon, authenticated;
grant execute on function public.chat_lesen(bigint) to anon, authenticated;
