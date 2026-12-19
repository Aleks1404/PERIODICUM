# PERIODICUM

Monochrome Chemie-Lernplattform mit Apple-inspiriertem Liquid-Glass-Design. Alle Texte sind deutsch.

## Befehle

```bash
npm install     # Abhängigkeiten installieren
npm run dev     # Entwicklungsserver
npm run build   # Produktions-Build nach dist/
npm run preview # Build lokal ansehen
npm test        # Automatische Tests (Vitest)
```

## Entwicklungsstand

- **Glas-System:** Hintergrund-Blur als Hauptmaterial, dunkel-transparent im Dark Mode, dezent-transparent im Light Mode, feine Kanten, weiche Schatten. Qualitätsstufen hoch/mittel/niedrig, Fallback ohne `backdrop-filter`.
- **Quiz (8 Modi):** Auswahlseite, 4 Antworten, 3 Leben bzw. 60 s, Punkte, Fragenzähler, Fortschrittsbalken, Feedback, Ergebnis, Fehler-Review, Neustart, Tasten 1–4, Rekorde. Jedes der 118 Elemente kommt pro Durchgang genau einmal.
- **3D-Atom** (`#/labor?t=atom`): Kern aus Protonen/Neutronen, Schalen, animierte Elektronen, Drehen/Zoomen, Pause, Tempo, Elementauswahl.
- **3D-Periodensystem:** im Periodensystem per „3D-Ansicht“; 118 Kacheln, Drehen/Zoomen/Verschieben, Hover, Klick öffnet Details.
- **Moleküle** (`#/labor?t=molekuel`): H₂, O₂, N₂, H₂O, CO₂, NH₃, CH₄, C₂H₄ mit Literaturgeometrien, Kugel-Stab/Kalotten, Atomauswahl.
- Tests: `npm test` (Daten, Quiz-Engine, Quiz-UI in jsdom, Atom-/Molekülgeometrie).

## Bekannte Grenzen
- Die 3D-Szenen und das Glas-Aussehen wurden nicht in einem echten Browser geprüft (nur Logik- und DOM-Tests).
- Elektronenkonfiguration ohne Ausnahmen (Cr, Cu …); Kern bei schweren Atomen auf max. 90 Kugeln skaliert.
- Datenfelder wie Dichte, Schmelzpunkt, Entdeckung fehlen noch. Quiz-Modi gibt es nur für Symbol/Ordnungszahl/Name.
- Noch offen aus der Ursprungsspezifikation: Erfolge/XP, Statistikseite, weitere Quiz-Arten, PWA/Offline.
- Three.js-Chunk ca. 190 kB gzip, wird nur für die 3D-Seiten nachgeladen.

Kleiner Punkt vom owner:
bitte hostet diese website nicht öffentlich, ihr könnt sie privat hosten aber nicht mit einer echten addresse, nur lokal hosten! Danke
