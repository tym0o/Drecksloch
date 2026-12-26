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
| Fahrzeug: Preis, Tempo, Größe, Lack | `js/maschinen/modelle.js` | `MODELLE`, `LACKE` |
| Neues Fahrzeug bauen | `js/maschinen/modelle.js`, `js/maschinen/maschinen.js`, `js/maschinen/details.js` | `MODELLE`, `BAU` |
| Riesige Fahrzeuge, Spezialfahrzeuge | `js/maschinen/riesen.js`, `js/maschinen/spezial.js` | |
| Schaufelradbagger, Mobilkran, Abrissmaschinen | `js/maschinen/schaufelrad.js`, `js/maschinen/kran.js`, `js/abriss/abmaschinen.js` | `SRM`, `SM` |
| Fahrgefühl und Graben | `js/maschinen/simulation.js`, `js/maschinen/zug.js` | |
| Wie Erde rutscht und liegt | `js/welt/erde.js` | `settle` |
| Werkstatt-Upgrades und Ziele | `js/menue/hud.js` | `UPS`, `GOALS` |
| Erzsorten und ihre Preise | `js/welt/erztal.js`, `js/bauen/erz.js` | `ERZ` |
| Aufträge und Lohn | `js/bauen/auftraege.js` | |
| Bauprojekte | `js/bauen/projekte.js`, `js/bauen/projekte2.js`, `js/bauen/projekt.js`, `js/bauen/bauteile.js` | `PROJ`, `FUHREN` |
| Mitarbeiter | `js/bauhof/mitarbeiter.js` | `TL` |
| Bauhof und Gebäude | `js/bauhof/bauhof.js`, `js/bauhof/hof.js`, `js/bauhof/platz.js` | `HOFV`, `HOF` |
| Stadt, Abriss, neue Häuser | `js/welt/stadt.js`, `js/abriss/abriss.js`, `js/abriss/altbau.js`, `js/bauen/haeuser.js`, `js/bauen/bauplatz.js` | `ALTBAU`, `HAUS_ART` |
| Namen der Welten | `js/welt/karte.js` | `WELT` |
| Wetter | `js/welt/extras.js`, `js/grafik/regen.js` | `WETTER` |
| Erdrutsche | `js/welt/rutsch.js` | |
| Figur und Kleidung | `js/figur/figur.js` | `FWAHL` |
| Baggerpass | `js/menue/pass.js` | `PASS` |
| Bagger-Battle | `js/battle/battle.js`, `js/battle/battlebau.js`, `js/battle/battlehud.js` | `BT_WAFFE`, `BT_BAGGER`, `BT_ARENA` |
| Händler und Umbauten | `js/bauhof/haendler.js`, `js/bauhof/abholung.js`, `js/maschinen/tuning.js` | `SPEZ`, `TUNE` |
| Cheats und Sandbox | `js/menue/cheats.js` | |
| Einführung für Neue | `js/menue/lernen.js` | `LERN` |

**Landwirtschaft (Hof)**

| Wunsch | Dateien | Dort suchen nach |
|---|---|---|
| Traktoren und Geräte | `farming/maschinen/maschinen.js`, `farming/maschinen/geraete.js`, `farming/maschinen/neue.js`, `farming/maschinen/neue2.js` | `FAHRZEUGE`, `GERAETE` |
| Früchte und Wachstum | `farming/hof/feld.js` | `FRUCHT` |
| Verkaufspreise, Feldarbeit | `farming/hof/arbeit.js` | |
| Tiere | `farming/hof/tiere.js`, `farming/hof/tiermodelle.js` | `TIERE` |
| Hof ausbauen | `farming/bauten/ausbau.js` | `AUSBAU` |
| Aufträge vom Dorf, Lohnarbeit, Kredit | `farming/menue/dorf.js`, `farming/menue/betrieb.js` | |
| Wetter auf dem Hof | `farming/hof/wetter.js` | `HWETTER` |
| Verkehr, Leute, Hofhund | `farming/bauten/leben.js` | |
| Menü, Ziele, Anzeige | `farming/menue/menue.js`, `farming/menue/anzeige.js` | `ZIELE` |

**Beides**

| Wunsch | Dateien |
|---|---|
| Farben, Knöpfe, Schrift, Größe der Anzeige | `css/style.css` |
| Hauptmenü und Pausenmenü | `index.html`, `app/index.html`, `js/menue/hauptmenue.js`, `css/style.css` |
| Hauptmenü vom Hof | `farming.html`, `app/farming.html`, `farming/menue/menue.js`, `css/style.css` |
| Steuerung: Tasten, Touch, Controller | `js/kern/steuerung.js`, `js/menue/aktionsrad.js`, `js/kern/gamepad.js`, für den Hof `farming/kern/fahren.js` |
| Töne | `js/kern/ton.js` |
| Licht, Himmel, Bodenfarben | `js/grafik/szene.js` |
| Grafikstufen und Leistung | `js/grafik/grafik.js` |
| Mehrspieler | `js/netz/netz.js`, `js/netz/flotte.js`, für den Hof `farming/kern/netz.js` |
| Konto, Sicherung, Chat | `js/netz/konto.js`, `farming/kern/konto.js`, `cloud/ANLEITUNG.md` |
| App und Offline | `app/service-worker.js`, `app/README.md` |

Nichts Passendes dabei? In `CLAUDE.md` steht eine Liste mit allen Dateien.

### Das darf nicht kaputtgehen

- **Spielstände:** Nichts umbenennen, was gespeichert wird (`id`, Schlüssel mit `dreckspatz`, Feldnamen). Listen nie umsortieren und nichts daraus löschen, Neues kommt nach hinten.
- **Gelände:** Die Formeln für die Welten nicht ändern, sonst verschiebt sich das gegrabene Gelände in alten Ständen.
- **Aufbau:** Keine ES-Module, keine Pakete. Alle Skripte teilen sich einen Bereich, jeden Namen oben in einer Datei nur einmal vergeben. Die Reihenfolge der Skripte bleibt.
- **Finger weg:** `js/three.min.js` und `tests/alt.json` nie ändern.
- **Mehrspieler:** Der Gastgeber hat recht, Gäste speichern nie. Ändert sich eine Nachricht, `NV` in `js/netz/netz.js` hochzählen.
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
