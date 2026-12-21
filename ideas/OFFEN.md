# Was noch offen ist

Stand 1.3.2 (21.12.2026). Alles andere aus den alten Ideen-Blättern ist umgesetzt: Neuigkeiten im Hauptmenü, Erste Schritte, aufgeräumtes Menü, Farming-Helfer, Tankanhänger im Farming, Eskalation, Bagger-Battle mit eigener Arena, Chat für alle, Emotes, Ideen-Box, Offline-Hinweis.

Neue Ideen von Spielern kommen als Issues „Idee: …“ auf GitHub. Gute davon hier unten eintragen, erledigte Punkte wieder rauslöschen.

## 1. Gleiche Fahrzeuge mehrfach im Mehrspieler (groß)

Ziel: Zwei Spieler fahren gleichzeitig zwei gleiche Bagger. Danach ein Startplatz am Bauhof, an dem Beitretende zu Fuß starten und sich ein freies Fahrzeug aussuchen.

Warum es groß ist: Jede Art ist ein festes Objekt, `ex` (Bagger) steckt an über 500 Stellen in 19 Dateien, `kp` (Kipper) an 255, `dz` 121, `rl` 118. Mehrspieler (`netzPack()`, `NET.sitze`, `netzMein(V[i])`) hängt an den sieben festen Nummern in `V`. Kopien in `PARK` stehen nur still da, beim Einsteigen werden sie getauscht (`pkTausch()`, nur Gastgeber).

Reihenfolge, je als eigener Auftrag:

1. Eine Art umbauen, zuerst die Walze (`wz`), weil sie am wenigsten Sonderzustand hat: Fahr- und Arbeitsfunktion bekommen das Fahrzeug als Parameter, `wz` bleibt Verweis auf die Maschine des lokalen Spielers. Dann Raupe und Radlader, Bagger und Kipper zuletzt.
2. Zweite aktive Instanz: Eine `PARK`-Kopie wird für einen Gast aktiv statt getauscht, mit Netz-ID `p.n` und einem Fahrer. Positionen über eine neue Nachricht, `NV` hochzählen. Der Gastgeber vergibt, Gäste fragen an, Gäste speichern nie.
3. Startplatz am Bauhof, erst wenn 2 läuft. Touch und Desktop testen.

Fertig, wenn Gastgeber und Gast zwei gleiche Maschinen fahren, ohne dass Ort, Ladung oder Tank sich vermischen, jede Maschine höchstens einen Fahrer hat und alte Spielstände samt `S.park`, `S.mehr`, `W.pk` weiter laden.

## 2. Viele Spieler flüssig (erst messen)

Ziel: deutlich mehr als fünf Leute auf einer Karte, zehn als erster Test. Erst mit echten Leuten messen: Beitrittszeit, Bildrate, Ruckler, Nachrichtenmenge, Verlassen. Dann den echten Engpass beheben. Kein eigener Server ohne Rückfrage. Hängt mit Punkt 1 zusammen: Mehr Spieler brauchen mehr Maschinen.

Der Beitritt mit Gastgeber plus vier Gästen, Gehen und Wiederkommen ist repariert, aber noch nie mit fünf echten Leuten getestet.

## 3. Bagger-Battle gegeneinander

Das Battle läuft nur allein (`BAT`, `js/battle.js`). PvP im Mehrspieler: Der Gastgeber rechnet Treffer und Leben, Raketen als Nachrichten, `NV` hochzählen. Erst wenn das Einzelspieler-Battle stabil ist.

## 4. Fahrbarer Tanklaster im Hauptspiel

Im Farming gibt es den Tankanhänger. Im Hauptspiel füllt nur `tankwagen()` (sprit.js) das aktuelle Fahrzeug zu 25 %. Ein echter Tanklaster wäre ein neuer Fahrzeugtyp: `V` nicht einfach erweitern, Händler-IDs sind gespeichert. Vielleicht einfacher als Tank-Aufbau auf dem Kipper.

## So arbeiten

- Einen Punkt pro Auftrag, ganz fertig machen: umsetzen, `CHANGELOG.md`, bei neuer Bedienung `GUIDE.md`, kurz gezielt testen. Erledigtes hier löschen.
- Die Regeln fürs Projekt (Spielstände, Namen, Mehrspieler, App) stehen in `CLAUDE.md`.
- Kurzer Auftrag an Claude: „Lies `ideas/OFFEN.md` und erledige Punkt X komplett, mit Doku und kurzem Test.“
