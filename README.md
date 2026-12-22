# Christkindlziehen

[Wichtelrunde starten](https://wichteln.kettemer.net/)

Ein Gruppenlink für die ganze Runde. Trage 2 bis 40 eindeutige Namen ein, lege bei Bedarf fest, wer einander nicht ziehen darf, und lose einmal aus. Jede Person gibt ihren Namen ein und öffnet ihren Brief.

**Für vertraute Gruppen.** Der Link enthält Namen und Zuordnung im URL-Fragment, unverschlüsselt und ohne Identitätsprüfung. Wer ihn hat, kann alle Ergebnisse lesen. Nur Spitznamen verwenden. Alte Links bleiben nach einer neuen Ziehung gültig.

## Namensliste einfügen

Schreib jeden Namen in eine eigene Zeile. Verbinde die Namen von Personen, die einander nicht ziehen dürfen, in derselben Zeile mit `+`.

```text
Anna K. + Franz F + Lisa + Max
Maria
Lukas
Eva + Paul
```

Das ergibt acht Personen und sieben Paare, die einander nicht ziehen dürfen. Innerhalb der Viererfamilie darf niemand jemand anderen aus der Familie ziehen. Für Eva und Paul gilt das Gleiche. Gruppen dürfen sich überschneiden. Steht in einer Zeile `A+B` und in der nächsten `B+C`, dürfen A und C einander ziehen. Beim Eintragen und Öffnen zählen „Anna K.“, „Anna K“ und „anna k“ als dieselbe Person. „Anna M.“ ist eine andere Person. Gruppenmitglieder müssen nicht zusätzlich einzeln angegeben werden. Unter „Wichtelregeln“ kannst du vor der Ziehung Paare hinzufügen oder entfernen.

## Einladung teilen

„Einladung kopieren“ und „Teilen“ verwenden denselben Text. Die Teilnehmerliste zeigt mit `+`, wer einander nicht ziehen darf. Den Link allein kannst du im Linkfeld markieren.

Für eine neue Runde kannst du die komplette Einladung ins Namensfeld einfügen. Die App übernimmt die Namen und alle mit `+` verbundenen Gruppen. Danach kannst du die Liste ändern und neu auslosen. Der alte Link bleibt gültig.

## Entwicklung

- Lokal mit `python -m http.server 8000` starten. Die Seite läuft ohne Build und Backend.
- Auslosung und Linkformat mit `node test.mjs` prüfen (Node.js 24).
- GitHub Pages veröffentlicht den Stammordner von `main`.
- Die Auslosung versucht zuerst zufällige Permutationen. Bei engen Einschränkungen findet ein bipartites Matching eine gültige Lösung, falls möglich. Dabei sind nicht zwingend alle Lösungen gleich wahrscheinlich.

## Gestaltung

Die Holzkrippe und das Vorschaubild für Gruppenlinks sind KI-generiert. Three.js r180, Great Vibes, Cormorant Garamond und DM Sans werden lokal ausgeliefert. Lizenztexte stehen in [NOTICE.txt](NOTICE.txt).
