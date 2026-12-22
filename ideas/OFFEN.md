# Was noch offen ist

Stand 1.3.3 in Arbeit (22.12.2026). Alles andere aus den alten Ideen-Blättern ist umgesetzt: Neuigkeiten im Hauptmenü, Erste Schritte, aufgeräumtes Menü, Farming-Helfer, Tankanhänger im Farming, Eskalation, Bagger-Battle mit eigener Arena, Chat für alle, Emotes, Ideen-Box, Offline-Hinweis.

Neue Ideen von Spielern kommen als Issues „Idee: …“ auf GitHub. Gute davon hier unten eintragen, erledigte Punkte wieder rauslöschen.

## 1. Mit echten Leuten testen

Zehn Spieler, gleiche Fahrzeuge und Bagger-Duell laufen im Test mit zehn Browsern auf einem Rechner. Noch nie getestet: zehn echte Leute über echte Leitungen, vor allem Handys, schwaches WLAN und wie viel Upload der Gastgeber braucht. Danach am Duell Schaden und Leben nachstellen (`DU_LEBEN`, `BT_WAFFE`).

## 2. Reste bei den gleichen Fahrzeugen

- Kopien mit Fahrer haben keinen eigenen Motorton, und die Winde greift nur Maschinen im eigenen Platz.
- Baumaterial (`W.fuhre`) gehört zum Kipper im Platz. Solange eins geladen ist, lässt sich der Kipper nicht tauschen.

## 3. Wunschliste vom 22.12.2026

Jeder Punkt wird einzeln fertig gemacht, getestet und committet, als kleine Unterversion.

**Fehler**

- [x] Schneeschieber: Schiebt man über eine Straße, verschwindet die Straße.
- [x] Hydraulikzylinder oben am Baggerarm stehen bei manchen Modellen ab.

**Menüs**

- [x] Hauptmenü: Klick auf den Landwirtschafts-DLC zeigt nur ein Standbild. Der Übergang soll weich sein, ohne lange Ladepause.
- [x] Drei-Punkte-Menü auf Handy und iPad ist zu voll. Sachen müssen leichter zu finden sein. Auch sonst übersichtlicher, wo es geht.

**Spiel**

- [x] Hardcore: kein schneller Wechsel zwischen den Fahrzeugen, man muss hinlaufen. In den anderen Modi bleibt er.
- [x] Hub: Tankwagen, Kran, Steinbrecher, Teermaschine und Co. nicht mehr vor die Nase spawnen. Sie stehen an einem festen Platz, man läuft hin und steigt selbst ein.
- [x] Werkzeuge zu Fuß, neben dem Dynamit: Pinsel für Fahrbahnmarkierungen, Presslufthammer für Steine (ersetzt den Steinbohrer), Motorsäge für Bäume.
- [x] Steine aufheben: Sie ploppen einfach auf die Schaufel. Sie sollen sich echt aufladen lassen.
- [x] Graben: Nur wo die Schaufel den Boden berührt, kommt Erde mit, je nach Tiefe wenig oder viel. Muss flüssig bleiben.

**Aussehen**

- [x] Bagger-Battle: Container und Zuschauer detaillierter, passend zum Rest. Maßstab sind die Gebäude am Bauhof.

**Nachtrag vom 22.12.**

- [x] Hydraulik-Sound: soll echter und tiefer nach Bagger klingen. Die Sounds sind im Kern gut, aber noch nicht fett genug.
- [x] Helfer auf der Baustelle schlauer: Der LKW-Fahrer fährt im Kreis und lädt nicht da ab, wo man es ihm sagt. Insgesamt besser und selbstständiger. Nur im normalen Spiel, nicht in der Landwirtschaft.
- [x] Fahrverhalten auf allen Karten: Fahrzeuge wackeln und schaukeln auf unebenem Boden, in Schlamm und Matsch.

**Fahrplan bis 2.0 (22.12.): jeder Punkt wird eine eigene Version**

- [x] 1.4 Bewegte Teile an den Maschinen, zum Beispiel drehende Lüfter. Darf keine Leistung kosten.
- [x] 1.5 Fotomodus.
- [ ] 1.6 Wetter auch auf den anderen Karten.
- [ ] 1.7 Mehr Aufträge.
- [ ] 1.8 Landwirtschaft verbessern, kein Hauptfokus. Vorschläge: Wetter, das die Ernte verändert, und Aufträge aus dem Dorf mit Frist.
- [ ] 1.9 Tutorial. Kommt zuletzt, damit es alles Neue erklären kann.

**Update 2.0: alles zusammen in einem großen Update, erst später dran (22.12.)**

- [ ] Baggerpass: Stufen mit exklusiven Belohnungen. Nichts, was es schon gibt, geht dafür verloren.
- [ ] Riesenkarte, die alles vereint: normale Landschaft, Flüsse, Berge zum Hochfahren (Stein wegmeißeln, damit man raufkommt), dichte Wälder, Strände, oben Schnee. Richtig hügelig und uneben. Performance und Größe vom Spielstand beachten.
- [ ] Riesenkarte: eigener Spawn mit allem, was der Bauhof hat, besser angeordnet, vielleicht in der Mitte. Dazu mehrere Außenposten. Im Mehrspieler vielleicht ein eigener Hof für jeden.
- [ ] Neue Fahrzeuge. Welche, ist noch offen. Vorschläge: Betonmischer, Grader, Mobilkran zum Selberfahren, Teleskoplader, Quad, Tieflader für andere Maschinen.
- [ ] Tuning-Werkstatt: Umbauten, die man außen an den Maschinen sieht. Erste Fassung ist gebaut und liegt im Zweig `version-2.0`.

**Irgendwann vielleicht**

- Erdrutsche, wenn man zu steil gräbt.

## So arbeiten

- Einen Punkt pro Auftrag, ganz fertig machen: umsetzen, `CHANGELOG.md`, bei neuer Bedienung `GUIDE.md`, kurz gezielt testen. Erledigtes hier löschen.
- Die Regeln fürs Projekt (Spielstände, Namen, Mehrspieler, App) stehen in `CLAUDE.md`.
- Kurzer Auftrag an Claude: „Lies `ideas/OFFEN.md` und erledige Punkt X komplett, mit Doku und kurzem Test.“
