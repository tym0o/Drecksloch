# Fahrbarer Tanklaster

## Ist-Zustand

Im Hauptspiel füllt `tankwagen()` in `js/sprit.js` nur das aktuelle Fahrzeug notfallmäßig zu 25 %. Im Farming-Menü `farming/menue.js` ruft „Tankwagen“ einen Service, der alle Fahrzeuge ortsunabhängig auffüllt. Beides ist kein fahrbarer Tanklaster.

## Vor der Umsetzung

Klären, ob der Tanklaster ein eigenständiges kaufbares Fahrzeug oder ein Tank-Aufbau für ein vorhandenes Fahrzeug sein soll. Ein neuer Fahrzeugtyp beträfe zentrale Strukturen wie Fahrzeuglisten, Simulation, Händler, Netz und Speicher; nicht einfach `V` erweitern oder einen Tanker an eine bestehende Nummer hängen. Händler-IDs und gespeicherte Nummern sind dauerhaft.

**Empfohlener MVP nach Entscheidung:** zunächst nur Hauptspiel oder Farming wählen. Ein begrenzter Tankvorrat, ein klarer Interaktionspunkt zum Betanken, Kosten und sichtbarer Füllstand. Im Mehrspieler zählt der Tankvorgang beim Gastgeber; Gäste fordern ihn über den vorhandenen Nachrichtenweg an.

## Abnahme

- Vorhandene Tankhilfen funktionieren unverändert weiter.
- Der Tanklaster kann gekauft/ausgewählt und gefahren werden; Betanken verändert Tank und Vorrat sichtbar und korrekt.
- Mehrspieler-Aktionen bleiben Gastgeber-authoritativ; alte Spielstände laden.
- Neue Bedienung in `GUIDE.md`, spielbare Änderung in `CHANGELOG.md`.
