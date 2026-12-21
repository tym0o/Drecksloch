# Neuigkeiten und vollständige Änderungshistorie

## Ziel

Spieler sollen beim Zurückkommen sofort die wichtigsten neuen Dinge sehen und bei Interesse auch die komplette ältere Entwicklung nachlesen können. Die Neuigkeiten gehören übersichtlich ins Hauptmenü, dürfen den Spieleinstieg aber nicht blockieren.

## Vorhandener Stand

- Aktuelles Menü und „Weiterspielen“: `js/hauptmenue.js`, Markup in `index.html`.
- Vollständige Versionshistorie mit Überschriften und Listen: `CHANGELOG.md` (neueste Version steht oben).
- App lädt dieselben Skripte, besitzt aber Service-Worker/Offline-Cache (`app/service-worker.js`).
- Keine zentrale Versionskonstante oder fertige Update-Abfrage voraussetzen.

## Grobe Darstellung

- **Direkt im Hauptmenü:** aktuelle Version/Datum und die wichtigsten Neuigkeiten kurz und gut sichtbar ganz oben; idealerweise nur ein paar leicht überfliegbare Highlights.
- **Alles Weitere:** klarer Weg zu „Alle Änderungen“. Dort bleibt die komplette Historie erhalten, neueste Version zuerst und ältere Versionen darunter. Kein Abschneiden nach den letzten paar Updates; Spieler können bis zu den alten Einträgen scrollen.
- Die vorhandene `CHANGELOG.md` ist die Quelle der Wahrheit. Highlights dürfen nicht dauerhaft in einer zweiten Liste auseinanderlaufen. Die ganze Historie muss nicht bei jedem Start geladen werden; Versionscheck klein halten und Details bei Bedarf bereitstellen.
- Kein aufdringliches Vollbild-Popup: Spieler sehen die Neuigkeiten beim Zurückkommen, können aber direkt weiterspielen. Claude darf eine klarere Menüanordnung oder bessere Darstellung vorschlagen, wenn der Inhalt weiterhin schnell erfassbar bleibt.

## Versionscheck und Offlinebetrieb

Eine neuere veröffentlichte Version soll im Menü erkennbar sein. Erst eine kanonische, kleine Versionsquelle festlegen, die Deployment und App nutzen können; nicht die ganze Changelog-Datei regelmäßig laden. Abruf einmal pro Sitzung, mit Timeout/Fehlerbehandlung. Start, Spielstand und Offlinebetrieb dürfen nie davon abhängen. Vorhandene Verfügbarkeit im Service Worker berücksichtigen, damit ein alter Cache keine falschen Neuigkeiten dauerhaft versteckt. Lokal gespeicherte Historie soll bei Offlinebetrieb weiterhin lesbar sein, soweit sie bereits mit der App ausgeliefert wird.

## Abnahme

- Die Highlights der neuesten Version stehen beim Öffnen des Hauptmenüs an erster Stelle und sind schnell zu überfliegen.
- Ältere Release-Notizen bleiben vollständig erreichbar und in sinnvoller Reihenfolge lesbar.
- Neuigkeiten sind ohne externe Anmeldung auffindbar; Update-Abruf und vollständige Historie blockieren nicht „Losbaggern“ oder „Weiterspielen“.
- Offline, `file://`, Timeout und ungültige Antwort erzeugen keinen Startfehler und keine irreführende Meldung.
- App/Service-Worker und kleine Bildschirme werden mitgeprüft, wenn sie betroffen sind.
