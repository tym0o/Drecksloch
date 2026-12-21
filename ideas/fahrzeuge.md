# Fahrzeuge: Tanklaster und Motorräder

Diese Ideen nicht als eine Fahrzeug-Neuentwicklung behandeln.

## Tanklaster fahren

**Schon vorhanden:** Im Hauptspiel füllt `tankwagen()` in `js/sprit.js` nur das aktuelle Fahrzeug notfallmäßig zu 25 %. Im Farming-Menü `farming/menue.js` ruft „Tankwagen“ einen Service, der alle Fahrzeuge ortsunabhängig auffüllt. Beides ist kein fahrbarer Tanklaster.

Vor Umsetzung die gewünschte Variante bestätigen: eigenständiges kaufbares/fahrbares Fahrzeug oder vorhandenes Fahrzeug als Tank-Aufbau. Ein neuer Fahrzeugtyp beträfe viele zentrale Strukturen (u. a. Fahrzeuglisten, Simulation, Händler, Netz, Speicher); nicht einfach `V` erweitern oder einen Tanker an eine bestehende Nummer hängen. Händler-IDs und gespeicherte Nummern sind dauerhaft.

**Empfohlener MVP nach Entscheidung:** ein Fahrzeug/Modus, begrenzter Tankvorrat, klarer Interaktionspunkt zum Betanken, Preis/Kosten und sichtbarer Füllstand. Im Mehrspieler zählt der Tankvorgang beim Gastgeber; Gäste fordern ihn über den vorhandenen Nachrichtenweg an. Farming und Hauptspiel sind getrennte Systeme — zunächst nur eines umsetzen.

## Mehr Motorräder

**Schon vorhanden:** Ein Bike-Fahrzeug samt fünf kaufbaren Modellen steht in `MODELLE[2]` (`js/modelle.js`); Fahrphysik liegt in `js/maschinen.js`/`js/simulation.js`. „Mehr Motorräder“ sollte daher zunächst **zusätzliche klar unterscheidbare Kaufmodelle** heißen, nicht neue Fahrzeugkategorien.

Neue Modelle hinten an `MODELLE[2]` anhängen, jede `id` einzigartig und dauerhaft; Parodie-Marken verwenden. Auf Größe, `g`/`r0`, Fahrverhalten, Händlerbalance und Multiplayer prüfen. Keine echten Marken/Logos. Für den ersten Schritt zwei bis drei Modelle mit jeweils eigenem spielerischem Profil statt vieler fast gleicher Varianten.

## Abnahme

- Vorhandene Käufe und gespeicherte Fahrzeugauswahl bleiben unverändert ladbar.
- Neue Motorräder sind im Händler auswählbar und fahrbar; Modell-IDs werden nicht mehr geändert.
- Tanklaster funktioniert nur nach geklärter Fahrzeug-/Modusentscheidung und lässt vorhandene Tankhilfe intakt.
- Spielbare Änderungen in `CHANGELOG.md`; neue Bedienung in `GUIDE.md`.
