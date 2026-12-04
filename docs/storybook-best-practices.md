# Storybook Best Practices für Stories

Stand: 2026-12-01 · Storybook 10.6.9 (`@storybook/react-vite`) · nur Primärquellen (storybook.js.org, Storybook-GitHub, Chromatic-Doku)

Zweck: Prüfliste, um die bestehenden Stories (`packages/storybook/src/**/*.stories.tsx`, 49 Dateien) an die offizielle Linie anzugleichen. Reine Recherche, keine Entscheidung (dafür ggf. ein ADR neben ADR 0008).

Hinweis zur Quellenlage: Die Doku-Seiten unter `storybook.js.org/docs/...` zeigen den jeweils aktuellen Stand der Seite, nicht fest die Version 10.6.9. Die Migrationsseite erwähnt bereits einen Abschnitt "10.x to 11.0.0" (`argTypes.defaultValue` entfernt, `context.argTypes` entfernt, Docs-Code-Panel standardmäßig an). Regeln, die nur dort stehen, sind unten als "11" markiert und gelten für 10.6.9 nicht zwingend. Aussagen ohne direkten Beleg sind als **unverifiziert** gekennzeichnet.

## 1. Installiertes Setup

- Storybook 10.6.9: `storybook`, `@storybook/react`, `@storybook/react-vite`, `@storybook/addon-docs`, `@storybook/addon-a11y`, `@storybook/addon-themes`, `@storybook/addon-vitest`, `@chromatic-com/storybook` 5.6.0 (`packages/storybook/package.json:15-39`, `pnpm-lock.yaml:317`).
- Vite wird per Override auf 7.x gehalten (ADR 0008). Linaria läuft über `@wyw-in-js/vite` im `viteFinal` (`packages/storybook/.storybook/main.ts`); Storybook-seitig gibt es dafür keine Sonderregeln, Stories importieren die Linaria-Komponenten normal.
- `storybook/test` statt `@storybook/test` (ADR 0008).
- Stories: `../src/**/*.mdx` und `../src/**/*.stories.@(ts|tsx)` (`main.ts`). Kein `docs`-Block in `main.ts`, kein globales `tags: ['autodocs']` in `preview.tsx`.
- `preview.tsx`: Theme-Decorator (`withThemeByDataAttribute`), `withDocsTheme`, Font-/Fluid-Variablen-Decorator, `parameters.a11y.test: 'todo'`, `viewport.options` aus `chromaticModes.ts`.
- `vitest.config.ts`: `storybookTest({ configDir })` mit Playwright/Chromium (Browser-Modus), Coverage v8 mit Ratchet-Schwellen, `include: ['../ui-components/src/**']`.
- Chromatic: Deployment und Visual Regression (ADR 0018), Modes in `.storybook/chromaticModes.ts`.
- Abweichung: ADR 0008 nennt noch `packages/ui-components` als Ort von Storybook, tatsächlich liegt es in `packages/storybook`.

## 2. CSF3, Meta, Typisierung, Naming, Title

Quellen: <https://storybook.js.org/docs/writing-stories>, <https://storybook.js.org/docs/api/csf>, <https://storybook.js.org/docs/writing-stories/naming-components-and-hierarchy>, <https://storybook.js.org/docs/api/csf/csf-next>

Do:
- Default-Export als `const meta = { component: X } satisfies Meta<typeof X>; export default meta;` und `type Story = StoryObj<typeof meta>;` (writing-stories, api/csf).
- Stories als Objekt-Stories (`export const Primary: Story = { args: {...} }`), nicht als Funktions-Stories (api/csf, "CSF 3 Object Stories").
- `component` ist Pflichtfeld im Meta; Addons (Props-Tabelle, Controls) hängen daran (api/csf).
- Export-Namen in UpperCamelCase; Anzeigename ergibt sich per Lodash `startCase`. `name` nur, wenn der Export-Name den Anzeigenamen nicht ausdrücken kann (api/csf).
- Ohne `render` auskommen, wenn nur Args durchgereicht werden: "you don't need to specify any `render` function at all" (api/csf).
- Wenn `render` nötig ist: `args` auf die Komponente spreaden, sonst funktionieren Controls nicht (writing-stories). Zweites Argument `context` liefert parameters/globals.
- Varianten per Spread ableiten: `{ ...Primary, parameters: {...} }` (api/csf).
- Story-Titel werden statisch analysiert: Default-Export braucht eine statisch lesbare `title` oder `component` (writing-stories).
- Auto-Title (aus dem Dateipfad) ist der Standard; expliziter `title` mit `/` für Hierarchie (`'Design System/Atoms/Button'`). Dateihierarchie und Sidebar-Hierarchie konsistent halten, keine doppelten Titel (naming-components-and-hierarchy).
- Eine einzelne Story, deren Name dem Komponentennamen entspricht, wird in der Sidebar auf die Komponente hochgezogen (hoisting) (naming-components-and-hierarchy).
- Reihenfolge der Sidebar über `storySort` in `preview` (naming-components-and-hierarchy).
- Nicht-Story-Exports mit `includeStories`/`excludeStories` steuern; Story-Exports großschreiben (api/csf).

Don't:
- Kein React-Hook im `render`, wenn Args reichen: "We recommend args as much as possible" (writing-stories).
- CSF Factories (`preview.meta()`, `meta.story()`) noch nicht einführen: ausdrücklich "preview feature", API kann sich ändern; CSF 1-3 bleiben langfristig unterstützt (api/csf/csf-next).
- Doc Blocks (`@storybook/addon-docs/blocks`) nicht in Story-Dateien verwenden, nur in MDX/Docs-Seiten ("will cause errors") (<https://storybook.js.org/docs/writing-docs/doc-blocks>).

Kategorien: Die Hierarchie kennt Category / Folder / Component / Docs / Story. Ob die Titelstruktur dieses Repos dem folgt, ist eine Repo-Entscheidung, keine Doku-Vorgabe.

## 3. Args und argTypes

Quellen: <https://storybook.js.org/docs/writing-stories/args>, <https://storybook.js.org/docs/api/arg-types>, <https://storybook.js.org/docs/essentials/controls>, <https://storybook.js.org/docs/essentials/actions>

Do:
- Args-first: Zustand über `args` beschreiben, Komponente nicht anfassen ("You do not need to modify your underlying component code").
- Args-Ebenen: Story (`args`), Komponente (`meta.args`), global (`preview.args`). Wenn die meisten Stories dieselben Args brauchen, auf `meta.args` heben (args).
- Komposition per Spread: `args: { ...Primary.args, primary: false }` (args). Für Composite-Komponenten Args aus Stories der Kindkomponenten importieren (writing-stories, <https://storybook.js.org/docs/writing-stories/stories-for-multiple-components>).
- Controls und argTypes werden aus `component` per react-docgen/TS-Analyse inferiert; nur manuell überschreiben, wo die Inferenz nicht reicht ("properties specified manually will override what is inferred") (api/arg-types, essentials/controls).
- Sinnvolle manuelle Überschreibungen: `control` (z. B. radio/select) mit `options`, `mapping` für nicht serialisierbare Werte (JSX), `description`, `table.category`, `if` für bedingte Controls (api/arg-types).
- Handler-Args mit `fn()` aus `storybook/test` befüllen (`args: { onClick: fn() }`): "the recommended way"; erscheint im Actions-Panel und ist in `play` als Spy nutzbar (essentials/actions).
- `fn()` außerhalb von Args benennen: `fn().mockName('handleClick')` (essentials/actions).
- Nicht serialisierbare Args (z. B. `children` als Komponente) per `mapping` oder `render` lösen; Args müssen JSON-serialisierbar sein (stories-for-multiple-components).

Don't:
- Kein `argTypes.<name>.defaultValue` setzen: deprecated, Defaults gehören in `args` (api/arg-types). In 11 entfernt (migration-guide, Abschnitt "10.x to 11.0.0").
- `argTypesRegex` nicht für Handler verwenden: Die Actions-Doku nennt es "not the recommended way" und weist darauf hin, dass so inferierte Args in `play` keine Spies sind (essentials/actions). Eine formale Deprecation/Entfernung in 10.x habe ich nicht belegen können (**unverifiziert**, siehe offene Fragen). Im Repo ist es nicht gesetzt (`grep` in `.storybook`).
- Keine Args per `name` in `argTypes` umbenennen, außer für reine Doku-argTypes; die Komponenten-Props heißen sonst anders als angezeigt (api/arg-types).
- Keine Controls für Props anbieten, die nicht sinnvoll bedienbar sind: `control: false` (Zeile bleibt in der Doku) oder `table: { disable: true }` (Zeile entfällt) (essentials/controls).
- Subcomponent-argTypes lassen sich nicht überschreiben und haben keine Controls (stories-for-multiple-components).
- Der `date`-Control wandelt Werte in einen UNIX-Timestamp (bekannte Einschränkung) (essentials/controls).

## 4. Autodocs und Docs

Quellen: <https://storybook.js.org/docs/writing-docs/autodocs>, <https://storybook.js.org/docs/writing-docs/doc-blocks>, <https://storybook.js.org/docs/writing-docs/mdx>

Do:
- Autodocs per `tags: ['autodocs']` im Meta (pro Komponente) oder in `preview` (global). Opt-out mit `tags: ['!autodocs']` am Meta oder an einer Story (autodocs).
- Beschreibungen aus JSDoc: Komponente (Kommentar an der Komponente), Props (JSDoc je Prop), Story/Meta über `parameters.docs.description.component` bzw. `.story` (doc-blocks).
- Verwandte Komponenten über `subcomponents: { ListItem }` im Meta (autodocs).
- Eigene Docs-Seite: `parameters.docs.page` (React-Komponente oder MDX-Template mit `isTemplate`) (autodocs).
- MDX: `<Meta of={Stories} />` mit dem kompletten Modul-Export hängt Doku an die Stories; `<Meta title="..." />` ist eine freistehende Seite. Doc Blocks aus `@storybook/addon-docs/blocks` importieren. Blöcke durch Leerzeilen trennen (mdx).
- Arbeitsteilung: CSF für Stories, MDX für strukturierte Prosa (mdx).
- Optional: `docs.toc`, `docs.defaultName` (in `main.ts`) (autodocs).

Don't:
- Keine Doc Blocks in `.stories.tsx` (siehe oben).
- Repo-Stand: Es gibt weder globales noch Meta-`autodocs`-Tag. Ob alle Komponenten Docs-Seiten bekommen sollen, ist eine Entscheidung; die Doku gibt kein Muss vor.

## 5. Tags

Quelle: <https://storybook.js.org/docs/writing-stories/tags>

- Eingebaut: `dev` (Sidebar), `test` (Test-Läufe), `autodocs` (Docs-Seite), `play-fn` (automatisch bei Stories mit `play`). `dev`, `manifest`, `test` gelten implizit für jede Story.
- Ebenen: Projekt (`preview`) -> Komponente (Meta) -> Story; vererbt. Entfernen mit Präfix `!` (`tags: ['!stable', 'experimental']`).
- Rezepte aus der Doku: nur in Docs zeigen: `tags: ['autodocs', '!dev']`; Varianten einzeln nicht testen/dokumentieren und stattdessen eine Kombi-Story: Varianten `['!dev', '!autodocs']`, Kombi-Story `['!test']`.
- Eigene Tags (z. B. `experimental`, `deprecated`) in `main.ts` per `tags: { experimental: { defaultFilterSelection: 'exclude' } }` mit Filter-Default versehen.
- `storybookTest({ tags: { include, exclude, skip } })` im Vitest-Plugin steuert, welche Stories als Tests laufen (<https://storybook.js.org/docs/writing-tests/integrations/vitest-addon>).
- Don't: Tags nicht für Zwecke nutzen, für die es Parameter gibt (z. B. a11y: `parameters.a11y.test` ersetzt das alte `a11y-test`-Tag, MIGRATION.md "From version 8.5.x to 8.6.x", <https://github.com/storybookjs/storybook/blob/v10.6.9/MIGRATION.md>).

## 6. Decorators und Parameters

Quellen: <https://storybook.js.org/docs/writing-stories/decorators>, <https://storybook.js.org/docs/writing-stories/parameters>, <https://storybook.js.org/docs/api/parameters>, <https://storybook.js.org/docs/essentials/backgrounds>

Do:
- Ebenen für beide: Story, Komponente (Meta), global (`.storybook/preview.tsx`). Reihenfolge der Decorators: global, dann Komponente, dann Story (innen nach außen) (decorators).
- Parameters werden gemerged, spezifischere gewinnen: "keys are only ever overwritten and never dropped" (parameters). Nur die abweichende Teilmenge setzen.
- Provider, Wrapper-Markup und Mock-Daten per Decorator liefern, ohne die Komponente umzubauen (decorators). Provider, die alle Stories brauchen, global; nur die für eine Komponente nötigen am Meta.
- Layout: `parameters.layout` = `'padded'` (Default) | `'centered'` | `'fullscreen'` (api/parameters). Pro Komponente/Story setzen statt per Decorator-Padding.
- Hooks in Decorators: Storybooks Hooks aus `storybook/preview-api` (z. B. `useArgs`, `useGlobals`) verwenden, nicht React-Hooks mischen ohne Not; React-Hooks in Decorators sind nach Doku mit Storybook-Hooks zu ersetzen ("use Storybook's hook equivalents ... to avoid errors") (decorators). Hinweis: `preview.tsx` nutzt aktuell `useEffect` aus React in `withDocsTheme` und verändert `document.documentElement` im Decorator (siehe offene Fragen).
- Backgrounds (10): `parameters.backgrounds.options` plus `initialGlobals.backgrounds`; Story-Override über `globals.backgrounds.value` (sperrt die Toolbar-Auswahl) (backgrounds).

Don't:
- Keine Wiederholung gleicher Decorators/Parameters in jeder Story: auf Meta oder `preview` heben.
- Keine Seiteneffekte im Decorator-Body (DOM-Mutation, `setProperty`), die sich nicht aufräumen. **Unverifiziert** als Doku-Regel; Doku nennt `beforeEach` mit Cleanup-Rückgabe als vorgesehenen Ort für Setup/Teardown (interaction-testing).

## 7. Play Functions und Interaction Tests

Quellen: <https://storybook.js.org/docs/writing-tests/interaction-testing>, <https://storybook.js.org/docs/writing-stories/play-function>

Do:
- Imports: `import { expect, fn } from 'storybook/test'` (nicht `@storybook/test`).
- `play({ canvas, userEvent, args, step, mount, canvasElement })`: Kontext destrukturieren; `canvas` ist Testing Library, auf die Story-Root begrenzt.
- Jedes `userEvent` und jedes `expect` mit `await` ("should always be awaited").
- Queries nach Rolle zuerst (`findByRole`, `getByRole`, `ByLabelText`); `ByTestId` nur als letzte Wahl. `findBy*` für asynchrones Erscheinen.
- Außerhalb der Story-Root (Dialoge, Portals) `screen` aus `storybook/test`.
- Handler-Spies über `args: { onSubmit: fn() }` und `await expect(args.onSubmit).toHaveBeenCalled()`.
- Gruppieren mit `await step('Label', async () => {...})`.
- Komposition: `await FirstStory.play(context)` bzw. `await SecondStory.play(context)` in einer neuen Story (play-function). Der Spread `...Story.play` ist in der Doku **nicht belegt**.
- Setup/Teardown: `beforeEach` am Meta/an der Story (kann Cleanup-Funktion zurückgeben), `beforeAll`/`beforeEach` in `preview`; `mount` nur, wenn vor dem Rendern etwas laufen muss (dann `mount` aus dem Kontext destrukturieren, Builder ab ES2017).
- Gemockte Module: Registrierung nur in `.storybook/preview.*` per `sb.mock(import('...'))` (optional `{ spy: true }`); Verhalten pro Story in `beforeEach` setzen (<https://storybook.js.org/docs/writing-stories/mocking-modules>). Netzwerk: MSW-Addon mit `beforeEach({ msw })`, Erfolgs- und Fehlerfälle als eigene Stories (<https://storybook.js.org/docs/writing-stories/mocking-network-requests>).

Don't:
- Kein Zurücksetzen von State in `afterEach`, das den End-Zustand verfälscht (interaction-testing, Warnung).
- Kein `ByTestId` als Standard.
- `parameters.test.dangerouslyIgnoreUnhandledErrors` nicht setzen, um Fehler zu verstecken (api/parameters).

## 8. Testing

Quellen: <https://storybook.js.org/docs/writing-tests/integrations/vitest-addon>, <https://storybook.js.org/docs/api/portable-stories/portable-stories-vitest>, <https://storybook.js.org/docs/writing-tests/accessibility-testing>, <https://storybook.js.org/docs/writing-tests/visual-testing>, <https://storybook.js.org/docs/writing-tests/test-coverage>

Vitest-Addon:
- Jede Story wird getestet: Smoke-Test (rendert fehlerfrei) und, falls vorhanden, die `play`-Funktion. Intern portable stories. Stories ohne `play` sind also schon Render-Tests.
- Browser-Modus (Playwright/Chromium), Vitest >= 3, eigenes Vitest-Projekt für Storybook getrennt von Unit-Tests (`extends: true`, Plugin `storybookTest`); das Repo folgt dem.
- Ausschluss per Tags (`tags.exclude`/`skip`), nicht durch Auskommentieren.
- Der Addon kann keine Snapshot-Tests; dafür Chromatic.
- Für Tests außerhalb des Addons (z. B. jsdom-Unit-Tests): `composeStories`/`composeStory`, vorher einmal `setProjectAnnotations` (Preview + Addon-Annotations), dann `await Story.run()` (führt Hooks und `play` aus). Primärer Weg bleibt das Addon.

Accessibility:
- `parameters.a11y.test`: `'error'` (Verstoß lässt Test in UI/CI fehlschlagen) | `'todo'` (nur Warnung, kein CI-Fehler) | `'off'`.
- Empfohlener Weg laut Doku: global `'error'`, Komponenten mit Altlasten auf `'todo'`, dann schrittweise entfernen. Repo steht global auf `'todo'` (`preview.tsx`), also die Gegenrichtung; Angleichung = `'error'` global und `'todo'` nur an betroffenen Metas.
- Konfiguration per `parameters.a11y.config.rules` (`{ id, enabled: false }`), `options.runOnly`, `context` (include/exclude). Ebenen: Story > Meta > `preview`. Regel `region` ist standardmäßig aus.
- Regeln nur mit Begründung abschalten, möglichst an der konkreten Story statt global.
- Bekannte Einschränkung: Async-React (Suspense/Server Components) kann False Negatives liefern, Abhilfe `developmentModeForBuild: true` in `main.ts`.

Visuelles Testen (Chromatic):
- Jede Story ist ein Snapshot gegen eine Baseline; Änderungen im PR bestätigen (visual-testing).
- Modes: `parameters.chromatic.modes` auf Projekt-, Komponenten- oder Story-Ebene; ein Mode kombiniert Globals (viewport, theme, backgrounds); Vererbtes abschalten mit `{ disable: true }` (<https://www.chromatic.com/docs/modes/>, Chromatic-Doku, nicht Storybook). Das Repo definiert Modes in `chromaticModes.ts`.
- `disableSnapshot`, `delay`, `pauseAnimationAtEnd`, `diffThreshold`: in den abgerufenen Seiten nicht dokumentiert (**unverifiziert**).

Coverage:
- Provider `v8` (Default) oder `istanbul`; Coverage zählt nur, was die Stories ausführen, gilt nur projektweit (nicht pro Story), wird im Watch-Modus nicht berechnet. In der Storybook-UI werden `enabled`, `clean`, `cleanOnRerun`, `reportOnFailure`, `reporter`, `reportsDirectory` ignoriert. `watermarks` steuern Rot/Orange/Grün (test-coverage).

## 9. Granularität, Daten, Composite-Komponenten

Quellen: <https://storybook.js.org/docs/writing-stories>, <https://storybook.js.org/docs/writing-stories/stories-for-multiple-components>, <https://storybook.js.org/docs/writing-stories/tags>, <https://storybook.js.org/docs/writing-stories/naming-components-and-hierarchy>

Do:
- Eine Story je Zustand (die Hierarchie-Doku nennt Story "individual component state test"); Varianten als eigene Objekt-Stories, abgeleitet per Spread.
- Inhalte und Zustand über `args`, nicht hartkodiert im `render`, damit Controls, Docs und Tests dieselbe Quelle nutzen.
- Composite-Komponenten: `subcomponents` im Meta, Args der Kind-Stories importieren und spreaden, `children` als Arg (serialisierbar halten) oder ein Template-`render`, das über Item-Args mapped.
- Daten, die mehrere Stories brauchen, in eine Konstante oder `meta.args`; netzwerk- oder modulabhängige Daten per MSW/`sb.mock`/Decorator statt in der Komponente.
- Eine Kombi-Story ("alle Varianten") ist ok, wenn die Einzelstories `!dev`/`!autodocs` tragen und die Kombi `!test` (Tags-Rezept).

Don't:
- Keine "Alles"-Story, die mehrere Zustände nur über `render` hartkodiert zeigt, wenn sie als Args-Varianten ausdrückbar wären (**Ableitung** aus den Args-Regeln, kein wörtliches Zitat; als unverifiziert behandeln).
- Keine nicht serialisierbaren Werte als Args ohne `mapping`.
- Kein Mocking von Modulen in der Story-Datei selbst; Registrierung nur in `preview`.

## 10. Anti-Patterns, Deprecations, Migration (10.6.9)

- `@storybook/test` ist ersetzt durch `storybook/test` (ADR 0008; die Paketkonsolidierung selbst ist in der abgerufenen MIGRATION.md nicht wörtlich bestätigt, **unverifiziert** als Zitat).
- Doc Blocks kommen aus `@storybook/addon-docs/blocks` (nicht `@storybook/blocks`) (<https://storybook.js.org/docs/writing-docs/mdx>).
- `argTypes.defaultValue`: deprecated (api/arg-types), in 11 entfernt (<https://storybook.js.org/docs/migration-guide>).
- `globalTypes.defaultValue` wird seit 9.0 nicht mehr unterstützt, stattdessen `initialGlobals` (MIGRATION.md "From version 8.x to 9.0.0", <https://github.com/storybookjs/storybook/blob/v10.6.9/MIGRATION.md>).
- a11y: `parameters.a11y.test` ersetzt das Tag `a11y-test` (MIGRATION.md, 8.5.x -> 8.6.x).
- Viewport/Backgrounds: neues Parameter-Format seit 8.3 (`options` + Globals statt alter Listen) (MIGRATION.md, 8.2.x -> 8.3.x; Details **unverifiziert**, Abschnitt war nur als Überschrift sichtbar).
- 10.0: ESM-only für `main.ts` und Presets, Node 20.19+/22.12+; `test-runner` durch `addon-vitest` ersetzen (<https://storybook.js.org/docs/migration-guide>).
- 11 (nicht auf 10.6.9 anwenden): `context.argTypes` entfällt in render/decorators/loaders/play (migration-guide). Wer `argTypes` im Kontext liest, früh umbauen.
- Anti-Patterns kurz: Funktions-Stories (CSF2), `storyName` statt `name` (**unverifiziert** als Deprecation), `render` ohne Args-Spread, React-Hooks statt Args, `ByTestId` zuerst, `argTypesRegex`, `defaultValue` in argTypes, Doc Blocks in Stories.

## 11. Konsolidierte Prüfliste pro Story-Datei

1. Meta als `const meta = {...} satisfies Meta<typeof X>`, `export default meta`, `type Story = StoryObj<typeof meta>`.
2. `component` gesetzt; `title` nur, wenn der Auto-Title nicht reicht; kein Doc Block importiert.
3. Alle Exports UpperCamelCase und Objekt-Stories; `name` nur wo nötig.
4. Kein `render`, wenn Args genügen; wo `render` bleibt: `{...args}` gespreadet, keine React-Hooks.
5. Jede Story = ein Zustand; Varianten per Spread auf `Primary`/Basis-Story; gemeinsame Args am Meta.
6. Inhalt/Zustand in `args`, nicht im `render` hartkodiert; nicht serialisierbare Werte per `mapping`.
7. Handler-Props als `fn()` in `args`; kein `argTypesRegex`, kein `defaultValue`.
8. `argTypes` nur dort, wo Inferenz nicht reicht (control/options/mapping/description/table); `control: false` bzw. `table.disable` für nicht bedienbare Props.
9. Autodocs-Entscheidung explizit (`autodocs` bzw. `!autodocs`), Komponenten- und Prop-Beschreibung als JSDoc.
10. Decorators/Parameters auf der richtigen Ebene (nicht in jeder Story wiederholt); `layout` gesetzt, wenn vom Default `padded` abweichend.
11. `play`: `canvas`/`userEvent`/`expect`/`step` aus dem Kontext bzw. `storybook/test`, alles awaited, Rollen-Queries, `screen` für Portals; Komposition über `await Other.play(context)`.
12. Mocks: Module nur in `preview` registriert, Verhalten in `beforeEach`; Netzwerk per MSW.
13. a11y: kein Datei-lokales `test: 'off'`/`'todo'` ohne Grund; Regelabschaltung begründet und eng gescoped.
14. Chromatic: Modes nur bei abweichendem Bedarf an Meta/Story; reine Hilfs-/Kombi-Stories mit passenden Tags (`!test`, `!dev`, `!autodocs`).
15. Tags: nur eingebaute oder in `main.ts` deklarierte; Opt-outs mit `!`.

## 12. Offene Fragen / nicht belegt

- `argTypesRegex`: Die Actions-Doku nennt es nur "not the recommended way"; ob und ab welcher Version es formal deprecated/entfernt ist, steht in den abgerufenen Seiten und in MIGRATION.md (v10.6.9) nicht. **Unverifiziert**.
- Doku-Version: Die Seiten sind der aktuelle Stand (Migrationsseite kennt schon 11.0.0); exakte 10.6.9-Abweichungen nicht einzeln geprüft.
- `...Story.play`-Spread zur Komposition: nicht belegt; belegt ist `await Story.play(context)`.
- Verhalten von React-Hooks (`useEffect`) und DOM-Mutation in globalen Decorators: Doku verlangt nur Storybook-Hooks aus `storybook/preview-api`, wenn man Storybook-Hooks nutzt; zur Bewertung des `withDocsTheme`-Decorators gibt es keine explizite Regel. **Unverifiziert**.
- Chromatic `disableSnapshot`, `delay`, `pauseAnimationAtEnd`, `diffThreshold`, TurboSnap: in den abgerufenen Seiten nicht enthalten.
- `storyName`-Deprecation, `@storybook/test`-Entfernung und `viewport`/`backgrounds`-Parameterformat: keine wörtlichen Belege aus MIGRATION.md gewonnen.
- Offizielle Aussage zu "Everything"-Stories, Mindestanzahl Stories je Komponente und Datenhaltung (Fixtures): nicht dokumentiert; Abschnitt 9 ist teils abgeleitet.
- Wie sich `preview.tsx`-`a11y.test: 'todo'` zur Empfehlung "global `'error'`" verhält, ist eine Repo-Entscheidung (ggf. ADR).
- ADR 0008 nennt `packages/ui-components` als Storybook-Ort; tatsächlich `packages/storybook`.
- Dokumentationsort: Das Repo hat keinen `docs/research/`-Ordner; Recherche-Notizen liegen flach als deutsche `docs/*.md` mit "Stand:"-Zeile (z. B. `docs/livecodes-evaluation.md`), ADRs in `docs/adrs/`. Diese Datei folgt dem.
