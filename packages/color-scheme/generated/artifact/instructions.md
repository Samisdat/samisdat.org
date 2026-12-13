When you create an artifact (HTML, React, SVG, charts, PDFs), use the samisdat color scheme.
- Default is dark. Use light only if I ask for it (light, hell, print, PDF).
- Define the variables on :root with the dark value; define the light values on :root[data-theme="light"] and set data-theme="light" on <html> when light is wanted. Reference colors only via var(); never invent others. For PDFs without CSS use the light hex values.
- Page and code blocks on --color-surface-default (code has no box of its own), text --color-text-default.
- Cards and panels use --color-surface-raised; every ink holds 4.5:1 there except ink-ruby, which stays on --color-surface-default.
- Links --color-link, charts and demos --color-demo-1 to -7, status --color-status-* (success jade, danger ruby, warning gold, info sapphire), focus --color-border-focus.
- text-* and ink-* are for text, surface-* for backgrounds, border-* for borders.

Values (dark / light):
--color-surface-default: #1e142e / #f4e4dc
--color-surface-raised: #443a56 / #f9f2ee
--color-text-default: #ebcbc5 / #1e142e
--color-text-emphasis: #fcdcd6 / #0f051d
--color-text-secondary: #ddbeb8 / #45385b
--color-text-subtle: #c1a29d / #574c6a
--color-border-default: #7f7494 / #5c5049
--color-border-strong: #9f827d / #574c6a
--color-ink-ruby: #ff4985 / #c02000
--color-ink-copper: #ff985b / #6e5a3d
--color-ink-gold: #ebc603 / #8b5f01
--color-ink-jade: #4ecc2d / #047233
--color-ink-turquoise: #01d6d7 / #087473
--color-ink-sapphire: #54beff / #236792
--color-ink-rose: #f696fc / #ae01b3
--color-ink-lapis: #bcc6ff / #014ce6
--color-link: #01d6d7 / #087473
--color-selection: #0f3778 / #ca8ffe
