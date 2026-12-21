# Mehrspieler: Stabilität und Ausbau

Die Themen hier sind **getrennte Aufgaben**. Nicht gleichzeitig Verbindungsfehler beheben und die Teilnehmerzahl/Protokolle umbauen.

## 1. Beitritt nach mehreren Spielern zuverlässig machen

**Fehlerbild aus der Idee:** Ab drei Spielern klappt ein weiterer Beitritt nicht. Reproduzierbaren Ablauf zuerst festhalten: Hauptspiel oder Farming, wer hostet, wie viele Gäste verbunden sind, welche Meldung erscheint und ob jemand vorher getrennt wurde. Dann Fehler gezielt beheben; nicht nur die angezeigte Grenze erhöhen.

**Einstieg:** `js/netz.js` (Peer-Verbindungen, `netzHosten()`, `netzBeitreten()`, `netzVonGast()`), `farming/netz.js` (eigene Peer-Logik). Beide Seiten verwenden getrennte Protokollversionen (`NV`, `HV`). Aktuell dokumentiert der Code fünf Personen insgesamt; Host nimmt höchstens vier Gäste an. Netzwerkausfälle und doppelte `close`/`error`-Ereignisse mitprüfen.

**Fertig, wenn:** Host plus vier Gäste können nacheinander beitreten; ein abgewiesener zusätzlicher Gast erhält eine klare Meldung; ein Gast kann gehen und ein neuer Gast kann danach wieder beitreten; bereits verbundene Spieler und Spielstände bleiben intakt.

## 2. Viele Spieler und flüssiges Spielen

Ist **nicht** nur ein einzelner Zahlenwert: Sitzplätze sind Maschinen, Teilnehmerlisten/Farben und UI sind begrenzt; PeerJS/WebRTC verbindet Browser direkt, der Host ist maßgeblich. Hauptspiel und Farming haben getrennte Netzwerkdateien und Protokollversionen. Der bisherige Beitrittsfehler muss zuerst behoben sein.

Zielrichtung: deutlich mehr als die heutigen fünf Personen sollen **einfach auf derselben Karte zusammenspielen können**, ohne Ruckeln, lange Beitritte oder auseinanderlaufende Spielstände. Zehn insgesamt ist ein brauchbarer erster Belastungstest, keine endgültige Obergrenze.

Zuerst mit wenigen und dann mit mehr Teilnehmern messen: Beitritt und Welt-Synchronisierung, Bildrate, Verzögerung/Positionssprünge, Nachrichtenmenge und Verhalten beim Verlassen. Erst den echten Engpass im aktuellen Code finden, dann die kleinste wirksame Lösung wählen. Claude darf eine bessere technische Richtung vorschlagen, als die groben Stichworte hier andeuten. Keine neue Server-Infrastruktur oder Abhängigkeit ohne Rückfrage; Touch-Geräte mitprüfen.

**Fertig, wenn:** eine vorher vereinbarte Testgruppe stabil beitreten, auf derselben Karte spielen und wieder gehen kann; Namen/Belegung stimmen, Spielzustände laufen ausreichend flüssig und Host-Speicherung/Gastregeln bleiben intakt. Zielzahl und Testbedingungen vor Abschluss nennen.

Mehrere Spieler brauchen auch mehrere gleichzeitig fahrbare Exemplare derselben Fahrzeugart. Das ist eine eigene Architekturaufgabe, nicht automatisch durch höhere Teilnehmerzahl gelöst; siehe [fuhrpark-mehrspieler.md](fuhrpark-mehrspieler.md).

## 3. Chat und Emotes

Textchat gibt es bereits: `js/netz.js` und `farming/netz.js` senden im jeweiligen Mehrspieler-Spiel an die verbundenen Teilnehmer; Enter öffnet ihn. Erst konkretes fehlendes Verhalten benennen (z. B. Sichtbarkeit, Verlauf oder Meldungen), statt einen zweiten Chat zu bauen.

Emote-Rad für Figuren und Fahrzeuge ist neu. Vor Umsetzung Emote-Auswahl, Animationen und Fahrzeugdarstellung abgrenzen. Bestehende Aktionsrad-/Tastenmuster prüfen (`js/aktionsrad.js`); keine neue Einzeltaste erfinden. Synchronisierte Emotes müssen begrenzt, validiert und in beiden passenden Netzwerkdateien behandelt werden. Jede Nachrichtenänderung erhöht `NV` beziehungsweise `HV`.

**Fertig, wenn:** alle Spieler einer Sitzung dieselbe Emote-Aktion kurz sehen, sie nach Ende/Trennung verschwindet und Emotes weder Steuerung noch Fahrphysik blockieren. Chat bleibt funktional.

## 4. Eskalationsmodus

Eine gemeinsame Mehrspieler-Runde soll sich mit jeder Phase steigern und zu mehr/größerem Baggern einladen. Die Grundidee und der Unterschied zur Sandbox sind noch offen; siehe [eskalationsmodus.md](eskalationsmodus.md). Erst als eigenen Spielmodus-/Rundenentwurf betrachten, nicht mit Netzwerk-Performance oder der Erhöhung der Spielerzahl vermischen.
