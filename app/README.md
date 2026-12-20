# Drecksloch-App

Die App-Seiten und Offline-Dateien liegen hier. Der eigentliche Spielcode wird direkt aus `../js/`, `../css/` und `../farming/` geladen – es gibt keine zweite Spielcode-Kopie. Änderungen an diesen gemeinsamen Skripten und Styles gelten daher auch für die App. Wenn neue Dateien oder Einträge im HTML-Ladeplan dazukommen, müssen die App-Seiten und die `CORE`-Liste im Service Worker mit angepasst werden.

## Installieren

Die App muss über HTTPS geöffnet werden, nicht direkt als Datei:

- **Windows:** `app/index.html` auf der veröffentlichten HTTPS-Seite in Chrome oder Edge öffnen und im Browsermenü „Drecksloch installieren“ wählen.
- **iPhone/iPad:** `app/index.html` auf der HTTPS-Seite in Safari öffnen, „Teilen“ und „Zum Home-Bildschirm“ wählen.

Beim ersten Online-Öffnen zeigt ein Balken den Fortschritt der Offline-Dateien von 0 bis 100 Prozent. Bei 100 Prozent sind die App, der Spielcode und three.js gespeichert. Mehrspieler und Cloud-Sicherung brauchen weiterhin Internet.

Nach einem neuen App-Icon musst du das alte Symbol vom Home-Bildschirm entfernen und die App erneut über Safari hinzufügen, damit iOS das neue Bild übernimmt.

## Updates und Entfernen

Spielcode-Updates werden gemeinsam von Website und App verwendet. Neue Dateien, die zum App-Start nötig sind, müssen zusätzlich in `service-worker.js` in `CORE` aufgenommen werden. Zum Entfernen der App-Unterstützung genügt es, diesen Ordner zu löschen; die ursprünglichen Spieldateien bleiben unverändert.
