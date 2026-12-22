# Christkindlziehen

[Wichtelrunde starten](https://dom1w.github.io/wichteln/)

Ein Gruppenlink für die ganze Runde. 2 bis 40 eindeutige Namen eintragen, optional gegenseitige Ausschlüsse festlegen und einmal auslosen. Jede Person gibt ihren Namen ein und öffnet ihren Brief. Holzkrippe und Alpendorf sind unabhängig vom Ergebnis umschaltbar.

**Für vertraute Gruppen.** Der Link enthält Namen und Zuordnung im URL-Fragment, unverschlüsselt und ohne Identitätsprüfung. Wer ihn hat, kann alle Ergebnisse lesen. Nur Spitznamen verwenden. Alte Links bleiben nach einer neuen Ziehung gültig.

## Namensliste einfügen

Komma, Zeilenumbruch und Semikolon lassen sich mischen.

```text
Anna K. + Franz F
Lisa, Max
Anna K + Lisa
```

Das ergibt vier Personen und zwei gegenseitige Ausschlüsse. Beim Eintragen und Öffnen zählen „Anna K.“, „Anna K“ und „anna k“ als dieselbe Person. „Anna M.“ ist eine andere Person. Paare müssen nicht zusätzlich als einzelne Namen angegeben werden. Die Liste der Ausschlüsse ist vor der Ziehung bearbeitbar.

## Entwicklung

- Lokal mit `python -m http.server 8000` starten. Die Seite läuft ohne Build und Backend.
- Auslosung und Linkformat mit `node test.mjs` prüfen (Node.js 24).
- GitHub Pages veröffentlicht den Stammordner von `main`.
- Die Auslosung versucht zuerst zufällige Permutationen. Bei engen Einschränkungen findet ein bipartites Matching eine gültige Lösung, falls möglich. Dabei sind nicht zwingend alle Lösungen gleich wahrscheinlich.

## Gestaltung

Die Holzkrippe ist ein KI-generiertes Bild. Das Alpendorf entsteht aus 3D-Geometrie mit Three.js, prozeduralem Himmel und Licht. Ohne WebGL zeichnet ein Software-Renderer dieselben Dreiecke. Tippen lässt Stern und Laterne leuchten. Streichen bewegt Schnee und Kamera. Three.js r180, Great Vibes, Cormorant Garamond und DM Sans werden lokal ausgeliefert. Lizenztexte stehen in [NOTICE.txt](NOTICE.txt).
