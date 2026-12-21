# Claude-Arbeitsnotizen

Diese Dateien sind kurze, umsetzungsnahe Briefings für einzelne Arbeiten am Spiel. Lies **nur dieses Blatt und das passende Aufgabenblatt**; nicht alle Ideen auf einmal umsetzen.

## Aufgaben

| Blatt | Thema |
|---|---|
| [bagger-battle.md](bagger-battle.md) | Kampfmodus, Gegner, Modifikationen und Fortschritt |
| [mehrspieler.md](mehrspieler.md) | Beitritt/Abbruch, mehr Spieler, Chat und Emotes |
| [fuhrpark-mehrspieler.md](fuhrpark-mehrspieler.md) | Gleiche Fahrzeuge mehrfach fahren, Spawn- und Auswahlpunkt |
| [farming-helfer.md](farming-helfer.md) | Helfer im Landwirtschafts-DLC |
| [fahrzeuge.md](fahrzeuge.md) | Fahrbarer Tanklaster |
| [updates.md](updates.md) | Neue Versionen im Hauptmenü anzeigen |

## So arbeiten

Pro Claude-Auftrag genau **ein klar abgegrenztes Ergebnis** aus einem Blatt wählen. Erst den Ist-Zustand der genannten Dateien lesen; die Hinweise hier sind Orientierung, kein Ersatz für den aktuellen Code. Bei offenen Entscheidungen erst eine kurze Rückfrage stellen, nicht stillschweigend eine große Spielmechanik festlegen. Änderungen klein halten und direkt im bestehenden Stil umsetzen.

## Gemeinsame Projektregeln

- Reines HTML/CSS/JavaScript, Three.js 0.158 vom CDN, keine Pakete und kein Build. Normale Skripte teilen einen globalen Bereich: Namen eindeutig halten und die Reihenfolge in den HTML-Dateien nicht ändern.
- Spielstände und gespeicherte IDs sind rückwärtskompatibel zu halten. Bestehende Schlüssel, IDs und nummerierte Listen nie umbenennen oder umsortieren; neue Einträge hinten anhängen und neue Felder mit Standardwert initialisieren. Profile immer über die vorhandenen Schlüsselhelfer behandeln.
- Mehrspieler: Gastgeber ist maßgeblich; Gäste speichern nicht. Nachrichtenänderungen erfordern das Versionsfeld der betroffenen Verbindung hochzuzählen und beide Seiten kompatibel zu halten.
- Neue Bedienung muss die vorhandenen Tasten-/Touch-Muster nutzen. Keine eigenen Pointer-Events für Touch-Halteknöpfe.
- Spieltexte kurz und auf Deutsch. Spielbare Änderungen in `CHANGELOG.md`; neue Bedienung auch in `GUIDE.md`. Bei nötigen Dateien/Skriptänderungen an HTML-Gerüsten oder Offline-Start auch `app/` und `app/service-worker.js` prüfen.
- Nach der Änderung mindestens betroffene HTML-Seite(n) starten, Konsole prüfen und den passenden Akzeptanzpunkt aus dem Aufgabenblatt testen. Keine nicht angefragten Aufräumarbeiten.

## Kurzer Auftrag an Claude

> Lies `ideas/README.md` und `ideas/<AUFGABENBLATT>.md`. Setze nur den dort genannten **MVP/ersten Schritt** um. Prüfe zuerst die genannten Stellen im aktuellen Code, beachte die Projektregeln und halte die Änderung klein. Bei einer als offen markierten Designentscheidung frag mich zuerst. Ergänze nötige Tests/Doku und nenne am Ende geänderte Dateien sowie ausgeführte Prüfungen.
