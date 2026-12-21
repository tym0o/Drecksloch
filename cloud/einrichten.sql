-- Cloud-Konten für Drecksloch. Einmal komplett im SQL-Editor von Supabase ausführen.
-- Niemand kommt direkt an die Tabelle, alles läuft über die Funktionen unten. Passwörter liegen nur als bcrypt-Hash da.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.konten (
  name text primary key,                       -- klein geschrieben, so gibt es jeden Namen nur einmal
  pw text not null,
  schluessel text[] not null,                  -- Zufallsschlüssel der letzten fünf Anmeldungen, gehasht. So bleiben mehrere Geräte angemeldet
  daten text,                                  -- gepackter Spielstand (gzip, base64)
  zeit bigint not null default 0,              -- wann gesichert, in Millisekunden
  fehl int not null default 0,                 -- falsche Passwörter hintereinander
  sperre timestamptz not null default 'epoch',
  seit timestamptz not null default now()
);
alter table public.konten enable row level security;
revoke all on public.konten from anon, authenticated;

-- Platz: gezählt werden die Spielstände selbst. Wird es eng (über 350 MB), fliegen Konten raus, die seit 28 Tagen weder gesichert noch neu sind.
-- Wer spielt, sichert alle paar Minuten von allein und bleibt drin. Läuft vor jedem Anlegen und Sichern und alle drei Tage über GitHub (cloud-wach.yml).
create or replace function public.cloud_platz() returns bigint
language sql security definer set search_path = public as $$ select coalesce(sum(octet_length(daten)), 0)::bigint from konten $$;

create or replace function public.konto_aufraeumen() returns int
language plpgsql security definer set search_path = public as $$
declare n int := 0;
begin
  if cloud_platz() > 350000000 then
    delete from konten where greatest(to_timestamp(zeit / 1000.0), seit) < now() - interval '28 days';
    get diagnostics n = row_count;
  end if;
  return n;
end $$;

create or replace function public.konto_neu(p_name text, p_pw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(p_name)); s text := encode(gen_random_bytes(24), 'hex');
begin
  if n !~ '^[a-z0-9_äöüß-]{3,16}$' then raise exception 'Der Name braucht 3 bis 16 Buchstaben oder Zahlen'; end if;
  if length(p_pw) < 8 or length(p_pw) > 72 then raise exception 'Das Passwort braucht 8 bis 72 Zeichen'; end if;
  perform konto_aufraeumen();
  if cloud_platz() > 400000000 or pg_database_size(current_database()) > 480000000 then raise exception 'Die Cloud ist voll'; end if; -- kostenlos sind 500 MB
  insert into konten(name, pw, schluessel) values (n, crypt(p_pw, gen_salt('bf', 9)), array[encode(digest(s, 'sha256'), 'hex')]) on conflict do nothing;
  if not found then raise exception 'Den Namen gibt es schon'; end if;
  return json_build_object('schluessel', s, 'zeit', 0);
end $$;

-- Gibt bei falschem Passwort einen Fehler als Antwort zurück statt ihn zu werfen, sonst würde der Zähler mit zurückgerollt
create or replace function public.konto_rein(p_name text, p_pw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare k konten; s text := encode(gen_random_bytes(24), 'hex');
begin
  select * into k from konten where name = lower(trim(p_name)) for update;
  if not found then perform crypt(p_pw, gen_salt('bf', 9)); return json_build_object('fehler', 'Name oder Passwort stimmt nicht'); end if;
  if k.sperre > now() then return json_build_object('fehler', 'Zu oft falsch. Probier es in ein paar Minuten nochmal'); end if;
  if k.pw <> crypt(p_pw, k.pw) then
    update konten set fehl = case when k.fehl >= 4 then 0 else k.fehl + 1 end, sperre = case when k.fehl >= 4 then now() + interval '5 minutes' else sperre end where name = k.name;
    return json_build_object('fehler', 'Name oder Passwort stimmt nicht');
  end if;
  update konten set schluessel = (array_prepend(encode(digest(s, 'sha256'), 'hex'), k.schluessel))[1:5], fehl = 0 where name = k.name;
  return json_build_object('schluessel', s, 'zeit', k.zeit);
end $$;

create or replace function public.konto_laden(p_name text, p_schluessel text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare k konten;
begin
  select * into k from konten where name = lower(trim(p_name)) and encode(digest(p_schluessel, 'sha256'), 'hex') = any(schluessel);
  if not found then raise exception 'Bitte neu anmelden'; end if;
  return json_build_object('daten', k.daten, 'zeit', k.zeit);
end $$;

create or replace function public.konto_sichern(p_name text, p_schluessel text, p_daten text, p_kenne bigint, p_trotzdem boolean) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare k konten; z bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if p_daten is null or length(p_daten) > 5000000 then raise exception 'Der Spielstand ist zu groß'; end if;
  perform konto_aufraeumen();
  if cloud_platz() > 400000000 or pg_database_size(current_database()) > 480000000 then raise exception 'Die Cloud ist voll'; end if; -- kostenlos sind 500 MB
  select * into k from konten where name = lower(trim(p_name)) and encode(digest(p_schluessel, 'sha256'), 'hex') = any(schluessel) for update;
  if not found then raise exception 'Bitte neu anmelden'; end if;
  if not p_trotzdem and k.zeit > p_kenne then return json_build_object('neuer', true, 'zeit', k.zeit); end if;
  update konten set daten = p_daten, zeit = z where name = k.name;
  return json_build_object('zeit', z);
end $$;

create or replace function public.konto_loeschen(p_name text, p_schluessel text) returns json
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from konten where name = lower(trim(p_name)) and encode(digest(p_schluessel, 'sha256'), 'hex') = any(schluessel);
  if not found then raise exception 'Bitte neu anmelden'; end if;
  return json_build_object('weg', true);
end $$;

revoke all on function public.konto_neu(text, text), public.konto_rein(text, text), public.konto_laden(text, text), public.konto_sichern(text, text, text, bigint, boolean), public.konto_loeschen(text, text) from public;
grant execute on function public.konto_neu(text, text), public.konto_rein(text, text), public.konto_laden(text, text), public.konto_sichern(text, text, text, bigint, boolean), public.konto_loeschen(text, text) to anon;
grant execute on function public.konto_aufraeumen() to anon;
