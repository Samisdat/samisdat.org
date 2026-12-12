# Color role model: comparison with established systems

Research date: 2026-12-12. All source links point to a fixed commit (see [Sources](#5-sources)). Line references such as `bgColor.json5:60` refer to those commits. The two live pages (m3.material.io, code.visualstudio.com) carry no line numbers. For those pages the repo source is cited next to them where one exists.

## 1. Summary

**Matches common practice**

- The role split matches all five systems: neutral surfaces, a neutral text ladder, borders, four status roles, syntax roles and ANSI 0–15. The status hues match Primer (`danger`/`attention`/`success`/`accent`) and Catppuccin (Red/Yellow/Green, info Teal) ([pfg], [ct-ui]).
- **Selection** as its own tinted fill matches Primer `selection.bgColor` ("native text selection (::selection)") [psel], VS Code `editor.selectionBackground` / `terminal.selectionBackground` [vs407][vs1076], Neovim `Visual` [nv5557] and Catppuccin "Overlay 2, 20–30% opacity" [ct209].
- The **low-chroma comment ink** matches Catppuccin, which uses Overlay 2, a neutral, for comments [ct721].
- **Inks sharing hues across roles** is normal. In Catppuccin, Property and Functions are both Blue, and Attributes and Types are both Yellow [ct761][ct816][ct829]. Primer's prettylights has no separate number, property, parameter or type roles at all [psyn].
- **No `diff.change` fill** matches the two dedicated diff UIs. VS Code's diff editor defines only inserted and removed colors [vs672]. Primer `diffBlob` defines only addition, deletion and hunk [pdb].
- **Categorical `demo.1–7`** matches Primer `data.*` (data-vis.json5) and VS Code `charts.*` [pdv][vs1354].
- The dark-mode surface order, with the page as the darkest standard surface, matches M3 dark: `surface` is tone 6 and `surface_dim` is also tone 6 in dark [mcu162][mcu171].

**Diverges from common practice**

1. **No foreground-on-fill role.** All four UI systems have one: `on-*` (M3), `fgColor.onEmphasis` (Primer), "On Accent = Base" (Catppuccin), and `button.foreground` / `badge.foreground` (VS Code).
2. **No search/match highlight.** Neovim, VS Code and Catppuccin all define current match and other matches as distinct roles.
3. **A single raised level** serves floats, popups, the statusline *and* the CursorLine, reference and picker-selection highlight. This cannot separate `PmenuSel` from `Pmenu`, or `CursorLine` inside a float. M3 has 5 container levels, Primer has default/muted/inset and Catppuccin has Surface 0/1/2.
4. **No status fill variants.** Primer uses `muted`/`emphasis`, M3 uses `error`/`error-container`, VS Code uses `editorError.background`.
5. **No recessed level.** Primer `bgColor.inset` and Catppuccin Mantle/Crust are darker than the default surface.
6. **No cursor role and no hint severity.** Both are needed by the Neovim, Ghostty and VS Code-style targets.
7. **No contrast gates for borders and focus.** M3 gates `outline` at 3:1 and WCAG 1.4.11 requires 3:1 for UI component boundaries and focus indicators.

## 2. Mapping tables

Legend: `missing` = the model has nothing; `deliberately absent` = consistent with a listed decision; `implied` = the model does not say, but the obvious target is named.

### 2.1 GitHub Primer (primer/primitives, functional tokens)

| Primer | Purpose (from `$description` / `rules`) | Ours |
|---|---|---|
| `bgColor.default` | "pages and main content areas" [pbg3] | surface.default |
| `bgColor.muted` | "secondary content", usage incl. `code-block-background`, `sidebar` [pbg30] | surface.raised (nav). Code block: deliberately absent (no syntax.background) |
| `bgColor.inset` | "recessed content areas like wells"; dark override `neutral.0`, darker than default `neutral.1` [pbg60] | deliberately absent (no darker-than-default level) |
| `bgColor.emphasis` | "High-emphasis dark background" [pbg87] | missing |
| `bgColor.inverse` / `fgColor.onInverse` | "flips between light and dark modes" [pbg109][pfg82] | missing |
| `bgColor.disabled`, `fgColor.disabled`, `borderColor.disabled` | disabled controls [pbg166][pfg136][pbc119] | text.muted (fg only). bg/border: missing |
| `bgColor.{accent,success,attention,severe,danger,done,sponsors,neutral}.muted` | subtle tinted fills [pbg273] ff. | diff.add / diff.delete only cover success/danger line fills. Rest missing |
| `bgColor.*.emphasis` | strong fills for badges, buttons [pbg299] | missing (ink used as fill has no paired fg) |
| `fgColor.default` | "primary content and headings" [pfg3] | text.default. Primer has no level above it, ours adds text.emphasis |
| `fgColor.muted` | "secondary content" [pfg30] | text.secondary / text.subtle (Primer has one level, we have two plus muted) |
| `fgColor.onEmphasis` | "MUST use for text on any emphasis background" [pfg58] | missing |
| `fgColor.link` / `fgColor.accent` | links [pfg165][pfg209] | link |
| `fgColor.{success,attention,severe,danger,done,sponsors}` | status text [pfg239] ff. | status.success / warning / danger. severe, done, sponsors map to inks (no status role) |
| `borderColor.default / muted / emphasis` | default / "light separators" / "strong" [pbc10][pbc40][pbc94] | border.default / border.muted / border.strong |
| `borderColor.translucent` | overlays [pbc170] | missing |
| `borderColor.*.muted/emphasis` | status borders [pbc264] ff. | missing |
| `focus.outline-color` = `borderColor.accent.emphasis` | focus ring [pfocus] | border.focus |
| `selection.bgColor` | `::selection` only [psel] | selection |
| `overlay.bgColor`, `overlay.backdrop.bgColor`, `shadow.*` | popovers, modal backdrop, elevation [pov][pshadow] | overlay bg = surface.raised. Backdrop and shadow: missing |
| `diffBlob.additionLine / additionWord / deletionLine / deletionWord / hunkLine` | line fill, word fill, hunk header [pdb] | diff.add, diff.delete (line). Word level and hunk: missing |
| `prettylights.syntax.*` (comment, constant, entity, entityTag, keyword, storage, string, stringRegexp, variable, markup.{inserted,deleted,changed}) | code highlighting [psyn] | comment, constant, function/type, tag, keyword, string, string-special, variable, diff-plus/minus. `markup.changed`: deliberately absent |
| `ansi.*` (16) | terminal only [pansi] | terminal.ansi0–15 |
| `data.*` (blue, auburn, orange, yellow, green, teal, purple, pink, plum, red …) | data-vis [pdv] | demo.1–7 |

### 2.2 Material Design 3

The role names come from `material_dynamic_colors.ts:393–547` [mcu-roles] and the usage text from m3.material.io [m3roles]. Tones and contrast are from `color_spec_2021.ts`. `ContrastCurve(low, normal, medium, high)` gives the minimum ratio per contrast level, and `normal` is the default [mcu-cc].

| M3 role | M3 definition | Ours |
|---|---|---|
| `surface` / `background` | "Default color for backgrounds". Tone 98 light, 6 dark [mcu162] | surface.default |
| `surface-container-lowest` | Tone 100 light, **4 dark** (darker than surface) [mcu192] | deliberately absent (no darker level) |
| `surface-container-low / ⁠container / high / highest` | Container levels. Defaults: nav = container. "Surface container is the default role" [m3roles][mcu202] | surface.raised (one level for all) |
| `surface-dim` / `surface-bright` | "Dimmest / brightest surface in light and dark themes" [m3roles][mcu171][mcu181] | missing |
| `on-surface` | "Text and icons against any surface". Contrast 4.5 / **7** / 11 / 21 [mcu246] | text.default (ours ≥ 7) |
| `on-surface-variant` | "Lower-emphasis color for text and icons". Contrast 3 / **4.5** / 7 / 11 [mcu265] | text.secondary / text.subtle (≥ 4.5). text.muted (≥ 3) is below M3's default |
| `outline` | "Important boundaries, such as a text field outline". Contrast 1.5 / **3** / 4.5 / 7 [m3roles][mcu294] | border.strong (no gate) |
| `outline-variant` | "Decorative elements, such as dividers". Contrast 1 / **1** / 3 / 4.5 [mcu304] | border.muted / border.default |
| `primary`, `secondary`, `tertiary` | accent fills/text/icons against surface. Contrast normal 4.5 [mcu343] | brand.primary, brand.secondary, link. tertiary → an ink |
| `on-primary / on-secondary / on-tertiary / on-error` | "Text and icons against primary". Contrast normal 7 [mcu365] | missing |
| `*-container` | "fill color … should not be used for text or icons" [m3roles][mcu380] | missing (diff.add/delete are the only tinted fills) |
| `on-*-container` | text on the container. Contrast normal 4.5 [mcu-roles] | missing |
| `error`, `error-container`, `on-error-container` | error states [mcu596][mcu623] | status.danger (fg only) |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | snackbar: inverse bg, text, action [m3roles][mcu275][mcu420] | missing |
| `scrim` | Tone 0. material-web dialog applies it at `opacity: 32%` [mcu322][mwdialog] | missing |
| `shadow` | Tone 0 [mcu314] | missing |
| `surface-tint`, `*-fixed`, `*-fixed-dim`, `on-*-fixed(-variant)` | add-on roles. "Most products won't need" them [m3roles] | not needed |
| Disabled (no role) | material-web: `on-surface` at 0.38 for text, 0.12 for container [mwbtn] | text.muted |
| Focus ring (no role) | material-web focus ring uses `secondary` [mwfocus] | border.focus |
| State layers (no role) | hover 0.08, focus 0.12, pressed 0.12, dragged 0.16 [mwstate] | missing |
| Contrast levels | user-selectable low / normal / medium / high [mcu-cc] | deliberately absent (single gate set) |

### 2.3 Catppuccin style guide

Sources: [ct-ui] for general usage, [ct-term] for terminals and [ct-ed] for code editors. Hexes are from palette.json [ctp].

| Catppuccin | Use | Ours |
|---|---|---|
| Base | "Background Pane" | surface.default |
| Mantle, Crust | "Secondary Panes". **Darker than Base in both Latte and Mocha** (Mocha crust `#11111b` < mantle `#181825` < base `#1e1e2e`; Latte `#dce0e8` < `#e6e9ef` < `#eff1f5`) [ct34][ctp] | deliberately absent |
| Surface 0 / 1 / 2 | "Surface Elements" | surface.raised (one level) |
| Overlay 0 / 1 / 2 | "Overlays". Overlay 1 = "Subtle". Overlay 0 = inactive border [ct73][ct139] | text.muted / border.* |
| Text | "Body Copy" and "Main Headline" (same color) [ct102][ct112] | text.default. text.emphasis has no counterpart |
| Subtext 0 / 1 | "Sub-Headlines, Labels" [ct122] | text.secondary / text.subtle |
| Base as "On Accent" | text on accent fills [ct149] | missing |
| Blue / Green / Yellow / Red | Links, Success, Warnings, Errors [ct159]–[ct189] | link, status.success/warning/danger |
| Blue | "Tags, Pills" [ct199] | missing (no fill role) |
| Overlay 2 @ 20–30% | Selection Background [ct209] | selection |
| Rosewater / Base(Crust) | Cursor / Cursor Text [ct222][ct258] | missing |
| Lavender / Overlay 0 / Yellow | terminal Active / Inactive / Bell border [ct269] | border.focus / border.default. Bell: missing |
| color0 Surface 1, color8 Surface 2, color7 Subtext 0, color15 Subtext 1 (dark flavors) [ct312][ct389][ct410][ct487] | ANSI neutrals | ansi0 = surface.raised, ansi8 = text.muted |
| color9–14 | brights = "more bold and saturated", formula L×0.94, C+8, H+2 (dark) [ct607] | one ramp step lighter |
| color16 Peach, color17 Rosewater | extended ANSI | missing (out of scope for 16-color) |
| Keyword Mauve, Strings Green, Symbols/Atoms Red, Escape/Regex Pink, Comments Overlay 2, Constants/Numbers Peach, Operators **Sky**, Braces/Delimiters Overlay 2, Functions Blue, Parameters Maroon, Builtins Red, Types/Classes Yellow, Enum Variants Teal, Property Blue, Attributes Yellow, Macros Rosewater [ct678]–[ct829] | syntax | keyword, string, string-special, comment, constant/number, **operator → text.secondary**, punctuation, function, parameter, type, property, tag-attribute. Builtins and macros: missing |
| Cursor Line: Text @ 10% | [ct876] | surface.raised (highlight) |
| Line Numbers Overlay 1, Active Line Number Lavender | [ct889][ct899] | text.muted. Active line number: missing |
| Links normal / followed / hover: Blue / Lavender / Sky | [ct910] | link (single state) |
| Search BG Teal, Active Search BG Red, fg Text | [ct936] | missing |
| Errors Red, Warnings Yellow/Peach, Information Teal | [ct967]–[ct991] | status.* |
| Rainbow highlights ×6, rainbow params ×6 | [ct1012] | missing (demo.* could serve) |
| Diff: changed Blue, inserted Green, removed Red. Text BG 10–20%, line BG 15–25% | [ct1227][ct1247] | diff.add, diff.delete (line). Changed: deliberately absent. Text level: missing |

### 2.4 Neovim highlight groups

Editor UI groups come from `:h highlight-groups` (syntax.txt:5349 ff.) [nv5349]. The model names only Normal, Visual, CursorLine and DiffChange/DiffText. Everything else is `implied` or `missing`.

| Group(s) | Doc meaning | Ours |
|---|---|---|
| `Normal`, `NormalNC` | normal text | surface.default + text.default |
| `NormalFloat`, `FloatBorder`, `FloatTitle`, `FloatShadow` [nv5452]–[nv5461] | floating windows | surface.raised, border.default, text.emphasis (implied). Shadow: missing |
| `Pmenu`, `PmenuSel`, `PmenuMatch(Sel)`, `PmenuSbar`, `PmenuThumb`, `PmenuBorder`, `PmenuShadow` [nv5467]–[nv5491] | popup menu | Pmenu = raised and PmenuSel = highlight = **also raised: collision**. Match: missing. Sbar/Thumb → border.* (implied) |
| `CursorLine`, `CursorColumn`, `ColorColumn` [nv5370][nv5353] | cursor line/column, ruler | surface.raised |
| `CursorLineNr`, `LineNr`(`Above/Below`) [nv5414][nv5423] | line numbers | text.muted. CursorLineNr: missing (Catppuccin uses an ink) |
| `Cursor`, `lCursor`, `TermCursor` [nv5362] | cursor | missing |
| `Visual`, `VisualNOS` [nv5557] | selection | selection. VisualNOS: same (implied). `nvim.visual` deliberately absent |
| `Search`, `IncSearch`, `CurSearch`, `Substitute` [nv5509][nv5409][nv5358] | matches | **missing** |
| `MatchParen` [nv5430] | paired bracket | missing |
| `QuickFixLine` [nv5506] | current qf item, "Combined with CursorLine" | surface.raised (implied) |
| `StatusLine(NC)`, `StatusLineTerm(NC)`, `TabLine`, `TabLineFill`, `TabLineSel`, `WinBar(NC)` [nv5534]–[nv5566] | bars | surface.raised. Active vs inactive tab/window: not specified |
| `WinSeparator` [nv5401] | splits | border.default (implied) |
| `Folded`, `FoldColumn`, `SignColumn`, `CursorLineSign/Fold` [nv5403]–[nv5407] | gutter, folds | surface.raised / surface.default (implied) |
| `NonText`, `EndOfBuffer`, `Whitespace`, `SpecialKey`, `Conceal` [nv5445][nv5561][nv5355] | invisible chars | text.muted (implied) |
| `DiffAdd`, `DiffDelete` [nv5375] | diff lines | diff.add, diff.delete |
| `DiffChange` [nv5377] | changed line | surface.raised (decision) |
| `DiffText`, `DiffTextAdd` [nv5381][nv5383] | changed / added text within changed line | diff.add (decision). Matches DiffTextAdd semantics |
| `Added`, `Changed`, `Removed` [nv254] | diff line fg (gitsigns etc.) | diff-plus, diff-minus. **Changed: missing** |
| `SpellBad/Cap/Local/Rare` [nv5520]–[nv5530] | spelling (undercurl) | status.danger / warning / info (implied). One of four lacks a natural target |
| `ErrorMsg`, `WarningMsg`, `OkMsg`, `ModeMsg`, `MoreMsg`, `Question`, `Title`, `Directory` [nv5391]–[nv5395][nv5437][nv5443][nv5504][nv5555][nv5373] | messages, titles | status.* / inks / text.emphasis (implied) |
| `ComplMatchIns`, `ComplHint`, `PreInsert`, `SnippetTabstop` [nv5496][nv5512] | completion preview | text.muted (implied; "autosuggestions") |
| `Dimmed` [nv245] | "text that is de-emphasized" (master docs) | text.subtle / text.muted |

**Diagnostics** (`diagnostic.txt:240` ff.) [nvd240]: the base groups are `DiagnosticError/Warn/Info/Hint/Ok` [nvd256]–[nvd276]. Variants are `VirtualText*`, `VirtualLines*`, `Underline*`, `Floating*` and `Sign*`, plus `DiagnosticDeprecated` and `DiagnosticUnnecessary` [nvd281]–[nvd387]. All variants link to the base group by default, except Underline [nvd256].

| Diagnostic | Ours |
|---|---|
| Error / Warn / Info / Ok | status.danger / warning / info / success |
| **Hint** | missing |
| VirtualText* (often drawn on a tinted bg by themes; not a doc requirement) | fg only. Tinted bg: missing |
| Underline* (uses `sp`) | status.* |
| Unnecessary / Deprecated | text.muted / strikethrough (implied) |

**Syntax** (`:h group-name`, syntax.txt:186) [nv186] and **treesitter** captures (treesitter.txt:348 ff.) [nvts]:

| Vim group / capture | Ours |
|---|---|
| `Comment`, `@comment`, `@comment.documentation` | comment |
| `@comment.error/warning/todo/note`, `Todo` [nvts448] | missing (natural target: status.*) |
| `Constant`, `@constant`, `@constant.builtin`, `Boolean`, `@boolean` | constant |
| `Number`, `Float`, `@number(.float)` | number |
| `String`, `@string`, `@string.documentation`, `Character` | string |
| `@string.regexp`, `@string.escape`, `@string.special(.symbol/.path/.url)`, `SpecialChar` | string-special |
| `Identifier`, `@variable`, `@variable.builtin` | variable (builtin: missing) |
| `@variable.parameter` | parameter |
| `@variable.member`, `@property` | property |
| `Function`, `@function(.call/.method/.builtin/.macro)`, `@constructor` | function |
| `Statement`, `Keyword`, `Conditional`, `Repeat`, `Exception`, `@keyword.*` | keyword |
| `PreProc`, `Include`, `Define`, `Macro` | keyword / function (implied) |
| `Type`, `StorageClass`, `Structure`, `Typedef`, `@type(.builtin/.definition)`, `@module`, `@attribute` | type (module, attribute: implied) |
| `Operator`, `@operator`, `@keyword.operator` | operator |
| `Delimiter`, `@punctuation.delimiter/bracket/special` | punctuation |
| `Special`, `@label`, `SpecialComment`, `Debug` | not specified |
| `Tag`, `@tag`, `@tag.builtin`, `@tag.delimiter` | tag (delimiter → punctuation) |
| `@tag.attribute` | tag-attribute |
| `Added`/`@diff.plus`, `Removed`/`@diff.minus` | diff-plus, diff-minus |
| `Changed`, `@diff.delta` [nvts482] | deliberately absent (consistent with diff.change removal) |
| `@markup.heading.1–6`, `.strong`, `.italic`, `.link(.label/.url)`, `.raw(.block)`, `.quote`, `.list(.checked)` [nvts453] | text.emphasis / link / string (implied). Not specified |
| `Underlined`, `Bold`, `Italic`, `Error`, `Ignore` | link / attributes / status.danger / — |

### 2.5 VS Code theme colors

Sources: theme-color.md in microsoft/vscode-docs [vs] and the live page [vslive].

| VS Code key(s) | Ours |
|---|---|
| `editor.background`, `editor.foreground`, `foreground` [vs389][vs44] | surface.default, text.default |
| `descriptionForeground` [vs49] | text.subtle |
| `disabledForeground` [vs45] | text.muted |
| `editor.selectionBackground`, `terminal.selectionBackground`, `selection.background` [vs407][vs1076][vs48] | selection |
| `editor.inactiveSelectionBackground`, `editor.selectionHighlightBackground` ("must not be opaque") [vs409][vs410] | missing |
| `editor.lineHighlightBackground` / `lineHighlightBorder` [vs461] | surface.raised |
| `editor.findMatchBackground`, `editor.findMatchHighlightBackground`, `editor.findRangeHighlightBackground`, `terminal.findMatchBackground` [vs428][vs431][vs432][vs1079] | **missing** |
| `editor.wordHighlightBackground` / `wordHighlightStrongBackground` (read vs write access) [vs417][vs419] | surface.raised ("references"). No read/write split |
| `editorBracketMatch.background` [vs540] | missing |
| `editorBracketHighlight.foreground1–6` [vs546] | missing (demo.* candidate) |
| `diffEditor.insertedLineBackground` / `removedLineBackground` [vs678] | diff.add / diff.delete |
| `diffEditor.insertedTextBackground` / `removedTextBackground` [vs672] | missing (word level) |
| (no `diffEditor.changed*` key exists) [vs672] | consistent with removing diff.change |
| `editorGutter.addedBackground` / `deletedBackground` / `modifiedBackground` [vs623]–[vs627] | diff-plus / diff-minus. **modified: missing** |
| `focusBorder`, `contrastBorder`, `contrastActiveBorder` [vs43][vs38] | border.focus. contrast borders: missing (HC themes) |
| `widget.border`, `editorWidget.border`, `input.border` [vs46][vs771][vs172] | border.default |
| `widget.shadow`, `scrollbar.shadow` [vs47][vs192] | missing |
| `textLink.foreground` / `textLink.activeForeground` [vs105][vs104] | link. Active/hover: missing |
| `badge.background` / `badge.foreground`, `activityBarBadge.*` [vs202][vs201][vs254] | bg = ink or brand. **fg: missing** |
| `button.background` / `button.foreground`, `button.secondary*` [vs129][vs130][vs134] | brand.primary. **fg: missing** |
| `input.background`, `input.placeholderForeground` [vs171][vs174] | surface.default/raised, text.muted (implied) |
| `errorForeground`, `editorError/Warning/Info/Hint.foreground` [vs50][vs600]–[vs609] | status.danger/warning/info. **Hint: missing** |
| `editorError/Warning/Info.background` ("must not be opaque") [vs602][vs605][vs608] | missing |
| `editorUnnecessaryCode.opacity` [vs618] | text.muted (implied) |
| `editorLineNumber.foreground` / `activeForeground` [vs391][vs392] | text.muted. Active: missing |
| `editorCursor.foreground`, `editorMultiCursor.*` [vs395][vs396] | missing |
| `editorWhitespace.foreground`, `editorIndentGuide.*`, `editorRuler.foreground` [vs490][vs495][vs520] | text.muted / border.muted (implied) |
| `editorInlayHint.*`, `editorGhostText.foreground`, `editorCodeLens.foreground` [vs511][vs792][vs528] | text.muted / text.subtle (implied) |
| `editorWidget.background`, `editorHoverWidget.background`, `quickInput.background`, `sideBar/panel/statusBar/activityBar/titleBar.background` [vs770][vs785][vs1023] | surface.raised |
| `editorSuggestWidget.selectedBackground`, `quickInputList.focusBackground`, `list.activeSelectionBackground/Foreground` [vs779][vs1025][vs212] | highlight = surface.raised: same as widget bg (**collision**) |
| `list.highlightForeground` (match chars in lists) [vs221] | missing |
| `editor.foldBackground` ("must not be opaque") [vs572] | surface.raised (implied) |
| `terminal.ansiBlack … ansiBrightWhite`, `terminal.background/foreground` [vs1060][vs1057] | terminal.ansi0–15 |
| `charts.red/blue/yellow/orange/green/purple`, `charts.foreground/lines` [vs1354] | demo.1–7 |

## 3. Gaps (ranked by how many systems have the concept)

| # | Concept | Present in | Used for | Suggestion for this model |
|---|---|---|---|---|
| 1 | **Foreground on colored fill** | M3 `on-*` (contrast normal 7) [mcu365]. Primer `fgColor.onEmphasis` ("MUST use") [pfg58]. Catppuccin "On Accent = Base", terminal Cursor Text [ct149][ct258]. VS Code `button.foreground`, `badge.foreground` [vs130][vs201]. Neovim needs it wherever an ink is a bg: `Search`, `CurSearch`, `PmenuSel`, statusline mode blocks | text on badges, buttons, solid search hits, cursor cell | One role `text.on-ink` (Catppuccin pattern: = surface.default). Gate: ≥ 4.5 on every ink and brand color used as a fill. If an ink fails, it may not be used as a fill. |
| 2 | **Search / match highlight (current vs others)** | Neovim `Search`/`IncSearch`/`CurSearch`/`Substitute`/`MatchParen` [nv5509][nv5358][nv5430]. VS Code `findMatch`/`findMatchHighlight`/`bracketMatch`/`terminal.findMatch*` [vs428][vs431][vs540][vs1079]. Catppuccin Search BG Teal, Active Search BG Red [ct936]. Primer component `highlight.*` (exists, values not reviewed) [phl] | find, incsearch, terminal find, bracket pair | `match` = tinted fill built like `selection` (all inks ≥ 4.5 on it). `match.current` = solid ink + `text.on-ink`. This becomes a sixth surface for the ink gate. |
| 3 | **Second raised level / selected-on-raised** | M3 5 container levels [mcu192]–[mcu235]. Primer default/muted/inset [pbg3]. Catppuccin Surface 0/1/2 [ct51]. VS Code distinguishes `editorSuggestWidget.selectedBackground` from `editorWidget.background` [vs779][vs770]. Neovim `PmenuSel` vs `Pmenu`, `CursorLine` inside a `NormalFloat` | selected row in a popup, cursorline in a float, nested cards | `surface.raised-2` (one step above raised), used only for highlight *inside* raised containers. Or let `highlight` sit one step above `surface.raised` instead of equal to it. |
| 4 | **Status fills (muted vs emphasis)** | Primer `bgColor.*.muted` / `*.emphasis` and `borderColor.*` [pbg273]. M3 `error` vs `error-container` [mcu596][mcu623]. VS Code `editorError/Warning/Info.background`, `inputValidation.*`, `statusBarItem.errorBackground` [vs602][vs919]. Catppuccin "Tags, Pills" [ct199] | callouts/admonitions, inline diagnostics, badges, validation | `status.*.subtle` fills built the way diff.add/delete are (diff.add ≈ success.subtle, diff.delete ≈ danger.subtle). The emphasis variant = the ink itself + `text.on-ink` (gap 1). |
| 5 | **Cursor** | Neovim `Cursor`/`TermCursor` [nv5362]. VS Code `editorCursor.foreground` [vs395]. Catppuccin Cursor Rosewater + Cursor Text [ct222][ct258] | Ghostty `cursor-color`/`cursor-text`, Neovim `guicursor` groups | `cursor` (an ink or text.emphasis) + `cursor.text` (= `text.on-ink`). |
| 6 | **Hint severity** | Neovim `DiagnosticHint` + variants [nvd271]. VS Code `editorHint.foreground` [vs609] | LSP hints (lowest severity) | `status.hint`, mapped to an existing ink (Catppuccin has no hint row; Teal is its "Information" [ct991]) or to text.subtle. |
| 7 | **Diff: word level and "modified" signal** | Word level: Primer `diffBlob.additionWord`/`deletionWord` [pdb], VS Code `inserted/removedTextBackground` [vs672], Catppuccin text vs line opacity [ct1227], Neovim `DiffText`/`DiffTextAdd` [nv5381]. Modified: VS Code `editorGutter.modifiedBackground` [vs623], Neovim `Changed`/`@diff.delta` [nv254][nvts482], Primer `markup.changed` [psyn833], Catppuccin changed = Blue [ct1227] | intra-line changes; gitsigns/gutter changed marker | `diff.add.strong` / `diff.delete.strong` (one step more saturated), with all inks gated on them too. A `diff-delta` **fg** (an ink, e.g. yellow or blue) for gutter/`Changed`. This keeps the decision "no change *fill*". |
| 8 | **Border/focus contrast gate** | M3: `outline` ≥ 3 at normal contrast, `outline-variant` exempt (decorative) [mcu294][mcu304]. WCAG 2.2 SC 1.4.11 requires 3:1 for UI components and focus indicators [wcag1411]. Primer focus rules: "Always ensure focus states are visible" [pfocus] | inputs, focus rings | Gate `border.focus` ≥ 3 on all surfaces (incl. selection). `border.strong` ≥ 3 if it delimits controls. `border.muted/default` decorative (no gate), as in M3. |
| 9 | **Disabled bg/border** | Primer `bgColor/borderColor.disabled` [pbg166][pbc119]. M3 on-surface @ 12% for containers [mwbtn]. VS Code `disabledForeground` (fg only) [vs45] | disabled buttons/inputs on the website | Fg is covered by text.muted. A fill: reuse surface.raised. Low priority for a blog. |
| 10 | **Shadow / scrim / overlay backdrop** | M3 `shadow`, `scrim` (dialog at 32%) [mcu314][mcu322][mwdialog]. Primer `overlay.backdrop`, `shadow.*` [pov][pshadow]. VS Code `widget.shadow`, `scrollbar.shadow` [vs47][vs192]. Neovim `FloatShadow`, `PmenuShadow` [nv5456][nv5491] | modals, popovers, floats with shadow border | Single `shadow` color (near-black, alpha applied at use site). Scrim only if the site gets modals. |
| 11 | **Inverse surface** | M3 `inverse-surface`/`inverse-on-surface`/`inverse-primary` [mcu275]. Primer `bgColor.inverse`/`fgColor.onInverse` [pbg109] | tooltips, snackbars | Derivable without new values: inverse = the other mode's surface.default/text.default. Name only if a tooltip needs it. |
| 12 | **Active line number / active states** | Catppuccin Active Line Number Lavender [ct899]. VS Code `editorLineNumber.activeForeground`, `textLink.activeForeground` [vs392][vs104]. Catppuccin followed/hover links [ct910] | `CursorLineNr`, link hover | Map to text.default or an ink. A role is only needed if it must be consistent across targets. |
| 13 | **Rainbow brackets / indent** | VS Code `editorBracketHighlight.foreground1–6` [vs546]. Catppuccin rainbow ×6 [ct1012] | bracket-pair colorization | Reuse demo.1–6. No new role. |

## 4. Where decisions contradict common practice

- **No darker inset surface.** Primer `bgColor.inset` is "recessed … wells", with usage `input-background`. In dark it is `neutral.0`, darker than default `neutral.1` [pbg60]. Catppuccin's secondary panes Mantle/Crust are darker than Base in all flavors [ct34][ctp]. M3 dark `surface-container-lowest` is tone 4, below `surface` tone 6 [mcu192]. Counterpoint: M3 dark `surface-dim` = `surface` (tone 6) [mcu171], so in M3 dark the page sits at the dim end. The model's choice is closest to M3.
- **Default surface is "the darkest" — light mode unclear.** In light mode, M3 `surface` is tone 98 and `surface-container-lowest` is 100, so the page is near the *lightest* [mcu162][mcu192]. In Primer light, `bgColor.default` is `neutral.0` and muted/inset are darker [pbg3][pbg30]. Catppuccin Latte Base is lighter than Mantle and Crust [ctp]. If "darkest" also applies to light mode, that contradicts all three. If raised is lighter in both modes, that should be stated.
- **No code-block background.** Primer lists `code-block-background` as a usage of `bgColor.muted` [pbg30]. Editors (Neovim `Normal`, VS Code `editor.background`) put code on the main background, which is what the model does.
- **DiffChange without own fill.** Neovim defines `DiffChange`, `Changed` and `@diff.delta` [nv5377][nv254][nvts482]. Catppuccin specifies a Blue changed-line fill [ct1227]. Primer prettylights has `markup.changed` [psyn833]. On the other side, VS Code's diff editor has no changed color [vs672] and Primer `diffBlob` has none either [pdb]. Practice is split. The model follows the diff-view camp.
- **`DiffText` → diff.add.** Neovim's own split (`DiffTextAdd` "linked to DiffText by default") [nv5383] treats changed and added text within a line as the same color by default. The mapping is consistent with that.
- **One raised level doing double duty.** Every system with a popup *and* a selected-row role keeps the two distinct: Neovim `Pmenu`/`PmenuSel` [nv5467][nv5469], VS Code widget bg vs `selectedBackground` [vs770][vs779], M3 container levels [m3roles]. The model sets both to surface.raised.
- **Operators as neutral text.** Catppuccin colors operators Sky and only braces/delimiters neutral (Overlay 2) [ct741][ct751]. Neovim keeps `@operator` and `@punctuation.*` separate [nvts]. The model merges both into text.secondary.
- **Property sharing a hue.** This is common, not a contradiction. Catppuccin Property = Functions = Blue [ct761][ct816]. Primer has no property role [psyn].
- **text.emphasis above text.default.** Primer `fgColor.default` covers "primary content *and headings*" [pfg3]. Catppuccin "Main Headline" = Text = "Body Copy" [ct102][ct112]. M3 has no role above `on-surface` [m3roles]. The extra top level is our own.
- **text.muted at 3:1.** WCAG 1.4.3 exempts only inactive components, decoration, invisible text and logos [wcag143]. Line numbers and autosuggestions are not in that list. M3's lowest text role `on-surface-variant` targets 4.5 at default contrast [mcu265]. Disabled (inactive) text is exempt [wcag143].
- **ANSI brights as "one ramp step lighter".** Catppuccin says brights "are not necessarily brighter … but rather more bold and saturated" (dark: L×0.94, C+8, H+2) [ct607]. ansi0 = surface.raised matches Catppuccin's surface-based color0 [ct312]. Catppuccin color8 is Surface 2, not a text color [ct410]. Primer describes `ansi.blackBright` as "dark gray for dimmed terminal text" [pansi], which fits ansi8 = text.muted.
- **Opaque vs translucent fills.** VS Code requires many highlight and diff backgrounds to be non-opaque so that "underlying decorations" stay visible. Examples: `selectionHighlightBackground`, `findMatchHighlightBackground`, `diffEditor.*Background`, `editorError.background` [vs410][vs431][vs672][vs602]. Catppuccin specifies selection and diff as opacities [ct209][ct1227]. The model gates inks against selection and diff fills as solid colors. This implies opaque values, which fits Neovim and Ghostty (no alpha). An export to VS Code-style targets would need the alpha form. Not verified: whether the model actually stores them opaque.

## 5. Sources

Pinned commits: primer/primitives `e484b61`, neovim/neovim `c6486be` (master, i.e. nightly docs; `Dimmed`, `OkMsg`, `PmenuBorder` and others may not be in a stable release, not checked), material-color-utilities `e7dd2e6`, material-web `cb209f3`, catppuccin/catppuccin `d09787d`, catppuccin/palette `07d02aa`, microsoft/vscode-docs `4a7b499`.

Files used (the labels used above are Markdown reference links. They are defined below and do not show when rendered):

- Primer: `src/tokens/functional/color/{bgColor,fgColor,borderColor,selection,syntax,data-vis}.json5`, `functional/shadow/shadow.json5`, `component/{focus,overlay,diffBlob,highlight}.json5`. Repo: https://github.com/primer/primitives
- Material: https://m3.material.io/styles/color/roles, and `typescript/dynamiccolor/{material_dynamic_colors,color_spec_2021,contrast_curve}.ts` in https://github.com/material-foundation/material-color-utilities. Also material-web `tokens/` and `dialog/internal/_dialog.scss` in https://github.com/material-components/material-web
- Catppuccin: `docs/style-guide.md` in https://github.com/catppuccin/catppuccin, and `palette.json` in https://github.com/catppuccin/palette
- Neovim: `runtime/doc/{syntax,diagnostic,treesitter}.txt` in https://github.com/neovim/neovim
- VS Code: https://code.visualstudio.com/api/references/theme-color (source `api/references/theme-color.md` in https://github.com/microsoft/vscode-docs)
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

Not verified from a primary source: Primer component `highlight.*` semantics (file listed only). The full M3 "states" page did not render; disabled and state-layer values come from material-web tokens instead.

**Primer** (`https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/…`)

[pbg3]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L3
[pbg30]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L30
[pbg60]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L60-L86
[pbg87]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L87
[pbg109]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L109
[pbg166]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L166
[pbg273]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L273
[pbg299]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/bgColor.json5#L299
[pfg]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5
[pfg3]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L3
[pfg30]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L30
[pfg58]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L58-L80
[pfg82]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L82
[pfg136]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L136
[pfg165]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L165
[pfg209]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L209
[pfg239]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/fgColor.json5#L239
[pbc10]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L10
[pbc40]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L40
[pbc94]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L94
[pbc119]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L119
[pbc170]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L170
[pbc264]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/borderColor.json5#L264-L335
[psel]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/selection.json5#L3
[pansi]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/syntax.json5#L2-L35
[psyn]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/syntax.json5#L294-L700
[psyn833]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/syntax.json5#L749-L860
[pdv]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/color/data-vis.json5
[pshadow]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/functional/shadow/shadow.json5
[pfocus]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/component/focus.json5#L3-L21
[pov]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/component/overlay.json5#L3-L70
[pdb]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/component/diffBlob.json5#L3-L300
[phl]: https://github.com/primer/primitives/blob/e484b61007d251589f298829ab5a817707023072/src/tokens/component/highlight.json5

**Material Design 3**

[m3roles]: https://m3.material.io/styles/color/roles
[mcu-roles]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/material_dynamic_colors.ts#L393-L547
[mcu-cc]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/contrast_curve.ts#L19-L36
[mcu162]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L143-L166
[mcu171]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L171-L178
[mcu181]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L181-L188
[mcu192]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L192-L198
[mcu202]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L202-L242
[mcu235]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L235-L242
[mcu246]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L246-L251
[mcu265]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L265-L270
[mcu275]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L275-L289
[mcu294]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L294-L299
[mcu304]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L304-L309
[mcu314]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L314-L319
[mcu322]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L322-L327
[mcu343]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L343-L354
[mcu365]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L365-L375
[mcu380]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L380-L415
[mcu420]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L420-L425
[mcu596]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L596-L618
[mcu623]: https://github.com/material-foundation/material-color-utilities/blob/e7dd2e6b54aa20d9a820aa11598a020e04ff9aa1/typescript/dynamiccolor/color_spec_2021.ts#L623-L646
[mwbtn]: https://github.com/material-components/material-web/blob/cb209f390b93fbcdcf00935d061255b6796ad1a7/tokens/versions/v0_192/_md-comp-filled-button.scss#L42-L46
[mwstate]: https://github.com/material-components/material-web/blob/cb209f390b93fbcdcf00935d061255b6796ad1a7/tokens/versions/v0_192/_md-sys-state.scss#L17-L20
[mwdialog]: https://github.com/material-components/material-web/blob/cb209f390b93fbcdcf00935d061255b6796ad1a7/dialog/internal/_dialog.scss#L74-L78
[mwfocus]: https://github.com/material-components/material-web/blob/cb209f390b93fbcdcf00935d061255b6796ad1a7/tokens/_md-comp-focus-ring.scss#L47

**Catppuccin** (style guide rendered as plain text for line anchors)

[ct-ui]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L8-L230
[ct-term]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L233-L655
[ct-ed]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L656
[ct34]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L24-L50
[ct51]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L51
[ct73]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L73
[ct102]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L102
[ct112]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L112
[ct122]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L122
[ct139]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L139
[ct149]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L149
[ct159]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L159
[ct189]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L169-L189
[ct199]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L199
[ct209]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L209
[ct222]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L222
[ct258]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L247-L260
[ct269]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L269
[ct312]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L312
[ct389]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L389
[ct410]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L410
[ct487]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L487
[ct607]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L607-L655
[ct678]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L678
[ct721]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L721
[ct741]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L741
[ct751]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L751
[ct761]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L761
[ct816]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L816
[ct829]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L829
[ct876]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L876
[ct889]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L889
[ct899]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L899
[ct910]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L910
[ct936]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L936-L945
[ct967]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L967
[ct991]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L991
[ct1012]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L1012
[ct1227]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L1227-L1232
[ct1247]: https://github.com/catppuccin/catppuccin/blob/d09787dd98ca6fba08af5ef2ae94a7e09f17daca/docs/style-guide.md?plain=1#L1247-L1272
[ctp]: https://github.com/catppuccin/palette/blob/07d02aa110ef9eb7e7427afca5c73ba9cf7f8ebd/palette.json

**Neovim** (runtime docs, `:h highlight-groups`, `:h group-name`, `:h diagnostic-highlights`, `:h treesitter-highlight-groups`)

[nv186]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L186-L257
[nv245]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L245
[nv254]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L254-L256
[nv5349]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5349
[nv5353]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5353
[nv5355]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5355
[nv5358]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5358
[nv5362]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5362
[nv5370]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5370
[nv5373]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5373
[nv5375]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5375
[nv5377]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5377
[nv5381]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5381
[nv5383]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5383
[nv5391]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5391
[nv5395]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5395
[nv5401]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5401
[nv5403]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5403
[nv5407]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5407
[nv5409]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5409
[nv5414]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5414
[nv5423]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5423
[nv5430]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5430
[nv5437]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5437
[nv5443]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5443
[nv5445]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5445
[nv5452]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5452
[nv5456]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5456
[nv5461]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5461
[nv5467]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5467
[nv5469]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5469
[nv5491]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5489-L5491
[nv5496]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5496
[nv5504]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5504
[nv5506]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5506
[nv5509]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5509
[nv5512]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5512
[nv5520]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5520
[nv5530]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5530
[nv5534]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5534
[nv5555]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5555
[nv5557]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5557-L5560
[nv5561]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5561
[nv5566]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/syntax.txt#L5566
[nvd240]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L240
[nvd256]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L256-L259
[nvd271]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L271
[nvd276]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L276
[nvd281]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L281
[nvd387]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/diagnostic.txt#L382-L390
[nvts]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/treesitter.txt#L348-L487
[nvts448]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/treesitter.txt#L448-L451
[nvts453]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/treesitter.txt#L453-L478
[nvts482]: https://github.com/neovim/neovim/blob/c6486bec6d46df6e5af633a9c2818520abdf2627/runtime/doc/treesitter.txt#L480-L482

**VS Code** (theme-color.md, plain view for line anchors. Live page: [vslive])

[vslive]: https://code.visualstudio.com/api/references/theme-color
[vs]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1
[vs38]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L38-L39
[vs43]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L43
[vs44]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L44
[vs45]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L45
[vs46]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L46
[vs47]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L47
[vs48]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L48
[vs49]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L49
[vs50]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L50
[vs104]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L104
[vs105]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L105
[vs129]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L129
[vs130]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L130
[vs134]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L134-L135
[vs171]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L171
[vs172]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L172
[vs174]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L174
[vs192]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L192
[vs201]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L201
[vs202]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L202
[vs212]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L212-L213
[vs221]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L221
[vs254]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L254-L255
[vs389]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L389-L390
[vs391]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L391
[vs392]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L392
[vs395]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L395
[vs396]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L396
[vs407]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L407
[vs409]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L409
[vs410]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L410
[vs417]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L417
[vs419]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L419
[vs428]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L428
[vs431]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L431
[vs432]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L432
[vs461]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L461-L463
[vs490]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L490
[vs495]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L495
[vs511]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L511-L512
[vs520]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L520
[vs528]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L528
[vs540]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L540
[vs546]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L546-L551
[vs572]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L572
[vs600]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L600
[vs602]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L602
[vs605]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L605
[vs608]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L608
[vs609]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L609
[vs618]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L618
[vs623]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L623
[vs627]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L625-L627
[vs672]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L668-L690
[vs678]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L678-L679
[vs770]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L770
[vs771]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L771
[vs779]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L779
[vs785]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L785
[vs792]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L792
[vs919]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L919-L923
[vs1023]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1023
[vs1025]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1025
[vs1057]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1057-L1059
[vs1060]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1060-L1075
[vs1076]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1076
[vs1079]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1079
[vs1354]: https://github.com/microsoft/vscode-docs/blob/4a7b499a600f8cce47dc8703749005c84cf3d8f6/api/references/theme-color.md?plain=1#L1354-L1361

**WCAG 2.2**

[wcag143]: https://www.w3.org/TR/WCAG22/#contrast-minimum
[wcag1411]: https://www.w3.org/TR/WCAG22/#non-text-contrast
