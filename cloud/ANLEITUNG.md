# Cloud-Konten einschalten

Für die Seite auf GitHub ist das schon erledigt. Die Anleitung brauchst du nur für einen neuen Server.

Ohne diesen Schritt fehlt im Spiel nur der Bereich „Cloud“. Profile, Sicherungsdatei und Umzug per Code gehen immer.

Für echte Konten braucht das Spiel eine kleine Datenbank im Netz. GitHub Pages kann das nicht, [Supabase](https://supabase.com) schon, und die kleinste Stufe kostet nichts. Dauert rund zehn Minuten:

1. Bei Supabase anmelden und ein neues Projekt anlegen. Region Frankfurt nehmen, dann bleiben die Daten in der EU.
2. Links auf **SQL Editor**, den ganzen Inhalt von [einrichten.sql](einrichten.sql) reinkopieren und auf **Run** drücken.
3. Oben auf **Connect** drücken und zwei Dinge kopieren: die **Project URL** und den **Publishable key** (`sb_publishable_…`, steht auch unter Settings, API Keys). Nie den Secret key oder `service_role`, die dürfen nicht ins Spiel.
4. In `js/konto.js` ganz oben eintragen:

   ```js
   const CLOUD={url:'https://deinprojekt.supabase.co',key:'sb_publishable_…'};
   ```

5. Hochladen, fertig. Im Hauptmenü steht unter „Konto“ jetzt auch die Cloud.

## Gut zu wissen

- Gespeichert werden nur Name, Passwort-Hash und Spielstand. Keine E-Mail, darum gibt es auch kein „Passwort vergessen“. Wer es vergisst, bekommt ein neues Passwort nur von dir: im SQL-Editor `update konten set pw = extensions.crypt('neuesPasswort', extensions.gen_salt('bf', 9)) where name = 'name';`
- Nach fünf falschen Passwörtern ist ein Name fünf Minuten gesperrt.
- Nach einer Woche ohne Zugriffe legt Supabase kostenlose Projekte schlafen. Im Dashboard weckt man sie mit einem Klick.
- Sobald andere Leute Konten anlegen, speicherst du ihre Daten. Unter „Konto“ steht, was gespeichert wird und wo (Irland). Ziehst du um, pass den Text in `index.html` an. Löschen kann im Spiel jeder selbst.
- Ab 420 MB nimmt die Cloud nichts mehr an, kostenlos sind 500 MB. Ein Spielstand darf rund 3,7 MB groß sein.

## Chat für alle

Der globale Chat braucht zusätzlich `chat.sql` (nach `einrichten.sql`): Im Supabase-Dashboard links **SQL Editor**, **New query**, den ganzen Inhalt von `cloud/chat.sql` einfügen und **Run** drücken. Wurde `chat.sql` schon einmal ausgeführt, einfach nochmal ausführen: Seitdem darf nur schreiben, wer ein Konto hat.

## Wenn die Cloud voll wird

Kostenlos sind 500 MB. Kommen die Spielstände über 350 MB, löscht die Cloud von allein Konten, die seit 28 Tagen weder angelegt noch gesichert wurden. Wer spielt, sichert alle paar Minuten von allein und bleibt drin. Beim Konto-Anlegen steht das als Hinweis dabei. Dafür `cloud/einrichten.sql` einmal neu ausführen, das ändert an bestehenden Konten nichts.

## Cloud wach halten

Kostenlose Supabase-Projekte schlafen nach einer Woche ohne Anfragen ein. Gelöscht wird dabei nichts, im Dashboard holt **Restore project** sie zurück. Damit es gar nicht so weit kommt, fragt `.github/workflows/cloud-wach.yml` alle drei Tage den Chat ab. Antwortet die Cloud nicht, schlägt der Lauf fehl und GitHub schickt dir eine Mail. Von Hand starten: auf GitHub unter **Actions**, **Cloud wach halten**, **Run workflow**. GitHub stellt solche Zeitpläne nach 60 Tagen ohne Commit ab und warnt vorher per Mail, dann dort einmal **Enable workflow** klicken.

## Ideen-Box

1. Im Supabase-Dashboard im **SQL Editor** den ganzen Inhalt von `cloud/ideen.sql` einfügen und **Run** drücken.
2. In Supabase unter **Project Settings**, **API Keys** den geheimen Schlüssel kopieren (`service_role`, bei neuen Projekten **Secret key**). Der darf nie ins Spiel oder ins Repository.
3. Auf GitHub im Repository **Settings**, **Secrets and variables**, **Actions**, **New repository secret**: Name `SUPABASE_SERVICE_KEY`, Wert der kopierte Schlüssel.

Danach schaut `.github/workflows/ideen-woche.yml` alle 5 Minuten nach, macht aus jeder neuen Idee ein eigenes Issue und löscht sie aus der Cloud. Über jedes Issue schickt GitHub dir eine Benachrichtigung, deine Adresse bleibt privat. Von Hand: **Actions**, **Neue Ideen**, **Run workflow**.

## Newsletter

`cloud/newsletter.sql` einmal im SQL Editor ausführen. (Wer die Datei schon ausgeführt hat: nochmal ausführen, dann meldet GitHub jede neue Anmeldung als Issue, mit gekürzter Adresse, weil das Repository öffentlich ist.) Die Adressen stehen dann in Supabase unter **Table Editor**, `newsletter`. Von außen kann sie niemand lesen. Verschickt wird nichts automatisch: Bei einem Update die Liste kopieren und selbst eine Mail schreiben, Adressen dabei ins BCC.
