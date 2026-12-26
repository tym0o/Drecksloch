# Nachtschicht vom 25.12.2026

Was Claude geändert hat, während du geschlafen hast. Diese Datei kannst du danach einfach löschen, das Spiel braucht sie nicht.

## So kommt es ins Spiel

Alles liegt auf dem Branch `claude/inspiring-hopper-2jjdil`, noch **nicht** auf `main`. Das Spiel, das alle spielen, ist also unverändert.

- **Gefällt dir alles?** [Hier vergleichen](https://github.com/tym0o/Drecksloch/compare/main...claude/inspiring-hopper-2jjdil), „Create pull request“, dann „Merge“. Oder Claude sagen: „Bring den Branch auf main“.
- **Gefällt dir nichts?** Nichts tun, `main` ist ja noch wie vorher.

## So machst du einzelne Sachen wieder raus

Jede Änderung ist ein eigener Commit. Sag Claude: „Mach den Commit `abc1234` rückgängig“, mit der Nummer aus der Tabelle. Oder selbst: `git revert abc1234`. Nach dem Zusammenführen hat der Pull Request auf GitHub auch einen Knopf „Revert“, der nimmt alles auf einmal zurück.

## Wiki: ein Schritt für dich

Ins Wiki darf Claude von hier aus nicht schreiben. Die fertigen Seiten liegen im Ordner `wiki/`, das alte Wiki kannte nur acht Welten und noch den Vulkan. **Erst den Branch auf `main` bringen** (sonst fehlen drei Bilder), dann am PC:

```
git clone https://github.com/tym0o/Drecksloch.git
git clone https://github.com/tym0o/Drecksloch.wiki.git
cp Drecksloch/wiki/*.md Drecksloch.wiki/
cd Drecksloch.wiki
git add -A && git commit -m "Wiki aktualisiert" && git push
```

Oder von Hand: im [Wiki](https://github.com/tym0o/Drecksloch/wiki) auf „Edit“ und den Text reinkopieren. Danach kann der Ordner `wiki/` weg.

## Was sich geändert hat

| Commit | Was | Warum |
|---|---|---|
| `0ee54c4` | Walze repariert (`js/simulation.js`) | Sobald sie neben normalem Boden fuhr, ist das Spiel in jedem Bild abgestürzt und das Bild stand. Der Fehler ist auch in der Version, die gerade online ist |
| `5736450` | README neu, neue Bilder, Guide berichtigt | Das README war voll mit alten Versionen, die Bilder zeigten das alte Menü. Im Guide standen noch Lava, alte Zahlen (36 statt 64 Fundstücke) und Randlinien, die es nicht mehr gibt |
| `7a8ea2c` | Wiki-Seiten im Ordner `wiki/`, siehe oben | Veraltet, zwei Themen fehlten ganz (Abriss und Hausbau, Bagger-Battle) |
| `bbbe1d6` | „Deine Figur“ auf dem Hof repariert (`js/figur.js`, `farming/menue.js`) | Die Seite blieb leer, weil ein Name nur im Baggerspiel existiert. Der Starttest fährt jetzt jede Maschine auch auf normalem Boden und öffnet alle Hofmenüs, damit so was auffällt |
| `8b00284` | Kleine Schönheitsfehler in den Menüs (`css/style.css`, `js/abholung.js`) | Lange Namen beim Händler, im Landhandel und im Fuhrpark waren mit … abgeschnitten, „Treibsandwüste“ am kleinen Handy auch. Die Namen der Entwickler lagen auf manchen Seiten über den Karten |
| `3d9c8e8` | Tuning-Knöpfe am kleinen Handy, Changelog von 2.5.9 ergänzt (`css/style.css`, `CHANGELOG.md`, `app/service-worker.js`) | Die Namen im Tuning liefen aus ihren Knöpfen. Die Fehlerbehebungen dieser Nacht stehen jetzt mit in 2.5.9, keine neue Version |
| `7258599` | Beschädigte Spielstände (`js/basis.js`, `js/spielstand.js`, `farming/stand.js`) | Stand in einem Feld etwas Falsches, startete das Spiel gar nicht mehr. Jetzt wird nur dieses Feld zurückgesetzt, der Rest bleibt |
| `e9da6bd` | Speicherleck beim Weltenwechsel (`js/baeume.js`, `js/projekt.js`, `js/extras.js`) | Jeder Wechsel ließ rund 85 Modelle auf der Grafikkarte liegen. Nach sechs Runden waren es 1753, jetzt bleiben es rund 800 |
| `443a9fb` | Kipperfahrer kam nie unters Silo (`js/bauhof.js`, neuer Test `tests/mitarbeiter.cjs`) | Zwei Absperrungen standen mitten in der Einfahrt. Kalle schaffte keine einzige Fuhre, jetzt fünf in sieben Minuten |
| `d3bb35c` | Unerreichbare Fundstücke (`js/objekte.js`, `js/hud.js`) | In vier Welten lagen acht Fundstücke unter festem Boden oder in Häusern, alle 64 waren dort nicht zu schaffen. Sie liegen jetzt an der nächsten freien Stelle |
| `3b46804` | Schaufelräder klemmten im Maschinenpark (`js/depot.js`, `js/kran.js`, neuer Test `tests/wege.cjs`) | Die drei großen kamen zwischen Zaun und Tormast nicht durch. Der Park ist links 8,5 m breiter. Festgeklemmte aus alten Ständen stehen nach dem Laden wieder richtig |
| `88e54d3` | Ausfahrten auf dem Bauhof (`js/bauhof.js`, `js/depot.js`, `tests/wege.cjs`) | Der Tankwagen fuhr geradeaus gegen den Tormast. Außerdem standen die Absperrungen vom Silo nach meiner Änderung kurz vor der Walze, jetzt stehen sie in der Lücke daneben |
| `ff0ca13` | Orte und Messen der Aufträge (`js/auftraege.js`) | In Grauhausen lagen rund 4 von 100 zufälligen Aufträgen auf der Straße und waren nicht zu schaffen, im Erztal manche halb im Wasser. Am Schneepass zählte Schnee als fertiger Wall |
| `cb006f4` | Offline-Speicher der App (`app/service-worker.js`) | Damit die installierte App die neuen Dateien holt |
