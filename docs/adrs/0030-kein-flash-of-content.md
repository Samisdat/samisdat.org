# ADR 0030: Kein Flash of Content, LCP zählt

Datum: 2026-12-11 · Status: Akzeptiert

## Kontext

Posts enthalten interaktive Bausteine, die Browser-APIs brauchen: Canvas,
WebGL (three.js), Pointer-Events. Der bequeme Weg ist, solche Bausteine nur
im Client zu rendern (`next/dynamic` mit `ssr: false`).

Am Beispiel `GamutComparison` im Farbschema-Post zeigt sich, was das kostet:

- Das Server-HTML enthält vom Baustein nichts. Erst nach der Hydration wird
  der ganze Kasten (Bühne, Steuerleiste, Bildunterschriften, rund 700 px)
  eingefügt und schiebt den Text darunter nach unten. Wer schon liest,
  verliert die Stelle.
- Danach bleibt die Bühne leer, bis der three.js-Chunk geladen und die
  Geometrie berechnet ist. Dann erscheinen die Körper schlagartig.

Ein Post ist Lesestoff. Ein Baustein, der nachträglich aufploppt, wirkt
kaputt, auch wenn er am Ende funktioniert. Liegt er im ersten Viewport,
verzögert er außerdem den Largest Contentful Paint: Das größte sichtbare
Element existiert erst, wenn JavaScript geladen und ausgeführt ist.

## Entscheidung

1. **Der Server rendert die endgültige Box.** Jeder Post-Baustein liefert im
   Server-HTML seinen vollständigen Rahmen: feste Abmessungen, Beschriftungen,
   Steuerung, Textalternative. `ssr: false` für einen ganzen Baustein ist
   nicht erlaubt. Nur der Teil, der Browser-APIs braucht, wird im Client
   nachgeladen, und zwar innerhalb eines Platzes, dessen Größe vorher
   feststeht.
2. **Statisch zuerst, dynamisch danach, ohne Sprung.** Bis der Client
   übernimmt, zeigt der Platz einen statischen Stand, der dem ersten
   Client-Frame entspricht (Bild, SVG oder vorberechneter Zustand). Der
   Client ersetzt ihn erst, wenn sein erster Frame gezeichnet ist, an gleicher
   Stelle in gleicher Größe. Ein Überblenden ist erlaubt, bei
   `prefers-reduced-motion` wird hart getauscht.
3. **LCP wird mitgedacht.** Was im ersten Viewport liegen kann, muss ohne
   JavaScript sichtbar sein und darf ein LCP-Kandidat sein: ein statisches
   Bild mit `width`/`height`, oberhalb des Falzes nicht `loading="lazy"`.
   Schwere Client-Teile (three.js, große Berechnungen) laden erst nach dem
   ersten Paint oder bei Sichtbarkeit und blockieren den LCP nicht.
4. **Kein Layout-Shift durch Bausteine.** Ein Post-Baustein trägt nichts zum
   Cumulative Layout Shift bei. Auch Lade-, Fehler- und Fallback-Zustände
   (kein WebGL, Reduced Motion) haben die Größe des fertigen Bausteins.

## Konsequenzen

- `GamutComparison` verstößt heute gegen 1, 2 und 4 und wird umgebaut.
- Bausteine mit WebGL oder Canvas brauchen einen statischen Stand. Wird er
  vorab erzeugt (z. B. als Bild per Skript), muss er neu erzeugt werden,
  sobald sich Modell, Startansicht oder Größe ändern.
- Der statische und der erste dynamische Stand müssen übereinstimmen:
  gleiche Startausrichtung, gleicher Bildausschnitt, gleiche Farben. Was nur
  im Client bekannt ist (z. B. Theme-abhängige Linienfarben), gehört nicht in
  den statischen Stand oder muss für beide Themes vorliegen.
- Geprüft wird auf dem Post mit Lighthouse bzw. der Performance-Ansicht der
  DevTools (CLS, LCP-Element und -Zeitpunkt), bevor ein neuer Baustein in
  einen Post kommt. Ein automatisches Gate gibt es noch nicht.
