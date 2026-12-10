# ADR 0029: Code ist First-Class-Content, keine Boxen

Datum: 2026-12-09 · Status: Akzeptiert

## Kontext

Das ist ein Dev-Blog. Code ist hier kein Einschub, sondern gleichrangig
mit dem Fließtext; oft ist er der eigentliche Inhalt.

Bisher steht Code trotzdem in Boxen:

- `CodeBlock` legt einen Rahmen (`surface.muted`) und Innenabstand um
  jedes Beispiel.
- Die Code-Panels der Farbschema-Bausteine (Snapshot, Farbhistorie)
  hatten einen eigenen, dunkleren Hintergrund (`syntax.background`) und
  einen Rahmen.

Eine Box markiert Code als Fremdkörper, den man aus dem Text herauslöst.
Sie verdoppelt außerdem ein Signal, das schon da ist: Code sieht durch
Monospace-Schrift und Syntaxfarben ohnehin anders aus als Prosa.

## Entscheidung

Code steht auf dem normalen Seitenhintergrund (`surface.default`), ohne
Box, ohne Rahmen und ohne eigenen Hintergrund. Fließtext und Code
unterscheiden sich ausschließlich durch

- die Schrift (Monospace statt Text-Font) und
- das Syntax-Highlighting.

Abstand nach oben und unten trennt einen Codeblock vom Absatz, nicht eine
Fläche. Lange Zeilen scrollen horizontal im Block, die Seite selbst nicht.

Das gilt für Codeblöcke in Posts (`CodeBlock`) und für Codebeispiele in
Post-Bausteinen (z. B. `SnapshotCode`, `HistoryCode`).

### Ausnahmen

Wo eine Komponente ein Werkzeug *abbildet*, gehört dessen Rahmen zum
Inhalt: Das Neovim-Mock-up (`SnapshotEditor`) behält Fensterrahmen,
Dateibaum und Statuszeile. Auch dort liegt der Code selbst auf
`surface.default`.

## Konsequenzen

- Syntaxfarben müssen auf `surface.default` lesbar sein. Das ist bereits
  die Fläche, gegen die `lint:contrast` die Inks prüft; das generierte
  Shiki-Theme setzt als Hintergrund schon `surface-default`.
- `syntax.background` bleibt für Ausgaben ohne Seite (Neovim, VS-Code-
  bzw. Hex-Themes); auf der Website wird es nicht verwendet.
- Rahmen und Innenabstand von `CodeBlock` sowie die Rahmen der Code-Panels
  in den Farbschema-Bausteinen entfallen. Die Umsetzung folgt separat.
- Ohne Box fehlt ein visueller Anker für Anfang und Ende eines Blocks.
  Reicht der Abstand im Lesetest nicht, ist der nächste Schritt eine
  typografische Lösung (z. B. Einzug), keine Fläche.
