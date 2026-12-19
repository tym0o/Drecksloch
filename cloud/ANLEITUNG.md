# Cloud-Konten einschalten

Ohne diesen Schritt fehlt im Spiel nur der Bereich „Cloud“. Profile, Sicherungsdatei und Umzug per Code gehen immer.

Für echte Konten braucht das Spiel eine kleine Datenbank im Netz. GitHub Pages kann das nicht, [Supabase](https://supabase.com) schon, und die kleinste Stufe kostet nichts. Dauert rund zehn Minuten:

1. Bei Supabase anmelden und ein neues Projekt anlegen. Region Frankfurt nehmen, dann bleiben die Daten in der EU.
2. Links auf **SQL Editor**, den ganzen Inhalt von [einrichten.sql](einrichten.sql) reinkopieren und auf **Run** drücken.
3. In den Projekteinstellungen unter **API** zwei Dinge kopieren: die **Project URL** und den Schlüssel **anon public**. Nicht den `service_role`-Schlüssel, der darf nie ins Spiel.
4. In `js/konto.js` ganz oben eintragen:

   ```js
   const CLOUD={url:'https://deinprojekt.supabase.co',key:'der lange anon-Schlüssel'};
   ```

5. Hochladen, fertig. Im Hauptmenü steht unter „Konto“ jetzt auch die Cloud.

## Gut zu wissen

- Gespeichert werden nur Name, Passwort-Hash und Spielstand. Keine E-Mail, darum gibt es auch kein „Passwort vergessen“. Wer es vergisst, bekommt ein neues Passwort nur von dir: im SQL-Editor `update konten set pw = extensions.crypt('neuesPasswort', extensions.gen_salt('bf', 9)) where name = 'name';`
- Nach fünf falschen Passwörtern ist ein Name fünf Minuten gesperrt.
- Nach einer Woche ohne Zugriffe legt Supabase kostenlose Projekte schlafen. Im Dashboard weckt man sie mit einem Klick.
- Sobald andere Leute Konten anlegen, speicherst du ihre Daten. Dann gehört ein Hinweis auf die Seite, was du speicherst und wie man es löscht. Löschen kann im Spiel jeder selbst.
