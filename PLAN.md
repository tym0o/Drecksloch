# Plan für 0.7: Straßen, Radlader, Steinbrecher, Aufträge

Stand 19.12.2026. Der Plan ist für Sonnet geschrieben. Gearbeitet wird in **vier Sitzungen**, in dieser Reihenfolge. In jeder Sitzung nur die Pakete machen, die dort stehen, eins nach dem anderen. **Nach jedem Paket testen und einzeln committen**, erst dann das nächste anfangen. Vorher `CLAUDE.md` lesen, deren Regeln gelten überall.

| Sitzung | Pakete | Danach testen |
|---|---|---|
| 1 | 1, 2 und 3 | Pop-up weg, Straßen schöner, Kipper streut |
| 2 | 4 | Trasse abstecken |
| 3 | 5 und 6 | Radlader und Steinbrecher |
| 4 | 7 und 8 | Aufträge und neue Welt |

Start jeder Sitzung, Nummern anpassen: „Lies PLAN.md und mach Sitzung 1. Teste und committe nach jedem Paket.“

| Paket | Inhalt | Größe | Braucht |
|---|---|---|---|
| 1 | Handy-Pop-up weg, kaputte Fundstücke | klein | nichts |
| 2 | Straßen sehen gut aus | mittel | nichts |
| 3 | Straßen bauen macht Spaß | mittel | 2 |
| 4 | Trasse abstecken | groß | 3 |
| 5 | Radlader mit fünf Kaufmodellen | groß | nichts |
| 6 | Felsbrocken und Steinbrecher | groß | 5 |
| 7 | Aufträge für die Karriere | groß | 4 bis 6 |
| 8 | Neue Welt „Steinbruch“ | groß | 7 |

Für alle Pakete gilt:

- Formeln in `genesis()` für die Welten 0 bis 5 nicht anfassen. Neues kommt als Objekt oder Markierung dazu.
- Auf der Wiese ist `W` dasselbe Objekt wie `S`. Neue Felder in `W` dürfen deshalb nicht wie ein Feld in `S` heißen.
- Neue Felder in `W` in `leer()` und im Grundobjekt von `ladeStand()` mit Standardwert eintragen. Bei „Platt machen“ (`bReset` in `js/hud.js`) entscheiden, ob sie mit zurückgesetzt werden.
- Wird das Netzformat geändert, `NV` in `js/netz.js` hochzählen.
- Am Ende `CHANGELOG.md`, bei neuer Bedienung `GUIDE.md`, bei neuen Dateien die Tabelle in `CLAUDE.md`.

---

## Paket 1: Kleine Fehler

### Pop-up „Kopieren / Übersetzen“ auf dem iPhone

**Ursache:** Safari hält langes Drücken für „Text markieren“. Das passiert beim Joystick und beim Knopf „Kippen“, weil daneben Text steht. Das Markieren ist bisher nur für `button` verboten, nicht für Anzeige, Joystick und Spielfläche.

1. `css/style.css`: für `html, body` `-webkit-user-select:none; user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent`.
2. Ausnahmen mit `-webkit-user-select:text; user-select:text`: `input` (sonst kann man auf dem iPhone nichts eintippen). `#nCodeBox b` bekommt `all` auch mit `-webkit-`.
3. `js/steuerung.js`: auf `#view`, `#joy` und `#bAct` ein `touchstart` mit `preventDefault()` und `{passive:false}`. Pointer-Ereignisse kommen trotzdem an. Nicht auf andere Knöpfe legen, die brauchen `click`.
4. `contextmenu` und `selectstart` im ganzen Dokument verhindern, außer das Ziel ist ein `input`.

**Fertig, wenn:** auf einem echten iPhone 10 Sekunden Joystick halten und gleichzeitig graben kein Menü bringt, Name, Code und Chat sich weiter tippen lassen und der Ton angeht.

### Fundstücke in Schneepass und Tiefem Wald fehlen

**Ursache (im Spiel nachgeprüft):** `dressFinds()` in `js/objekte.js` hat nur vier Startwerte für sechs Welten. In Welt 4 und 5 wird `seed` zu `undefined`, alle 64 Fundstücke bekommen ungültige Positionen. Die Ziele „Finde 8 Fundstücke“ und „Finde 10 Fundstücke“ sind deshalb **nicht schaffbar**.

Fix: zwei Zahlen an die Liste anhängen, z. B. `5519, 6257`. Die ersten vier nicht ändern.

**Fertig, wenn:** in allen sechs Welten `game.S` lädt und jedes `finds[i].y` eine echte Zahl ist.

---

## Paket 2: Straßen sehen gut aus

**Was heute stört** (nachgestellt und angeschaut):

- Teer und Schotter sind nur gefärbte Eckpunkte im 40-cm-Raster. Die Ränder sind verwaschen, die Mittellinie hat Treppen.
- Schotter ist glattes Grau ohne Steine.
- Neben der Straße bricht die Erde in spitzen Zacken ab.

### So wird es gelöst

1. **Eigene Maske für den Belag.** Neben `CO` ein zweites Feld `WG` (3 Werte je Punkt: Teer, Schotter, wie fest) in `js/szene.js`. `paint(k)` füllt es, `bodenKacheln()` kopiert es als Attribut `belag` in die Kacheln. Nichts davon speichern, es ergibt sich aus `road`, `gr`, `comp`, `loose`.
2. **Farbe darunter bleibt Erde.** `paint()` gibt bei Teer nicht mehr Teerfarbe zurück, sondern den Boden darunter. Den Belag mischt der Shader darüber. Nur so werden die Ränder sauber.
3. **Shader** über `bodenMat.onBeforeCompile`, gleiche Machart wie `dreckig()`:
   - Maske mit etwas Rauschen aus `tex` in Weltkoordinaten schärfen (`smoothstep(.42,.58, …)`). Ergibt eine scharfe, leicht ausgefranste Kante.
   - Teer: dunkel, feine Körnung, leicht glänzender als Erde, am Rand etwas staubig.
   - Schotter: einzelne helle und dunkle Steine. Locker grob, gewalzt feiner und heller.
   - Feste Erde: glatter Feldweg mit zwei etwas dunkleren Fahrspuren, wo `tint` hoch ist.
4. **Mittellinie raus aus dem Raster.** `road===2` wird wie normaler Teer gezeichnet, die Zahl bleibt im Spielstand gültig. Saubere Linien kommen in Paket 4 mit der Trasse.
5. **Böschung.** Die Walze drückt den Streifen von 0,4 bis 1,2 m neben sich zu einer Schräge von höchstens 1:1,5. Material nur verschieben, keines erfinden. `fix`, Wasser und fremden Teer auslassen.
6. **Nichts wächst im Weg.** Grasbüschel und lose Brocken auf Teer und 30 cm daneben ausblenden.

**Handy:** keine zusätzlichen Texturen, höchstens zwei weitere Textur-Abfragen. Auf „Niedrig“ das Rauschen weglassen.

**Fertig, wenn:** Schotter, Feldweg und Teer auf einem Foto aus Spielhöhe sofort zu unterscheiden sind, eine Kurve keine Treppen hat, alte Spielstände mit Straßen laden und die Bildrate auf dem Handy höchstens 2 FPS verliert.

---

## Paket 3: Straßen bauen macht Spaß

**Was heute stört:** Kippen macht nur Haufen, jede Straße fühlt sich fast gleich an, und es gibt keine Rückmeldung, ob sie gut ist.

1. **Streuen mit dem Kipper.** Kippt man, während man vorwärts fährt (über 0,5 m/s), legt er eine gleichmäßige Schicht: 15 cm dick, so breit wie die Mulde. Im Stand gibt es weiter einen Haufen. Über `put()` auf einen Streifen hinter der Mulde, nur ein paar Klumpen zur Schau. Hinweistext: „Beim Kippen losfahren streut gleichmäßig“.
2. **Vier Stufen, die man spürt:**

| Belag | Erkannt an | Tempo | Verhalten |
|---|---|---|---|
| Acker | sonst | normal | bucklig, Spurrillen |
| Feldweg | `comp > .7`, ohne Schotter | +10 % | glatter, voller Kipper fährt ihn langsam kaputt |
| Schotterpiste | `gr > .4` und `comp > .7` | +25 % | trägt im Sumpf, verschleißt sehr langsam |
| Teer | `road` | +50 % | glatt, leise, weniger Sprit, verschleißt nie |

   Eine Funktion `belag(k)` liefert die Stufe. `settleBody()` merkt sich den Schnitt, `crawl()`, `bike()` und `lastVon()` lesen ihn. Den jetzigen Teer-Bonus von 40 % dabei ersetzen, nicht addieren.
3. **Verschleiß:** nur voller Kipper und Radlader, nur außerhalb von Teer. `comp` sinkt pro Überfahrt um etwa 0,02 (Feldweg) oder 0,004 (Schotter). Einmal walzen repariert es.
4. **Rückmeldung:** In der Anzeige steht kurz der Belag unter der Maschine („Schotterpiste“), wenn er wechselt. Klang: Schotter knirscht, Teer summt, beides über das vorhandene `crunch`.

**Fertig, wenn:** eine Kipperladung in einer Fahrt etwa 25 m Schotterschicht (3,2 m breit, 15 cm) ergibt und derselbe Weg auf Teer messbar schneller ist als auf Wiese.

---

## Paket 4: Trasse abstecken

Das ist die wichtigste Idee für die Straßen. In Dirt Town setzt man Messstangen, und die Raupe zieht das Gefälle von allein. Bei uns:

1. **Pflöcke setzen.** Knopf „Trasse“ (hinter `bMehr`, Taste P) setzt einen Pflock an der Maschine oder zu Fuß. Die Höhe ist die aktuelle Bodenhöhe. Ab zwei Pflöcken liegt eine weiche Kurve dazwischen, als halbdurchsichtiges Band in Straßenbreite (5 m) auf Sollhöhe. Grün heißt: Höhe passt. Blau heißt: auffüllen. Rot heißt: abtragen.
2. **Höhe ändern:** neben einem Pflock stehen und „Höher“ oder „Tiefer“ drücken (25 cm).
3. **Raupe und Radlader auf Automatik:** Steht die Raupe auf der Trasse und hält man „Ebnen“, hält das Schild die Sollhöhe samt Gefälle. Dafür `dz.grade` aus der Trasse nehmen statt aus `dz.gy`.
4. **Linien:** Ist ein Stück zu mindestens 90 % geteert, erscheinen Mittel- und Randlinie als dünnes Band, 2 cm über der Fahrbahn. Die Linie folgt der Kurve, dadurch gibt es keine Treppen. Wird die Straße aufgegraben, verschwindet das Stück wieder.
5. **Fertigmeldung:** Für jede Trasse ein Wert von 0 bis 100 % aus Breite, Ebenheit, Steigung und Belag. Einmal pro Sekunde rechnen, nur für die nächste Trasse. Bei 80 % „Straße steht!“ mit Geld: Schotter 8 €/m, Teer 20 €/m, je Trassenstück nur einmal.

**Technik:** neue Datei `js/trasse.js` nach `winde.js`. Gespeichert als `W.trassen = [{id, b:5, p:[[x,z,y],…], bez:0}]`, höchstens 8 Trassen mit je 24 Pflöcken. Im Mehrspieler führt der Gastgeber die Liste, Gäste schicken nur „Pflock setzen/ändern“.

**Fertig, wenn:** man auf dem Handy in unter 5 Minuten 30 m Straße über einen Hügel bauen kann und Linien, Pflöcke und Bezahlung nach dem Neuladen stimmen.

---

## Paket 5: Radlader

Siebter Platz, Nummer **6, immer hinten anhängen**. Steht ab Start allen zur Verfügung, auch in alten Spielständen.

### Fahren und laden

- Knicklenker: Vorder- und Hinterwagen drehen in der Mitte gegeneinander (bis 35°).
- Antrieb über `crawl(…, wheel=true)`, Tempo 5,5 m/s, also deutlich schneller als der Bagger.
- **Halten** (Maus oder Finger): Schaufel runter. Vorwärts in einen Haufen fahren füllt sie. Lockeres Material geht schnell, fester Boden nur dünn, Fels gar nicht.
- **Loslassen:** Schaufel in Fahrhöhe. Voll gibt es einen Piep.
- **Aktionsknopf oder Leertaste** („Auskippen“): Arm hoch, dann kippen. Der Arm muss über die Bordwand vom Kipper und vom Laster reichen.
- Leer und Schaufel unten rückwärts fahren zieht die Fläche glatt.
- Serie: 3 m³, also doppelt so viel wie der Startbagger, dafür kann er keine Löcher graben. So bleiben beide nützlich.

### Modelle beim Händler (nur Parodie, `id` danach nie ändern)

| id | Marke und Name | Preis | Schaufel | g | Besonderheit |
|---|---|---|---|---|---|
| (leer) | Dreckspatz „Schaufler“ | 0 € | 3 m³ | 1 | Serie |
| `weidefrau` | Weidefrau 1160 „Hofkatze“ | 1.600 € | 1,8 m³ | 0.72 | winzig, wendig, sinkt kaum ein |
| `kommazu-wa` | Kommazu WA 47 „Semikolon“ | 3.900 € | 3,8 m³ | 1.02 | flotter Allrounder |
| `wolwo-l` | Wolwo L 120 „Elchkuh“ | 6.200 € | 4,5 m³ | 1.08 | gut in Matsch und an Steigungen |
| `katz-966` | Katz 966 „Kater“ | 9.000 € | 5,5 m³ | 1.14 | drückt am stärksten in den Haufen |
| `liebfrau-l` | Liebfrau L 586 „Oma“ | 15.000 € | 8 m³ | 1.28 | riesig, füllt den Serienkipper in zwei Schaufeln |

### Alle Stellen mit fest eingebauten sechs Maschinen

Vor dem Programmieren Punkt für Punkt durchgehen. Fehlt eine, gibt es Fehler in der Konsole.

| Datei | Was |
|---|---|
| `index.html` | Knopf `data-v="6"`, neue Skripte |
| `js/spielstand.js` | `S.wahl` (Länge 6, zweimal), `S.tank` (`[0,1,2,3,4,5]`) |
| `js/szene.js` | `FAHR` (Länge 6), `fahr[6]` und `i<6` in **zwei** Shadern. Am besten eine Konstante `VZ=7` einsetzen |
| `js/steuerung.js` | `V`, Werte wie `sink`/`bog`, Aktionsname und Kameraabstand in `go()`, Tasten `1-6` |
| `js/basis.js` | Texte „1 bis 6“ (drei Listen) |
| `js/modelle.js` | `MODELLE`, `BAU`, `SERIENTEILE` |
| `js/hud.js` | Füllstand, Name und Text in `hud()`, Hinweise, `HOME()` (zwei Listen) |
| `js/simulation.js` | `FED`, `PUFF` |
| `js/partikel.js` | `HULL` |
| `js/sprit.js` | `VERB`, `TANK`, `lastVon()` |
| `js/winde.js` | `NAME`, `DIE` |
| `js/haendler.js` | `PLATZ`, `wertung()`, `kopie()`, Zahlenlisten in `aufTeller()` und `knips()` |
| `js/kabine.js` | `AUGE`, `FELDW`, Cockpit, Hebel |
| `js/buendel.js` | neue bewegliche Teile in `BEWEGT` |
| `js/netz.js` | `sitze`, `stand`, `NZUS`, `freierSitz()`, `NV` hochzählen |
| `js/ton.js` | Motorklang |
| `js/start.js` | `FAHRT`, `window.game` |
| `js/ziel.js` | **`soll()` bleibt bei 5 und 6.** Der Radlader muss nicht durchs Tor, sonst werden alte Spielstände schwerer |

Neue Dateien: `js/lader.js` (3D-Modell, nach `holzer.js`) und `js/laden.js` (Verhalten, nach `holz.js`). `#cars` auf dem Handy quer prüfen: Sieben Knöpfe müssen neben „Kippen“ passen, notfalls von 46 auf 42 px schmaler.

**Fertig, wenn:** Haufen aufnehmen, Kipper und Laster beladen, kaufen, verkaufen, Kabine, Tanken, Seilwinde und zwei Spieler gleichzeitig klappen. Ein alter Spielstand lädt mit allen bisherigen Fahrzeugen.

---

## Paket 6: Felsbrocken und Steinbrecher

Vorbild ist das Reel: große kantige Brocken an einer Felswand, der Bagger nimmt sie einzeln auf und wirft sie in einen roten Brecher auf Rädern. Hinten läuft Schotter vom Band.

### Brocken

- Wer **festen Fels** (`bio===3`, `loose<.02`) löst, bekommt statt Schotter richtige Brocken von 0,3 bis 1,5 m³. `W.rock` zählt weiter wie bisher, sonst brechen alte Ziele.
- Höchstens 60 Stück (Handy 30), als `InstancedMesh` aus `brocken()`. Kantig, mit dunklen Kanten wie im Reel.
- Einfache Physik wie bei den Stämmen in `js/holz.js`: fallen, rollen, liegen bleiben. Raupe und Radlader schieben sie.
- Bagger hebt einen Brocken pro Schaufel, der Radlader zwei, der Kipper lädt nach Volumen.
- Sind alle Plätze voll, zerfällt der älteste zu Schotter.

### Brecher

- Marke **Kleefrau MR 110 „Krümel“**, rot, zwei Achsen, ausgeklappte Stützen, Trichter oben, Förderband hinten. Eigenes Design, kein Nachbau.
- Einmal kaufen: **3.500 €** beim Händler (eigener Reiter „Anlagen“), ab dem Sumpftal. `S.brecher=true`. In der Sandbox frei.
- „Brecher herholen“ stellt ihn neben die aktuelle Maschine, 150 € pro Umzug, mindestens 3 m Platz, Boden fast eben. Gespeichert als `W.brecher=[x,z,yaw]`.
- Trichter fasst 8 m³ und verarbeitet 0,5 m³/s. Er wackelt, staubt und macht Krach, solange etwas drin ist.
- Aus 1 m³ Fels wird 1 m³ Schotter (`gr=1`). Er fällt vom Band auf den Boden oder **direkt in den Kipper**, wenn der darunter steht.
- Erde und Sand laufen unverändert durch, damit nichts klemmt.

### Schottersilo

Damit sich der Brecher lohnt: In Karriere und Knallhart sind je Welt die ersten 30 m³ am Silo gratis, danach 8 €/m³. Wer pleite ist, bekommt trotzdem Schotter, nur mit einem Viertel Tempo. So hängt niemand fest.

Neue Datei `js/brecher.js` nach `laden.js`. Im Mehrspieler rechnet der Gastgeber Brocken und Brecher.

**Fertig, wenn:** die ganze Kette läuft: Fels lösen, Brocken in den Trichter, Schotter in den Kipper, streuen, walzen, teeren.

---

## Paket 7: Aufträge

`GOALS` bleibt, wie es ist (Reihenfolge ist im Spielstand). Diese Ziele sind der Einstieg. Danach, und ab dem dritten Ziel jeder Welt schon nebenher, gibt es Aufträge.

### Ablauf

1. Pausenmenü bekommt den Reiter „Aufträge“: drei Karten mit Auftraggeber, Aufgabe, Geld und Schwierigkeit.
2. Annehmen. Ein Lichtstrahl zeigt den Ort, die Zeile oben links zeigt den Stand: „Sand zur Baustelle: 11,9 von 40 m³“.
3. Schon unterwegs fließt Geld (70 % nach Menge), der Rest kommt am Schluss.
4. Es gibt **ein bis drei Sterne**: geschafft, gute Straße (über 80 %), unter der Wunschzeit. Kein Scheitern, kein Zeitdruck.
5. Sterne geben Ruf. Ruf schaltet bessere Aufträge und die Anlagen beim Händler frei, aber **keine Welten**. Die hängen weiter am Zieltor.

### Arten von Aufträgen

| Art | Beispiel | Gemessen an |
|---|---|---|
| Liefern | 40 m³ Sand zum Hafen | Volumen und Mischung im Zielfeld, wie `ZONE` |
| Straße | Trasse von A nach B, mindestens Schotter | Wert aus Paket 4 |
| Planieren | 12 × 12 m Bauplatz auf eine Höhe ±15 cm | Raster im Feld |
| Aushub | Baugrube 3 m tief | Volumen unter Sollhöhe |
| Brechen | 25 m³ Schotter aus dem Brecher | Zähler am Band |
| Bergen | Festgefahrenen Laster rausziehen | Seilwinde und Zielfeld |
| Stunt | Mit dem Kipper über den Graben springen | Flugzeit und Landestelle |

### Aufträge je Welt

Erst die festen Aufträge in dieser Reihenfolge, danach zufällige aus „Liefern“, „Planieren“ und „Straße“ ohne Ende.

| Welt | Idee der Karte | Feste Aufträge |
|---|---|---|
| Wiese | Lernen | 1. Bauplatz für Omas Gartenhaus planieren. 2. Feldweg durch den ersten Wall. 3. Teich ausheben. 4. Crossstrecke mit fünf Toren und zwei Sprüngen |
| Sumpftal | Erst der Weg, dann die Fracht | 1. Schotterpiste durch den ersten Sumpf. 2. 40 m³ Sand vom Westhang zum Abladeplatz. 3. Brecher am Felshang aufstellen, 20 m³ brechen. 4. Postauto aus dem zweiten Sumpf ziehen |
| Treibsandwüste | Schlucht als Nadelöhr | 1. Rampe in die Schlucht und wieder raus. 2. 60 m³ Sand für die Baustelle. 3. Piste zum Tor. 4. Mit dem Kipper über einen Graben |
| Vulkan | Fels und Hitze | 1. Lavadamm aus Brocken. 2. 40 m³ Schotter brechen. 3. Durchbruch in der Felswand. 4. Brocken auf den Aussichtshügel schaffen |
| Schneepass | Wege frei halten | 1. Passstraße räumen. 2. Straße zur Berghütte. 3. Laster aus der Lawine bergen. 4. Parkplatz planieren |
| Tiefer Wald | Schneise schlagen | 1. Schneise bis zum Bach. 2. Damm mit Schotterpiste. 3. 20 Stämme zum Sägewerk. 4. Holzplatz planieren |

Dazu je Welt **ein verstecktes Fahrzeug**: Es steht halb eingegraben abseits. Ausgraben und mit der Winde rausziehen bringt 800 € und eine Sonderlackierung. Das kommt aus der Dirt-Town-Demo und belohnt Herumfahren.

**Bezahlung als Startwerte:** Liefern 45 €/m³, Straße 8 €/m Schotter und 20 €/m Teer (nicht zusätzlich zu Paket 4), Planieren 4 €/m², Aushub 25 €/m³, Brechen 35 €/m³. Freies Abladen bleibt bei 30 €/m³. Knallhart zahlt dasselbe, verlangt aber mindestens zwei Sterne für Ruf.

**Technik:** neue Datei `js/auftraege.js` nach `brecher.js`. Feste Aufträge haben eine `id`, die sich nie ändert. Gespeichert wird `W.auf={id:Sterne}`, `W.jetzt={id,stand}` und `S.ruf`. Für „Liefern“ muss `zoneV` in `js/partikel.js` zusätzlich Schotter-, Matsch- und Sandanteil mitzählen. Orte sind nur Markierungen auf `hAt()`, sie verändern das Gelände nicht.

**Fertig, wenn:** jede Auftragsart einmal geschafft wurde, Neuladen mitten im Auftrag den Stand behält, Sandbox ohne Aufträge läuft und Gäste im Mehrspieler mithelfen können.

---

## Paket 8: Neue Welt „Steinbruch“

Welt Nummer 6, hinten angehängt, frei nach dem Tiefen Wald. Die alten Karten sind Streifen hintereinander. Hier wird alles um eine Straße herum gebaut:

- **Unten die Grube** mit drei Felsstufen und fertigen Brockenhaufen wie im Reel.
- **Oben das Dorf**, dazwischen 9 m Höhe. Ohne Serpentine kommt kein voller Kipper hoch.
- **Fluss** quer dazwischen: Damm bauen, außen herum fahren oder mit Anlauf springen.
- **Zwei Abnehmer:** Schotterplatz (nah, zahlt wenig) und Hafen (weit, zahlt doppelt). Damit lohnt sich eine gute Straße wirklich.
- Feste Aufträge: Serpentine bauen, 40 m³ zum Schotterplatz, 40 m³ zum Hafen, größten Brocken ins Dorf bringen, Flusssprung.

Zu ergänzen: `WELT`, `NACH`, `HART`, `WTEXT`, `KEY`, `WKEY`, `leer()` für den neuen Schlüssel `dreckspatz-1-steinbruch`, `GOALS`, `seed` in `dressFinds()`, ein eigener Zweig in `genesis()` und alle `[…][map]`-Listen in `js/szene.js`. Prüfen, ob Spielstände, die alles geschafft haben, die neue Welt gleich offen haben.

---

## Nicht jetzt

- Fließendes Wasser und Regen: zu teuer fürs Handy, weil jedes Feld dauernd gerechnet werden müsste.
- Förderbänder zum Selberbauen und Anbaugeräte zum Wechseln: erst, wenn Aufträge laufen.
- Landwirtschaft: bleibt „Coming soon“.

## Quellen

- Dirt Town Wiki: <https://dirt-town.wiki/de/jobs/>, <https://dirt-town.wiki/de/machines/>, <https://dirt-town.wiki/de/terrain/>
- Reel mit dem Steinbrecher: <https://www.instagram.com/reel/Dgfm27Mo3-M/>
- Nur Ideen übernehmen, keine Namen, Modelle oder Texte aus Dirt Town.
