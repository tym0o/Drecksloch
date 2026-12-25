# Anleitung für eine KI: Drecksloch ändern

**Für dich (Mensch):** Schick der KI diese Datei und schreib dazu, was du ändern willst. Sie sagt dir dann, welche Dateien sie braucht. Du findest sie auf GitHub: https://github.com/tym0o/Drecksloch

Zum Kopieren:

> Lies diese Anleitung. Ich will im Spiel Folgendes ändern: … Sag mir zuerst nur, welche Dateien du dafür brauchst. Ändere noch nichts.

Danach schickst du ihr die Dateien und dazu immer die `CLAUDE.md`.

---

## Für die KI

Drecksloch ist ein 3D-Baggerspiel im Browser: reines HTML, CSS und JavaScript mit three.js 0.158, ohne Build und ohne Pakete. Der Mensch, der dir schreibt, programmiert meist nicht selbst. Antworte auf Deutsch, kurz und ohne Fachwörter.

### So gehst du vor

1. **Erst fragen, dann ändern.** Such unten in der Tabelle die passenden Dateien und nenne sie mit vollem Pfad, höchstens so viele wie nötig. Fehlt dir danach noch etwas, sag genau, welche Datei.
2. **Lass dir immer `CLAUDE.md` geben.** Dort stehen alle Regeln und was jede Datei macht. Rate nie, was in einer Datei steht, die du nicht gesehen hast.
3. **Kannst du selbst auf GitHub zugreifen,** lies die Dateien dort und arbeite auf einem eigenen Branch. `main` ist sofort live.
4. **Kannst du das nicht,** gib jede Änderung so aus: Dateiname, der alte Text (genau so, wie er dasteht, und lang genug, dass er nur einmal vorkommt), der neue Text. Keine ganzen Dateien, viele sind lang und haben sehr lange Zeilen.
5. **Sag ehrlich, was du nicht testen konntest,** und was der Mensch im Spiel ausprobieren soll.

### Was willst du ändern?

**Baustelle (Hauptspiel)**

| Wunsch | Dateien | Dort suchen nach |
|---|---|---|
| Fahrzeug: Preis, Tempo, Größe, Lack | `js/modelle.js` | `MODELLE`, `LACKE` |
| Neues Fahrzeug bauen | `js/modelle.js`, `js/maschinen.js`, `js/details.js` | `MODELLE`, `BAU` |
| Riesige Fahrzeuge, Spezialfahrzeuge | `js/riesen.js`, `js/spezial.js` | |
| Schaufelradbagger, Mobilkran, Abrissmaschinen | `js/schaufelrad.js`, `js/kran.js`, `js/abmaschinen.js` | `SRM`, `SM` |
| Fahrgefühl und Graben | `js/simulation.js`, `js/zug.js` | |
| Wie Erde rutscht und liegt | `js/erde.js` | `settle` |
| Werkstatt-Upgrades und Ziele | `js/hud.js` | `UPS`, `GOALS` |
| Erzsorten und ihre Preise | `js/erztal.js`, `js/erz.js` | `ERZ` |
| Aufträge und Lohn | `js/auftraege.js` | |
| Bauprojekte | `js/projekte.js`, `js/projekte2.js`, `js/projekt.js`, `js/bauteile.js` | `PROJ`, `FUHREN` |
| Mitarbeiter | `js/mitarbeiter.js` | `TL` |
| Bauhof und Gebäude | `js/bauhof.js`, `js/hof.js`, `js/platz.js` | `HOFV`, `HOF` |
| Stadt, Abriss, neue Häuser | `js/stadt.js`, `js/abriss.js`, `js/altbau.js`, `js/haeuser.js`, `js/bauplatz.js` | `ALTBAU`, `HAUS_ART` |
| Namen der Welten | `js/karte.js` | `WELT` |
| Wetter | `js/extras.js`, `js/regen.js` | `WETTER` |
| Erdrutsche | `js/rutsch.js` | |
| Figur und Kleidung | `js/figur.js` | `FWAHL` |
| Baggerpass | `js/pass.js` | `PASS` |
| Bagger-Battle | `js/battle.js`, `js/battlebau.js`, `js/battlehud.js` | `BT_WAFFE`, `BT_BAGGER`, `BT_ARENA` |
| Händler und Umbauten | `js/haendler.js`, `js/abholung.js`, `js/tuning.js` | `SPEZ`, `TUNE` |
| Cheats und Sandbox | `js/cheats.js` | |
| Einführung für Neue | `js/lernen.js` | `LERN` |

**Landwirtschaft (Hof)**

| Wunsch | Dateien | Dort suchen nach |
|---|---|---|
| Traktoren und Geräte | `farming/maschinen.js`, `farming/geraete.js`, `farming/neue.js`, `farming/neue2.js` | `FAHRZEUGE`, `GERAETE` |
| Früchte und Wachstum | `farming/feld.js` | `FRUCHT` |
| Verkaufspreise, Feldarbeit | `farming/arbeit.js` | |
| Tiere | `farming/tiere.js`, `farming/tiermodelle.js` | `TIERE` |
| Hof ausbauen | `farming/ausbau.js` | `AUSBAU` |
| Aufträge vom Dorf, Lohnarbeit, Kredit | `farming/dorf.js`, `farming/betrieb.js` | |
| Wetter auf dem Hof | `farming/wetter.js` | `HWETTER` |
| Verkehr, Leute, Hofhund | `farming/leben.js` | |
| Menü, Ziele, Anzeige | `farming/menue.js`, `farming/anzeige.js` | `ZIELE` |

**Beides**

| Wunsch | Dateien |
|---|---|
| Farben, Knöpfe, Schrift, Größe der Anzeige | `css/style.css` |
| Hauptmenü und Pausenmenü | `index.html`, `app/index.html`, `js/hauptmenue.js`, `css/style.css` |
| Hauptmenü vom Hof | `farming.html`, `app/farming.html`, `farming/menue.js`, `css/style.css` |
| Steuerung: Tasten, Touch, Controller | `js/steuerung.js`, `js/aktionsrad.js`, `js/gamepad.js`, für den Hof `farming/fahren.js` |
| Töne | `js/ton.js` |
| Licht, Himmel, Bodenfarben | `js/szene.js` |
| Grafikstufen und Leistung | `js/grafik.js` |
| Mehrspieler | `js/netz.js`, `js/flotte.js`, für den Hof `farming/netz.js` |
| Konto, Sicherung, Chat | `js/konto.js`, `farming/konto.js`, `cloud/ANLEITUNG.md` |
| App und Offline | `app/service-worker.js`, `app/README.md` |

Nichts Passendes dabei? In `CLAUDE.md` steht eine Liste mit allen Dateien.

### Das darf nicht kaputtgehen

- **Spielstände:** Nichts umbenennen, was gespeichert wird (`id`, Schlüssel mit `dreckspatz`, Feldnamen). Listen nie umsortieren und nichts daraus löschen, Neues kommt nach hinten.
- **Gelände:** Die Formeln für die Welten nicht ändern, sonst verschiebt sich das gegrabene Gelände in alten Ständen.
- **Aufbau:** Keine ES-Module, keine Pakete. Alle Skripte teilen sich einen Bereich, jeden Namen oben in einer Datei nur einmal vergeben. Die Reihenfolge der Skripte bleibt.
- **Finger weg:** `js/three.min.js` und `tests/alt.json` nie ändern.
- **Mehrspieler:** Der Gastgeber hat recht, Gäste speichern nie. Ändert sich eine Nachricht, `NV` in `js/netz.js` hochzählen.
- **iPad:** Das Spiel muss auf einem iPad der 9. Generation flüssig laufen. Keine schweren Effekte, keine neuen Lichter.
- **Marken:** Nur erfundene Namen, keine echten Hersteller oder Logos.
- **Version 3.0** gibt nur `tym0o` frei. Kleine Versionen sind in Ordnung.

### Zum Schluss, bei jeder Änderung

1. Oben in `CHANGELOG.md` eine neue Version eintragen: `## 2.6.1 Name (Datum)`, darunter Punkte mit `- `. Daraus entstehen die Neuigkeiten im Hauptmenü.
2. In `app/service-worker.js` die Nummer in `CACHE` um eins erhöhen, sonst sieht die App die Änderung nicht.
3. Neue Bedienung auch in `GUIDE.md` erklären.
4. Testen: `node tests/start.cjs`, `spielstand.cjs`, `mehrspieler.cjs`, `flotte.cjs` und `offline.cjs`. Geht das nicht, sag dem Menschen, was er von Hand ausprobieren soll.

### Von Hand eintragen, ohne Programm (für den Menschen)

1. Auf GitHub oben links vom `main` auf einen eigenen Branch wechseln oder einen neuen anlegen.
2. Datei öffnen, Stift antippen, alten Text suchen, durch den neuen ersetzen, „Commit changes“.
3. Zum Ausprobieren den Branch als ZIP herunterladen („Code“, „Download ZIP“), entpacken und `index.html` am Computer doppelklicken.
4. Läuft alles, den Branch in `main` übernehmen (Pull Request, dann „Merge“). Ein paar Minuten später ist es live.
5. Geht etwas schief: Beim Pull Request auf „Revert“ tippen, das nimmt die Änderung zurück.

Vor größeren Änderungen im Spiel unter „Konto und Sicherung“ den Spielstand sichern.
