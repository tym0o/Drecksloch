# Übersichtliches Menü und leichter Einstieg

## Ziel

Das Spiel hat viele Funktionen. Neue Spieler sollen schnell verstehen, wie sie loslegen, zusammen spielen und wichtige Möglichkeiten später entdecken können. Hauptmenü und Spieloberfläche sollen aufgeräumt wirken, ohne vorhandene Funktionen zu verstecken oder erfahrene Spieler auszubremsen.

## Was schon da ist

- Hauptmenü, Seiten und Moduswahl: `index.html`, `js/hauptmenue.js`, `css/style.css`.
- Situative Hinweise werden über `hinweis()` in `js/hud.js` gezeigt und gewöhnliche Tipps höchstens zweimal wiederholt.
- Die aktuelle Tastenleiste zeigt kontextabhängige Aktionen; seltene Aktionen liegen im Aktionsrad (`js/aktionsrad.js`).
- Im Farming-Menü gibt es bereits aufklappbare Hilfe-Themen (`farming/menue.js`); `GUIDE.md` erklärt Steuerung und Modi.

Vorhandene Muster zuerst nutzen und auf Dopplungen achten. Nicht einfach noch eine lange Liste aller Funktionen oder ein zweites Tutorial-System hinzufügen.

## Grobe Richtung

- **Erstes Menü:** wenige klare Hauptwege zu Weiterspielen/Loslegen, Mehrspieler und Landwirtschaft; Einstellungen, Konto und Figur verständlich gruppieren. Die konkrete Anordnung darf Claude nach Sichtung der Oberfläche verbessern.
- **Schrittweises Lernen:** kurze, optionale Hinweise im passenden Moment, etwa beim ersten Losfahren, Maschinenwechsel, Graben oder Öffnen des Aktionsrads. Fortgeschrittene Inhalte erst zeigen, wenn sie relevant werden.
- **Kontrolle beim Spieler:** Hinweise wegklicken/überspringen und später eine knappe Hilfe wiederfinden können. Keine Pflicht-Tour, kein wiederkehrendes Popup bei jedem Start.
- **Wiedererkennung:** gleiche deutsche Begriffe und Bedienelemente in Menü, HUD und `GUIDE.md`; keine Bedienung nur für Maus.

Das sind Ziele, keine fertigen Wireframes. Claude darf nach Codeprüfung eine einfachere oder bessere Informationsstruktur und Lernfolge vorschlagen und innerhalb des Auftrags umsetzen.

## Erster sinnvoller Schritt

Zuerst die vorhandene Menü- und Lernstrecke mit den Augen eines neuen Spielers durchgehen. Die größten zwei oder drei Stolperstellen benennen und eine kompakte Verbesserung entwerfen. Danach eine kleine Strecke umsetzen, zum Beispiel „Starten → fahren → erste Arbeit → Hilfe wiederfinden“, statt alle Spielsysteme auf einmal zu erklären.

Wenn Lernfortschritt gespeichert werden soll, zuerst prüfen, ob dafür überhaupt ein neuer Speicherwert nötig ist. Falls ja: Standardwert und Profil-/Modusverhalten festlegen; bestehende Speicherfelder und Schlüssel nicht ändern.

## Abnahme

- Neue Spieler finden schnell den Einstieg, Mehrspieler und die Hilfe.
- Erste Hinweise erscheinen passend zum Spielgeschehen, sind kurz, überspringbar und nicht aufdringlich.
- Erfahrene Spieler können Hinweise übergehen; vorhandene Funktionen bleiben erreichbar.
- Hauptspiel, Farming, Desktop, Touch und kleine Bildschirme bleiben benutzbar.
- Neue Bedienung wird in `GUIDE.md` erklärt; ein vollständiger Spielstand oder neues Tutorial-System ist nur bei echtem Bedarf nötig.
