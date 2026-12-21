# Bagger-Battle

## Ziel

Ein optionaler, humorvoller Arcade-Modus mit auswählbaren Gegnern, Fahrzeug-Loadout und langfristigem Fortschritt. Der normale Bau-/Karrieremodus bleibt unverändert. Kampfregeln sind rein spielerisch und dürfen keine realistische Waffen- oder Schadenssimulation nachbilden.

## Empfohlene Reihenfolge

1. **Spielbarer Einzelspieler-MVP:** eine Arena/Runde, ein NPC-Gegner, ein klares Rundenende, einfache Treffer-/Schub- und Umkipp-Reaktion samt Zurücksetzen. Erst die Runde und Steuerung testen, bevor viele Inhalte entstehen.
2. **Loadout und Ausbau:** vor der Runde Fahrzeug und wenige Modifikationen wählen; Punkte/Belohnungen freischalten und dauerhaft speichern. Neue gespeicherte IDs nur hinten ergänzen, alte Spielstände ohne Battle-Daten müssen weiter laden.
3. **Inhalte:** Gegner mit klar unterscheidbaren Stärken und stufenweise ansteigendem Schwierigkeitsgrad; kurze humorvolle Schadensmeldungen, passende Treffer-/Umkipp-/Sieg-Animationen und Sounds.
4. **Mehrspieler-PvP:** separat planen. Erst hinzufügen, wenn die Einzelspieler-Runde stabil ist; Autorität und Synchronisation müssen zum Gastgebermodell passen.

## Einstiegspunkte im Code

- `js/stoss.js`: Fahrzeugzusammenstöße und bestehendes `stossFuss()`; keine Battle-Regeln ungeprüft in die normale Physik mischen.
- `js/bauhof.js`: sichtbare Bauhof-Leute (`BHLEUTE`), derzeit keine Battle-Gegner mit KI oder Lebenspunkten.
- `js/maschinen.js`, `js/simulation.js`: Fahrzeuge und Fahrverhalten.
- `js/modelle.js`, `js/haendler.js`: Kaufmodelle; Händler-IDs sind gespeichert und dürfen nicht geändert werden.
- `js/hud.js`, `js/hauptmenue.js`: Menüs und Moduswahl; `index.html` lädt normale Skripte in festgelegter Reihenfolge.
- `js/netz.js`: Mehrspieler-Protokoll; PvP-Nachrichten müssten validiert und vom Gastgeber autorisiert werden.

## Vor der Umsetzung klären

- Was entscheidet eine Runde: Punkte, Zeit, K.-o. oder ein Zielparcours? **Empfehlung für MVP:** kurze Runde mit Punkten und sichtbarem Ziel, noch kein komplexes K.-o.-System.
- Ist Battle ein eigenständiger Modus oder eine Aktivität in einer bestehenden Welt? Karte 3 ist reserviert und muss leer bleiben.
- Sind Modifikationen nur kosmetisch/physikalische Spielwerte oder auch Projektile? Falls Projektile: Umfang, Gegenmaßnahmen und Balance erst festlegen; keine echte Waffenlogik.
- Soll Fortschritt global je Profil oder je Modus gespeichert werden? Noch kein existierendes Battle-Speicherformat voraussetzen.

## Akzeptanz für den MVP

- Eine Runde lässt sich starten, gewinnen/verlieren und verlassen; danach bleibt normales Spiel samt Spielstand intakt.
- Treffer, Schubsen und Umkippen sind sichtbar, zeitlich begrenzt und setzen NPC/Fahrzeug zuverlässig zurück.
- Keine neuen Einzel-Tastenkürzel; Touch und Tastatur funktionieren mit vorhandenen Bedienmustern.
- Alte Spielstände laden auch ohne Battle-Felder. Doku und `CHANGELOG.md` sind aktualisiert.