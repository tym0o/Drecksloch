# Dreckspatz

3D-Baggerspiel im Browser. Reines HTML, CSS und JavaScript mit three.js 0.158 vom CDN. Kein Build, keine Pakete.

## Aufbau

`index.html` enthält nur das Gerüst und lädt die Skripte in genau dieser Reihenfolge:

| Datei | Inhalt |
|---|---|
| `js/basis.js` | Hilfsfunktionen, Tastenhilfe, Zufall und Rauschen |
| `js/karte.js` | Höhenfeld-Arrays, `genesis()` erzeugt alle vier Welten |
| `js/spielstand.js` | `S` (alles) und `W` (aktuelle Karte), `restore()`, `save()` |
| `js/erde.js` | Erdphysik: graben, schütten, rutschen. Lädt beim Start die Karte |
| `js/szene.js` | Renderer, Licht, Materialien, Geländefarben, Umgebung |
| `js/partikel.js` | Erdklumpen (tragen Volumen, rollen, stapeln sich) und Staub |
| `js/maschinen.js` | 3D-Modelle: Bagger, Raupe, Bike, Laster, Kipper, Walze |
| `js/objekte.js` | Fundstücke und Tore |
| `js/ton.js` | Motor, Geräusche, Pieptöne |
| `js/steuerung.js` | Maus, Tastatur, Touch, Maschinenwechsel |
| `js/modelle.js` | Kaufbare Fahrzeuge: Werte (`MODELLE`), Aufbauten (`BAU`), `nimm()` stellt eins auf einen Platz |
| `js/hud.js` | Anzeige, Ziele, Upgrades, Menüs, Kartenwechsel |
| `js/simulation.js` | Fahren, Graben und Verhalten jeder Maschine |
| `js/winde.js` | Versinken, Festfahren, Seilwinde |
| `js/ziel.js` | Zieltor, Welten freischalten, Weltenliste |
| `js/haendler.js` | Händler-Fenster mit 3D-Vorschau, kaufen und verkaufen |
| `js/wald.js` | Tannen auf der Baustelle, umfahren und fällen |
| `js/kabine.js` | Kabinensicht (`C`) mit Cockpit |
| `js/start.js` | Kamera, `step()`, Hauptschleife, `window.game` zum Testen |

`css/style.css` enthält das ganze Aussehen.

## Regeln

- **Normale Skripte, keine ES-Module.** `index.html` muss per Doppelklick laufen, Module gehen über `file://` nicht.
- Alle Dateien teilen sich einen globalen Bereich. Jeden Namen auf oberster Ebene nur einmal vergeben, Reihenfolge der Skripte nicht ändern.
- **Alte Spielstände müssen laden.** Die Schlüssel `dreckspatz-s`, `dreckspatz-1`, `dreckspatz-1-sumpf`, `-wueste` und `-vulkan` sowie die Feldnamen darin nicht umbenennen. Neue Felder brauchen einen Standardwert.
- Gelände wird als Unterschied zu `genesis()` gespeichert (Format `v:2`). Wer die Formeln dort ändert, verschiebt gespeichertes Gelände. Das alte 241er-Format lädt `restoreOld()`.
- `x` geht von `-H` bis `H`, `z` von `Z0` bis `Z1`. Nicht verwechseln.
- `h` ist das Höhenfeld zum Graben, `rh()`/`rhAt()` die sichtbare Oberfläche mit Buckeln (`uneb`, nicht gespeichert). Fahrwerke und Deko stehen auf `rhAt()`. `v.y`, `v.pitch`, `v.roll` federn, ruhige Werte sind `v.gy` und `v.hang`.
- `N` und `C` (Rastergröße) nicht ändern, sonst passt gespeichertes Gelände nicht mehr. Reihenfolge von `KIND`, `GOALS` und Upgrades (`UPS`) auch nicht: Gespeichert werden nur Nummern.
- Fahrzeuge vom Händler: `id` nie ändern, sie steht im Spielstand (`S.kauf`, `S.wahl`). Nur Parodie-Marken, keine echten Namen oder Logos.
- Maschinen können größer oder kleiner sein (`v.g`). Feste Maße in der Simulation immer mit `v.g` malnehmen.
- Aufrufe von `rnd()` beim Start nicht umsortieren, sonst sieht die Umgebung anders aus.
- Texte im Spiel auf Deutsch, kurz und locker.
- Spielbare Änderungen kommen in `CHANGELOG.md`, neue Bedienung auch in `GUIDE.md`.

## Testen

`index.html` doppelklicken, alle Welten starten (`S.frei=3` in der Konsole schaltet sie frei), jede Maschine kurz fahren, neu laden und prüfen, ob der Spielstand noch da ist. Die Konsole muss ohne Fehler bleiben.

GitHub Pages veröffentlicht das Spiel unter https://tym0o.github.io/Dreckspatz/.
