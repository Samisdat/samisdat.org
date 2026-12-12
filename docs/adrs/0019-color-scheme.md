# ADR 0019: Color Scheme als eigenes Paket

Datum: 2026-10-05 · Status: Akzeptiert

## Kontext

Das Farbschema lebt in `packages/ui-components/src/tokens/`:

- `color/primitives.ts`: 11 absolute OKLCH-Werte.
- `color/derived.ts`: Abstufungen per Relative Color Syntax
  (`oklch(from var(--primitive-ivory) calc(l - 0.07) c h)`), also erst im
  Browser berechnet. Namen adjektivisch (`deep`, `raised`, `muted`,
  `-on-dark`, `-on-light`).
- `themes.ts`: Rollen (`color-background-*`, `color-foreground-*`) und
  Farbtöne (`color-red` …) pro Theme, Light-Theme per
  `color-mix(… var(--theme-progress))` morphend.

Probleme:

- **Kein Werkzeug kennt die tatsächlichen Werte.** Kontrast steht nur
  geschätzt in `contrast.md`; Shiki, Terminal und Editor können keine
  Relative Color Syntax auswerten.
- **WCAG AA wird verletzt.** Nachgerechnet: `purple` auf dem
  Seitenhintergrund 3.99:1, `ivory-dim` 2.87:1, nahezu alle Akzente auf
  `aubergine-raised` unter 3:1. Sichtbar wurde das, als Codefarben aus
  Shiki im Fließtext genutzt wurden: Der Codeblock-Hintergrund ist dunkler
  als die Seite, die Farben waren nur gegen ihn abgestimmt.
- **Shiki-Theme ist defekt.** `getTextMateColorSchema` greift auf Keys zu,
  die `getColorHexMap()` nicht liefert (`darkestBg`, `lightFg`,
  `purpleAlpha66` …), ignoriert den Mode und liefert nur Dark.
- **Namespace-Kollision.** Panorama definiert eigene `--color-*`-Variablen
  (`--color-aubergine`).

Das Schema soll künftig geteilt werden: Website und Shiki jetzt,
nvim/zsh/herdr und LLM-CLIs (Claude, Gemini, OpenAI) später.

## Entscheidung

Neues Paket `@samisdat/color-scheme` (`packages/color-scheme`).

### Quelle und Build

- **Absolute OKLCH-Werte** sind die Quelle der Wahrheit. Ein Generator darf
  Skalen vorschlagen; committet werden die ausgeschriebenen Werte.
- **Format: W3C DTCG** (`*.tokens.json`, Spec 2025.10). Modes über den
  DTCG-Resolver (`*.resolver.json`, Modifier `mode`), nicht über das
  veraltete `$extensions.mode`.
- **Build und Lint: Terrazzo** (`@terrazzo/cli`, Plugins `css` und `js`).
  Ebene 1 wird per `exclude: ['color.**']` aus dem CSS entfernt; ein
  `transform` mit `transformAlias` setzt die Literale in die Aliase ein.
- **Generierte Artefakte werden committet** (`generated/`, als
  `linguist-generated` markiert). CI baut neu und prüft per
  `git diff --exit-code`.

### Drei Ebenen

| Ebene          | Inhalt                                                                                    | Im Web                        |
| -------------- | ----------------------------------------------------------------------------------------- | ----------------------------- |
| 1 · Wert       | Volle Skalen `50–950` (50 = hell)                                                         | keine CSS-Variable; TS-Import |
| 2 · Bedeutung  | `surface`, `text`, `ink.<hue>`, `ink.lapis`, `status`, `border`, `selection`, `highlight` | `--color-<pfad>`              |
| 3 · Einsatzort | geteilte Orte: `syntax.*`, später `terminal.*`                                            | `--color-<pfad>`              |

- **Ebene 1**: Skalen für `aubergine`, `ivory` (Eigennamen der
  Markenfarben) und generisch benannte Akzente (`red`, `orange`, `yellow`,
  `green`, `teal`, `cyan`, `blue`, `periwinkle`, `purple`, `pink`). Hue bleibt über die
  Skala konstant; Abweichungen werden in `$description` begründet. Im Web
  gelangt Ebene 1 nur per typisiertem TS-Import ins CSS (Linaria setzt das
  Literal ein, der Bundler verwirft Ungenutztes).
- **Ebene 2**: `ink.<hue>` ist der Satz lesbarer Akzentfarben mit
  Kontrastgarantie; `status.*` sind Aliase darauf.
    - Rollen: `surface.default|emphasis|raised|subtle|muted` und
      `text.default|emphasis|secondary|subtle|muted`. Die Modifier stammen aus
      dem bisherigen Schema und wurden für eine Migration ohne optische
      Änderung beibehalten.
    - `ink.lapis` (Skala `periwinkle`) ist die Kommentarfarbe. Kommentare
      sollen auf einen Blick erkennbar sein: eigener Farbton statt Grau,
      kursiv, und mindestens ΔE OK 0,08 zu jeder anderen Syntaxfarbe.
      Satzzeichen nutzen deshalb `text.secondary`, nicht das Grau von
      `text.subtle`.
    - `status.warning` zeigt auf `ink.copper`, nicht auf Gelb: Ein Gelb, das
      auf hellem Grund 4,5:1 erreicht, ist oliv und liest sich nicht mehr als
      Warnung.
    - Im Light Mode liegen die Inks auf der AA-Grenze (4,5:1) auf
      `surface.default`, L ≈ 0,46–0,53, Stufe 700 der Hue-Skalen. Die erste
      Light-Fassung war aus einem Tausch von Grund und Text entstanden und
      verlangte AAA für alle Inks (L 0,33–0,42); das machte Gelb und Orange zu
      Braun und das Schema ärmer als Dark. Vergleich mit 16 Light-Themes
      (`compare:themes`): kein Theme hat alle Inks bei AAA, GitHub High Contrast
      kommt auf 91 % der Zeichen, normale Themes liegen bei 0–57 %. Light
      verlangt AA, Dark erreicht AAA.
    - Der Light-Grund ist `linen` (L 0,93, warm, Hue 50), nicht mehr `ivory`
      (Dark-Text). Gelb im Sinne von „yellow“ ist auf hellem Grund bei 4,5:1
      nicht möglich; `ink.gold` ist dort ein Olivbraun.
    - Inks heißen nach Materialien (`ruby`, `copper`, `gold`, `jade`,
      `turquoise`, `steel`, `sapphire`, `amethyst`, `rose`, `lapis`), nicht nach
      Farbtönen, weil dieselbe Rolle in beiden Modes anders aussieht.
- **Ebene 3**: Geteilte Einsatzorte liegen im Paket. `syntax.*` folgt dem
  Vokabular der Neovim-Tree-sitter-Captures (`keyword`, `string`,
  `function`, `tag`, `tag.attribute` …), mit `fontStyle` neben der Farbe.
  App-spezifische Einsatzorte liegen im App-Package; für die Website
  bleibt Ebene 3 vorerst leer.
- **Modes**: dark und light, jeweils vollständig. Weitere Modes sind nur
  zusätzliche Daten.
- **Nur deckende Farben**, keine Alpha-Werte.

### Barrierefreiheit (WCAG 2.2 AA)

- Die Prüfmatrix wird aus Rollen generiert, nicht von Hand gepflegt:
    - `text.*` und `ink.*` auf jedem Surface mit `textTier: full`: ≥ 4.5:1
    - `border.strong`, `border.focus` auf `surface.default`: ≥ 3:1 (WCAG 1.4.11; gegen alle Surfaces nicht praktikabel, da dunkle Mid-Surfaces keine 3:1-Lücke für einen sichtbaren Rahmen lassen)
    - `syntax.*` auf `syntax.background` und `surface.default`: ≥ 4.5:1
- Surfaces tragen `textTier: full | ink | neutral-only`. Auf `neutral-only`
  stehen nur `text.default` und `text.emphasis`. Auf `ink` zusätzlich jedes
  `ink.*` und `syntax.*` (≥ 4.5:1). Im Dark Mode tragen `surface.raised`,
  `selection` und `highlight` `ink`, weil dort Inks und Syntaxfarben stehen
  (Selektion im Editor, Hervorhebung im Text); `ink.steel` hat mit 4.50:1 die
  knappste Marge, `ink.ruby` steht in der Baseline (siehe unten). Surface-spezifische Inks gibt es nicht: AAA auf diesen
  Flächen ergäbe Pastelltöne, die die Distinct-Lints nicht bestehen. Im Light
  Mode trägt nur `highlight` den Tier `ink` (heller, ΔE ≈ 0,05 zum Grund,
  Gate 0,045); `selection` bleibt `neutral-only` und kräftig (ΔE ≥ 0,10). Der Hintergrund wird automatisch in die
  Matrix aufgenommen, sobald `textTier` gesetzt ist.
- Auch `text.muted` und Code-Kommentare erfüllen 4.5:1.
- Ausnahmen (dekorativ, deaktiviert) stehen begründet im Token unter
  `$extensions["org.samisdat.a11y"].exempt`; so ist `surface.muted`
  ausgenommen, weil dort nur Rahmen und Fortschrittsbalken liegen.
- `contrast-baseline.json` nimmt bekannte Verstöße auf, damit eine
  Korrektur schrittweise erfolgen kann. Die Baseline darf nur schrumpfen;
  ein Eintrag, der inzwischen besteht, bricht den Lint. Sie enthält nur Dark
  `ink.ruby` und seine Aliase `syntax.keyword` und `syntax.diff-minus`.
- Der Code-Hintergrund `syntax.background` ist im Dark Mode dunkler als
  die Seite (`surface.emphasis`), im Light Mode heller (`surface.raised`).
  Weil Codefarben auch im Fließtext stehen, wird jede Syntaxfarbe auf
  beiden Flächen geprüft.
- Geprüft werden die Endpunkte des Theme-Morphings, nicht Zwischenframes.
- **APCA** war kurz ein zweites Gate (|Lc| ≥ 60 auf Code-Hintergrund und Seite,
  Ausnahmen per `apcaMin`). Stand 2026-10 entfernt: für einen privaten Blog
  übertrieben, WCAG 2 bleibt das einzige Gate. Zwei Gates aus zwei Modellen
  derselben Frage drängen jede Farbe in die strengere Schnittmenge.
- Seit 2026-12 zeigt das Storybook-Contrast-Grid APCA |Lc| (0.0.98G,
  `apcaLc` in `src/contrast.ts`) neben jedem WCAG-Verhältnis, nur zur
  Information. Besteht ein Paar WCAG, liegt aber unter Lc 45 (`APCA_FLAG`),
  markiert das Grid es als „APCA low“: ein Anlass zum Hinsehen, kein Fehler.
  Kein Lint liest den Wert.
- Dark `ink.ruby` ist `oklch(0.68 0.22 5.3)`, gesättigt statt aufgehellt: Es
  erreicht 5,44:1 auf `surface.default` und damit AA, nicht AAA. Auf den
  `ink`-Flächen (`surface.raised`, `selection`, `highlight`) und den
  nvim-Fills bleibt es unter 4,5:1; diese Paare stehen bewusst in der
  Baseline. Die übrigen Dark-Inks liegen auf `surface.default` über 7:1.

### Konsumenten

- **Website**: Das Paket liefert typisierte Werte pro Mode;
  `ui-components` rendert das CSS und behält das Morphing über
  `--theme-progress`.
- **Shiki**: Ein generiertes Theme setzt `var(--color-syntax-*)` als
  Farbe. Codeblock folgt dem Theme (hell im Light Mode); Inline-Code nutzt
  dieselben Variablen. Für Konsumenten ohne CSS erzeugt der Generator Hex
  pro Mode.
- **Panorama** (nicht Teil dieser Umsetzung): eigene DTCG-Datei im
  Panorama-Package, Namespace `--panorama-*`, nur Ebene 1, keine Modes,
  vom Kontrast-Lint ausgenommen, Eigennamen erlaubt.
- **nvim**: Basis bleibt tokyonight (Varianten `moon`/`day`), nicht ein
  eigenständiges Theme. Begründung: tokyonight deckt die Highlight-Gruppen
  der genutzten Plugins (Telescope/fzf, Gitsigns, Snacks, Trouble, Lazy,
  which-key) bereits ab und lässt sich über `on_colors`/`on_highlights`
  auf `syntax.*` aus diesem Paket umstellen. Verworfene Alternative: ein
  eigenständiges Theme ohne Abhängigkeit zu tokyonight — verworfen, weil
  dafür sämtliche Plugin-Highlight-Gruppen neu geschrieben werden müssten,
  ein deutlich größerer Scope ohne zusätzlichen Erkenntnisgewinn.

### Tooling

- **Storybook**: Contrast Grid (Pflichtpaare hervorgehoben, pro Mode),
  Paletten-Ansicht mit L/C-Kurve, Syntax-Vorschau (Codeblock und Fließtext
  mit Inline-Code).
- **Lints**:
    - Kontrast: Terrazzo `a11y/min-contrast`, Paare in `terrazzo.config.ts`
      generiert. Die Regel sieht nur den Default-Mode, deshalb läuft der
      Check einmal pro Mode (`MODE=dark|light`).
    - Gamut: Terrazzo `core/max-gamut` mit `gamut: 'srgb'`.
    - Skala (L monoton, Mindestabstand): eigenes Skript.
    - Unterscheidbarkeit: ΔE OK zwischen allen Inks pro Mode, Dark ≥ 0,08,
      Light ≥ 0,05 (`scripts/thresholds.ts`; das Light-Band ist bei AA schmaler,
      0,05 liegt am schwächeren Ende der gemessenen Light-Themes), eigenes
      Skript.
    - Architektur (`lint:colors`): keine Hex- und Farbliterale (`oklch()`,
      `rgb()`, `hsl()`), kein `var(--color-<palette>-<n>)` und keine alten
      Variablennamen in Komponenten.
- **Ausführung**: `pnpm lint:tokens` in CI, `pnpm dev:tokens` als Watch.
- **Farbfehlsichtigkeit** (vorher „später“, jetzt aktiv): Protanopie,
  Deuteranopie und Tritanopie simuliert (Machado 2009, Schweregrad 1);
  ΔE OK ≥ 0,04 (Dark) bzw. ≥ 0,02 (Light) zwischen allen Inks sowie zwischen
  Inks und `text.default` / `text.secondary`.
- **Später**: `terminal.*` (ANSI-Palette) für zsh, herdr und nvim;
  Farbnamen-Unterscheidbarkeit (Heer & Stone, c3-Modell).

### Migration

1. Paket mit Ebene 1; bestehende Werte auf Skalen gelegt, ohne visuelle
   Änderung.
2. Ebene 2 mit Alias-Brücke, Nutzungen migrieren, alte Variablen entfernen.
3. Storybook-Ansichten und Kontrast-Lint mit Baseline; neue Verstöße
   brechen CI.
4. Werte korrigieren, bis die Baseline leer ist.
5. Shiki über `syntax.*`, heller Codeblock, Inline-Code.

## Begründung

- **Absolute Werte** machen Kontrast prüfbar und Hex-Ausgaben für
  Nicht-Web-Konsumenten möglich.
- **DTCG** ist ein Austauschformat; Terrazzo, Style Dictionary, Figma und
  Tokens Studio lesen es. Ein Toolwechsel erfordert keine Datenmigration.
- **Terrazzo** bringt Kontrast- und Gamut-Lint sowie Modes mit; das Gate
  entsteht überwiegend aus Konfiguration, ergänzt um einen Lauf pro Mode.
- **Tailwind-Nummern** statt Adjektiven: allgemein bekannt, beliebig
  erweiterbar, keine Diskussion über „darker“ vs. „deeper“.
- **Ink auf Ebene 2** bündelt die Kontrastgarantie an einer Stelle;
  Shiki, Terminal und Website erben sie über Aliase.
- **Tree-sitter-Vokabular** für `syntax.*` erspart nvim später jede
  Übersetzung; die einzige Übersetzung ist die nach TextMate-Scopes.
- **CSS-Variablen im Shiki-Theme** lösen Theme-Wechsel, Morphing und
  Inline-Code mit einem Mechanismus.
- **Nur deckende Farben** halten das Schema portabel (Terminals können kaum
  Alpha) und die Kontrastprüfung deterministisch.

## Konsequenzen

- Hellere Flächen (`raised`, `emphasis`) tragen keine Akzentfarben als
  Text mehr; Callouts mit Inline-Code nutzen ein `full`-Surface.
- Die Website ändert sich in Phase 4 sichtbar.
- `color/derived.ts`, `colorVars.ts`, `colorProperties.ts`, `contrast.md`
  und der Workbench-Teil von `getTextMateColorSchema` entfallen.
- Generierte Dateien erscheinen in Diffs; GitHub klappt sie ein.
- ADR 0007 bleibt gültig; die Theme-Erzeugung wandert in das neue Paket.

## Umsetzung

Phase 6 — `border.*`, `selection`, `highlight`:

- `border.muted|default|strong|focus` pro Mode. `border.strong` und
  `border.focus` werden gegen `surface.default` mit min 3:1 geprüft (nicht
  gegen alle Surfaces: auf den hellsten Dark-Surfaces ist kein sichtbarer
  Rahmen mit 3:1 möglich).
- `selection` und `highlight` tragen `textTier: neutral-only`; die
  Kontrastmatrix prüft `text.default` und `text.emphasis` automatisch. (Im
  Dark Mode später auf `ink` angehoben, siehe „Barrierefreiheit“.)
- Alle Komponenten, die `surface.muted` als Rahmenfarbe nutzten (Card,
  PlaybackControl, Navi, Demo/Parallax), nutzen jetzt `border.default`.
  Der dekorative Navi-Scrollbalken nutzt `border.muted`.

Abweichungen bei der Umsetzung von Phase 5:

- Token-IDs von `syntax.*` ersetzen den Punkt im Capture-Namen durch `-`
  (`syntax.tag-attribute`, `syntax.diff-plus`), weil DTCG ein Token nicht
  zugleich als Gruppe erlaubt (`tag` und `tag.attribute`). Die CSS-Variable
  heißt dadurch ebenfalls `--color-syntax-tag-attribute`.
- `syntax.string-special` (Capture `string.special`) deckt Regex und
  Escape-Sequenzen ab.
- Das Shiki-Theme bleibt typstrukturell kompatibel zu `ThemeRegistration`,
  das Paket hängt nicht von `shiki` ab. `ui-components` re-exportiert es
  typisiert als `@samisdat/ui-components/utils/shikiTheme`.
- Der Scholion-Controller reicht die Variable des Token-Spans weiter statt
  der berechneten Farbe, damit Linien und Lemmas bei Theme-Wechsel und
  Morphing mitlaufen.
