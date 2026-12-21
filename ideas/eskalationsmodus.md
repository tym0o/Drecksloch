# Eskalationsmodus

## Grobe Idee

Ein optionaler Modus für gemeinsame Mehrspieler-Sitzungen: zusammen anfangen und im Verlauf immer größere/absurdere Baggeraufgaben oder Herausforderungen bekommen. Er soll zum „noch eine Runde, noch ein bisschen mehr baggern“ einladen und dabei den lockeren Humor des Spiels behalten.

## Abgrenzung zur Sandbox

Die Sandbox (`frei`) ist laut `js/spielstand.js` „Alles offen, alles umsonst, Cheats und Pinsel dabei“: freie Spielwiese ohne vorgeschriebene Steigerung. Der Eskalationsmodus sollte deshalb nicht bloß „Sandbox mit mehr Leuten“ sein, sondern einen gemeinsamen Anlass oder Verlauf schaffen. Wie genau, ist bewusst nicht festgelegt.

Mögliche Richtungen zum Abwägen:

- **Aufgabenleiter:** nach jeder erledigten Baggeraufgabe folgt eine größere oder schwierigere.
- **Endlos-Eskalation:** die Baustelle wächst, verändert sich oder bekommt neue Einschränkungen, bis das Team aufhört.
- **Chaos-Runden:** kurze gemeinsame Ziele mit wechselnden, humorvollen Zusatzbedingungen.

Das sind Denkanstöße, keine Pflichtfunktionen. Claude soll vorhandene Aufträge, Projekte und Sandbox-Regeln ansehen, eine passende einfache Variante empfehlen und darf eine bessere Idee vorschlagen.

## Leitplanken für die Vorarbeit

- Erst eine kurze Spielschleife beschreiben: Was tun die Spieler zusammen, was steigert sich, woran merkt man Fortschritt?
- Festlegen, ob es einen Sieg/Abschluss gibt oder ob die Runde endlos weitergeht; Belohnungen und dauerhafte Karriere-Fortschritte nicht voraussetzen.
- Der Gastgeber bleibt maßgeblich; Gäste speichern nicht. Ein Spieler, der später beitritt oder kurz weg ist, sollte die gemeinsame Runde verstehen und wieder mitmachen können.
- Als eigenständige Multiplayer-Rundenoption denken, nicht sofort einen vierten dauerhaften Spielstandmodus samt neuen Speicher-Schlüsseln anlegen. Falls dafür doch ein neuer Modus nötig scheint, erst die Auswirkungen auf Modi, Spielstände und Mehrspieler erklären.
- Die Runde soll mehr gemeinsames Baggern ermöglichen, aber nicht von unrealistischem Spielerlimit oder vollständigem Sandbox-Zugriff abhängen.

## Erster Umsetzungsschritt

Zuerst den kleinsten spielbaren Ablauf festlegen und umsetzen, nicht gleich viele Karten, Gegner, Upgrades oder Endgame-Systeme bauen. Eine mögliche erste Probe: eine gemeinsame Aufgabe, die nach Abschluss eine sichtbar größere Folgeaufgabe freischaltet. Claude darf nach Codeprüfung eine passendere und kleinere Variante wählen.

## Abnahme

- Der Modus unterscheidet sich erkennbar von freiem Sandbox-Spiel durch einen gemeinsamen Verlauf oder Anlass.
- Mitspieler verstehen Ziel und Steigerung; Beitritt/Verlassen beschädigt die Runde nicht.
- Karriere, Sandbox und ihre Spielstände bleiben unverändert.
- Spieltexte kurz, locker und auf Deutsch; spielbare Änderung in `CHANGELOG.md`.
