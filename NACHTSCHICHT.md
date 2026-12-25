# Nachtschicht vom 25.12.2026

Was Claude geändert hat, während du geschlafen hast. Diese Datei kannst du danach einfach löschen, das Spiel braucht sie nicht.

## So kommt es ins Spiel

Alles liegt auf dem Branch `claude/inspiring-hopper-2jjdil`, noch **nicht** auf `main`. Das Spiel, das alle spielen, ist also unverändert.

- **Gefällt dir alles?** [Hier vergleichen](https://github.com/tym0o/Drecksloch/compare/main...claude/inspiring-hopper-2jjdil), „Create pull request“, dann „Merge“. Oder Claude sagen: „Bring den Branch auf main“.
- **Gefällt dir nichts?** Nichts tun, `main` ist ja noch wie vorher.

## So machst du einzelne Sachen wieder raus

Jede Änderung ist ein eigener Commit. Sag Claude: „Mach den Commit `abc1234` rückgängig“, mit der Nummer aus der Tabelle. Oder selbst: `git revert abc1234`. Nach dem Zusammenführen hat der Pull Request auf GitHub auch einen Knopf „Revert“, der nimmt alles auf einmal zurück.

## Was sich geändert hat

| Commit | Was | Warum |
|---|---|---|
| `0ee54c4` | Walze repariert (`js/simulation.js`) | Sobald sie neben normalem Boden fuhr, ist das Spiel in jedem Bild abgestürzt und das Bild stand. Der Fehler ist auch in der Version, die gerade online ist |
| `5736450` | README neu, neue Bilder, Guide berichtigt | Das README war voll mit alten Versionen, die Bilder zeigten das alte Menü. Im Guide standen noch Lava, alte Zahlen (36 statt 64 Fundstücke) und Randlinien, die es nicht mehr gibt |
| Wiki `e209147` | [Wiki](https://github.com/tym0o/Drecksloch/wiki) neu aus dem Guide gebaut, zwei neue Seiten (Abriss und Hausbau, Bagger-Battle) | Es kannte nur acht Welten und noch den Vulkan. **Das Wiki ist sofort online.** Zurück: im Wiki auf einer Seite oben auf „revisions“, oder Claude sagen: „Setz das Wiki auf `b945c63` zurück“ |
