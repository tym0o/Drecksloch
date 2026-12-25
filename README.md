# Drecksloch

Ein 3D-Baggerspiel im Browser: Gelände umgraben, Laster beladen, Straßen durch den Sumpf bauen, ganze Berge wegbaggern und mit dem Crossbike drüberballern. Gründe deine eigene Baufirma, stell Leute ein und bau Großprojekte wie den Staudamm. Zehn große Welten, darunter das Riesenland und eine Stadt zum Abreißen, eine Sandbox, Mehrspieler mit bis zu vier Freunden, ein Bagger-Battle mit Raketen und ein Hof zum Ackern.

![Schaufelradbagger im Tagebau](screenshots/09-schaufelradbagger-im-tagebau.jpg)

## Neu

- **2.0 Riesenland:** Riesige neue Karte mit Bergen, Strom, Urwald, Dünen und Meer, sechs Außenposten, sechs Spezialfahrzeuge, Tuning-Werkstatt und Baggerpass mit 30 Stufen
- **1.9 Fahrschule:** Tutorial mit sechs kurzen Kapiteln, jederzeit im Menü unter Hilfe
- **1.8 Bauernregeln:** Auf dem Hof gibt es jetzt Wetter mit Folgen für die Ernte und Aufträge vom Dorf mit Frist
- **1.7 Auftragsflut:** 38 neue Aufträge, Schwarzes Brett und jeden Tag ein Auftrag mit doppeltem Lohn
- **1.6 Dickes Wetter:** Schauer, Gewitter, Nebel und Staubstürme auf allen Karten
- **1.5 Fotomodus:** freie Kamera, Filter und Tageszeit, Bild speichern oder teilen (Taste O)
- **1.4 Frischluft:** drehende Lüfter an den Maschinen
- **1.3.6 bis 1.3.14:** Maschinenpark für Kran, Tankwagen und Co., aufgeräumtes Aktionsmenü am Handy, Pinsel, Presslufthammer und Motorsäge zu Fuß, echte Steine im Löffel, Graben nach Tiefe, schlauere Mitarbeiter, schaukelnde Fahrzeuge, tieferer Hydraulik-Sound, volle Ränge in der Arena
- **1.3.3 bis 1.3.5:** Bagger-Duell im Mehrspieler, bis zu zehn Leute und gleiche Maschinen mehrfach, lebendiger Hof im Hauptmenü, Schneepflug lässt Straßen liegen, Baggerarme repariert
- **1.3.2 „Was ist neu?“:** Bagger-Battle (Beta) mit eigener Arena, Raketen, Gegnerwellen und Ausbau, Chat für alle im Hauptmenü, Ideen-Box, Emotes und Eskalation im Mehrspieler, Konto sichert von allein, Erste Schritte für Neue, aufgeräumtes Hauptmenü, Offline-Hinweis in der App
- **1.3.1:** neues Hauptmenü, in dem du direkt zwischen Baggern und Landwirtschaft wählst, drei Modi auf dem Hof, getrennte Pedale und Lenkung am Handy und iPad
- **1.3 „Zusammen ackern“:** Mehrspieler auf dem Hof mit bis zu fünf Leuten, eine Kasse für Baustelle und Hof, 29 neue Maschinen
- **1.1 „Tagebau“:** neue Welt, Schaufelradbagger, Mobilkran und mehrere Maschinen von jeder Art

## Spielen

**[Jetzt im Browser spielen](https://tym0o.github.io/Drecksloch/)**

**[Drecksloch als App öffnen](https://tym0o.github.io/Drecksloch/app/)**

Auf **Windows** installierst du die App im Menü von Chrome oder Edge. Auf **iPhone und iPad** öffnest du den Link in Safari, tippst auf „Teilen“ und wählst „Zum Home-Bildschirm“. Beim ersten Online-Aufruf zeigt ein Balken den Download-Fortschritt der Offline-Dateien von 0 bis 100 Prozent. Bei 100 Prozent sind App, Spielcode und 3D-Bibliothek gespeichert. Mehrspieler, Chat, Ideen-Box und Cloud brauchen weiterhin Internet, offline sind sie ausgegraut. Für ein neues App-Symbol entferne das alte Home-Bildschirm-Symbol und füge die App erneut hinzu.

Oder auf GitHub über „Code“ → „Download ZIP“ alles herunterladen, entpacken und `index.html` doppelklicken. Alles andere aus der ZIP muss daneben liegen bleiben. Internet brauchst du dann nicht mehr, die 3D-Bibliothek (three.js 0.158) und die Schrift sind dabei. Nur für Mehrspieler, Chat und Cloud musst du online sein. Der Mehrspieler nutzt PeerJS, das die Spieler über einen öffentlichen Server zusammenbringt.

Der Spielstand liegt im Browser, getrennt nach Ort: Die Version hier und die auf claude.ai haben jeweils ihren eigenen. Unter „Konto und Sicherung“ nimmst du ihn mit.

## Steuerung

| Taste | Was passiert |
|---|---|
| W A S D | Fahren und laufen |
| Maus halten, Leertaste | Arbeiten |
| F | Ein- und aussteigen, Gebäude öffnen |
| E | Das Besondere der Maschine |
| Q halten | Aktionsrad mit allem anderen |
| C / M / Esc | Kabinensicht / Karte / Menü |

Am Handy (quer halten) und iPad gibt es Joysticks und Knöpfe, beim Bagger zwei Hebel, auf dem Hof Pedale und Lenkung. Alles andere steckt hinter den drei Punkten. Controller gehen auch.

Wie alles geht, steht im [Guide](GUIDE.md) und im [Wiki](https://github.com/tym0o/Drecksloch/wiki). Was sich geändert hat, steht im [Changelog](CHANGELOG.md).

## Was drin ist

- **Zehn Welten:** Wiese, Sumpftal, Treibsandwüste, Schneepass, Tiefer Wald, Steinbruch, Erztal, Tagebau und Grauhausen mit je 416 mal 416 m, dazu das größere Riesenland. Alle sind von Anfang an offen, nur in Knallhart schaltest du sie frei
- **Jede Welt hat ihr Ding:** Crossstrecke, Unwetter, Ölquellen und Sandstürme, Lawine, Sägewerk, Sprengungen in Reihe, Förderband
- **Eigene Baufirma** mit Name, Logo und Farbe, Mitarbeitern und einem Bauhof zum Ausbauen
- **Großprojekte:** Material hinfahren und zusehen, wie das Bauwerk Stück für Stück wächst, bis zur eigenen Firmenzentrale
- **Schaufelradbagger** in vier Größen. Er frisst den Berg wirklich weg, und die Wand bricht nach
- **Mobilkran** zum Selberfahren
- **Fuhrpark:** über 30 Fahrzeuge beim Händler von garantiert erfundenen Marken, von jeder Art auch mehrere
- **Ausgrabungen:** vom T-Rex bis zum Ufo
- **Erz:** dreizehn Sorten von Ton bis Smaragd, je wertvoller, desto schwerer zu erreichen
- **Großaufträge:** Seen leeren, Dämme aufschütten, Straßen über den ganzen Pass
- **Konto, wenn du willst:** Profile, Sicherungsdatei, Umzug auf ein anderes Gerät und Cloud-Sicherung, die von allein speichert, auch beim Verlassen
- **Bauhof** mit Werkstatt, Händler, Umkleide, Waschplatz und Currywurstbude
- **Deine Figur** zum Anziehen, vom Helm bis zum Wikinger
- **Sieben Maschinen:** Bagger, Raupe, Crossbike, Kipper, Walze, Holzfäller und Radlader, dazu die Teermaschine. Schwer, durstig und mit eigenem Cockpit
- **Drei Modi:** Karriere, Sandbox mit Cheats und Geländepinsel, Knallhart
- **Mehrspieler** mit Code oder Link, samt Chat, Emotes und Eskalation: eine gemeinsame Runde, deren Ziele sich jede Stufe verdoppeln. Auch zu Fuß sieht man sich
- **Sprit und Tanke**, Motor, Handbremse, Licht, Aussteigen, Tag und Nacht
- **Boden, der sich merkt, was du tust:** Er rutscht, verdichtet sich, und Gras wächst nur langsam nach
- **Steine und Brecher:** Brocken aufheben, zerkleinern, Kies verbauen
- **Grafikeinstellungen** von Niedrig bis Hoch, läuft auch am Handy und auf dem iPad
- **Bagger-Battle (Beta):** eigener Modus in einer Schrottplatz-Arena. Schrottbagger mit Namen wie Rostige Rita kommen in Wellen, jede fünfte bringt einen von vier Bossen. Sechs Waffen, drei Arenen, Karten nach jeder Welle, Turbo, Schrottregen und Ausbau mit Schrauben
- **Chat für alle** direkt im Hauptmenü, schreiben mit Konto
- **Ideen-Box:** Wünsche und Ideen landen direkt bei uns

## Farming DLC (Beta 0.4)

![Der Hof im Rotbachtal](screenshots/15-farming-hof.jpg)

Im Hauptmenü auf „Landwirtschaft“. Ein eigener Hof auf einer eigenen großen Karte:

- **Ackern:** zehn Früchte von Weizen bis Zuckerrüben, pflügen, säen, düngen, dreschen, roden, Heu und Silage machen, Ballen pressen
- **Viecher:** Kühe, Schafe, Schweine, Hühner und ein Ponyhof mit Pferden zum Reiten
- **Forst:** Bäume fällen, Stämme fahren, Sägewerk
- **Hof:** ausbauen, den Nachbarn helfen, Maschinen mieten, reparieren und waschen
- **Maschinen:** 25 Fahrzeuge und 60 Geräte von garantiert erfundenen Marken, darunter der Tankanhänger fürs Feld, dazu Helfer, die allein weiterackern und Hindernisse umfahren
- **Drei Modi:** Karriere mit derselben Kasse wie beim Baggern, Sandbox und Knallhart
- **Mehrspieler** mit bis zu zehn Leuten, dazu Bagger-Duell alle gegen alle

Weitere Karten fehlen noch.

## Screenshots

| | |
|---|---|
| ![Hauptmenü](screenshots/11-hauptmenue.jpg) | ![Dreschen im Farming DLC](screenshots/10-farming-dreschen.jpg) |
| ![Tiefer Wald](screenshots/12-tiefer-wald.jpg) | ![Schneepass](screenshots/13-schneepass.jpg) |
| ![Treibsandwüste](screenshots/14-treibsandwueste.jpg) | ![Schaufelradbagger im Tagebau](screenshots/09-schaufelradbagger-im-tagebau.jpg) |

## Wer dahintersteckt

Entwicklung: [tym0o](https://github.com/tym0o). Art und Sound: [LW Ventures](https://github.com/LW-ventures). Mit Hilfe von Claude.

Ideen und Wünsche: im Spiel über „💡 Hast du eine Idee?“ im Hauptmenü oder als [Issue](https://github.com/tym0o/Drecksloch/issues).

## Mitbauen: wo was liegt

| Ordner / Datei | Inhalt |
|---|---|
| `index.html`, `js/`, `css/` | Das Baggerspiel. Welche Datei was macht, steht als Tabelle in [CLAUDE.md](CLAUDE.md) |
| `farming.html`, `farming/` | Der Hof (Farming DLC) |
| `app/` | Die installierbare App mit Offline-Speicher. Neue Startdateien auch in `app/service-worker.js` eintragen |
| `cloud/` | Server-Teil in Supabase: Konten, Chat, Ideen-Box. Einrichten steht in [cloud/ANLEITUNG.md](cloud/ANLEITUNG.md) |
| `.github/workflows/` | Hält die Cloud wach, leitet Ideen als Issues weiter |
| [ideas/OFFEN.md](ideas/OFFEN.md) | Was noch offen ist, in einer Datei |
| [CHANGELOG.md](CHANGELOG.md) | Was sich geändert hat. Daraus baut das Hauptmenü „Was ist neu?“ |
| [GUIDE.md](GUIDE.md) | Wie alles im Spiel geht |

Regeln für Änderungen (Spielstände, Namen, Mehrspieler) stehen in [CLAUDE.md](CLAUDE.md). Kein Build nötig: `index.html` doppelklicken.

## Lizenz

Du darfst den Code ansehen und das Spiel spielen. Kopieren, woanders hochladen oder verkaufen nur mit Erlaubnis, Details in der [Lizenz](LICENSE.md).
