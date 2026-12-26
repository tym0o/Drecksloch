Reines HTML, CSS und JavaScript mit three.js. Kein Build, keine Pakete: `index.html` doppelklicken reicht.

Was in welcher Datei steckt und welche Regeln gelten, steht in der [CLAUDE.md](https://github.com/tym0o/Drecksloch/blob/main/CLAUDE.md). Änderungen stehen im [Changelog](https://github.com/tym0o/Drecksloch/blob/main/CHANGELOG.md).

## Zu zweit arbeiten

1. Vor dem Start den neuesten Stand von `main` holen.
2. Für jede Aufgabe einen eigenen Branch anlegen. `main` geht direkt online.
3. Kurz absprechen, wer welche Dateien anfasst.
4. Lieber oft kleine Pull Requests als selten einen riesigen.
5. Nach dem Zusammenführen das Spiel einmal starten und in die Konsole schauen.

## Die wichtigsten Stolperfallen

- Alle Skripte teilen sich ihre Namen. Jeden Namen ganz oben nur einmal vergeben und die Reihenfolge in `index.html` nicht ändern.
- Spielstände müssen nach Updates weiter laden. Gespeicherte Schlüssel und Feldnamen nicht umbenennen.
- Die Formeln fürs Gelände nicht ändern, sonst verschieben sich alte Welten.
- Ändert sich ein Nachrichtenformat im Mehrspieler, `NV` hochzählen, auf dem Hof `HV`.

Der Code ist nicht frei verwendbar, Details in der [Lizenz](https://github.com/tym0o/Drecksloch/blob/main/LICENSE.md).
