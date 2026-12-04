# Storybook Stories: Audit gegen die Best Practices

Stand: 2026-12-01. Grundlage: `docs/storybook-best-practices.md` (Storybook 10.6.9). Geprüft: alle 49 Story-Dateien in `packages/storybook/src`. Methode: Scan per `rg` über alle Dateien plus Lesen der auffälligen Dateien. Umgesetzt sind H1, M2 und M6 (Typecheck, Lint und Storybook-Vitest-Lauf grün: 49 Dateien, 140 Tests). Pfade relativ zu `packages/storybook/src`.

## Stand der Umsetzung

Alle Befunde sind entschieden und umgesetzt (Typecheck, Lint und Storybook-Vitest-Lauf grün: 47 Dateien, 139 Tests).

| Punkt | Ergebnis |
| --- | --- |
| H1 | `expect` überall awaited |
| H2 | Fehlalarm, nichts zu tun |
| M1 | `DemoAnimation.stories.ts` und `ThemeSwitcher.stories.ts` gelöscht; `Rect` nach `DemoAnimation.stories.tsx` verschoben; `ThemeSwitcher.Dark` entfiel (gedeckt durch `DarkMode`) |
| M2 | `fn()` statt `() => {}` |
| M3 | `render: function Render(args)` in `Segmented` und `PlaybackControl`. `useArgs` scheitert im Vitest-Lauf (Args-Update kommt nicht zurück), deshalb `useState` |
| M4 | `component` fehlt bewusst bei `Docks` und `DeviceSketch`, mit Kommentar |
| M5 | `HeadingSizes`: `autodocs`; `ContrastGrid`, `Palette`, `SyntaxPreview`: `!autodocs` |
| M6 | `canvas` aus dem Play-Kontext, auch in `playbackPlay.ts` |
| M7 | Inhalt in `args.children` (`ColorSchemeSnapshot`, `Lead.Default`); `Lead.WithMeasure` behält `render`, weil `data-testid` nicht im Props-Typ steht |
| L1 | Titel vereinheitlicht: `Demo/DemoBox`, `Demo/DemoCanvas`, `Typo/CodeBlock`, `Blog/Scholion`, `Interaction/InteractionGhost/*`, `Controls/ThemeSwitcher`, `Controls/PlaybackControl`, `Typo/Heading/Sizes` |
| L2 | `step()` in `playbackPlay.ts`, `Segmented`, `ColorSchemeSnapshot` (`ModeSwitch`, `Code`), `PlaybackControl.SpeedControl` |
| L3 | `withStage` in `InteractionGhost/Stage.tsx` für `Trail`, `Ripple`, `GhostMarker`, `GhostPath` |
| L4 | Leere `parameters`, Vorlagen-Kommentare und redundantes `disableSnapshot` entfernt |
| a11y | global `'error'`, sieben Stories lokal `'todo'` (siehe unten) |

Chromatic: Die Titel-Umbenennungen und das Löschen/Verschieben von Stories erzeugen neue Story-IDs. Die Baseline muss einmal neu akzeptiert werden.

## Befunde (Ausgangslage)

Der Rest dieser Datei beschreibt den Zustand vor der Umsetzung.

## Was schon passt (49/49)

- `const meta = {...} satisfies Meta<typeof X>`, `export default meta`, `StoryObj<typeof meta>`.
- Objekt-Stories, UpperCamelCase, kein `storyName`, keine Doc Blocks, kein `argTypesRegex`.
- Imports aus `storybook/test` (kein `@storybook/test`).
- Rollen-Queries überwiegen (26 `ByRole`, 12 `ByLabelText`, 4 `ByText`, 1 `ByTestId`).
- `render` spreadet `args`, wo es genutzt wird.

## Befunde

Priorität: **H** = Fehlerrisiko, **M** = klare Abweichung, **L** = Politur.

### H1 Nicht awaited `expect` in `play` (29 Aufrufe) — erledigt

Ohne `await` können Assertions nach dem Ende der Story laufen und Fehler verschlucken.

- `ui-components/PlaybackControl/PlaybackControl.stories.tsx`: 14
- `ui-components/ThemeSwitcher/ThemeSwitcher.stories.tsx`: 10
- `ui-components/DemoAnimation/DemoAnimation.stories.tsx`: 5

### H2 Nicht-Story-Exports (Fehlalarm)

Der Scan hat `Label` (`color-scheme/SyntaxPreview.stories.tsx:59`) und `DemoAnimationsSvg` (`ui-components/CodeBlock/CodeBlock.stories.ts:112`) gefunden. Beide stehen in Template-Strings (Beispielcode für `CodeBlock`), es sind keine echten Exports. Kein Handlungsbedarf.

### M1 Zwei Story-Dateien pro Komponente

Eine Komponente hat zwei Metas mit unterschiedlichen Titeln. Best Practice: ein Meta pro Komponente.

- `DemoAnimation/DemoAnimation.stories.ts` (`DemoAnimation`) und `.tsx` (`Interaction/DemoAnimation`)
- `ThemeSwitcher/ThemeSwitcher.stories.ts` (`Tools/ThemeSwitcher`) und `.tsx` (`Interaction/ThemeSwitcher`)

### M2 Handler als `() => {}` statt `fn()` — erledigt

`fn()` macht Aufrufe im Actions-Panel und in `play` prüfbar.

- `ui-components/Segmented/Segmented.stories.tsx:28`, `:91`
- `ui-components/DemoAnimation/DemoAnimation.stories.ts:21-24`
- `ui-components/ThemeSwitcher/ThemeSwitcher.stories.ts:21`

### M3 React-Hooks direkt in `render`

- `ui-components/Segmented/Segmented.stories.tsx:31`: `useState` im `render`-Callback (Rules of Hooks, Controls greifen nicht auf den State).
- `ui-components/Segmented/Segmented.stories.tsx:78`, `ui-components/DemoAnimation/DemoAnimation.stories.tsx:140-141`, `ui-components/PlaybackControl/PlaybackControl.stories.tsx:217`: State in Wrapper-Komponenten. Das ist erlaubt, soll aber begründet sein (kontrollierte Komponente).

Fix: Wrapper als benannte Komponente auslagern oder Storybook-`useArgs` aus `storybook/preview-api` nutzen, damit Args und Controls synchron bleiben.

### M4 Kein `component` im Meta

Ohne `component` gibt es keine Props-Tabelle und keine abgeleiteten Controls.

- `ui-components/Docks/Docks.stories.tsx:13` (`satisfies Meta` ohne Typ)
- `ui-components/InteractionGhost/DeviceSketch.stories.tsx:36` (`Meta<Args>`)

### M5 `autodocs`-Entscheidung fehlt

45 Dateien setzen `tags: ['autodocs']`, vier setzen keinen Tag:

- `color-scheme/ContrastGrid.stories.tsx`
- `color-scheme/Palette.stories.tsx`
- `color-scheme/SyntaxPreview.stories.tsx`
- `ui-components/Heading/HeadingSizes.stories.tsx`

Entscheidung treffen: `autodocs` ergänzen oder `!autodocs` setzen. Hilfs-Stories wie `Playback` (Demo-Dateien) bekommen bisher keine Opt-outs.

### M6 `within(canvasElement)` statt `canvas` aus dem Play-Kontext (60 Stellen in 6 Dateien) — erledigt

Die Doku nutzt `canvas` aus dem Kontext. Betroffen: `ColorSchemeSnapshot`, `DemoAnimation.tsx`, `Segmented`, `PlaybackControl`, `ThemeSwitcher.tsx`, `Lead`.

### M7 Inhalt im `render` hartkodiert

- `ui-components/ColorSchemeSnapshot/ColorSchemeSnapshot.stories.tsx`: 15 `render`-Funktionen, davon 12 mit identischem Wrapper und nur wechselndem Kind. Kandidat für gemeinsames `render` am Meta oder `args.children`.
- `ui-components/Lead/Lead.stories.tsx:17`, `:29`: Fließtext im `render` statt in `args.children`.

### L1 Titelstruktur uneinheitlich

Alle 49 Metas setzen `title` explizit. Das ist erlaubt, wenn die Hierarchie vom Pfad abweicht. Uneinheitlich sind die Kategorien:

- Ohne Kategorie: `DemoBox`, `DemoCanvas`, `DemoAnimation`, `CodeBlock`.
- `InteractionGhost/*` liegt neben `Interaction/*` (`Interaction/DemoAnimation/Ghost`, `Interaction/PlaybackControl`).
- `Scholion/Stages` in `Scholion.stories.tsx`.

Repo-Entscheidung, keine Doku-Vorgabe.

### L2 `step()` wird nirgends genutzt

Lange `play`-Funktionen (`PlaybackControl`, `ColorSchemeSnapshot`, `DemoAnimation.tsx`) lassen sich mit `step` gliedern. Sie erscheinen dann im Interactions-Panel.

### L3 Wiederholter Decorator

`<Stage>`-Decorator steht in `Trail`, `Ripple`, `GhostMarker`, `GhostPath` (ähnlich in `GhostRecorder`, `InteractionGhost`, `GhostDemo`). Als gemeinsamer `withStage` auslagern.

### L4 Rauschen im Meta

- `parameters: {}` in `ui-components/Segmented/Segmented.stories.tsx:12` und `ui-components/ThemeSwitcher/ThemeSwitcher.stories.tsx:9`.
- Template-Kommentare aus der Storybook-Vorlage in `ui-components/ThemeSwitcher/ThemeSwitcher.stories.ts`.
- `chromatic: { disableSnapshot: false }` in `ui-components/DemoAnimation/DemoAnimation.stories.tsx:16` ist der Default; der Kommentar darüber ("Disable autoplay") passt nicht dazu.

### a11y — entschieden und umgesetzt

`.storybook/preview.tsx` setzt global `a11y.test: 'error'`. Sieben Stories verletzen `color-contrast` und haben lokal `a11y: { test: 'todo' }`: `ContrastGrid`, `Palette`, `GhostRecorder` (Meta), `PostExcerpt` (Meta), `ColorSchemeSnapshot` (`Scales`), `DemoSmilCrank` (`Playback`). Die Kontrastfehler sind noch zu beheben; danach die Overrides löschen.

## Nicht geprüft

- Laufzeitverhalten (Storybook-Vitest-Lauf, Chromatic-Diffs): Der Audit liest nur den Code.
