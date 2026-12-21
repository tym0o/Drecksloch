# Claude-Arbeitsnotizen

Diese Dateien sind kurze, umsetzungsnahe Briefings für einzelne Arbeiten am Spiel. Lies **nur dieses Blatt und das passende Aufgabenblatt**; nicht alle Ideen auf einmal umsetzen.

## Aufgaben

| Blatt | Thema |
|---|---|
| [bagger-battle.md](bagger-battle.md) | Kampfmodus, Gegner, Modifikationen und Fortschritt |
| [mehrspieler.md](mehrspieler.md) | Stabilität, viele Spieler, Performance, Chat und Emotes |
| [eskalationsmodus.md](eskalationsmodus.md) | Gemeinsamer Mehrspieler-Modus mit wachsender Herausforderung |
| [einstieg-und-menue.md](einstieg-und-menue.md) | Übersichtliches Hauptmenü und spielerisches Lernen |
| [fuhrpark-mehrspieler.md](fuhrpark-mehrspieler.md) | Gleiche Fahrzeuge mehrfach fahren, Spawn- und Auswahlpunkt |
| [farming-helfer.md](farming-helfer.md) | Helfer im Landwirtschafts-DLC |
| [fahrzeuge.md](fahrzeuge.md) | Fahrbarer Tanklaster |
| [updates.md](updates.md) | Neue Versionen im Hauptmenü anzeigen |

## So arbeiten

Pro Claude-Auftrag genau **ein klar abgegrenztes Ergebnis** aus einem Blatt wählen. Erst den Ist-Zustand der genannten Dateien lesen; die Hinweise hier sind Orientierung, kein Ersatz für den aktuellen Code. Die Ideen sind absichtlich nicht vollständig festgelegt: Wenn Claude beim Lesen eine bessere, einfachere Lösung oder Spielidee findet, soll es diese kurz begründen und darf sie innerhalb des Auftrags umsetzen. Bei großen Design- oder Speicherentscheidungen erst rückfragen. Änderungen klein halten und direkt im bestehenden Stil umsetzen.

## Gemeinsame Projektregeln

- Reines HTML/CSS/JavaScript, Three.js 0.158 vom CDN, keine Pakete und kein Build. Normale Skripte teilen einen globalen Bereich: Namen eindeutig halten und die Reihenfolge in den HTML-Dateien nicht ändern.
- Spielstände und gespeicherte IDs sind rückwärtskompatibel zu halten. Bestehende Schlüssel, IDs und nummerierte Listen nie umbenennen oder umsortieren; neue Einträge hinten anhängen und neue Felder mit Standardwert initialisieren. Profile immer über die vorhandenen Schlüsselhelfer behandeln.
- Mehrspieler: Gastgeber ist maßgeblich; Gäste speichern nicht. Nachrichtenänderungen erfordern das Versionsfeld der betroffenen Verbindung hochzuzählen und beide Seiten kompatibel zu halten.
- Neue Bedienung muss die vorhandenen Tasten-/Touch-Muster nutzen. Keine eigenen Pointer-Events für Touch-Halteknöpfe.
- Spieltexte kurz und auf Deutsch. Spielbare Änderungen in `CHANGELOG.md`; neue Bedienung auch in `GUIDE.md`. Bei nötigen Dateien/Skriptänderungen an HTML-Gerüsten oder Offline-Start auch `app/` und `app/service-worker.js` prüfen.
- Nach der Änderung mindestens betroffene HTML-Seite(n) starten, Konsole prüfen und den passenden Akzeptanzpunkt aus dem Aufgabenblatt testen. Keine nicht angefragten Aufräumarbeiten.

## Kurzer Auftrag an Claude

> Lies `ideas/README.md` und `ideas/<AUFGABENBLATT>.md`. Prüfe zuerst den aktuellen Code und setze nur den ersten sinnvollen Schritt um. Die Idee ist ein Ausgangspunkt: Wenn du eine bessere, kleinere Lösung findest, nimm sie und erkläre kurz warum. Bei großen Design- oder Speicherentscheidungen frag mich zuerst. Beachte die Projektregeln, ergänze nötige Tests/Doku und nenne am Ende geänderte Dateien sowie ausgeführte Prüfungen.
