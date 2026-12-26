# Drecksloch

3D-Baggerspiel im Browser. Reines HTML, CSS und JavaScript mit three.js 0.158 (`js/three.min.js`, Originaldatei, nicht ändern). Kein Build, keine Pakete.

## Große Versionen

Die 2.0 hat `tym0o` am 22.12.2026 freigegeben, sie ist draußen. Für die nächste große Version (3.0) gilt wieder: **Die gibt nur `tym0o` frei**, das gilt auch für LW Ventures und jedes Claude. Kleine Versionen (2.1, 2.1.1) gehen ohne Rückfrage. `main` ist sofort live.

## Aufbau

`index.html` enthält nur das Gerüst und lädt die Skripte. **Die Reihenfolge dort ist wichtig und bleibt, wie sie ist**, die Ordner sind nur zum Sortieren. Neue Dateien kommen in den Ordner, zu dessen Thema sie gehören. Dateinamen gibt es im ganzen `js/` nur einmal, darum reicht in Kommentaren der Name ohne Ordner.

| Ordner | Worum es geht |
|---|---|
| `js/kern/` | Grundlagen: Hilfen, Spielstand, Eingaben, Ton, Hauptschleife |
| `js/grafik/` | Bild: Licht, Boden, Bäume, Partikel, Tempo |
| `js/welt/` | Gelände, Erde, Wasser und was in der Landschaft steht |
| `js/maschinen/` | Fahrzeuge: Aussehen und Verhalten |
| `js/figur/` | Zu Fuß |
| `js/bauhof/` | Bauhof, Händler, Mitarbeiter |
| `js/bauen/` | Aufträge, Straßen, Bauprojekte, Häuser |
| `js/abriss/` | Grauhausen: Abriss und Schutt |
| `js/battle/` | Bagger-Battle und Duell |
| `js/netz/` | Mehrspieler und Konto |
| `js/menue/` | Anzeige, Menüs, Tutorial, Pass |

### `js/kern/`

| Datei | Inhalt |
|---|---|
| `js/kern/basis.js` | Hilfsfunktionen, Tastenhilfe, Zufall und Rauschen |
| `js/kern/dev.js` | Konsole mit Cheats für das Cloud-Konto „Dev“ (`devDa()`, Befehle in `DEV`), Taste ^. Wird nur im Browser geprüft, ist also keine echte Sperre |
| `js/kern/gamepad.js` | Controller und Joysticks (`pad`) |
| `js/kern/leistung.js` | Leistungstest in den Grafikeinstellungen (`leistungTest()`), solange `LT.an` gilt, steht die Hauptschleife |
| `js/kern/spielstand.js` | `S` (alles), `W` (aktuelle Karte), `modus`, `cheat`, `restore()`, `save()`, `saveSanft()` (in Häppchen) |
| `js/kern/start.js` | Kamera, `step()`, Hauptschleife, `window.game` zum Testen |
| `js/kern/steuerung.js` | Maus, Tastatur, Touch, Maschinenwechsel |
| `js/kern/ton.js` | Ton ohne Dateien: Dauertöne in `mix()`, einmalige über `rausch()` und `klang()`, Orte über `nah(x,z)` |

### `js/grafik/`

| Datei | Inhalt |
|---|---|
| `js/grafik/baeume.js` | Tanne, Eiche, Birke in vier Detailstufen, `BaumK` blendet die Stufen nach Abstand über |
| `js/grafik/buendel.js` | `buendeln()` fasst feste Maschinenteile zu wenigen Meshes zusammen |
| `js/grafik/flaechen.js` | Gemalte Oberflächen (`AF`, `HFL`) als Lagen in einer Textur, für Abriss und Hof. Nummern nie ändern |
| `js/grafik/foto.js` | Fotomodus (`FO`): eigene Kamera (`fotoBild`), Filter als CSS und als Matrix (`fotoMatrix`), Bild machen, speichern, teilen |
| `js/grafik/grafik.js` | Grafikeinstellungen `G`, Stufen, `drossel` (automatische Auflösung) |
| `js/grafik/kacheln.js` | Klasse `Kacheln`: viele gleiche Teile (Gras, Bäume), zeichnet nur sichtbare Kacheln |
| `js/grafik/partikel.js` | Erdklumpen (tragen Volumen, rollen, stapeln sich) und Staub |
| `js/grafik/regen.js` | Bild von Regen, Schnee, Staub und Regenbogen, auch für den Hof |
| `js/grafik/standbild.js` | Standbilder: Maschinen, die eine gute Sekunde stehen, werden zu einem einzigen Modell verschmolzen (`STB`), spart am iPad viele Zeichenaufrufe. `standBau()` arbeitet in Häppchen von 2 ms (`stJob`). `G.stand=0` schaltet es ab |
| `js/grafik/szene.js` | Renderer, Licht, Materialien, Geländefarben, Umgebung |

### `js/welt/`

| Datei | Inhalt |
|---|---|
| `js/welt/erde.js` | Erdphysik: graben, schütten, rutschen. Lädt beim Start die Karte |
| `js/welt/erztal.js` | Erzsorten `ERZ`, Daten und Gelände vom Erztal (Karte 7), `ADERN`, `SEEN`, `LAGER` der aktuellen Welt |
| `js/welt/extras.js` | Was jede Welt besonders macht: Ausgrabungen, Crossstrecke, Wetter, Räumen, Lawine, Öl, Sägewerk, Dorf |
| `js/welt/karte.js` | Höhenfeld-Arrays, `genesis()` erzeugt die Welten, Rastergröße |
| `js/welt/objekte.js` | Fundstücke und Tore |
| `js/welt/riese.js` | Das Riesenland (Karte 9): Gelände, Berge (`HORN`, `ZAHN`), Wege, Felsriegel, Außenposten (`POSTEN`, `W.posten`), Bauwerke, Wechsel der Kartengröße (`groesseWechseln`) |
| `js/welt/rutsch.js` | Erdrutsche: Wand suchen (`ruWand`), Vorwarnung, Rutsch, verschüttete Maschinen (`v.zu`), abschaltbar über `G.rutsch`. Soll nicht nerven, Zeiten nicht verkürzen |
| `js/welt/schnee.js` | Schneepflug am Kipper, Eis, Schneeflocken |
| `js/welt/sprengen.js` | Felsen (`felsen`, gesprengte Nummern in `W.felsweg`), Dynamit, Druckwelle (`v.kx`, `v.kz`) |
| `js/welt/stadt.js` | Grauhausen (Karte 10): Gelände, Straßen, Bauplätze (`PLAETZE`) |
| `js/welt/stoss.js` | Zusammenstöße: Maschinen als gedrehte Kästen (`STOSS`), feste Wände (`BAUTEN`), Fußgänger (`stossFuss()`) |
| `js/welt/wald.js` | Tannen: auf Wiese und Sumpf zum Umfahren, im Tiefen Wald nur für den Holzfäller |
| `js/welt/wasser.js` | Fließendes Wasser (`wd` Tiefe je Zelle), Pumpen (`W.pumpen`), trockenes Bachbett (`trock`), Wasserkacheln |
| `js/welt/welten.js` | Daten und Gelände der anderen Welten (`WD`): Wege, Seen, Adern, Ausgrabung, Ölfelder, Lawine |
| `js/welt/ziel.js` | Zieltor, Welten freischalten, Weltenliste |

### `js/maschinen/`

| Datei | Inhalt |
|---|---|
| `js/maschinen/brecher.js` | Steine mit Physik (`steine`, `W.steine`), Steinbrecher (`BR`, `W.brPos`), Aufheben und Tragen |
| `js/maschinen/details.js` | Feinheiten an den Serienmaschinen: `teil()`, `strebe()`, Schläuche, Lampen (`v.lv`, `v.lh`, `lichtSchein()`), Schriftzüge |
| `js/maschinen/fuhrpark.js` | Mehrere Maschinen je Art: abgestellte Kopien (`PARK`), tauschen (`pkTausch`), kaufen und verkaufen |
| `js/maschinen/holz.js` | Holzfäller-Simulation, Stämme (`LG`), Verladen und Verkaufen |
| `js/maschinen/holzer.js` | 3D-Modell vom Holzfäller (`hf`) |
| `js/maschinen/kabine.js` | Kabinensicht (`C`), ein Cockpit pro Maschine, beruhigte Lage (`ruhigStellen`) |
| `js/maschinen/kran.js` | Sondermaschinen (`SM`, `smIch`, Stand in `W.sm`) und der Mobilkran (`kran`) |
| `js/maschinen/laden.js` | Radlader-Verhalten: Schaufel füllen, kippen, glattziehen |
| `js/maschinen/lader.js` | 3D-Modell vom Radlader (`rl`) |
| `js/maschinen/loeffel.js` | Planierlöffel mit Tiltrotator (`ex.loe`, `ex.kipp`, `ex.ldreh`), Sollhöhe (`ex.soll`), Tiefenanzeige `profil()` |
| `js/maschinen/luefter.js` | Drehende Lüfter: Tabelle `LUEFT` (Platz je Modell), `rotorBau`, `luefterAn` (am Ende von `zeig()`), `luefterTakt` |
| `js/maschinen/maschinen.js` | 3D-Modelle: Bagger, Raupe, Bike, Laster, Kipper, Walze |
| `js/maschinen/modelle.js` | Kaufbare Fahrzeuge: Werte (`MODELLE`), Aufbauten (`BAU`), `nimm()` stellt eins auf einen Platz |
| `js/maschinen/riesen.js` | Aussehen der ganz großen Fahrzeuge, danach stellt es die gewählten Modelle hin |
| `js/maschinen/schaufelrad.js` | Schaufelradbagger (`srb`), Modelle `SRM`, nachbrechende Wand (`raBruch`), Förderband im Tagebau (`RBAND`) |
| `js/maschinen/simulation.js` | Fahren, Graben und Verhalten jeder Maschine |
| `js/maschinen/spezial.js` | Spezialfahrzeuge (Feld `art` am Modell): Quad, Grader, Betonmischer, Tieflader (`W.huck`), Teleskoplader, Schwimmbagger |
| `js/maschinen/sprit.js` | Verbrauch, Tank (`S.tank`), Tanksäule, Tankwagen |
| `js/maschinen/tankwagen.js` | Tankwagen als Sondermaschine (`tkw`), Füllstand `S.tkwL`, Kauf an der Tanke (`S.tkw`), Maschinen tanken hinten daraus (`tkwNah()` in `tanken()`) |
| `js/maschinen/teerer.js` | Teermaschine (`te`): fährt allein die Trasse ab (`W.teer`) oder von Hand (`teFahr()`), abgestellt in `W.teP` |
| `js/maschinen/tuning.js` | Umbauten (`S.tun`, `TUNE`): sucht Kabinendach und Haube selbst (`tunMessen`), baut am Ende von `zeig()` an (`tunAn`), Vorschau und Kauf beim Händler. Nur hinten anhängen |
| `js/maschinen/winde.js` | Versinken, Festfahren, Seilwinde |
| `js/maschinen/zug.js` | Voller Hub beim Baggern (`ex.hz`), `zugSchnitt()` nimmt genau das aus dem Boden, was im Löffel landet, langsam graben (`langsam()`) |

### `js/figur/`

| Datei | Inhalt |
|---|---|
| `js/figur/fahrer.js` | Aussteigen (`fuss`), Motor, Handbremse, Licht, Tageszeit, Gras wächst nach |
| `js/figur/figur.js` | Figur zu Fuß: Aussehen (`FWAHL`, `meinAus`), `figurBauen()`, `figurLauf()`, Umkleide (`umk`) |
| `js/figur/raub.js` | Bananenüberfall auf die Leute vom Bauhof (`raubTu()`, der Gastgeber zahlt in `raubChef()`), Platzen nach zu viel Currywurst (`platzen()`) |
| `js/figur/werkzeug.js` | Werkzeug zu Fuß (`WKZ`, `WZEUG`): Pinsel, Presslufthammer, Motorsäge. `wkWirk()` rechnet beim Gastgeber, `wkHand()` hält es fest |

### `js/bauhof/`

| Datei | Inhalt |
|---|---|
| `js/bauhof/abholung.js` | Sonderfahrzeuge beim Händler (`SPEZ`), kaufen, liefern, Halle (`abhTu()`), Abholplatz (`ABHOL`), Bauwagen (`taxi()`), Fuhrpark im Pausenmenü (`fuhrMalen()`) |
| `js/bauhof/bauhof.js` | Bauhof: Gebäude, Leute, Stationen (`HUB`), Waschplatz |
| `js/bauhof/depot.js` | Maschinenpark (`DPARK`): Stellplätze und Ringe für Teermaschine, Tankwagen, Kran, Brecher, Schaufelrad. `dpHolen()` stellt zurück, `depot()` lässt den Brecher hinterherrollen |
| `js/bauhof/firma.js` | Eigene Firma (`S.firma`): Logos, gemeinsame Schildbilder (`fiBild`), Aufkleber (`firmaKleben`), Seite „Firma“ im Pausenmenü (`FI_TEILE`, `FI_TU`) |
| `js/bauhof/haendler.js` | Händler-Fenster mit 3D-Vorschau, kaufen und verkaufen |
| `js/bauhof/hof.js` | Bauhof zum Ausbauen (`HOF`, `S.hof`), leere Bauplätze, Baucontainer, Riesenhalle |
| `js/bauhof/mitarbeiter.js` | Mitarbeiter (`TL`): `teamFahr()` steuert die echten Maschinen über `TM`, Wegsuche `teamWeg()`, Stand in `S.leute` und `W.team` |
| `js/bauhof/platz.js` | Der Platz auf dem Bauhof: Bodenfarbe (`hofFarbe`), Pflaster, Denkmal je Welt (`PL_BAU`, elf Einträge), Hofplan (`plOrte()`, `plHin()`) |

### `js/bauen/`

| Datei | Inhalt |
|---|---|
| `js/bauen/auftraege.js` | Aufträge: feste und zufällige, Messen, Lohn, Sterne und Ruf (`W.auf`, `W.jetzt`, `S.ruf`) |
| `js/bauen/bauplatz.js` | Freie Bauplätze: Projekte mit `frei:1`, Haus hinstellen (`bpStell()`), bauen, umgestalten, Bewohner, Auswahl mit Vorschau (`BPS`, `#bauplatz`), Stand in `W.haus` |
| `js/bauen/bauteile.js` | Baumaterial: Baustofflager, Fuhren je Projekt (`FUHREN`, `W.fuhre`), Aussehen (`MATBAU`), Zusammensetzen am Kran (`pjStuecke`), Bautrupp |
| `js/bauen/erz.js` | Erz: Brocken (`s.art`), Erzankauf, Lager, Tieflader, Liste im Menü, Übersichtskarte (`karte`) |
| `js/bauen/finale.js` | Finale: Firmenzentrale (`zentrale`), Einweihungsrunde, Abspann (`abspann()`) |
| `js/bauen/haeuser.js` | Die acht Häuser für die freien Bauplätze (`HAUS_ART`), Farben (`HAUS_WAND`, `HAUS_DACH`), Gärten (`HAUS_GARTEN`). Nur hinten anhängen, `W.haus` speichert Nummern |
| `js/bauen/projekt.js` | Bauprojekte, die Technik: Flächen (`pjZone`), Messen (`PJ_ART`, `PJ_ZAHL`), Markierung, wachsendes Bauwerk, Stausee, Kran, Kamerafahrt (`kino`), Stand in `W.proj` |
| `js/bauen/projekte.js` | Bauprojekte, die Daten (`PROJ`): Schritte, Orte und Bauwerk je Welt |
| `js/bauen/projekte2.js` | Bauprojekte der anderen Welten, Bauteile dafür (`pbTank`, `pbBand`, `pbHalle`) |
| `js/bauen/selberbau.js` | Selber bauen: Baukran (`bauKr`, Sondermaschine mit `fest:1`), Kelle (`sbKelle()`, `sbMauern()`), was gerade dran ist (`sbPhase()`), Nachrichten `bkr` und `bks` |
| `js/bauen/trasse.js` | Trasse: Pflöcke, Sollhöhe als Band, Linien, Bezahlung (`W.trassen`) |

### `js/abriss/`

| Datei | Inhalt |
|---|---|
| `js/abriss/abmaschinen.js` | Langer Lulatsch, Brocki, Dicke Berta, Abroller mit Containern (`MU`, `W.mul`), gekauft in `S.abm` |
| `js/abriss/abnetz.js` | Abriss im Mehrspieler: `anSenden()` beim Gastgeber, `anLesen()` beim Gast, Treffer von Gästen `abh` und `abt`, Gäste in Abrissmaschinen `sma`, `smz`, `smh`, `smb` (`anSitze()`, `anGastFahrt()`) |
| `js/abriss/abriss.js` | Abriss, die Technik: Gebäude aus Teilen (`abBau()`, `abL`), Statik (`abStatik`), fallende Stücke (`abK`), Schaden (`abSchlag`, `abKnall`), Stand in `W.abr` |
| `js/abriss/altbau.js` | Die alten Gebäude (`ALTBAU`). Reihenfolge und Zahl der Teile nie ändern, `W.abr` speichert je Teil ein Bit |
| `js/abriss/neubau.js` | Neubauten als Bauprojekte: Messarten `abriss` und `schutt`, sieben Projekte, alte Brücke befahrbar (`abDeck`) |
| `js/abriss/recycling.js` | Recyclinghof (`REC_P`), sortiert in `W.rec`, Preise `REC_PREIS` |
| `js/abriss/ruinen.js` | Eine Ruine je alter Welt (`ALTBAU` mit `ruine:` Prämie), hinstellen (`rnStell`), Schild, Prämie (`rnTakt`), Stand in `W.ruin` |
| `js/abriss/schutt.js` | Schuttbrocken (`sch`, `W.tr`), Haufenraster `shH`, Behälter (`SBE`, für abgestellte Maschinen `sbKopie()`) |
| `js/abriss/stadtbild.js` | Häuser drumherum (`SB_HAUS`), Lampen, Ortsschild, wird mit jedem Neubau bunter (`stadtBunt()`, `W.bunt`) |

### `js/battle/`

| Datei | Inhalt |
|---|---|
| `js/battle/battle.js` | Bagger-Battle, Regeln (`BAT`, `btStart()`, `btTakt()`, `btFeuer()`, `btFeind()`, `btBoss()`), Tasten (`btTaste()`), Controller (`btPad()`), eigene Karte über Kamera-Ebene 1 (`btKarte()`, alles Battle-Sichtbare mit `btAdd()`). Speichert im Battle nichts, Ausbau in `dreckspatz-battle` (`btStand()`): `BT_MOD`, `BT_WAFFE`, `BT_BAGGER`, `BT_ARENA` nur hinten anhängen, `id` in `BT_ABZ` nie ändern. `imBattle()` (steuerung.js) fragt, ob gekämpft wird, dann ruht die Baustelle in `step()` |
| `js/battle/battlebau.js` | Bagger-Battle, Aussehen: Gegner (`BT_MODELL`), Geschosse und Beute (`BT_DING`), Arenen (`BT_ARENA`), Funken, Publikum. `btGiessen()` verschmilzt feste Teile. Wird vor battle.js geladen |
| `js/battle/battlehud.js` | Bagger-Battle, Anzeige: `#btHud`, Zahlen und Radar auf einer Leinwand, Karten, Menüseite (`btMalen()`), Musik (`btMusik()`) |
| `js/battle/duell.js` | Bagger-Duell im Mehrspieler (`DU`, `NET.duell`), nutzt Arena, Waffen und Anzeige vom Battle. Nachrichten fangen mit `du` an und laufen über `duPost()` |

### `js/netz/`

| Datei | Inhalt |
|---|---|
| `js/netz/flotte.js` | Gleiche Maschinen mehrfach im Mehrspieler: Nummern (`NET.mid`, `p.mid`), wer wo sitzt (`NET.wer`, `netzSitz()`), Kopien mit Fahrer (`flZeig`, `geistPose`), Leihgeräte, Motoren der Mitspieler (`flTon()`) |
| `js/netz/konto.js` | Freiwilliges Konto: Profile, Sicherungsdatei, Umzug per Code, Cloud (`CLOUD`, leer heißt aus, siehe `cloud/`) |
| `js/netz/netz.js` | Mehrspieler (`NET`) über PeerJS |

### `js/menue/`

| Datei | Inhalt |
|---|---|
| `js/menue/aktionsrad.js` | Tastenbelegung F (`nutzTaste`), E (`extraTaste`), Aktionsrad auf Q (`AR_IN`, `AR_OUT`), Tastenleiste, Tastenkappen in Tipps (`kappen`), Bilder je Aktion (`BLATT`, daraus `AR_BILD`) |
| `js/menue/cheats.js` | Sandbox: Cheats, Pinsel, Hinbeamen, Fliegen |
| `js/menue/hauptmenue.js` | Hauptmenü, `ladeModus()`, Reiter im Pausenmenü, Neuigkeiten aus `CHANGELOG.md` (`neuMalen()`, `neuAllesMalen()`) |
| `js/menue/hofvorschau.js` | Kleiner 3D-Hof hinter der Landwirtschaft-Seite im Hauptmenü (`HV`, `malBild()` statt `R.render`), Überblenden, Bild für den Seitenwechsel |
| `js/menue/hud.js` | Anzeige, Ziele, Upgrades, Menüs, Kartenwechsel |
| `js/menue/lernen.js` | Tutorial: Kapitel und Schritte in `LERN`, ein Schritt ist geschafft, wenn `ok(a)` stimmt. Neue Funktion im Spiel heißt: hier einen Schritt ergänzen |
| `js/menue/pass.js` | Baggerpass: 30 Stufen (`PASS`), Punkte, Tagesaufgaben (`dreckspatz-pass`) |

`css/style.css` enthält das ganze Aussehen.

## Regeln

- **Normale Skripte, keine ES-Module.** `index.html` muss per Doppelklick laufen, Module gehen über `file://` nicht.
- Alle Dateien teilen sich einen globalen Bereich. Jeden Namen auf oberster Ebene nur einmal vergeben, Reihenfolge der Skripte nicht ändern.
- Das Spiel hieß früher Dreckspatz. Schlüssel und Repository heißen weiter so, alles Sichtbare im Spiel heißt Drecksloch.
- **Spielstände müssen nach Updates weiter laden.** Die Schlüssel `dreckspatz-s`, `dreckspatz-1`, `dreckspatz-1-sumpf`, `-wueste`, `-schnee`, `-wald`, `-steinbruch`, `-erztal`, `-tagebau`, `-riese` und `-stadt` (Karriere), `dreckspatz-<modus>-s` und `dreckspatz-<modus>-<Karte>` (Sandbox `frei`, Knallhart `hart`), `dreckspatz-modus`, `dreckspatz-grafik`, `dreckspatz-figur`, `dreckspatz-profil`, `dreckspatz-profile` sowie die Feldnamen darin nicht umbenennen. Neue Felder brauchen einen Standardwert. Andere Profile haben dieselben Schlüssel mit `dreckspatz@<id>-`, darum immer über `pKey()`, `sKey()` und `wKey()` gehen. Kommt ein Schlüssel dazu, muss er auch in `KMUSTER` (konto.js).
- Gelände wird als Unterschied zu `genesis()` gespeichert (Format `v:4`). Wer die Formeln in `karte.js`, `erztal.js` oder `welten.js` ändert, verschiebt gespeichertes Gelände. `v:3` gilt nur noch fürs Erztal, andere alte Stände werden ignoriert, Kohle, Upgrades, Fahrzeuge, Ruf und freie Welten bleiben.
- Alle Welten haben dasselbe Raster (`N` 1041, 416 mal 416 m). Wege, Adern, Seen und Brocken in den Weltdaten nicht ändern. Neue Erzsorten in `ERZ` nur hinten anhängen.
- Das Riesenland (Karte 9) ist 614 m groß statt 416. `N` und `Z0` stehen beim Laden fest (`RIESE` in karte.js, gemerkt in `dreckspatz-riese`), darum lädt die Seite beim Wechsel zwischen groß und normal einmal neu (`groesseWechseln`, für Gäste `netzWeltLesen`). Der Bauhof liegt dort mitten auf der Karte: nie `z>YARD` für „außerhalb vom Hof“ nehmen, sondern `hofD(x,z)>0`, und `YV` statt `YARD` als vorderen Rand für alles, was verstreut wird.
- Karte 3 war der Vulkan und bleibt ein leerer Platz (`WELT[3]` ist leer), damit die Nummern stimmen. Reihenfolge der Welten: `REIHE`, die nächste sagt `naechsteWelt()`.
- Eigene Felder der Extras im Weltstand: `W.grab`, `W.mx`, `W.mxM`, `W.oel`, `W.feg`.
- Neue Listen mit einem Eintrag je Welt (`[...][map]`) brauchen elf Einträge, auch für die leere 3. Gesperrt sind Welten nur in Knallhart. Ob eine Welt offen ist, sagt `offen(i)`.
- Aufträge nur hinten anhängen, die `id` nie ändern. Preise stehen in `MODELLE` als alter Preis, den neuen rechnet die Zeile darunter aus.
- Felsen: `felsenNeu()` darf nur vom Urgelände (`h0`) und `hash()` abhängen, `W.felsweg` speichert Nummern.
- Neue Knöpfe im HUD gehören in eine Gruppe in `#mehr` und ins Aktionsrad (`AR_IN` oder `AR_OUT`), keine neuen Einzeltasten. Direkter Maschinenwechsel läuft über `wechsel()`, außerhalb von Sandbox und Mehrspieler nur in die Nachbarmaschine.
- Touch: Halteknöpfe und Joysticks immer über `finger(el,hin,weg)` (steuerung.js), nie über eigene Pointer-Events, Safari verschluckt dort das Loslassen. Halteknöpfe tragen die Klasse `halten`. Bildhöhe ist `bild.h`, nicht `innerHeight`.
- Touch: `isTouch` gilt auch für iPads (die sich als Mac ausgeben), `istTablet` nur für große. Der Bagger hat am Touch immer zwei Joysticks (`touchGriffe()`, Werte in `griffe`), `touchHebel()` heißt: gegraben wird nur mit ihnen. `griffe.hand` heißt: der Arm hängt gerade an den Hebeln, bis wieder einer tippt.
- `x` geht von `-H` bis `H`, `z` von `Z0` bis `Z1`. Nicht verwechseln.
- `h` ist das Höhenfeld zum Graben, `rh()`/`rhAt()` die sichtbare Oberfläche mit Buckeln (`uneb`, nicht gespeichert). Fahrwerke und Deko stehen auf `rhAt()`. `v.y`, `v.pitch`, `v.roll` federn, ruhige Werte sind `v.gy` und `v.hang`.
- `N` und `C` (Rastergröße) nicht ändern, sonst passt gespeichertes Gelände nicht mehr. Reihenfolge von `KIND`, `GOALS` und Upgrades (`UPS`) auch nicht: Gespeichert werden nur Nummern.
- Fahrzeuge vom Händler: `id` nie ändern, sie steht im Spielstand (`S.kauf`, `S.wahl`). Nur Parodie-Marken, keine echten Namen oder Logos.
- Kiesvorkommen (`kies`, `KIESE`) legt `kiesLegen()` in welten.js am Ende von `genesis()`. Sie ändern keine Höhen und werden nicht gespeichert.
- Maschinen mit `g` über 1.35 passen nicht auf `STELLE`, sie parken auf `RIESENPLATZ` vor dem Tor (hud.js). Räder mit anderem Radius tragen `r0`.
- Aussehen der Figur und Lack sind gespeicherte Nummern: Werte in `FWAHL` (figur.js) und `LACKE` (modelle.js) nur hinten anhängen.
- Neue feste Gebäude auch als Kasten in `BAUTEN` eintragen, sonst fährt man durch. Auf dem Bauhof bleiben die Spur vom Laster (z um -27.6) und die Stellplätze `STELLE` (hud.js, auch für `HOME()`) frei. Sie sind breit genug für das größte Fahrzeug vom Händler. `W.platz` 2 heißt: Maschinen dieser Welt stehen schon auf den neuen Plätzen (1: noch die Reihe von vor 2.1), `parken()` räumt beim Laden auf.
- Der Bauhof ist ein Platz (x -25 bis 25, z -31 bis -77) und reicht auf normalen Karten hinter das Raster: `aufPlatz()`, `hinten(x)` und `PLATZ_Z` in karte.js. Gebaut werden die Gebäude in bauhof.js in einer Reihe, `HOFV` stellt und dreht sie, `hofOrt(id,x,z)` rechnet Stellen um. Die Mitte und die Ausfahrt vor `STELLE` bleiben frei, auch für Riesen.
- Schilder mit `schrift()` setzt `schilderRaus()` von allein aufs Blech. Serienschriftzüge gehören in `serienSchild`, sonst bleiben sie bei gekauften Fahrzeugen stehen.
- Farben im Menü immer über die Variablen in `:root` und `:root.dunkel` (style.css), nie fest.
- Aussehen: Alles über dem Spiel nimmt `--glas` (Fläche), `--kante` (feine helle Kante), `--rund` und `--rund-k` (Ecken), runde Touch-Knöpfe `--rg` und `--rb`. Block „Ein Look für alles“ am Ende von style.css. Gewählt ist immer gelb (`--mach`), die wichtigste Taste orange (`--hot`), Fenster haben `.kopf` mit Titel links und „Zurück“ rechts. Kein `backdrop-filter` im Spiel, das bremst am iPad.
- Schrift: `css/schrift/titel.woff2` (Bricolage Grotesque) und `text.woff2` (Onest), nur lateinische Zeichen. Im CSS `var(--titel)` und `var(--text)`, auf Leinwänden `TITEL` und `SCHRIFT` (basis.js). Wer beim Start Schrift auf eine Textur malt, muss sie über `schriftNach(f)` noch einmal malen, sonst steht dort die Ersatzschrift.
- Hauptmenü ohne Scrollen: `zeigSeite()` setzt `data-seite` an `#start`, daran hängen die Maße (`--v` ist ein Hundertstel der Fensterhöhe). Startseite, „Baggern“ und „Landwirtschaft“ müssen auch in 900 mal 520, 568 mal 280 und 320 mal 460 ganz draufpassen. Was auf kleinen Schirmen aus den Karten fliegt, steht in `#wInfo` und `#hInfo`.
- `fuss.auf` heißt: zu Fuß ausgestiegen und auf der Teermaschine.
- Maschinen können größer oder kleiner sein (`v.g`). Feste Maße in der Simulation immer mit `v.g` malnehmen.
- `wl` ist nur der Wasserstand beim Start. Wie hoch das Wasser gerade steht, sagen `wd[k]` und `wlAt(x,z)` (-99 heißt trocken). Wer `h` ändert, muss `wake(k)` rufen, sonst schläft das Wasser weiter.
- Auf dem Schneepass (Karte 4) ist Sand (`sa`) Schnee.
- Kies malt der Boden-Shader aus der Textur `SPLITT` (szene.js), gesteuert über `gw` im vierwertigen Attribut `belag` (Teer, Kies, fest, lockere Erde). `paint()` färbt darunter nur Erde. Fliegender Kies ist `schwall`, Erde `clumps` (partikel.js), Hangwinkel stehen in `settle()`.
- Reihenfolge und Anzahl der Bäume im Tiefen Wald nicht ändern: `W.weg` speichert Nummern.
- `InstancedMesh` und normale Meshes nie mit demselben Material zeichnen, sonst sucht three in jedem Bild den Shader neu. Für Dunkles gibt es dafür `M.dkI`. Dünne Stäbe immer über `stab()`, das spart bei wenig Dicke von allein Dreiecke (`stabForm`).
- Verschmolzene Stücke haben eine Dreiecksliste (`geometry.index`). `o.grob.n` zählt Einträge darin, `o.grob.v` Eckpunkte, `geometry.teile` immer Eckpunkte. Wer solche Stücke weiterverarbeitet, nimmt die Liste mit und ruft nicht `toNonIndexed()` auf.
- Neue bewegliche Teile an Maschinen in `BEWEGT` eintragen, sonst werden sie mit dem Rest verschmolzen. Teile erst nach `entbuendeln()` umbauen.
- Mehrspieler: Der Gastgeber hat recht. Wer eine Maschine fährt, rechnet sie (`netzMein(v)`). Wirkt etwas auf eine fremde Maschine, muss es als Nachricht raus. Gäste speichern nie. Ändert sich ein Nachrichtenformat, `NV` hochzählen. Neue Nachrichten von Gästen auch in `netzVonGast()` eintragen, sonst kommen sie nicht an.
- Mehrspieler: Über die Leitung gehen Maschinennummern (`flMid(o)`, `flObj(nr)`), nie der Platz in `V`: In `V[i]` kann bei jedem eine andere Maschine derselben Art stehen. Ob man eine Maschine oder Kopie selbst rechnet, sagt `flMein(o)`. Plätze gibt es `NPLATZ`, nichts fest auf fünf Leute bauen.
- Speicher ist am Handy knapp (iOS wirft große Seiten raus und lädt sie neu). Keine neuen Felder mit `NN` Einträgen ohne Not. Den sichtbaren Boden gibt es nur in den Kacheln (`boden`): `paint()` legt Farbe in `tmp` und Belag in `wgT`, `bodenFeld()` packt beides, `bodenWert(k)` liest zurück. `rw`, `gw`, `cw`, `cb`, `ww`, `tw`, `wn`, `grain` und `trock` gehen von 0 bis 255, beim Lesen mal `B8`, `kl` mal `KL8`. Die Felder vom Mehrspieler (`NH`, `NL`, `NM`, `NW`, `muss`) legt erst `netzRef()` an. Auf dem Hof zeigen `mu`, `sa`, `mb` und `grT` alle auf `loose` (immer 0), dort nie hineinschreiben.
- Ferne: `bodenStufen()` wählt je Kachel eine Stufe, `bodenListe()` liefert die Dreiecke dazu (Rand nach dem Nachbarn, sonst reißen Lücken auf). Ganz ferne Kacheln zeichnet `bodenFern()` aus `FB`, darum Farbe und Höhe nur über `bodenFeld()` schreiben. `t.nah` heißt in Sicht, `t.m.visible` ist auch bei fernen Kacheln aus. Wasser hat dieselben Kacheln und Listen. `buendeln()` legt große Teile nach vorn (`o.grob`), aus der Ferne wird nur dieser Anfang gezeichnet.
- `noise()` und `hash()` müssen bitgenau dieselben Zahlen liefern, daran hängt gespeichertes Gelände (`hashG` ist nur ein Merkzettel). `shaderVor()` gibt beim Start alle sichtbaren Shader auf einmal in Auftrag und muss direkt vor dem ersten Bild stehen.
- Hinter Fenstern aus `RUHF` (js/kern/start.js) zeichnet `bildRuht()` (grafik.js) die Welt nur ab und zu. Ein neues Fenster, hinter dem sich etwas bewegen soll, gehört nicht in diese Liste.
- Zahlenfelder (`wl`, `h` …) immer mit `[k]` lesen. `wl>-50` wirft keinen Fehler, macht aber aus einer Million Zahlen einen Text.
- `scene.matrixAutoUpdate` ist aus: Wer ein Teil mit `matrixAutoUpdate=false` direkt in der Szene verschiebt, muss `updateMatrix()` rufen oder `matrixWorldNeedsUpdate` setzen. Das große Bild zeichnet `malen3d()`, das lässt winzige Teile weg (`KLEIN`).
- Auflösung: `bildDichte()` und `drosseln()` in grafik.js gelten für Baustelle und Hof. Sparstufen 0 bis 3 (`sparSt`, gemerkt in `G.spar`) senken Dichte, Schatten, Gras und Bäume. Am iPad bremsen die Bildpunkte: Texturen im Boden-Shader nur lesen, wo Belag liegt (`vBel`), und nichts im Bildpunkt rechnen, was auch im Eckpunkt geht. Kein `discard` in Materialien für Touch (`baumSchr` in szene.js macht es im Eckpunkt), sonst rechnet der Apple-Chip auch alles Verdeckte.
- `farming.html` hat eine eigene `karte.js`: Was nur in `js/welt/karte.js` steht (`PLATZ_X`), in `js/grafik/szene.js` und Co. immer mit `typeof` prüfen, sonst startet der Hof nicht.
- `scrollTo` und `focus()`: Als App ist die Seite höher als das Fenster (`--luft`), darum `focus({preventScroll:true})`, sonst klafft unten ein Balken (`hochRollen()` in basis.js). `RIESE` (karte.js) richtet sich beim Laden nach Ziel und Spielstand, `body.wechsel` hält den Ladebildschirm über das Neuladen.
- Aufrufe von `rnd()` beim Start nicht umsortieren, sonst sieht die Umgebung anders aus.
- Aussehen für alle Materialien steckt in den geänderten `THREE.ShaderChunk` oben in szene.js (Dunst zur Sonne, Farben am Schluss). Weiche Schatten unter Maschinen: `konListe` liefert Kästen, `konTakt()` gibt die acht nächsten an den Boden-Shader.
- Handy-Bedienung klein halten: Maße und Farben stehen als `.touch.touch.play:not(.tablet)` am Ende von style.css (`--j`, `--a`, `--k`, `--dg`, `--dr`). Das Geräusch der Erde (`tn.kG`) nie lauter als die Hydraulik.
- `buendeln()` (szene.js, auch für den Hof) verschmilzt feste Teile über Materialgrenzen: Farbe, Rauheit und Metall stehen je Eckpunkt, Schatten wirft ein eigenes Stück (`geometry.nurSch`). Farbänderungen trägt `fusTakt()` nach. Materialien, die später leuchten oder durchsichtig werden, brauchen `userData.eigen=true`.
- Geht ein Licht an oder aus, baut three alle Shader neu. Neue Lichter darum nie im Spiel zuschalten, ohne sie in `vorwaermen()` (grafik.js) vorzubereiten.
- Hauptmenü am Handy: Seltenes liegt hinter „Mehr“ (`menuMehr()`, Klasse `menuMehr` an `#start`, reine CSS-Sache am Ende von style.css). Neue Knöpfe auf der Startseite dort einsortieren.
- Speichern mitten im Spiel nur mit `saveBald()` oder `saveSanft()` (in Häppchen), `save()` steht 100 bis 300 ms und gehört an Stellen, wo das Spiel sowieso anhält.
- Touch-Knöpfe neben dem Joystick: Symbol in `TSYM` (aktionsrad.js) eintragen, dann liegt der Knopf im Bogen. Ohne Symbol erscheint er mit Text darüber.
- Texte im Spiel auf Deutsch, kurz und locker.
- Spielbare Änderungen kommen in `CHANGELOG.md`, neue Bedienung auch in `GUIDE.md`.
- Aus `CHANGELOG.md` baut das Hauptmenü die Neuigkeiten, eine zweite Liste gibt es nicht. Neueste Version oben als `## 1.2.3 Name (Datum)`, Punkte mit `- `. Fett am Anfang eines Punkts (`**Stichwort:**`) wird zum Highlight im Menü, ab zwei davon zählen nur die fetten. Bei kleinen Updates (2.5.1) zeigt die Box einen Punkt davon und drei der letzten großen Version. Gelesen werden dafür nur die ersten 16 KB. `dreckspatz-neu` merkt die zuletzt gesehene Version, `dreckspatz-battle` den Ausbau im Bagger-Battle, `dreckspatz-kontotipp` bis wann der Konto-Tipp weggeklickt ist, `dreckspatz-gc` die zuletzt gelesene Nachricht im Chat für alle (`GC` in konto.js, Server in `cloud/chat.sql`, schreiben nur mit Cloud-Konto, `.github/workflows/cloud-wach.yml` hält die Cloud wach. Ideen-Box: `cloud/ideen.sql`, wöchentlich abgeholt von `ideen-woche.yml` (Secret `SUPABASE_SERVICE_KEY`). Offline-Sperre für Online-Knöpfe: `OFFLINE_ZU` in basis.js).

## Stand von 1.0 „Die eigene Baufirma“ (Branch `v1`)

Veröffentlicht.

1. Staudamm: fertig (0.10)
2. Firma mit Name, Logo, Farbe: fertig (0.11)
3. Mitarbeiter: fertig (0.12)
4. Bauhof zum Ausbauen: fertig (0.13)
5. Projekte in den anderen Welten: fertig (0.14)
6. Finale und Abspann: fertig (1.0)

Regeln dazu:

- Bauprojekte: Kürzel (`id`), Orte und Reihenfolge der Schritte in `PROJ` nie ändern, `W.proj` speichert sie. Teile eines Bauwerks immer über `r.teil()`, feste Wände in `waende`, runde in `runde`.
- Nach den Schritten kommen die Fuhren: `FUHREN[id]` nennt Material, Name und wie viele `r.teil()` dazugehören. Die Summe muss zur Zahl der Teile in `bau()` passen, Reihenfolge nie ändern (`W.proj[id].l` zählt). Fehlt `l`, ist es eine alte Baustelle und baut allein fertig. `bau()` läuft für das Zerlegen mehrfach, darf also nichts außerhalb von `g` anlegen.
- `W.fuhre` liegt auf einem Kipper: Solange nimmt der keine Erde, keinen Schotter und kein Holz an. Welcher es ist, sagen `fuTraeger()` und `fuAuf(o)` (`W.fuhre.p` ist die Nummer der Kopie in `PARK`, fehlt es, ist es der in `V`). Nie nur `W.fuhre` fragen.
- `S.firma` ist `null` oder `{name, logo, farbe, lack}`. Logos in `FI_LOGO` nur hinten anhängen. `BH.gelb` trägt die Firmenfarbe, was immer gelb bleiben soll, nimmt `M.y`. Nach jeder Änderung `firmaAn()` rufen.
- Solange `TM.an` gilt, kommen Gas, Lenken, Kippen und Schild aus `TM` statt von Tasten. Neue Eingaben in Kipper, Walze oder Raupe müssen das beachten. Vor dem Silo (x 30, z bis -10) muss frei bleiben.
- `S.hof` nennt die gebauten Gebäude. Gebaut wird weiter in bauhof.js, `HOFT` sortiert danach der Lage nach in Gruppen. Neues zu einem Gebäude gehört in seinen Kasten oder direkt in `HOFT[id].g`, Wände bekommen `hof:id`. Nach jeder Änderung `hofZeigen()`.
- Abriss: Alte Häuser sind keine `BAUTEN`, gegen sie stößt `abWaende()`. Im Mehrspieler rechnet nur der Gastgeber, bei Gästen darf nichts `abBrich()` oder `schNeu()` rufen. `SCHN` ist bei allen gleich, gespart wird über `SCHGR`. Neue Behälter für Schutt in `SBE` eintragen, die `id` steht im Spielstand.
- Freie Bauplätze: `BPL` steht in stadt.js, `id` und Lage nie ändern. `W.haus[Platz]` ist `{h:[Haus,Wand,Dach,Garten], n:[…] solange gebaut wird, s:1 selber gebaut}`. Die Häuser liegen mit in `abL`, ihre Nummer ist `o.nr` (ab 100), nie der Platz in `abL`. Solange `o.bau` gilt, geht nichts kaputt. Material `ziegel` und die letzte Fuhre baut man mit der Kelle, alles andere mit dem Baukran. `fuhren` je Haus und `ph` der Teile müssen zusammenpassen.
- Fahrbahnen in der Luft: `deck` im Projekt füllt `dk[k]`. `hAt()` und `rhAt()` liefern dort die Brücke, `h[k]` den Boden darunter. Mit Wänden (`waende`) absperren, sonst springt von unten jemand hoch.
- `grT[k]` ist der Boden, unter den keiner gräbt. Beton aus Projekten setzt `fix` und `grT` nach jedem Laden neu (`pjFest`).
- Stationen im Gelände legt `hubNeu({..., frei:1, an:true})` an.

## Stand von 1.1 „Tagebau“ (Branch `v1.1`)

Veröffentlicht. LW Ventures arbeitet an Texturen der Gebäude und an den Bäumen: nicht anfassen, vorher `origin/main` holen.

- Sondermaschinen stehen nicht in `V`, sondern in `SM`. Wer drin sitzt, ist zu Fuß (`fuss.auf`), `smIch` sagt in welcher. Gibt es nur beim Gastgeber, außer den vier Abrissmaschinen (`ANM`): Die fahren auch Gäste. `m.fahrer` ist ein anderer Fahrer, `smMein(m)` sagt, wer rechnet. Eingaben in `takt()` nur über `smEin()`, nie direkt aus `K` oder `ptr`: Beim Gast läuft `takt()` fürs Bild, beim Gastgeber mit denselben Eingaben für alles, was zählt. Schaden vom Werkzeug über `amSchlag()`.
- In `V` gibt es je Art genau eine Maschine. Weitere sind Kopien in `PARK` (`S.park`, `S.mehr`, `W.pk`), Einsteigen tauscht sie, im Mehrspieler bei jedem für sich. Nie direkt auf `V` anhängen.
- `id` in `SRM` nie ändern (`S.kauf`, `S.srad`).
- Jedes Fahrzeug gibt es beim Händler. Sondermaschinen stehen in `SPEZ` (Kürzel nie ändern, nur hinten anhängen, auch in `SP_IDS`), wem sie gehören sagt `S.abm` (Tankwagen `S.tkw`), was in dieser Welt weggeräumt ist `W.hal`. `S.abk` 1 heißt: Stand kennt die Preise seit 2.4. Ob etwas dasteht, sagen `m.da`, `teDa()`, `brDa()` (`W.brPos` darf `null` sein). Kaufen und Räumen immer über `abhKlick()`, dann geht es auch für Gäste.
- Reinspringen gibt es nur in der Sandbox allein (`direkt()`), sonst `taxi()`: setzt neben die Maschine, nie hinein. Nichts darf den Spieler sonst versetzen.
- Standbilder: Wer Teile einer Maschine umbaut, kopiert oder umfärbt, ruft vorher `standWeg(root)`. Das Original ist solange über `layers.mask=0` unsichtbar, `visible` bleibt, wie es ist.
- Ruinen: Orte und Teile nie ändern (wie `ALTBAU`). `W.ruin`: 1 weg und bezahlt, 2 steht, 3 nie hingestellt. Felsen knacken läuft über `felsHau()` (sprengen.js), `amSchlag()` fragt sie zuerst.

## Farming DLC (seit Version 1.3, jetzt Beta 0.4)

Eigene Seite `farming.html`, Code in `farming/`, erreichbar über die Kachel „Landwirtschaft“ im Hauptmenü. Mit dem Hauptspiel teilt es nur die Kasse und das Konto.

Ordner: `kern/` (Karte, Spielstand, Fahren, Mehrspieler, Start), `bauten/` (alles, was fest steht), `maschinen/`, `hof/` (Feld, Tiere, Forst, Wetter, Helfer), `menue/` (Anzeige, Menü, Aufträge, Geld).

| Datei | Inhalt |
|---|---|
| `farming/kern/karte.js` | Raster (`N` 1217, `C` 0.6), Kartendaten in `KARTEN`, `FELDER`, Gelände. Ersetzt `js/welt/karte.js` |
| `farming/kern/stand.js` | Spielstand `FS` unter `dreckspatz-hof` (`HOFKEY`), `save()`. Ersetzt `js/kern/spielstand.js` |
| `farming/kern/bau.js` | Bauhelfer für Modelle: `klotz`, `box`, `ext`, `stab`, `bew`, `toast` |
| `farming/bauten/bauten.js`, `hausbau.js`, `dinge.js` | Baukasten für alles, was fest steht (`Bauer`, Oberflächen `OB`): ein Ort ist ein Mesh mit einem Material und drei Stufen für die Ferne. Häuser und Hallen, dazu Kleinkram |
| `farming/bauten/orte.js`, `dorfbau.js`, `landschaft.js` | Hof und Ställe, Dorf und Läden, dazu Schilder, Masten, Hecken und Brücken (aus den Kartendaten berechnet, nichts gespeichert) |
| `farming/bauten/leben.js` | Verkehr, Leute, Hofhund, Vögel. Nur Kulisse, bei jedem Spieler eigene. Abschaltbar mit `G.verkehr` |
| `farming/hof/feld.js` | Feldzellen (`fz` Zustand, `ff` Frucht, `fw` Wuchs, `fd` Dünger, `lm`/`lt` Liegendes), Wachstum, Halme auf der Grafikkarte |
| `farming/maschinen/maschinen.js`, `geraete.js` | Werte und Modelle (`FAHRZEUGE`, `GERAETE`), `fahrzeugNeu()`, `geraetNeu()` |
| `farming/maschinen/neue.js` | Maschinen aus 1.3, Muster für neue: hängt an `FAHRZEUGE`, `GERAETE`, `BAUF` und `BAUG` an |
| `farming/maschinen/neue2.js`, `technik.js` | Maschinen aus 2.5 und was sie tun: Lader (`v.lader`), Roder, Mist, Mischfutter, Überladen, Fahrsilos (`FS.silo`), Reparieren (`v.schaden`), Waschen. `technikInfo()` sagt, was R gerade macht |
| `farming/hof/forst.js` | Forst (`FBAUM`, `FS.forst`), Motorsäge, Vollernter. Stämme sind Ballen mit der Art `stamm` |
| `farming/kern/fahren.js` | Eingaben, Fahrphysik, Federung, Anhänger, Zusammenstöße, Figur, Kamera |
| `farming/bauten/hofbau.js` | Gebäude, Stationen `STAT`, Bäume, Güterzug |
| `farming/hof/arbeit.js` | Feldarbeit, Abladen, Befüllen, Tanken, Preise, Ballen |
| `farming/hof/tiere.js`, `helfer.js` | Ställe (`TIERE`), Helfer mit Wegplanung (`dubins`) |
| `farming/hof/tiermodelle.js`, `reiten.js` | Tiermodelle mit einfacher Fassung für die Ferne, Pferde und Reiten (`fuss.reit`, `RITT`) |
| `farming/menue/betrieb.js` | Lohnarbeit bei den Nachbarn (`FS.lohn`, `f.lohn`, `LARB`), Leihmaschinen, Mieten (`FS.miete`), Kredit (`FS.kredit`), Abrechnung viermal am Tag |
| `farming/bauten/ausbau.js` | Hof ausbauen (`AUSBAU`, `FS.bau`, `bauDa()`), Plätze dafür hält `ausOrt()` frei |
| `farming/menue/anzeige.js`, `menue.js` | Anzeige, Karte, Ziele, Tasten, Menü, Landhandel |
| `farming/hof/wetter.js` | Wetter (`HWETTER`, `hwArt()`): steht mit Tag und Uhrzeit fest, ändert Wuchs und Ernte. Bild aus `js/grafik/regen.js` |
| `farming/menue/dorf.js` | Aufträge vom Dorf (`FS.dorf`, `FS.lief`), verwaltet der Gastgeber in `dorfTakt()` |
| `farming/kern/netz.js` | Mehrspieler, erweitert das `NET` aus stand.js |
| `farming/kern/konto.js` | Cloud-Sicherung vom Hof aus, `KMUSTER` und `CLOUD` wie in `js/netz/konto.js` |
| `farming/kern/start.js` | Aufbau, Hauptschleife, `window.hof` zum Testen |

- Die Seite lädt `basis`, `erde`, `grafik`, `kacheln`, `baeume`, `szene`, `ton` und `figur` aus `js/` unverändert mit. Wer dort etwas ändert, muss auch `farming.html` starten. Namen auf oberster Ebene dürfen sich mit diesen Dateien nicht doppeln.
- Gespeichert werden Nummern und Kürzel: `id` in `FAHRZEUGE` und `GERAETE`, Reihenfolge von `FELDER`, `FRUCHT`, `ZIELE` und die Werte `Z_*` nie ändern, Neues hinten anhängen. Neue Felder in `FS` brauchen einen Wert in `FSTART`.
- Modi auf dem Hof: `HOFMODI` und `modus` (stand.js), gemerkt in `dreckspatz-hofmodus`, Stände in `dreckspatz-hof` (Karriere), `-hof-frei` und `-hof-hart`. Wechseln lädt die Seite neu. Gemeinsame Kasse gilt nur in der Karriere. Preise je Modus setzt `preiseSetzen()` (Grundpreis `p0`), Geld immer über `geld()`, anzeigen mit `kohle()`. Gäste übernehmen den Modus vom Gastgeber.
- Hauptmenüs: Auswählen lädt nie etwas, erst „Los“ (`wahlM`, `wahlW`, `wahlH`). Die Hofseite in `index.html` zeigt nur das Bild `farming/hof.jpg`. Hinüber geht es mit `#wahl` (Moduswahl) und `#sicherung` (Konto), `dreckspatz-zuletzt` (`bau` oder `hof`) sagt, wohin „Weiterspielen“ führt.
- Was E, R, Q, G, H und F gerade tun, steht nur in `aktionen()` (anzeige.js). Daraus entstehen Tastenleiste und Knöpfe.
- Die Form der Karte bleibt, wie sie ist: Straßen, Felder, Fluss und Orte in `KARTEN` nicht verschieben, nur füllen.
- `fu` je Zelle: Bits 0 und 1 Unkraut (0 bis 3), Bit 2 Reifenspur (nur Bild, wird nicht gespeichert). Ändert sich das Zellenformat, auch `feldPack`, `feldLies`, `zellenPack` und `zellenLies` anpassen.
- Der Acker im Boden-Shader liest alle Rauschmuster aus `FRAU` (feld.js). Keine weiteren `texture2D` dazu, das kostet am iPad sofort. Pflanzen in der Ferne stehen am Touchgerät nur in jeder zweiten Zelle.
- Der Landhandel hat denselben Aufbau wie das Händlerfenster in `index.html` (`#lRaum`, `#lTitel`, `#lText`). Wer dort etwas ändert, ändert `farming.html` und `app/farming.html` mit.
- Nach jeder Änderung an einer Feldzelle `merk(k)` rufen, sonst sieht man sie nicht.
- Gemeinsame Kasse: Das Geld liegt in `cash` in `dreckspatz-s`. `FS.geld` ist eine Kopie, `kasseSchreiben()` und im Hauptspiel `kasseNeu` verrechnen nur Unterschiede. Nie absolut überschreiben. `nurHof:1` heißt: noch nie gebaggert.
- `KMUSTER` und `CLOUD` stehen in `js/netz/konto.js` und `farming/kern/konto.js`, immer beide ändern.
- Mehrspieler: `meins(v)` sagt, wer eine Maschine rechnet (Fahrer, sonst Gastgeber, Helfer immer Gastgeber). Kaufen, Verkaufen, Versetzen und Helfer laufen bei Gästen über `netzTu()`, Ballen über `balDazu()`/`balWeg()`, Geld, Lager und Tiere gleicht `flach()` von allein ab. Neue Felder in `FS`, die alle teilen, dort und in `pfadOk()` eintragen. Ändert sich eine Nachricht, `HV` hochzählen.
- Touch im Fahrzeug: Gas, Bremse und Lenkung stehen in `ped`, `G.stick` schaltet auf den alten Stick.
- `js/kern/ton.js` liest `wetter` und `WETTER`. Beide gibt es auf dem Hof auch (stand.js, wetter.js). Wer an `js/kern/ton.js`, `js/grafik/szene.js` oder `js/grafik/grafik.js` etwas ändert: danach einmal den Hof mit Ton starten, sonst fällt ein fehlender Name nicht auf (so passiert in 1.6).
- Felder sind fest (`fix`), gegraben wird im DLC nicht. Wege geben unter Reifen nach, aber nur begrenzt.

## Ideen für später

- Anzeige im Spiel klein halten: Händler, Werkstatt und Ton im Pausenmenü, seltene Knöpfe hinter `bMehr`, Tipps verschwinden von allein (`hinweis()`).
- Farming DLC ausbauen: weitere Karten, eigene Hofnamen.

## Testen

Vor jedem Hochladen, alle brauchen nur Node und Playwright:

| Befehl | Prüft |
|---|---|
| `node tests/start.cjs` | Alle Welten und der Hof starten ohne Fehler in der Konsole (einzelne: `node tests/start.cjs 0,9,hof`) |
| `node tests/spielstand.cjs` | Das Urgelände aller Welten ist unverändert, Stände aus 2.5 laden gleich (`tests/alt.json`, nie an neue Ergebnisse anpassen) |
| `node tests/mehrspieler.cjs` | Gast kommt rein, beide graben, der Boden ist bei beiden gleich |
| `node tests/flotte.cjs` | Gleiche Fahrzeuge: Baumaterial beim Tausch, Winde, Motorton der Mitspieler (einzeln: `allein`, `zwei`) |
| `node tests/mitarbeiter.cjs` | Kipper-, Walzen- und Raupenfahrer schaffen ihre Arbeit (die Einfahrt vom Silo ist frei) |
| `node tests/wege.cjs` | Nichts steht im Weg: Stellplätze, Schaufelräder im Maschinenpark, Fundstücke (Welten wählbar: `0,6,10`) |
| `node tests/offline.cjs` | Die App speichert alles und startet ohne Netz, Baustelle und Hof |

Von Hand: `index.html` doppelklicken, alle Welten starten (in der Sandbox sind sie offen), jede Maschine kurz fahren, neu laden und prüfen, ob der Spielstand noch da ist. Die Konsole muss ohne Fehler bleiben.

Die installierbare App liegt unter `app/`. Ihre HTML-Gerüste laden `js/`, `css/` und `farming/` gemeinsam mit der Website; Änderungen an diesen Dateien gelten automatisch auch in der App. Änderungen an den HTML-Gerüsten oder neue für den Start nötige Dateien müssen zusätzlich in `app/index.html`, `app/farming.html` und der `CORE`-Liste in `app/service-worker.js` nachgezogen werden. Der Fortschrittsbalken muss bis 100 % laufen, bevor der Offline-Start geprüft wird. Die Seite sucht den Fortschritt im neuesten Speicher `drecksloch-app-v…`, darum reicht es, `CACHE` im Service Worker hochzuzählen.

`KI-ANLEITUNG.md` ist für andere KIs und sagt, welche Datei für welchen Wunsch gebraucht wird, `AGENTS.md` verweist hierher. Kommt eine Datei dazu, dort mit eintragen.

Das Wiki wird im Ordner `wiki/` gepflegt, nie direkt auf GitHub: `.github/workflows/wiki.yml` kopiert ihn bei jeder Änderung auf `main` ins Wiki und überschreibt gleichnamige Seiten.

GitHub Pages veröffentlicht das Spiel unter https://tym0o.github.io/Drecksloch/.
