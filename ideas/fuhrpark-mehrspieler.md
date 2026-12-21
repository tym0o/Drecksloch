# Mehrspieler-Fuhrpark: gleiche Fahrzeuge mehrfach und Spawnplatz

## Ziel

Jeder Mitspieler soll am gemeinsamen, festen Fuhrpark-/Spawnpunkt ein verfügbares Fahrzeug auswählen können. Auch mehrere Spieler dürfen gleichzeitig dasselbe Modell fahren, zum Beispiel zwei gleiche Bagger. Dafür müssen Exemplare jeder Fahrzeugart mehrfach kaufbar und als getrennte, aktive Maschinen nutzbar sein.

Das frühere Stichwort „mehr Motorräder“ meinte **keine zusätzlichen Bike-Modelle**, sondern mehrfach vorhandene Exemplare desselben Fahrzeugs.

## Ist-Zustand und Kernproblem

- `js/fuhrpark.js` unterstützt bereits zusätzliche gekaufte Fahrzeuge: `S.park`, `S.mehr`, `W.pk`, bis zu `PK_MAX` abgestellte Kopien. Beim Einsteigen tauscht eine abgestellte Kopie mit der einen aktiven Maschine ihrer Art in `V`.
- Diese Kopien sind kein Multiplayer-Fuhrpark: `pkTausch()` weist Gäste ab, der Händler versteckt für Gäste die Kopierknöpfe, und Sitzplätze/`netzPack()` in `js/netz.js` beruhen auf den festen sieben Einträgen in `V`.
- Daher reicht es nicht, nur weitere Kopien zu kaufen oder einen Menüpunkt hinzuzufügen. Zwei Spieler können derzeit nicht unabhängig zwei Maschinen derselben Art fahren.

## Empfohlener erster Schritt

Eine kleine technische Scheibe umsetzen: **Host und ein Gast fahren gleichzeitig zwei Exemplare desselben Modells.** Der Gastgeber bleibt Eigentümer und Autorität für Kauf, Fahrzeugzustand und Speichern; Gäste fordern Kauf/Übernahme an und speichern nie selbst. Jede Instanz braucht eine eindeutige Netz-ID, einen Fahrerbesitzer und getrennten Zustand (Ort, Ladung, Tank, Anbaugerät). Niemals zwei Spieler derselben Instanz zuweisen.

Erst wenn dieser Fall stabil ist, den festen Mehrspieler-Startplatz bauen: Beitretende starten dort zu Fuß, sehen gekaufte und freie Fahrzeuge, wählen eines aus und können es wieder abstellen/wechseln. Bereits belegte Maschinen klar markieren; bei keiner freien Maschine muss man am Platz bleiben können. Die Auswahl soll auf Touch und Desktop gut funktionieren.

## Einstiegspunkte und Grenzen

- `js/fuhrpark.js`: Kauf, Kopien, derzeitiger Tausch und Persistenz (`S.park`, `S.mehr`, `W.pk`).
- `js/netz.js`: feste `V`-Sitze, `netzPack()`, Besitzer und Maschinen-Synchronisation. Dynamische Instanzen müssen Gastgeber-authoritativ und validiert sein.
- `js/spielstand.js`: bestehende gespeicherte Felder und Startwerte. `S.park`, `S.mehr` und `W.pk` weiter laden; IDs und bestehende Listen nicht umbenennen.
- `js/hud.js`/`js/hauptmenue.js`: bestehende Start-/Fuhrpark-UI. Einen gut erreichbaren Punkt am Bauhof/Mehrspieler-Start vorsehen; keine neue Einzeltaste.
- Mehrspieler hat derzeit fünf Personen insgesamt und sieben Fahrzeug-Sitze. Eine Erhöhung auf zehn Spieler ist separat in `mehrspieler.md` beschrieben; nicht mit diesem ersten Schritt koppeln.

## Abnahme

- Host und Gast steuern gleichzeitig zwei getrennte Exemplare derselben Fahrzeugart, ohne Positions-, Ladungs- oder Tankzustände zu vermischen.
- Jede Instanz hat höchstens einen Fahrer; nach Aussteigen, Wechsel oder Trennung wird sie korrekt freigegeben.
- Kauf und Fahrzeugauswahl bleiben Gastgeber-authoritativ; Gäste speichern nie.
- Alte Spielstände, vorhandene Fuhrpark-Kopien und normale Einzelspieler-Fahrzeuge funktionieren weiter.
- Erst danach Spawn-/Auswahlpunkt ergänzen und in beiden Fällen auf Touch und Desktop testen. Neue Bedienung in `GUIDE.md`, spielbare Änderung in `CHANGELOG.md`.
