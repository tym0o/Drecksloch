# Drecksloch-Farming

Skript vom Nutzer. Die erste Version (Beta 0.1) ist mit 1.2 gebaut und liegt in `farming.html` und `farming/`. Mehrspieler und mehr Maschinen kamen mit 1.3 (Beta 0.2). Offen sind Reparieren, Waschen und weitere Karten.

---
Du bist Lead-Game-Architekt für unser Spiel **Drecksloch**. Analysiere zuerst die bestehende Codebase (Ordnerstruktur, Game-Loop, Fahrzeug-/Tanksystem, Fake-Marken-Registry, Geld/Wirtschaft, 3D-Erde-System) und plane darauf aufbauend ein modulares Add-on / DLC: **Drecksloch-Farming**.
Bitte  bedacht vorgehen!

### Wichtig: Arbeitsweise
- **Noch keinen Feature-Code schreiben**, bis der Plan bestätigt ist.
- **Bestehendes wiederverwenden**, nicht doppelt bauen (Tanksystem, Fake-Marken, Geld, Input, Physik/Erde).
- Falls etwas in der Codebase unklar ist oder Annahmen nötig sind, liste diese kurz am Anfang auf.
- Technische Leitplanke: halte dich strikt an bestehende Patterns und Performance-Budgets.
- sowohl die gebäude als auch die traktoren, also die gesamte modellierung soll so sein, wie sie im rest vvom spiel schon ist, also schon etwas detailliert, aber halt im eigenen stil

### 1. DLC-Kapselung (Drecksloch-Farming)
- Eigenständiges Modul / eigener Namespace / Feature-Flag (`farmingEnabled`), minimalinvasiv ans Hauptspiel angebunden.
- Klare Schnittstellen zum Hauptspiel: **Tanksystem**, **Wirtschaft/Geld**, **Fake-Marken-Registry**, **3D-Erde**.
- Das Gefühl muss nahtlos **Drecksloch** bleiben (kein aufgesetztes Minispiel).

### 2. Marken, Fahrzeuge & Geräte (Fake-Marken-Pflicht)
- **Keine echten Marken** (Fendt, John Deere, JCB, Case etc.). Erweitere unsere **Fake-Marken-Registry** um neue Parodie-Marken.
- Geräteklassen (angelehnt an **Landwirtschafts-Simulator 18**):
  - Traktoren (verschiedene Leistungsklassen)
  - Mähdrescher + Schneidwerk
  - Pflüge, Grubber, Sämaschinen
  - Mähwerke, Schwader & komplette Heu-Kette (Mähen, Wenden/Schwaden, Laden/Pressen/Lagern)
  

### 3. Hof-Welt & LS18-Vibe
- Layout und Feld-Logik inspiriert von **LS18**, aber mit **Drecksloch-DNA**: unebene Wege, Matsch, Unterstände, Silos, Werkstattecke, Lager- und Abkippzonen, klare Fahrwege zwischen Hof und Feldern. **schau dir aufjedenfall die  map und das layout von ls18 davor an**, auh platz lassen für weitere neue maps.

### 4. Tiere & Pflege-Loop
- Tierarten: **Kühe, Schafe, Schweine**.
- Tiere müssen **gefüttert und versorgt/gemistet/gemanagt** werden (Heu-/Futterbedarf gekoppelt an den Ackerbau).

### 5. Wirtschaft, Fruchtarten & Systeme
- **Fruchtarten & Verkauf:** Mehrere Fruchtarten (z. B. Getreide, Mais, Raps, Gras) mit Ertrag, Silo-Lagerung und Verkaufsstellen/Preisen.
- **Wirtschafts-Loop:** Einnahmen (Ernte/Tierprodukte) vs. Ausgaben (Saatgut, Betriebsmittel, Kauf/Miete).
- **Tanksystem:** Bestehendes Tanksystem auf Traktoren, Mähdrescher & Hof-Betankung übertragen.
- **Reparatur & Wäsche (optional/modular):** Nur als saubere Erweiterungsschnittstelle vorsehen (nicht zwingend im MVP).

### 6. 3D-Erde & harte Physik-Grenzen (kritisch!)
- **Drecksloch-3D-Erde** bleibt erhalten (Wegdrücken, Verformung, Schmutz, spürbare Physik).
- **Harte Begrenzungen:**
  - Felder sind **ortsfest / nicht verschiebbar**.
  - **Kein unfreiwilliges Türme-Bauen / Aufschichten** von Erd-Klumpen oder Debris auf Felder (z. B. separates Feld-State-/Height-Layer, Clamping, Abbau-/Recycling-Limits). aber es soll das Feeling vom spiel trozdem erhalten bleiben. auf Fahrwegen kann es ruhig noch unenben werden

### Dein Output (bitte strukturiert)
1. **Ist-Zustand-Check:** Welche bestehenden Systeme/Dateien werden wiederverwendet und wo brauchen wir kleine Interfaces/Hooks?
2. **DLC-Architektur:** Ordner-/Modulstruktur + Datenfluss zwischen Hauptspiel und `Drecksloch-Farming`.
3. **Datenmodell:** Kompakte Strukturen für Felder (`geerntet | gepflügt | grubbert | gesät | erntereif`), Fruchtarten, Silo/Preise, Heu/Futter, Tiere, Tankstand, optionale Verschmutzung/Zustand.
4. **3D-Erde-Schutzkonzept:** Konkrete Strategie (inkl. Clamping/Layer-Trennung), damit Felder fest bleiben und keine Erd-Türme entstehen.
5. **MVP-Slice:** Kleinster spielbarer End-to-End-Loop (1 Feld, 1 Traktor + Grubber/Sämaschine/Mähdrescher, 1 Fruchtart + Verkauf, Tanksystem, 1 Tierart + Futter) – unterteilt in **kleine, direkt umsetzbare Schritte** (es so wenig tokens wie möglich verbaucht, falls du eine idee zum saren von tokens hast, wende sie an).

