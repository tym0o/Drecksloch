# Landwirtschaft: Helfer gezielt verbessern

## Ist-Zustand

Der Farming-Helfer ist bereits umfangreich: `farming/helfer.js` plant Feldbahnen und Wendemanöver (`dubins`), lenkt über dieselben Fahrfunktionen, kauft Saatgut/Dünger nach, kostet Lohn und behandelt volle Erntebehälter. Start/Stop und Erklärungen liegen u. a. in `farming/anzeige.js` und `farming/menue.js`; Gäste delegieren Helferaktionen über `farming/netz.js` an den Gastgeber.

## Erstes Arbeitspaket

„Bessere Helfer“ ist noch kein einzelner Fehlerbericht. **Zuerst** vorhandenes Verhalten auf repräsentativen Feldern und mit mindestens drei Gerätearten prüfen: Saat/Pflege, Ernte mit vollem Behälter sowie Ladewagen/Presse. Probleme mit Feldgrenzen, Hindernissen, Unterbrechung/Wiederaufnahme, Ressourcen oder verständlichen Meldungen getrennt notieren und das kleinste reproduzierbare Problem auswählen.

Danach nur dieses Problem beheben. Insbesondere die bestehende Fahrt nicht pauschal ersetzen: nach vier Sekunden Stillstand springt der Helfer aktuell an eine andere Stelle der Bahn. Dieses Verhalten genau prüfen, bevor Recovery geändert wird; neue Teleports oder stilles Steckenbleiben vermeiden.

## Grenzen und Abnahme

- Änderungen an Feldzuständen müssen weiter `merk(k)` aufrufen.
- Geld, Saatgut, Helferstart/-stopp und Fahrzeugzustand müssen im Mehrspieler Gastgeber-authoritativ bleiben; Gäste speichern nicht. Bei neu synchronisierten Feldern `flach()` und `pfadOk()` prüfen.
- Bestehende Arbeitsbreiten, Gerätekompatibilität, Lohn und Feldbesitz nicht unbeabsichtigt ändern.
- Der reproduzierte Fall funktioniert danach; bestehende Bahnen und Helferabläufe bleiben nutzbar. Neue Bedienung in `GUIDE.md`, spielbare Änderung in `CHANGELOG.md`.

**Nicht im selben Auftrag:** neue Helferrollen, mehrere Helfer pro Feld, große Wegfindungs-Neuentwicklung oder Änderungen am Hauptspiel.
