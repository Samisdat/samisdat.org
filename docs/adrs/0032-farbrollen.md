# ADR 0032: Rollenmodell für das neue Farbschema

Datum: 2026-12-12 · Status: Akzeptiert · Ersetzt in ADR 0019 die Rollen der
Ebene 2 und die Prüfmatrix (Abschnitt „Barrierefreiheit“)

## Kontext

Das Farbschema aus ADR 0019 ist über Wochen durch Korrekturen gewachsen:
Rollen aus der Migration (`surface.subtle|muted|emphasis`), eine eigene
Code-Fläche, die ADR 0029 abgeschafft hat, Neovim-Sonderfüllungen
(`nvim.cursorline`, `nvim.visual`) und Komponenten, die `ink.*` direkt als
Link-, Marken- oder Demo-Farbe benutzen. Das Schema wird deshalb in einem
Durchgang neu entwickelt. Vorher steht fest, welche Rollen es gibt, worauf
sie zeigen und welchen Kontrast sie halten.

Das Dark-Theme ist zugleich das Neovim-Theme. Dieselben Rollen speisen
Website, Shiki, Neovim, Ghostty, herdr, Claude Code und pi.

Das Modell wurde gegen GitHub Primer, Material 3, Catppuccin, die
Neovim-Highlight-Gruppen und die VS-Code-Theme-Farben geprüft
(`docs/research/color-role-model.md`).

## Entscheidung

### Grundsätze

- Gamut ist sRGB. `core/max-gamut` bleibt `srgb`; P3 kann später als eigener
  Schritt folgen.
- Gate ist WCAG 2. APCA ist höchstens Information: Das APCA-Gate im Oktober
  (Lc ≥ 60) hat die Dark-Inks aufgehellt und damit ausgebleicht.
- Rollen zeigen auf Inks oder neutrale Stufen, nie direkt auf Primitive.
  Ausnahmen stehen unten.
- Eine Rolle meint in Dark und Light dasselbe. Die Richtung (heller oder
  dunkler) gehört nicht zur Definition.
- Mehrere Rollen dürfen sich eine Ink teilen.

### Flächen

| Rolle             | Web                               | Neovim und Terminal                                       | trägt           |
| ----------------- | --------------------------------- | --------------------------------------------------------- | --------------- |
| `surface.default` | Seite, Code (ADR 0029)            | `Normal`, `SignColumn`, Terminal-Hintergrund              | Text, alle Inks |
| `surface.raised`  | Navi, Karten, Popups, `highlight` | Floats, `Pmenu`, `StatusLine`, `CursorLine`, `DiffChange` | Text, alle Inks |
| `selection`       | `::selection`                     | `Visual`, Auswahl in Floats und Pickern, Terminal-Auswahl | Text, alle Inks |
| `diff.add`        | `+`-Zeilen                        | `DiffAdd`, `DiffText`                                     | Text, alle Inks |
| `diff.delete`     | `-`-Zeilen                        | `DiffDelete`                                              | Text, alle Inks |

- `surface.default` ist die Grundfläche. `surface.raised` hebt sich davon ab;
  im Dark Mode ist es heller, die Richtung im Light Mode fällt beim
  Light-Durchlauf.
- `selection` ist eine getönte Füllung, etwa so hell wie raised, mit anderem
  Farbton und mehr Chroma. Die Auswahl in einem Float (`PmenuSel`,
  `FzfLuaCursorLine`, die Auswahl in blink.cmp und im Snacks-Picker) ist
  `selection`, damit sie sich vom Float abhebt.
- `diff.add` und `diff.delete` sind ein schwacher Grün- bzw. Rotstich, etwa
  so hell wie raised. Neovim behält die Syntaxfarben auf Diff-Zeilen, deshalb
  tragen sie alle Inks.
- Bekannte Grenze: Eine echte CursorLine in einem Float-Fenster liegt raised
  auf raised und ist unsichtbar.

### Text

| Rolle            | Einsatz                                                                                             | Ziel  |
| ---------------- | --------------------------------------------------------------------------------------------------- | ----- |
| `text.emphasis`  | Überschriften, Inline-Code, `MatchParen`                                                            | ≥ 7   |
| `text.default`   | Fließtext, `syntax.variable`                                                                        | ≥ 7   |
| `text.secondary` | `syntax.operator`, `syntax.punctuation`                                                             | ≥ 4.5 |
| `text.subtle`    | Metadaten, Datum, Bildunterschriften, Zeilennummern, `ansi8`                                        | ≥ 4.5 |
| `text.muted`     | nur deaktivierte Elemente und Dekoration (`NonText`, `Whitespace`, Einrückungslinien, Trennzeichen) | ≥ 3   |
| `text.on-ink`    | Schrift auf einer Ink-Fläche                                                                        | ≥ 4.5 |

- `text.muted` nutzt die Ausnahme aus WCAG 1.4.3 für inaktive Elemente und
  Dekoration. Zeilennummern und Autosuggestions tragen Information und
  stehen deshalb auf `text.subtle`.
- `text.on-ink` ist `surface.default`. Der WCAG-Kontrast ist symmetrisch, das
  Ink-Gate auf default deckt es also mit ab. Als Fläche dient nur die Ink
  selbst, keine andere Stufe ihrer Rampe.
- Lassen sich `text.secondary` und `text.subtle` in der neutralen Rampe nicht
  sichtbar trennen, werden sie zusammengelegt.

### Inks und ihre Rollen

Sechs Farbtöne gibt das Terminal vor, dazu eine 7. Ink und die Kommentarfarbe.

| Ink       | Syntax                              | weitere Rollen                                                            | Terminal |
| --------- | ----------------------------------- | ------------------------------------------------------------------------- | -------- |
| Rot       | keyword, diff-minus                 | `status.danger`, `brand.secondary` (Logo, aktive Navi, Anführungszeichen) | 1        |
| Gelb      | parameter                           | `status.warning`, `match` (alle Suchtreffer), `control`                   | 3        |
| Grün      | string, number, constant, diff-plus | `status.success`                                                          | 2        |
| Cyan      | type, string-special                | `link`, `brand.primary`, `border.focus`                                   | 6        |
| Blau      | function                            | `status.info`, „geändert“ am Rand                                         | 4        |
| Magenta   | tag                                 |                                                                           | 5        |
| 7. Ink    | property, tag-attribute             |                                                                           |          |
| Kommentar | comment (kursiv, wenig Chroma)      | `status.hint`                                                             |          |

- `match.current` (aktueller Treffer) ist die 7. Ink oder Rot, jeweils mit
  `text.on-ink`. Es gibt keine eigene Trefferfläche.
- `cursor` ist eine eigene Rolle mit eigener Ink-Wahl, `cursor.text` ist
  `text.on-ink`. Der Cursor muss sich von `match` und `match.current`
  unterscheiden.
- Die Farbtöne liegen in einem Raster von etwa 51°; der genaue Farbton jeder
  Ink fällt bei der Entwicklung.
- `MatchParen` ist fett und unterstrichen in `text.emphasis`.

### Weitere Rollen

- `border.focus` ist Cyan. `border.strong` umrandet Bedienelemente.
  `border.default` und `border.muted` sind dekorativ; `border.muted` bekommt
  einen eigenen Wert statt eines Alias auf eine Fläche.
- `demo.1` bis `demo.7` zeigen in fester Reihenfolge auf die sieben Inks;
  benachbarte Nummern liegen im Farbton weit auseinander. Demos und
  Regenbogen-Klammern nutzen sie statt `ink.*`.
- `shadow` ist eine deckende Farbe; die Transparenz kommt erst beim Einsatz
  dazu (`color-mix`).
- Bedienelemente: PlaybackControl ist `control` mit `text.on-ink`, in Dark
  Gold, in Light Rose (Gold wirkt auf hellem Grund olivbraun); der
  InteractionGhost ist `link`. Hover bekommt keine eigene Farbrolle, sondern eine stärkere
  Unterstreichung oder `text.emphasis`.
- Terminal: `ansi0` ist `surface.raised`, `ansi7` `text.default`, `ansi8`
  `text.subtle`, `ansi15` `text.emphasis`. Die Brights 9 bis 14 sind eine
  Stufe heller in derselben Rampe wie 1 bis 6.

### Gates

| Was                                    | Ziel                        |
| -------------------------------------- | --------------------------- |
| jede Ink auf allen fünf Flächen        | ≥ 4.5, Rot ausgenommen      |
| jede Ink auf `surface.default`         | Ziel ≥ 7, Rot darf darunter |
| `border.focus` auf allen fünf Flächen  | ≥ 3 (WCAG 1.4.11)           |
| `border.strong` auf default und raised | ≥ 3                         |
| Text                                   | siehe Tabelle oben          |

Rot ist die einzige Ausnahme: `oklch(0.68 0.22 5.3)` erreicht 5,48 auf
default und 3,30 auf raised. Ein Rot, das auf raised 4,5 schafft, braucht
L ≈ 0,76; es wird rosa und fällt bei Tritanopie mit dem Orange zusammen
(ΔE OK 0,023). Ein kräftiges Rot hat Vorrang. Die Rot-Paare auf den Füllungen
stehen in der Baseline; Keywords gleichen den Kontrast mit Gewicht 650 aus.

### Bewusste Ausnahmen von „Rollen zeigen nicht auf Primitive“

- Dekorative Grafiken (Metallverlauf und Front der BlogCollectorCard,
  Parallax Rays) nehmen Stufen der neutralen Rampe direkt.
- Komponenten, deren Inhalt das Schema selbst ist (ColorSpace-Charts,
  InkWheel), nutzen `ink.*` direkt.
- Die Terminal-Brights zeigen auf eine Stufe der Rampe oder auf eigene
  `ink.*-bright`-Tokens.

### Gestrichen

| Rolle                                                    | Grund                                                                                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `surface.emphasis`                                       | Eine Stufe unter default zwingt default heller und senkt den Kontrast aller Inks. Bedeutete in Dark „vertieft“, in Light „kräftig“. Der Hauptgrund `syntax.background` ist weg. |
| `surface.subtle`, `surface.muted`                        | Wurden als Rahmen oder Grafikfarben benutzt, nie als Fläche für Inhalt.                                                                                                         |
| `syntax.background`                                      | Code liegt auf der Seite (ADR 0029), in Neovim auf `Normal`.                                                                                                                    |
| `diff.change`                                            | `DiffChange` ist raised, `DiffText` ist `diff.add`, wie Neovims `DiffTextAdd` und die Diff-Ansichten von VS Code und GitHub.                                                    |
| `nvim.cursorline`, `nvim.visual`                         | Ersetzt durch `highlight` (= raised) und `selection`.                                                                                                                           |
| Copper als Warnfarbe                                     | Copper bleibt als 7. Farbton (property, tag-attribute); warning wird Gelb. Steel und Amethyst entfallen.                                                                        |
| eigene Trefferfläche (`match` als Füllung)               | Jede weitere Fläche verschärft das Ink-Gate.                                                                                                                                    |
| Statusflächen, Diff auf Wortebene, Scrim, inverse Fläche | Kein Bedarf; kommen bei Bedarf nach dem Muster der Diff-Füllungen.                                                                                                              |

## Begründung

- **Wenige Flächen.** Jede Fläche, auf der Inks stehen, ist eine weitere
  Bedingung für alle sieben Inks. Fünf Flächen lassen gesättigte Farben zu.
  Deshalb nutzen Suche, Auswahl in Floats und `DiffChange` bestehende Flächen.
- **Geteilte Inks.** Sieben Farbtöne statt zehn geben größere Abstände im
  Farbkreis. Das ist der direkte Weg, die Distinct- und CVD-Lints zu bestehen.
- **Rollen statt Ink-Namen.** Link, Marke, Fokus und Demos hängen an Rollen.
  Zieht eine Syntaxrolle auf eine andere Ink, ändern sich Logo und Demos nicht
  mit.
- **Bestätigt durch den Vergleich.** Mehrere Rollen auf einem Farbton
  (Catppuccin), Code ohne eigene Fläche (Neovim, VS Code) und kein
  `diff.change` (VS Code, Primer `diffBlob`) sind gängige Praxis.

## Konsequenzen

- Bewusste Abweichungen von der Praxis: Es gibt keine Fläche unter default
  (Primer `inset`, Catppuccin Mantle/Crust haben eine), und Operatoren sind
  neutral (Catppuccin färbt sie).
- Folgende Stellen ziehen auf neue Rollen um: Verbraucher von
  `surface.emphasis|subtle|muted` (BlogCollectorCard, BrowserChrome,
  PointerMarker, HueSlice, Rays, DemoCanvas, HillsView, CodeBlock), direkte
  `ink.*`-Nutzer (Link, Navi, Quote, Scholion, globalstyle, DemoBox,
  PlaybackControl, InteractionGhost, die Demos) und die Plugins für Neovim,
  Ghostty, herdr, Claude Code, pi und Artifact-CSS. Die herdr-Slots
  `overlay0|1`, `panel_bg`, `sidebar_bg` und `surface_dim` brauchen eine neue
  Zuordnung; vorher prüfen, was herdr damit zeichnet.
- Die DemoBox schrumpft von acht auf sieben Varianten.
- Lints: Das Ink-Gate prüft fünf Flächen, `border.focus` und `border.strong`
  bekommen ein 3:1-Gate, `textTier` entfällt. `lint-fill` hält selection,
  raised und default auseinander. Das Füllungspaar `diff.add`/`diff.delete`
  ist bei Deuteranopie knapp und steht als Ausnahme im CVD-Lint; die `+`/`-`
  am Rand tragen die Unterscheidung.
- Offen für den Light-Durchlauf: ADR 0019 setzt `status.warning` im Light
  Mode auf Copper, weil ein Gelb mit 4,5:1 auf hellem Grund oliv wird. Mit
  Gelb als warning stellt sich die Frage dort neu.
- Die Namen der Inks (heute Materialnamen nach ADR 0019) fallen mit den
  Farbtönen.
