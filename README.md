# Drecksloch

**Ein 3D-Baggerspiel im Browser.** Gelände umgraben, Laster beladen, Straßen durch den Sumpf bauen, Häuser abreißen, Berge wegbaggern. Dazu ein eigener Bauernhof und ein Bagger-Battle mit Raketen. Kostenlos, ohne Installation, am PC, iPad und Handy.

### ▶ [Jetzt spielen](https://tym0o.github.io/Drecksloch/) · [Als App](https://tym0o.github.io/Drecksloch/app/) · [Wiki](https://github.com/tym0o/Drecksloch/wiki) · [Was ist neu?](CHANGELOG.md)

![Schaufelradbagger im Tagebau](screenshots/09-schaufelradbagger-im-tagebau.jpg)

## Das steckt drin

- **Echter Dreck:** Der Boden rutscht, verdichtet sich, wird matschig und trägt nur, was er tragen kann. Wasser fließt dahin, wo du gräbst
- **Zehn Welten:** Wiese, Sumpftal, Treibsandwüste, Schneepass, Tiefer Wald, Steinbruch, Erztal, Tagebau, Riesenland und die Stadt Grauhausen
- **Jede Menge Maschinen:** Bagger, Raupe, Crossbike, Kipper, Walze, Holzfäller und Radlader, dazu Schaufelradbagger, Kran, Abrissmaschinen und Spezialfahrzeuge. Alle Marken sind garantiert erfunden
- **Deine Baufirma:** Name, Logo, Mitarbeiter, Bauhof zum Ausbauen und Großprojekte vom Staudamm bis zur Firmenzentrale
- **Abreißen und aufbauen:** In Grauhausen fallen Häuser so um, wie du sie triffst. Danach baust du neu, auf Wunsch Stein für Stein selber
- **Geld verdienen:** Aufträge, Erz von Ton bis Smaragd, Ausgrabungen, Holz, Schotter und Teer
- **Mehrspieler:** bis zu zehn Leute auf einer Baustelle, per Code oder Link, auch als Bagger-Duell
- **Bagger-Battle (Beta):** Gegnerwellen, Bosse, sechs Waffen, drei Arenen
- **Drei Modi:** Karriere, Sandbox mit Cheats und Knallhart

| | |
|---|---|
| ![Abriss in Grauhausen](screenshots/16-abriss-in-grauhausen.jpg) | ![Riesenland](screenshots/17-riesenland.jpg) |
| ![Tiefer Wald](screenshots/12-tiefer-wald.jpg) | ![Schneepass](screenshots/13-schneepass.jpg) |
| ![Treibsandwüste](screenshots/14-treibsandwueste.jpg) | ![Bagger-Battle](screenshots/18-bagger-battle.jpg) |

## Landwirtschaft (DLC, Beta)

Ein eigener Hof auf einer eigenen großen Karte, mit derselben Kasse wie beim Baggern. Zehn Früchte von Weizen bis Zuckerrüben, Kühe, Schafe, Schweine, Hühner und Pferde zum Reiten, Forst, 25 Fahrzeuge und 60 Geräte. Helfer ackern allein weiter, und bis zu fünf Leute bewirtschaften den Hof zusammen.

| | |
|---|---|
| ![Der Hof im Rotbachtal](screenshots/15-farming-hof.jpg) | ![Dreschen](screenshots/10-farming-dreschen.jpg) |

## Spielen

- **Im Browser:** [Link öffnen](https://tym0o.github.io/Drecksloch/), fertig
- **Als App, auch ohne Internet:** [App-Seite öffnen](https://tym0o.github.io/Drecksloch/app/) und warten, bis der Balken bei 100 Prozent ist. Windows: im Menü von Chrome oder Edge installieren. iPhone und iPad: in Safari „Teilen“, dann „Zum Home-Bildschirm“
- **Als ZIP:** „Code“, „Download ZIP“, entpacken, `index.html` doppelklicken

Internet brauchen nur Mehrspieler, Chat, Ideen-Box und Cloud. Dein Spielstand liegt im Browser. Mit „Konto und Sicherung“ nimmst du ihn auf ein anderes Gerät mit, ein Konto ist freiwillig.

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
