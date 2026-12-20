# Drecksloch-App

Die App-Seiten und Offline-Dateien liegen hier. Der eigentliche Spielcode wird direkt aus `../js/`, `../css/` und `../farming/` geladen – es gibt keine zweite Spielcode-Kopie. Änderungen an diesen gemeinsamen Skripten und Styles gelten daher auch für die App. Wenn neue Dateien oder Einträge im HTML-Ladeplan dazukommen, müssen die App-Seiten und die `CORE`-Liste im Service Worker mit angepasst werden.

## Installieren

Die App muss über HTTPS geöffnet werden, nicht direkt als Datei:

- **Windows:** `app/index.html` auf der veröffentlichten HTTPS-Seite in Chrome oder Edge öffnen und im Browsermenü „Drecksloch installieren“ wählen.
- **iPhone/iPad:** `app/index.html` auf der HTTPS-Seite in Safari öffnen, „Teilen“ und „Zum Home-Bildschirm“ wählen.

Beim ersten Online-Öffnen speichert der Service Worker die App und den Spielcode zwischen und versucht auch three.js, PeerJS und die Schrift vorzuhalten. Der Hinweis unter dem Spielnamen zeigt „Offline bereit“, sobald die 3D-Bibliothek und der Spielcode gespeichert sind. Wenn nicht, bleib online und lade die Seite später neu. Safari zeigt dafür keinen eigenen Download-Fortschritt. Mehrspieler und Cloud-Sicherung brauchen weiterhin Internet.

Nach einem neuen App-Icon musst du das alte Symbol vom Home-Bildschirm entfernen und die App erneut über Safari hinzufügen, damit iOS das neue Bild übernimmt.

## Updates und Entfernen

Spielcode-Updates werden gemeinsam von Website und App verwendet. Neue Dateien, die zum App-Start nötig sind, müssen zusätzlich in `service-worker.js` in `CORE` aufgenommen werden. Zum Entfernen der App-Unterstützung genügt es, diesen Ordner zu löschen; die ursprünglichen Spieldateien bleiben unverändert.
