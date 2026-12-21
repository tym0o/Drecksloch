# Claude-Arbeitsnotizen

Diese Dateien sind kurze, umsetzungsnahe Briefings für einzelne Arbeiten am Spiel. Lies **nur dieses Blatt und das passende Aufgabenblatt**; nicht alle Ideen auf einmal umsetzen.

## Aufgaben

| Blatt | Thema | Stand (1.3.2) |
|---|---|---|
| [fuhrpark-mehrspieler.md](fuhrpark-mehrspieler.md) | Gleiche Fahrzeuge mehrfach fahren, Spawn- und Auswahlpunkt | **Offen.** Umbauplan steht im Blatt |
| [mehrspieler.md](mehrspieler.md) | Stabilität, viele Spieler, Performance, Chat und Emotes | Beitritt, Chat, Emotes fertig. **Offen:** Leistung bei vielen Spielern, erst mit echten Leuten messen |
| [bagger-battle.md](bagger-battle.md) | Kampfmodus, Gegner, Modifikationen und Fortschritt | Fertig (Beta) mit eigener Arena. **Offen:** PvP im Mehrspieler |
| [fahrzeuge.md](fahrzeuge.md) | Fahrbarer Tanklaster | Im Farming als Tankanhänger fertig. **Offen:** Hauptspiel |
| [eskalationsmodus.md](eskalationsmodus.md) | Gemeinsamer Mehrspieler-Modus mit wachsender Herausforderung | Erste Stufe fertig |
| [einstieg-und-menue.md](einstieg-und-menue.md) | Übersichtliches Hauptmenü und spielerisches Lernen | Fertig |
| [farming-helfer.md](farming-helfer.md) | Helfer im Landwirtschafts-DLC | Fertig |
| [updates.md](updates.md) | Neue Versionen im Hauptmenü anzeigen | Fertig |

Neue Ideen von Spielern kommen als Issues mit dem Titel „Idee: …“ (Ideen-Box im Hauptmenü). Gute davon als neues Blatt hier anlegen und in die Tabelle eintragen.

## So arbeiten

Pro Claude-Auftrag genau **ein klar abgegrenztes Ergebnis** aus einem Blatt wählen. Erst den Ist-Zustand der genannten Dateien lesen; die Hinweise hier sind Orientierung, kein Ersatz für den aktuellen Code. Die Ideen sind absichtlich nicht vollständig festgelegt: Wenn Claude beim Lesen eine bessere, einfachere Lösung oder Spielidee findet, soll es diese kurz begründen und darf sie innerhalb des Auftrags umsetzen.

## Autonom und gründlich arbeiten

- Den ausgewählten Auftrag end-to-end erledigen: untersuchen, umsetzen, nötige Doku aktualisieren und prüfen. Nicht nach einer Analyse oder einem Plan aufhören.
- Tokens sparen, ohne die Arbeit oberflächlich zu machen: nur die relevanten Dateien und Codepfade lesen, keine großen unabhängigen Bereiche vorsorglich laden, Wiederholungen und lange Zwischenberichte vermeiden.
- Kleine, reversible Entscheidungen selbst mit einer naheliegenden Lösung treffen. Nur anhalten/nachfragen, wenn eine grundlegende, nicht sicher ableitbare Entscheidung die Umsetzung blockiert oder Spielstände/Netzwerkverhalten riskant verändern würde; sonst die gewählte Annahme kurz nennen.
- Nur Prüfungen ausführen, die die Änderung sinnvoll absichern: bei kleinem, klar begrenztem Umfang die gezielten Tests/Checks; bei größeren, riskanteren oder bereichsübergreifenden Änderungen die Abdeckung passend erweitern. Keine unbeteiligten Volltests, Benchmarks oder mehrfachen Läufe ohne konkreten Grund. Wenn kein passender automatischer Test existiert, eine gezielte manuelle Prüfung machen und das ehrlich angeben.
- Fehler aus relevanten Prüfungen beheben und erneut gezielt prüfen. Keine sachfremden Verbesserungen anhängen.

## Gemeinsame Projektregeln

- Reines HTML/CSS/JavaScript, Three.js 0.158 vom CDN, keine Pakete und kein Build. Normale Skripte teilen einen globalen Bereich: Namen eindeutig halten und die Reihenfolge in den HTML-Dateien nicht ändern.
- Spielstände und gespeicherte IDs sind rückwärtskompatibel zu halten. Bestehende Schlüssel, IDs und nummerierte Listen nie umbenennen oder umsortieren; neue Einträge hinten anhängen und neue Felder mit Standardwert initialisieren. Profile immer über die vorhandenen Schlüsselhelfer behandeln.
- Mehrspieler: Gastgeber ist maßgeblich; Gäste speichern nicht. Nachrichtenänderungen erfordern das Versionsfeld der betroffenen Verbindung hochzuzählen und beide Seiten kompatibel zu halten.
- Neue Bedienung muss die vorhandenen Tasten-/Touch-Muster nutzen. Keine eigenen Pointer-Events für Touch-Halteknöpfe.
- Spieltexte kurz und auf Deutsch. Spielbare Änderungen in `CHANGELOG.md`; neue Bedienung auch in `GUIDE.md`. Bei nötigen Dateien/Skriptänderungen an HTML-Gerüsten oder Offline-Start auch `app/` und `app/service-worker.js` prüfen.
- Nach der Änderung mindestens betroffene HTML-Seite(n) starten, Konsole prüfen und den passenden Akzeptanzpunkt aus dem Aufgabenblatt testen. Keine nicht angefragten Aufräumarbeiten.

## Kurzer Auftrag an Claude

> Lies `ideas/README.md` und `ideas/<AUFGABENBLATT>.md` [sowie `<ABSCHNITT>`, falls angegeben]. Erledige den ausgewählten Umfang autonom und end-to-end, nicht nur als Plan. Prüfe den relevanten Code, halte den Kontext knapp und die Umsetzung gründlich. Die Idee ist ein Ausgangspunkt: Wenn du eine bessere, kleinere Lösung findest, nimm sie und erkläre kurz warum. Triff sichere, reversible Entscheidungen selbst; frag nur bei einer wirklich blockierenden Grundsatzentscheidung. Führe nur die nötigen, gezielten Prüfungen aus und erweitere sie, falls Risiko oder Umfang es verlangen. Beachte die Projektregeln, ergänze nötige Tests/Doku und nenne am Ende geänderte Dateien sowie ausgeführte Prüfungen.
