# @samisdat/color-scheme

Gemeinsames Farbschema für Website, Shiki und später Terminal/Editor. Entscheidungen: [ADR 0019](../../docs/adrs/0019-color-scheme.md), Rollenmodell: [ADR 0032](../../docs/adrs/0032-farbrollen.md).

Quelle der Wahrheit sind absolute OKLCH-Werte im W3C-DTCG-Format (`tokens/*.tokens.json`). [Terrazzo](https://terrazzo.app) lintet und erzeugt daraus die committeten Artefakte in `generated/`.

## Ebenen

| Ebene          | Inhalt                                                                                                                                                                                                                       | Status                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1 · Wert       | Skalen `50–950` (50 = hell). Dark: `plum`, `ivory`, `ruby`, `copper`, `gold`, `jade`, `turquoise`, `sapphire`, `rose`, `lapis`. Light nutzt bis zu seinem Umbau noch die alten Skalen (`aubergine`, `linen`, `red` … `pink`) | vorhanden (`tokens/primitives.tokens.json`)                          |
| 2 · Bedeutung  | Rollen nach ADR 0032: `surface`, `selection`, `diff`, `text`, `ink`, `status`, `border`, `link`, `brand`, `control`, `cursor`, `match`, `demo`, `shadow`                                                                     | vorhanden (`tokens/dark.tokens.json`, `tokens/light.tokens.json`)    |
| 3 · Einsatzort | `syntax.*`, `terminal.*`                                                                                                                                                                                                     | vorhanden (in `tokens/dark.tokens.json`, `tokens/light.tokens.json`) |

Ebene 1 wird nie zu einer CSS-Variable. Im Web gelangt sie als typisierter Import ins CSS:

```ts
import { ivory } from '@samisdat/color-scheme/primitives';

const Box = styled.div`
    background: ${ivory[200]};
`;
```

Importe immer über die Subpfade `@samisdat/color-scheme/primitives`, `/semantic`, `/shiki`, `/contrast`. Einen Sammel-Export gibt es bewusst nicht: wyw-in-js (Linaria) kennt für eine reine Re-Export-Datei keinen Abhängigkeitsgraphen und bricht den Build mit `UnknownDependencyGraphResetError` ab.

Welcher alte Name (`ivory-soft`, `red-on-light` …) auf welcher Stufe gelandet ist, steht im `$description` der jeweiligen Stufe.

## Farbe hinzufügen oder ändern

1. Wert in `tokens/primitives.tokens.json` ändern. Token-IDs: `color.<hue>.<step>`. Wert als `{"colorSpace": "oklch", "components": [L, C, H]}` mit L in 0–1.
2. Neue Hue zusätzlich in `HUES` in `scripts/shared.ts` eintragen.
3. `pnpm lint:tokens` im Repo-Root ausführen; das baut `generated/` neu. Geänderte Dateien in `generated/` mit committen.

Regeln (werden gelintet): Werte liegen in sRGB (`core/max-gamut`), L fällt von 50 nach 950 strikt, benachbarte Stufen unterscheiden sich um mindestens ΔL 0,02, jede Hue hat alle elf Stufen. Die Hue bleibt über die Skala konstant; Abweichungen stehen begründet im `$description`.

Für eine neue Hue schlägt `pnpm --filter @samisdat/color-scheme generate:scale` eine Skala vor (gemeinsame L-Kurve, Chroma zu den Enden hin abnehmend). Das Skript gehört nicht zum Build; die ausgeschriebenen Werte werden committet und von Hand nachgezogen. Achtung: `generate:scale --write` überschreibt die Token-Datei.

## Skripte

Im Package (`pnpm --filter @samisdat/color-scheme <script>`):

| Skript              | Zweck                                                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build`             | `tz build`: Lint plus `generated/` neu erzeugen                                                                                                                                    |
| `lint`              | `tz check` (Terrazzo-Regeln), `scripts/lint-scale.ts`, `lint:contrast`, `scripts/lint-distinct.ts`, `scripts/lint-cvd.ts`, `scripts/lint-fill.ts`                                  |
| `lint:contrast`     | Kontrast-Lint pro Mode plus Baseline-Konsistenz (siehe unten)                                                                                                                      |
| `contrast:baseline` | `contrast-baseline.json` aus den aktuellen Werten neu erzeugen                                                                                                                     |
| `names:inks`        | Namensdistanz der Inks nach c3 (Heer & Stone) pro Mode ausgeben, nur Anzeige (siehe „Farbnamen“)                                                                                   |
| `compare:themes`    | Syntaxfarben gegen bekannte Shiki-Themes messen und ranken, Bericht nach `reports/theme-compare/index.html` (gitignored; Methode und Grenzen in `scripts/theme-compare/README.md`) |
| `snapshot <id>`     | Aktuellen Stand für einen Blogpost einfrieren: misst alles aus den Tokens und schreibt `packages/website/content/snapshots/<id>.json` (siehe „Snapshot für Blogposts“)             |
| `ramps`             | Rampen der Dark-Familien aus `scripts/ramps.ts` ausgeben, `--write` schreibt sie in `primitives.tokens.json` (danach oxfmt)                                                        |
| `dev`               | `tz build --watch`                                                                                                                                                                 |
| `generate:scale`    | Skalenvorschlag ausgeben (`--write [datei]`, `--migration`)                                                                                                                        |

Im Repo-Root: `pnpm lint:tokens` (build, lint und Prüfung, dass `generated/` aktuell ist; läuft in CI), `pnpm dev:tokens` (Watch).

## Kontrast (WCAG 2.2)

Die Prüfmatrix wird aus den Token-Dateien abgeleitet (`src/contrast.ts`, Export `@samisdat/color-scheme/contrast`), pro Mode, nicht von Hand gepflegt. Grundlage ist das Rollenmodell aus ADR 0032 mit fünf Flächen: `surface.default`, `surface.raised` (= `highlight`), `selection`, `diff.add`, `diff.delete`.

- Text auf allen fünf Flächen mit dem Ziel seiner Rolle: `text.emphasis` und `text.default` ≥ 7, `text.secondary` und `text.subtle` ≥ 4,5, `text.muted` ≥ 3 (nur für Deaktiviertes und Dekoration, was WCAG 1.4.3 ausnimmt)
- jedes `ink.*` und jedes `syntax.*` auf allen fünf Flächen ≥ 4,5
- `text.on-ink` auf jedem `ink.*` ≥ 4,5 (Badges, invertierte Suche, Cursor-Zelle)
- `border.focus` auf allen fünf Flächen ≥ 3, `border.strong` auf `surface.default` und `surface.raised` ≥ 3 (WCAG 1.4.11)
- `status.*`, `link`, `brand.*`, `control`, `demo.*`, `cursor` und `match*` sind Aliase auf Inks und werden nicht doppelt geprüft
- Tokens mit `$extensions["org.samisdat.a11y"].exempt` (Begründung als String) sind ausgenommen

Pair-IDs haben die Form `dark:text.muted/surface.default`.

**Lint** (`lint:contrast`, Teil von `lint` und damit von `pnpm lint:tokens`): Terrazzos `a11y/min-contrast` sieht nur den Default-Mode. Deshalb lädt `terrazzo.contrast.config.ts` Primitives plus genau eine Mode-Datei und läuft zweimal (`MODE=dark|light`) über Matrix minus Baseline. Danach prüft `scripts/lint-contrast.ts`, dass jeder Baseline-Eintrag noch in der Matrix existiert und noch fehlschlägt. Terrazzo nennt Paare nur mit Index (`Pair 6 failed`); Reihenfolge ist die der Matrix. Terrazzo kennt nur 4,5 und für große Schrift 3; Paare mit Ziel 3 laufen dort als `largeText`, die 7er-Ziele prüft `scripts/lint-contrast.ts` exakt.

**Baseline** (`contrast-baseline.json`): bekannte, begründete Verstöße mit ihrem Verhältnis. Dark: nur `ink.ruby` (und die Syntaxrollen darauf) auf raised, `selection` und den Diff-Füllungen; ein helleres Rot würde rosa. Light: Übergangspaare bis zum Light-Umbau, vor allem auf der zu kräftigen Light-`selection`. Workflow:

1. Wert korrigieren (`tokens/*.tokens.json`), `pnpm lint:tokens`.
2. Meldet der Lint „now passes, remove from baseline“: `pnpm --filter @samisdat/color-scheme contrast:baseline` ausführen und die kleinere Datei committen.
3. Die Datei nie von Hand vergrößern; ein neuer Verstoß ist zu beheben, nicht einzutragen.

**Unterscheidbarkeit der Inks** (`scripts/lint-distinct.ts`, Teil von `lint`): Kontrast zur Fläche allein trennt die Farbtöne nicht. Der Lint prüft pro Mode paarweise die Distanz aller `ink.*` im OKLab (Euklidisch, ΔE OK, `culori` `differenceEuclidean('oklab')`), verglichen ohne Rundung (der Rohwert zählt), und nennt fehlschlagende Paare mit Namen und Werten. Schwellen pro Mode in `scripts/thresholds.ts`: **Dark ≥ 0,08, Light ≥ 0,05**. Light ist niedriger, weil Inks auf hellem Grund bei AA (4,5:1) nur ein schmales Helligkeitsband haben (L ≲ 0,52); Die 0,05 liegen am schwächeren Ende der mit `compare:themes` gemessenen Light-Themes (kleinste Akzent-Distanz dort 0,053–0,099). Die Ausgabe nennt das aktuelle Minimum. `ink.lapis` (Kommentar) ist Teil der Inks.

**Farbfehlsichtigkeit** (`scripts/lint-cvd.ts`, Teil von `lint`): Unter Farbfehlsichtigkeit fallen Ink-Paare zusammen, die für normales Sehen klar getrennt sind. Der Lint simuliert pro Mode Protanopie, Deuteranopie und Tritanopie (`culori` `filterDeficiencyProt(1)`, `filterDeficiencyDeuter(1)`, `filterDeficiencyTrit(1)`; Machado 2009, Schweregrad 1) und verlangt ΔE OK ≥ 0,04 im Dark und ≥ 0,02 im Light (OKLab, Euklidisch; `scripts/thresholds.ts`)

- für jedes Paar aus allen `ink.*` (inkl. `ink.lapis`)
- zwischen jedem `ink.*` und `text.default` / `text.secondary`

Fehlschlagende Paare erscheinen mit Simulationstyp, Originalwert und simuliertem Hex. Schwelle 0,04 ist niedriger als die 0,08 ohne Simulation, weil die Simulation Farbraum nimmt; vorher lag das Minimum bei 0,016 (dark) bzw. 0,019 (light). Verglichen wird der Rohwert, ohne Rundung. Die Diff-Füllungen prüft der Lint nicht: `diff.add` und `diff.delete` liegen unter Deuteranopie nah beieinander, die `+`/`-`-Marker tragen den Unterschied (dokumentierte Ausnahme, ADR 0032). Die Light-Schwelle 0,02 liegt über dem Minimum von Solarized, Catppuccin und Rosé Pine (0,010–0,014), unter dem von Kanagawa (0,049).

**Kommentare** (zweiter Teil von `lint-distinct.ts`): `syntax.comment` muss sich von jedem anderen Syntax-Vordergrund (alle `syntax.*`) um ΔE OK ≥ 0,08 unterscheiden, pro Mode. So bleibt ein Kommentar auch gegen textbasierte Syntaxfarben (`variable`, `operator`, `punctuation`) eindeutig.

**Storybook** (`pnpm storybook`, Gruppe „Color Scheme“): _Contrast Grid_ (Vordergründe × die fünf Flächen pro Mode, Pflichtpaare umrandet und gegen ihr eigenes Ziel bewertet, übrige abgedunkelt, Baseline markiert), _Palette_ (Skalen mit L/C-Kurve, Ebene 2 mit Alias und Wert) und _Syntax Preview_ (Codeblock und Inline-Code in hell/dunkel; das Contrast Grid hat zusätzlich je Mode einen Abschnitt „Syntax“). Die Daten kommen aus `generated/` und dem Kontrast-Modul, nicht aus berechnetem CSS.

## Ink-Namen

`ink.*` heißt nach Materialien, nicht nach Farbtönen: `ruby`, `copper`, `gold`, `jade`, `turquoise`, `sapphire`, `rose`, `lapis`. Grund: Dieselbe Rolle ist im Dark hell und bunt, im Light dunkel; bei AA auf hellem Grund wird Orange braun und Gelb olivbraun. Ein Name wie `orange` stimmt dann nur in einem Mode, `copper` in beiden. Die Dark-Rampen heißen wie ihre Ink; Light nutzt bis zu seinem Umbau die alten, nach Farbton benannten Skalen (`red.700`).

## Rampen und Inks (Dark)

`scripts/ramps.ts` erzeugt die Dark-Familien (Schritt 3 im Lab `/lab/colorscheme`): eine gemeinsame L-Kurve für alle, Inks verjüngen ihre Chroma zu beiden Enden, Neutrale behalten sie. Jede Rolle sitzt als exakter Anker auf der nächstgelegenen Stufe (`$description` der Stufe nennt sie), alle Werte auf sRGB gekappt. Ein Test hält die committeten Primitives und den Generator deckungsgleich.

| Rolle                          | Stufe                     | OKLCH                         |
| ------------------------------ | ------------------------- | ----------------------------- |
| `surface.default`              | `plum.950`                | `oklch(0.22 0.05 300)`        |
| `surface.raised` (`highlight`) | `plum.800`                | `oklch(0.37 0.05 300)`        |
| `text.emphasis` … `text.muted` | `ivory.100` … `ivory.500` | L 0,92 … 0,632, C 0,037, H 30 |
| `ink.ruby`                     | `ruby.500`                | `oklch(0.68 0.22 5.3)`        |
| `ink.copper`                   | `copper.400`              | `oklch(0.776 0.145 50.3)`     |
| `ink.gold`                     | `gold.300`                | `oklch(0.834 0.171 95.3)`     |
| `ink.jade`                     | `jade.400`                | `oklch(0.746 0.221 140.2)`    |
| `ink.turquoise`                | `turquoise.300`           | `oklch(0.794 0.135 195)`      |
| `ink.sapphire`                 | `sapphire.400`            | `oklch(0.767 0.135 238.7)`    |
| `ink.rose`                     | `rose.300`                | `oklch(0.807 0.171 325.1)`    |
| `ink.lapis`                    | `lapis.300`               | `oklch(0.838 0.081 276.8)`    |

Kontrastwerte, Abstände und Farbfehlsichtigkeit zeigt der Live-Snapshot im Lab und das Contrast Grid; sie stehen hier nicht, weil sie mit jedem Wert veralten.

## Füllungen (`selection`, `diff.add`, `diff.delete`)

Drei deckende Füllungen, auf denen Text und alle Inks stehen (Dark aus Schritt 4 im Lab): `selection` `oklch(0.35 0.12 260)` (Web `::selection`, Neovim Visual, Auswahl in Floats und Pickern, Ghostty), `diff.add` `oklch(0.33 0.05 140)`, `diff.delete` `oklch(0.33 0.093 9)`. Es gibt keine eigene Trefferfläche: `match` ist Gold, `match.current` Ruby, beide mit `text.on-ink`. `highlight` (CursorLine, Wort-Referenzen) ist `surface.raised`, Neovims `DiffChange` ebenso; `DiffText` ist `diff.add`.

Die Kontrastmatrix prüft nur Text darauf; eine lesbare Füllung, die fast so aussieht wie der Grund, fällt dort nicht auf. `scripts/lint-fill.ts` (Teil von `lint`) verlangt ΔE OK ≥ 0,10 gegen `surface.default` und ≥ 0,08 gegen `surface.raised` und untereinander (`scripts/thresholds.ts`). Light prüft bis zu seinem Umbau nur `selection`; seine Diff-Füllungen sind Übergangs-Aliase.

## Farbnamen (nur Anzeige)

ΔE OK und die CVD-Simulation messen, wie weit zwei Inks wahrnehmungsmäßig auseinanderliegen, nicht, ob man sie auch _anders nennt_. Dafür gibt es `pnpm --filter @samisdat/color-scheme names:inks` (`scripts/name-distance.ts`): Farbnamen-Modell **c3** (Heer & Stone, CHI 2012; Daten: XKCD-Farbumfrage, 153 Namen auf einem CIELAB-Raster mit 8325 Zellen). Jeder Ink wird auf die nächste Modellzelle abgebildet (Abstand dazu ΔE 0,8–3,7, also im Raster); die Namensdistanz zweier Inks ist die Hellinger-Distanz ihrer Namensverteilungen (0 identisch, 1 ohne gemeinsamen Namen), wie `c3.color.hellinger` in der Originalbibliothek. Das Modell liegt unverändert in `vendor/c3/` (BSD-3-Clause, Stanford; Quelle, Commit und Lizenz in `vendor/c3/README.md`).

Den aktuellen Stand gibt `names:inks` aus. Beobachtung aus der Entwicklung:

- Light: Bei AA liegen die Inks bei L 0,46–0,53. Copper und Gold heißen dort beide „brown“; Gelb gibt es auf hellem Grund bei 4,5:1 nicht (c3 nennt Gelbtöne erst ab etwa L 0,70 noch „yellow“, dort liegt der Kontrast unter 2,5:1). Deshalb heißen die Inks nach Materialien (siehe „Ink-Namen“).

**Entscheidung: kein Lint.** (1) Die Schwelle wäre willkürlich, c3 liefert keinen anerkannten Grenzwert; die Hellinger-Distanz hat keine Einheit wie ΔE. (2) Im Light Mode ist die Namensverschiebung eine Folge der dunklen Inks, die für Kontrast (WCAG) nötig sind; ein Gate würde Hue-Verschiebungen erzwingen, die gegen die bereits knapp abgestimmten ΔE-, CVD- und Kontrastgrenzen arbeiten (Marge 0,002). (3) Code-Farben werden über Position und Kontext gelesen, nicht über ihren Namen; die Namen helfen beim Besprechen („der blaue Ink"), nicht beim Lesen. (4) Das Modell stammt aus einer englischsprachigen Online-Umfrage von 2010 auf unkalibrierten Bildschirmen. Die Ausgabe ist ein Hinweis beim Ändern von Inks, kein Befund. Wenn ein Paar später in der Praxis verwechselt wird, ist ein Lint auf einzelne Paare (nicht auf alle) der nächste Schritt.

## Snapshot für Blogposts

Die Komponenten `ColorSchemeSnapshot` und `Snapshot*` (`packages/ui-components/src/ColorSchemeSnapshot`) zeigen das Schema in einem Post. Sie rechnen nichts und lesen weder Tokens noch CSS-Variablen der Seite, sondern nur eine JSON-Datei. So bleibt ein alter Post unverändert, wenn sich das Schema später ändert.

1. `pnpm build` (die Shiki-Themes werden aus `generated/` gelesen), dann `pnpm --filter @samisdat/color-scheme snapshot <id>`, z. B. `2026-10`.
2. Die Datei `content/snapshots/<id>.json` wird committet und danach nicht mehr geändert. Für ein Update einen neuen Snapshot mit neuer ID anlegen.
3. Im Post: `<ColorSchemeSnapshot id="2026-10">` als Rahmen, darin beliebige Bausteine (`SnapshotInks`, `SnapshotMatrix`, `SnapshotCode`, `SnapshotModes`, `SnapshotCvd`, `SnapshotDistinct`, `SnapshotScales`, `SnapshotExceptions`, `SnapshotEditor`) mit Text dazwischen. Beispiel: `content/posts/colorscheme-snapshot.mdx`.

Der Rahmen zeigt ID, Datum und Git-Hash (ein `+` heißt: zum Zeitpunkt lag Uncommittetes in diesem Paket) und hat einen eigenen Dunkel/Hell-Schalter. Er startet mit dem Seiten-Theme. Das Format steht in `scripts/snapshot/types.ts`; ändert es sich inkompatibel, wird `version` erhöht und die Komponenten müssen beide Versionen lesen.

Alle Werte kommen aus Skripten: WCAG-Kontrast aus `src/contrast.ts`/culori, Farbabstand und Farbfehlsichtigkeit mit culori, Farbnamen aus dem c3-Modell. Der Code im Beispiel steht in `scripts/snapshot/code-sample.ts`.

## Syntax (Ebene 3)

`syntax.*` folgt dem Vokabular der Neovim-Tree-sitter-Captures. Werte sind ausschließlich Aliase auf Ebene 2 (`ink.*`, `text.*`), pro Mode in `tokens/<mode>.tokens.json`. Das ist dieselbe Datei wie Ebene 2, weil die Aliase dort aufgelöst werden und die Mode-Dateien ohnehin vollständig sein müssen. Code hat keinen eigenen Hintergrund (ADR 0029): Codeblöcke liegen auf `surface.default`, Neovims `Normal` ebenso.

Token-ID: Capture mit `-` statt `.` (`tag.attribute` → `syntax.tag-attribute`), weil DTCG kein Token zugleich als Gruppe erlaubt (`tag` und `tag.attribute`). CSS-Variable: `--color-syntax-tag-attribute`. `fontStyle` steht in `$extensions["org.samisdat.syntax"].fontStyle` (bisher nur `comment`: `italic`).

**Kommentarregel**: Kommentare haben eine eigene, farbige Ink-Rolle `ink.lapis` (Blauviolett, wenig Chroma, kursiv) und liegen nie auf einer `text.*`-Farbe. Warmgraue Kommentare waren von `punctuation` kaum zu trennen. `punctuation` zeigt auf `text.secondary` (wie `operator`).

| Capture                    | Alias                   | Gedacht für                                   |
| -------------------------- | ----------------------- | --------------------------------------------- |
| `foreground`               | `text.default`          | Grundfarbe                                    |
| `comment`                  | `ink.lapis` (italic)    | Kommentare                                    |
| `keyword`                  | `ink.ruby`              | `const`, `import`, `return`, Storage          |
| `string`                   | `ink.jade`              | Strings, Template-Strings                     |
| `string.special`           | `ink.turquoise`         | Regex, Escape-Sequenzen                       |
| `number`                   | `ink.jade`              | Zahlen, CSS-Einheiten                         |
| `constant`                 | `ink.jade`              | `true`, `null`, Konstanten                    |
| `function`                 | `ink.sapphire`          | Funktions- und Methodennamen                  |
| `type`                     | `ink.turquoise`         | Typen, Klassen, Namespaces                    |
| `variable`                 | `text.default`          | Variablen                                     |
| `parameter`                | `ink.gold`              | Parameter                                     |
| `property`                 | `ink.copper`            | Properties, Objekt-Keys, JSON-/CSS-Properties |
| `tag`                      | `ink.rose`              | Tag-Namen samt `<` `>`                        |
| `tag.attribute`            | `ink.copper`            | Attribute                                     |
| `operator`                 | `text.secondary`        | Operatoren, `=>`                              |
| `punctuation`              | `text.secondary`        | Klammern, Trenner                             |
| `diff.plus` / `diff.minus` | `ink.jade` / `ink.ruby` | Diff-Zeilen (Vordergrund, kein Alpha)         |

Die Tabelle ist die Zuordnung aus ADR 0032 (Dark). Light weicht bis zu seinem Umbau bei `number`/`constant` (Copper) und `property` (`text.default`) ab.

**Capture hinzufügen**: Eintrag in `src/textmate-scopes.ts` (Capture plus TextMate-Scopes; dort ist die einzige Übersetzung Tree-sitter → TextMate), `syntax.<name>` in beiden Mode-Dateien, dann `pnpm lint:tokens`. Der Build bricht ab, wenn Tabelle und Token-Dateien auseinanderlaufen.

**Ausgaben**:

- `generated/shiki-theme.ts` (Export `@samisdat/color-scheme/shiki`, `shikiTheme`): ein Theme für beide Modes, alle Farben (`fg`, `bg`, `editor.*`, `tokenColors`) sind `var(--color-syntax-…)`. Der Browser löst sie über das aktive Theme auf, Morphing und Inline-Code funktionieren mit demselben Mechanismus. Kein leeres `settings: []` einfügen: es überschreibt `tokenColors`.
- `generated/shiki/dark.json`, `generated/shiki/light.json` (Export `@samisdat/color-scheme/shiki/*`): dasselbe Theme mit aufgelösten Hex-Werten pro Mode, für Konsumenten ohne CSS (nvim, Terminal).
- `generated/herdr/theme.toml`: `[theme.custom.dark]`-Block für [herdr](https://herdr.dev) (nur Dark). herdr kennt keinen Include: Block in die `config.toml` kopieren, `herdr server reload-config`. Mapping der Slots auf Tokens in `plugins/plugin-herdr.ts`.
- `generated/ghostty/samisdat`: Ghostty-Theme (nur Dark; `palette 0–15` aus `terminal.ansi*`, dazu Hintergrund, Vordergrund, Cursor, Selection). Nach `~/.config/ghostty/themes/samisdat` verlinken, `theme = samisdat` setzen.
- `generated/claude-code/samisdat.json`: Custom Theme für die Claude Code CLI (`base: dark`, Overrides in Hex; Shimmer-Tokens erbt das Preset). Nach `~/.claude/themes/samisdat.json` verlinken, in `/theme` `custom:samisdat` wählen. Mapping in `plugins/plugin-claude-code.ts`.
- `generated/pi/samisdat.json`: pi-Theme (nur Dark; alle 51 Pflichtfarben plus `thinkingMax`, Werte als OKLCH, das pi selbst in sRGB mappt). Nach `~/.pi/agent/themes/samisdat.json` verlinken, in den pi-Einstellungen `samisdat` wählen. `thinking*` ist eine Rampe von `border.muted` über Blau, Türkis, Grün, Gelb, Orange bis Pink. Mapping in `plugins/plugin-pi.ts`.
- `generated/artifact/`: Farben für Claude-Artifacts (claude.ai kennt keinen Theme-Mechanismus). `samisdat.css` setzt die Tokens als `--color-*` (gleiche Namen wie die Website, ohne Ebene 1 und `terminal.*`): Dark auf `:root` als Default, Light auf `:root[data-theme="light"]`; kein Morphing. `instructions.md` ist der kompakte Text für die Custom Instructions in claude.ai: Regeln plus 20 Rollen als Hex (dark / light); der Build bricht ab, wenn er 3000 Zeichen überschreitet (Annahme, das Limit von claude.ai ist nicht verifiziert). `SKILL.md` ist der Claude-Code-Skill `samisdat-artifacts` mit dem vollständigen Zwei-Mode-CSS; Ordner nach `~/.claude/skills/samisdat-artifacts/` legen.
    - **Light steuern**: Standard ist Dark. Light gilt nur auf Anfrage („hell“, „light“, Druck, PDF); Claude setzt dann `data-theme="light"` auf `<html>`. PDFs ohne CSS (reportlab) nutzen die Light-Hex-Werte aus `instructions.md`.
    - **Karten**: `surface.raised`; jeder Ink hält darauf 4,5:1 außer `ink-ruby`, der auf `surface.default` bleibt.
- `syntax.*` steht außerdem in `generated/semantic.ts`; `ui-components` rendert daraus `--color-syntax-*` wie alle Ebene-2-Variablen.

Inline-Code im Fließtext: `` `code{:tsx}` `` (rehype-pretty-code) nutzt dasselbe Theme und damit dieselben Variablen. Scholion-Lemmas (`.ref-target`) übernehmen die Variable des zugehörigen Tokens im Codeblock.

## Generierte Dateien

- `generated/primitives.ts`: Ebene 1 als `oklch(…)`-Strings (`ivory[200]`, `type Hue`, `type Step`, `palette`).
- `generated/semantic.ts`: Ebene 2 als aufgelöste `oklch(…)`-Strings pro Mode (`semantic.dark["surface.default"]`, `type SemanticToken`, `type Mode`). Ebene 1 kommt darin nicht vor.
- `generated/shiki-theme.ts`, `generated/shiki/*.json`: siehe „Syntax“.
- `generated/index.ts`: Export `.` des Packages, re-exportiert beide Module.
- `generated/tokens.js`, `generated/tokens.d.ts`: Terrazzo-JS-Plugin, normalisierte Tokens pro Resolver-Permutation.

Nicht von Hand bearbeiten.

## Offene Kontrastpunkte (TODO)

APCA-Messung aus dem Typografie-Update; bewusst nicht gelöst, nur dokumentiert:

- `ink.turquoise` für Links: Lc 68, knapp unter 75 → hellere Stufe im Schema nötig.
- `syntax.keyword` (Rot): Lc 44 → hellere Rot-Stufe nötig. Bis dahin gleicht die Website das mit `font-weight: 650` auf Keyword-Tokens aus (`globalstyle.ts`).
- Inline-Code in ca. 14,7px/400 ist für Lc 68 (Türkis) eigentlich zu klein.
