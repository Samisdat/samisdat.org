// Styles for the scholion plugin (packages/codeprose, scholion module).
// Stage 0: semantic base — links, lemma spans, explanation paragraphs.
// Stage 1: :has()-hover rules are generated per-ref by the remark plugin
//          and injected as a <style> tag into the MDX output.
//          The two custom properties below are the only values they read.

export const scholionStyles = `
  /* ── Custom properties ──────────────────────────────────────────────── */
  :root {
    /* currentColor resolves at usage site, so each ref glows in its own hue */
    --scholion-hover-bg: color-mix(in srgb, currentColor 18%, transparent);
    --scholion-b-outline: 1px dashed color-mix(in srgb, currentColor 55%, transparent);
  }

  /* ── A: token in code ────────────────────────────────────────────────── */
  a.ref {
    display: inline-block;
    color: inherit;
    text-decoration: none;
    /* box-shadow rule (not text-decoration) to match .ref-target's inset underline; inline-block keeps the padded chip from fragmenting across line breaks */
    box-shadow: 0 1.5px 0 0 color-mix(in srgb, currentColor 55%, transparent);
    border-radius: 2px; /* inline text chip: smaller than --radius-sm so it doesn't clip ascenders/descenders */
    padding: 0.05em 0.1em;
    scroll-margin: 35vh 2rem;
    transition: background-color 0.12s ease;
  }

  a.ref:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  /* ── C: lemma in prose ───────────────────────────────────────────────── */
  /* a.ref-target is rendered through the Markdown link component; neutralize its link look (turquoise, bold, underline) */
  a.ref-target {
    font-weight: inherit;
    text-decoration: none;
  }

  /* The inline <code> would bring its own turquoise; the target carries the token color of its ref */
  .ref-target code {
    color: inherit;
    /* a token like --parallax-x must not break at its hyphens */
    white-space: nowrap;
  }

  .ref-target {
    font-family: var(--font-code, monospace);
    /* The inner <code> already scales to 0.92em; shrinking here too would compound */
    font-size: 1em;
    border-radius: 2px; /* inline text chip: smaller than --radius-sm so it doesn't clip ascenders/descenders */
    padding: 0.05em 0.2em;
    color: var(--color-ink-turquoise);
    box-shadow: inset 0 -1.5px 0 color-mix(in srgb, currentColor 55%, transparent);
    text-decoration: none;
    transition: background-color 0.12s ease;
    cursor: pointer;
  }

  .ref-target:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  /* ── B: explanation paragraph ────────────────────────────────────────── */
  [data-explains] {
    border-radius: var(--radius-sm);
    scroll-margin: 30vh 0;
    outline: none;
  }

  /* ── Anchor-navigation flash ─────────────────────────────────────────── */
  @keyframes scholion-flash {
    from { background: color-mix(in srgb, currentColor 22%, transparent); }
    to   { background: transparent; }
  }

  a.ref:target,
  [data-explains]:target {
    animation: scholion-flash 2.2s ease-out;
  }

  .backref {
    /* Keep the regular link color (from Link) at full strength; only size and underline differ */
    font-size: max(14px, 0.78em);
    text-decoration: none;
    margin-left: 0.5em;
  }

  .backref:hover {
    text-decoration: underline;
  }

  /* ── Stage 3: SVG wire overlay ──────────────────────────────────────── */
  .scholion-wires {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 9;
    overflow: visible;
  }

  .scholion-g {
    opacity: 0;
    transition: opacity 0.2s;
  }

  .scholion-g--on {
    opacity: 1;
  }

  .scholion-g path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  .scholion-g circle {
    fill: currentColor;
  }

  .scholion-g--dashed path {
    stroke-dasharray: 3 5;
  }

  /* ── Stage 3: Peek ───────────────────────────────────────────────────── */
  /* Flex child of the top or bottom dock. Hidden peeks leave the flow, so they neither take up space
     in the dock nor push a visible peek or the chip around. */
  .scholion-peek {
    position: absolute;
    left: 0;
    right: 0;
    margin-inline: auto;
    width: min(39.5rem, calc(100vw - 24px));
    border: 1.5px dashed currentColor;
    border-radius: var(--radius-md);
    padding: 0.45rem 0 0.55rem;
    text-align: left;
    cursor: pointer;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.32);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s, visibility 0s 0.15s;
  }

  .scholion-peek--on {
    position: relative;
    left: auto;
    right: auto;
    opacity: 1;
    visibility: visible;
    transition: opacity 0.15s;
  }

  /* Code peek: same palette as the code block, follows the theme */
  .scholion-peek--code {
    background: var(--color-syntax-background);
    color: var(--color-syntax-foreground);
  }

  /* Text peek */
  .scholion-peek--text {
    background: var(--color-surface-raised);
    color: var(--color-text-default);
    border-color: var(--color-ink-turquoise);
  }

  .scholion-peek__meta {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0 0.9rem 0.2rem;
    font-size: 0.74rem;
    opacity: 0.55;
  }

  .scholion-peek__code-line {
    display: block;
    white-space: pre;
    overflow: hidden;
    padding: 0 0.9rem;
    font-family: var(--font-code, monospace);
    font-size: 0.8rem;
    line-height: 1.6;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 1.5rem, #000 calc(100% - 1.5rem), transparent);
    mask-image: linear-gradient(90deg, transparent, #000 1.5rem, #000 calc(100% - 1.5rem), transparent);
  }

  .scholion-peek__body {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    padding: 0 0.9rem;
    font-size: 0.95rem;
    line-height: 1.5;
  }

  .scholion-peek__token {
    border-radius: 3px; /* inline token chip, smaller than --radius-sm, same family as .ref-target */
    background: color-mix(in srgb, currentColor 22%, transparent);
  }

  /* ── Stage 3: Return chip ────────────────────────────────────────────── */
  /* Flex child of the bottom dock, below a bottom peek (order). Out of flow while hidden. */
  .scholion-chip {
    position: absolute;
    order: 1;
    align-self: center;
    border: 0;
    border-radius: var(--radius-full);
    background: var(--color-text-default);
    color: var(--color-surface-default);
    font: 600 0.9rem / 1 inherit;
    padding: 0 1.15rem;
    min-height: 44px;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s, visibility 0s 0.15s;
  }

  .scholion-chip--on {
    position: relative;
    opacity: 1;
    visibility: visible;
    transition: opacity 0.15s;
  }

  /* ── Accessibility overrides ─────────────────────────────────────────── */
  @media (forced-colors: active) {
    a.ref,
    .ref-target {
      box-shadow: none;
      text-decoration: underline;
    }

    .scholion-g {
      color: CanvasText !important;
    }

    .scholion-peek {
      border-color: CanvasText;
    }
  }

  /* ── Collapse toggle labels ──────────────────────────────────────────── */
  .code-collapse > summary [data-collapse-open] { display: none; }
  .code-collapse[open] > summary [data-collapse-closed] { display: none; }
  .code-collapse[open] > summary [data-collapse-open] { display: inline; }

  @media (prefers-reduced-motion: reduce) {
    a.ref,
    .ref-target,
    .scholion-g,
    .scholion-peek,
    .scholion-chip {
      transition: none !important;
    }
  }
`;
