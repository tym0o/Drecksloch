# Neue Versionen im Hauptmenü anzeigen

## Ziel

Wenn eine neuere veröffentlichte Spielversion verfügbar ist, einen unaufdringlichen Hinweis im Hauptmenü zeigen. Das Spiel muss bei Offlinebetrieb, fehlgeschlagenem Abruf oder lokalem Doppelklick weiterhin normal starten.

## Vorhandener Stand

- Aktuelles Menü und „Weiterspielen“: `js/hauptmenue.js`, Markup in `index.html`.
- Versionshistorie: Überschrift am Anfang von `CHANGELOG.md` (derzeit `1.3.1`).
- App lädt dieselben Skripte, besitzt aber Service-Worker/Offline-Cache (`app/service-worker.js`).
- Keine zentrale Versionskonstante oder fertige Update-Abfrage voraussetzen.

## Empfohlene Umsetzung

Erst eine kanonische, kleine Versionsquelle festlegen, die Deployment und App gemeinsam nutzen können; nicht die ganze Changelog-Datei regelmäßig laden. Vergleiche deren veröffentlichte Version mit einer lokalen Versionskonstante. Nur bei tatsächlich neuerer Version einen Hinweis mit Link auf die Änderungen anzeigen. Abruf einmal pro Sitzung, mit Timeout/Fehlerbehandlung; Start, Spielstand und Offlinebetrieb dürfen nie davon abhängen. Vorhandene Verfügbarkeit im Service Worker berücksichtigen, damit ein alter Cache keinen falschen Hinweis dauerhaft versteckt.

## Abnahme

- Gleiche Version: kein Hinweis. Neuere Version: sichtbarer, kurzer deutscher Hinweis mit funktionierendem Link.
- Offline, `file://`, Timeout und ungültige Antwort: kein Startfehler und kein irreführender Erfolgshinweis.
- Abruf blockiert weder „Losbaggern“ noch „Weiterspielen“; kein wiederholtes Polling bei jedem Menü-Rendern.
- App/Service-Worker wird mitgeprüft, wenn die Versionsquelle oder neue Dateien dort berücksichtigt werden müssen. Doku/Changelog nur ergänzen, wenn es als spielbare Änderung veröffentlicht wird.
