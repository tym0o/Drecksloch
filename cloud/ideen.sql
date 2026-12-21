-- Ideen-Box für Drecksloch. Einmal komplett im SQL-Editor von Supabase ausführen.
-- Spieler können nur einschicken, lesen kann niemand von außen. Abgeholt wird einmal pro Woche über GitHub (ideen-woche.yml) mit dem geheimen service_role-Schlüssel.
create table if not exists public.ideen (
  id bigserial primary key,
  text text not null,
  name text,
  zeit timestamptz not null default now()
);
alter table public.ideen enable row level security;
revoke all on public.ideen from anon, authenticated;

create or replace function public.idee_senden(p_text text, p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare t text := trim(p_text); n text := nullif(left(trim(coalesce(p_name, '')), 24), '');
begin
  if t is null or length(t) < 5 then raise exception 'Schreib ein bisschen mehr'; end if;
  if length(t) > 600 then t := left(t, 600); end if;
  if (select count(*) from ideen where zeit > now() - interval '1 minute') > 10 then raise exception 'Gerade kommen zu viele Ideen, probier es gleich nochmal'; end if;
  if (select count(*) from ideen) > 5000 then raise exception 'Der Ideen-Kasten ist voll'; end if;
  insert into ideen(text, name) values (t, n);
  return json_build_object('ok', true);
end $$;

grant execute on function public.idee_senden(text, text) to anon, authenticated;
