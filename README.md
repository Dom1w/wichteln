# Christkindlziehen

[Wichtelrunde starten](https://wichteln.kettemer.net/)

Ein Gruppenlink für die ganze Runde. 2 bis 40 eindeutige Namen eintragen, optional gegenseitige Ausschlüsse festlegen und einmal auslosen. Jede Person gibt ihren Namen ein und öffnet ihren Brief.

**Für vertraute Gruppen.** Der Link enthält Namen und Zuordnung im URL-Fragment, unverschlüsselt und ohne Identitätsprüfung. Wer ihn hat, kann alle Ergebnisse lesen. Nur Spitznamen verwenden. Alte Links bleiben nach einer neuen Ziehung gültig.

## Namensliste einfügen

Komma, Zeilenumbruch und Semikolon lassen sich mischen.

```text
Anna K. + Franz F + Lisa + Max
Maria, Lukas
Eva + Paul
```

Das ergibt acht Personen und sieben gegenseitige Ausschlüsse. Innerhalb der Viererfamilie darf niemand jemand anderen aus der Familie ziehen. Für Eva und Paul gilt das Gleiche. Gruppen dürfen sich überschneiden. Bei `A+B, B+C` dürfen A und C einander ziehen. Beim Eintragen und Öffnen zählen „Anna K.“, „Anna K“ und „anna k“ als dieselbe Person. „Anna M.“ ist eine andere Person. Gruppenmitglieder müssen nicht zusätzlich einzeln angegeben werden. Die Liste der Ausschlüsse ist vor der Ziehung bearbeitbar.

## Entwicklung

- Lokal mit `python -m http.server 8000` starten. Die Seite läuft ohne Build und Backend.
- Auslosung und Linkformat mit `node test.mjs` prüfen (Node.js 24).
- GitHub Pages veröffentlicht den Stammordner von `main`.
- Die Auslosung versucht zuerst zufällige Permutationen. Bei engen Einschränkungen findet ein bipartites Matching eine gültige Lösung, falls möglich. Dabei sind nicht zwingend alle Lösungen gleich wahrscheinlich.

## Gestaltung

Die Holzkrippe und das Vorschaubild für Gruppenlinks sind KI-generiert. Ein Tippen auf das Jesuskind lässt ein goldenes Kreuz über der Krippe aufleuchten. Stern und Laterne reagieren auf Berührung. Streichen wirbelt den Schnee auf. Three.js r180, Great Vibes, Cormorant Garamond und DM Sans werden lokal ausgeliefert. Lizenztexte stehen in [NOTICE.txt](NOTICE.txt).
