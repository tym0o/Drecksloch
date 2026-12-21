# Mehrspieler: Stabilität und Ausbau

Die drei Themen hier sind **getrennte Aufgaben**. Nicht gleichzeitig Verbindungsfehler beheben und die Teilnehmerzahl/Protokolle umbauen.

## 1. Beitritt nach mehreren Spielern zuverlässig machen

**Fehlerbild aus der Idee:** Ab drei Spielern klappt ein weiterer Beitritt nicht. Reproduzierbaren Ablauf zuerst festhalten: Hauptspiel oder Farming, wer hostet, wie viele Gäste verbunden sind, welche Meldung erscheint und ob jemand vorher getrennt wurde. Dann Fehler gezielt beheben; nicht nur die angezeigte Grenze erhöhen.

**Einstieg:** `js/netz.js` (Peer-Verbindungen, `netzHosten()`, `netzBeitreten()`, `netzVonGast()`), `farming/netz.js` (eigene Peer-Logik). Beide Seiten verwenden getrennte Protokollversionen (`NV`, `HV`). Aktuell dokumentiert der Code fünf Personen insgesamt; Host nimmt höchstens vier Gäste an. Netzwerkausfälle und doppelte `close`/`error`-Ereignisse mitprüfen.

**Fertig, wenn:** Host plus vier Gäste können nacheinander beitreten; ein abgewiesener zusätzlicher Gast erhält eine klare Meldung; ein Gast kann gehen und ein neuer Gast kann danach wieder beitreten; bereits verbundene Spieler und Spielstände bleiben intakt.

## 2. Zielgröße zehn oder mehr Personen

Ist **nicht** nur ein einzelner Zahlenwert: Sitzplätze sind Maschinen, Teilnehmerlisten/Farben und UI sind begrenzt; PeerJS/WebRTC verbindet Browser direkt, der Host ist maßgeblich. Hauptspiel und Farming haben getrennte Netzwerkdateien und Protokollversionen. Der bisherige Beitrittsfehler muss zuerst behoben sein.

Vor Umsetzung: exakte Zielzahl festlegen (Empfehlung: erst zehn insgesamt testen), Host plus Gäste eindeutig zählen und Belastung für Host, Browser und Mesh-Verbindungen messen. Keine neue Server-Infrastruktur oder Abhängigkeit ohne Rückfrage. Auf Geräten mit Touch ebenso testen.

**Fertig, wenn:** die vereinbarte Zahl stabil beitreten, Namen/Belegung korrekt sehen, Maschinen ohne Besitzkonflikt nutzen und nach dem Trennen sauber verschwinden kann; Host-Speicherung und Besucherspielstände bleiben korrekt.

Mehrere Spieler brauchen auch mehrere gleichzeitig fahrbare Exemplare derselben Fahrzeugart. Das ist eine eigene Architekturaufgabe, nicht automatisch durch höhere Teilnehmerzahl gelöst; siehe [fuhrpark-mehrspieler.md](fuhrpark-mehrspieler.md).

## 3. Chat und Emotes

Textchat gibt es bereits: `js/netz.js` und `farming/netz.js` senden im jeweiligen Mehrspieler-Spiel an die verbundenen Teilnehmer; Enter öffnet ihn. Erst konkretes fehlendes Verhalten benennen (z. B. Sichtbarkeit, Verlauf oder Meldungen), statt einen zweiten Chat zu bauen.

Emote-Rad für Figuren und Fahrzeuge ist neu. Vor Umsetzung Emote-Auswahl, Animationen und Fahrzeugdarstellung abgrenzen. Bestehende Aktionsrad-/Tastenmuster prüfen (`js/aktionsrad.js`); keine neue Einzeltaste erfinden. Synchronisierte Emotes müssen begrenzt, validiert und in beiden passenden Netzwerkdateien behandelt werden. Jede Nachrichtenänderung erhöht `NV` beziehungsweise `HV`.

**Fertig, wenn:** alle Spieler einer Sitzung dieselbe Emote-Aktion kurz sehen, sie nach Ende/Trennung verschwindet und Emotes weder Steuerung noch Fahrphysik blockieren. Chat bleibt funktional.
