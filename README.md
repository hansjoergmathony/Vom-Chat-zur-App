# Vom Chat zur App – Webseite zum Buch

Statische Seite für GitHub Pages: `index.html` (Prompts), `impressum.html`, `datenschutz.html`, dazu `styles.css`, `site.js`, `favicon.svg` und `cover.png`.
Nur diese Dateien gehören ins Repository. Keine Entwürfe, Buchquellen oder privaten Daten ablegen: Das Repository ist öffentlich.

## Beispiel-Seiten (Kapitel 10)
Quelle: `data/beispiele.json`. Seiten erzeugen im Hauptordner: `node build/build.mjs`. Das Skript schreibt `beispiele/` und `begleitprojekt/`; eine Demo wird eingebettet, sobald `apps/<slug>/index.html` existiert. Erzeugte Seiten nicht von Hand ändern.
