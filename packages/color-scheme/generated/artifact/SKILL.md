---
name: samisdat-artifacts
description: Style Claude artifacts (HTML, React, SVG) with the samisdat color scheme, dark by default and light on request. Use whenever building or restyling an artifact, page or chart for the user.
---

# samisdat artifact colors

Generated – do not edit. Paste the CSS below into the artifact's `<style>` and use only these variables. Dark is the default; set `data-theme="light"` on `<html>` only when the user asks for light (or for print).

- Page background `--color-surface-default`, text `--color-text-default`, code blocks `--color-syntax-background`.
- Cards and panels use `--color-surface-raised` with `--color-text-default`, `-emphasis` or `-secondary` only. Accent (`ink-*`) text goes only on `--color-surface-default` or `--color-syntax-background`.
- Accents come only from `--color-ink-*`; status uses `--color-status-*`.
- `text-*` and `ink-*` are for text, `surface-*` for backgrounds, `border-*` for borders.

```css
/* Generated – do not edit. samisdat color scheme, same variable names as the website. */
/* Dark is the default; set data-theme="light" on <html> for light. */
:root {
  --color-surface-default: oklch(22% 0.05 300);
  --color-surface-emphasis: oklch(15% 0.05 300);
  --color-surface-raised: oklch(37% 0.06 300);
  --color-surface-subtle: oklch(44% 0.05 300);
  --color-surface-muted: oklch(57% 0.04 300);
  --color-text-default: oklch(86.7% 0.037 30);
  --color-text-emphasis: oklch(92% 0.037 30);
  --color-text-secondary: oklch(82.6% 0.037 30);
  --color-text-subtle: oklch(73.8% 0.037 30);
  --color-text-muted: oklch(63.2% 0.037 30);
  --color-text-on-ink: oklch(22% 0.05 300);
  --color-ink-ruby: oklch(68% 0.22 5.3);
  --color-ink-copper: oklch(77.6% 0.145 50.3);
  --color-ink-gold: oklch(83.4% 0.171 95.3);
  --color-ink-jade: oklch(74.6% 0.221 140.2);
  --color-ink-turquoise: oklch(79.4% 0.139 185.4);
  --color-ink-steel: oklch(72% 0.114 200.89);
  --color-ink-sapphire: oklch(76.7% 0.147 230.6);
  --color-ink-amethyst: oklch(77.9% 0.112 275.1);
  --color-ink-rose: oklch(80.7% 0.159 320.2);
  --color-ink-lapis: oklch(83.8% 0.08 262.6);
  --color-status-danger: oklch(68% 0.22 5.3);
  --color-status-warning: oklch(77.6% 0.145 50.3);
  --color-status-success: oklch(74.6% 0.221 140.2);
  --color-status-info: oklch(76.7% 0.147 230.6);
  --color-status-hint: oklch(83.8% 0.08 262.6);
  --color-border-muted: oklch(57% 0.04 300);
  --color-border-default: oklch(66.22% 0.05 300);
  --color-border-strong: oklch(63.2% 0.037 30);
  --color-border-focus: oklch(79.4% 0.139 185.4);
  --color-selection: oklch(37% 0.06 300);
  --color-highlight: oklch(37% 0.06 300);
  --color-nvim-cursorline: oklch(30.29% 0.114 265);
  --color-nvim-visual: oklch(30.04% 0.132 305);
  --color-diff-add: oklch(37.7% 0.084 139.9);
  --color-diff-delete: oklch(41.6% 0.155 12.5);
  --color-diff-change: oklch(38.64% 0.1425 265);
  --color-syntax-foreground: oklch(86.7% 0.037 30);
  --color-syntax-background: oklch(15% 0.05 300);
  --color-syntax-comment: oklch(83.8% 0.08 262.6);
  --color-syntax-keyword: oklch(68% 0.22 5.3);
  --color-syntax-string: oklch(74.6% 0.221 140.2);
  --color-syntax-string-special: oklch(72% 0.114 200.89);
  --color-syntax-number: oklch(74.6% 0.221 140.2);
  --color-syntax-constant: oklch(74.6% 0.221 140.2);
  --color-syntax-function: oklch(76.7% 0.147 230.6);
  --color-syntax-type: oklch(72% 0.114 200.89);
  --color-syntax-variable: oklch(86.7% 0.037 30);
  --color-syntax-parameter: oklch(83.4% 0.171 95.3);
  --color-syntax-property: oklch(79.4% 0.139 185.4);
  --color-syntax-tag: oklch(80.7% 0.159 320.2);
  --color-syntax-tag-attribute: oklch(77.9% 0.112 275.1);
  --color-syntax-operator: oklch(82.6% 0.037 30);
  --color-syntax-punctuation: oklch(82.6% 0.037 30);
  --color-syntax-diff-plus: oklch(74.6% 0.221 140.2);
  --color-syntax-diff-minus: oklch(68% 0.22 5.3);
  --color-cursor: oklch(79.4% 0.139 185.4);
  --color-cursor-text: oklch(22% 0.05 300);
  --color-match: oklch(83.4% 0.171 95.3);
  --color-match-current: oklch(68% 0.22 5.3);
  --color-link: oklch(79.4% 0.139 185.4);
  --color-brand-primary: oklch(79.4% 0.139 185.4);
  --color-brand-secondary: oklch(68% 0.22 5.3);
  --color-demo-1: oklch(68% 0.22 5.3);
  --color-demo-2: oklch(74.6% 0.221 140.2);
  --color-demo-3: oklch(76.7% 0.147 230.6);
  --color-demo-4: oklch(77.6% 0.145 50.3);
  --color-demo-5: oklch(79.4% 0.139 185.4);
  --color-demo-6: oklch(80.7% 0.159 320.2);
  --color-demo-7: oklch(83.4% 0.171 95.3);
  --color-shadow: oklch(10% 0.03 300);
}

:root[data-theme="light"] {
  --color-surface-default: oklch(93% 0.02 50);
  --color-surface-emphasis: oklch(65% 0.026 50);
  --color-surface-raised: oklch(96.5% 0.01 50);
  --color-surface-subtle: oklch(82% 0.028 50);
  --color-surface-muted: oklch(74% 0.028 50);
  --color-text-default: oklch(22% 0.05 300);
  --color-text-emphasis: oklch(15% 0.05 300);
  --color-text-secondary: oklch(37% 0.06 300);
  --color-text-subtle: oklch(44% 0.05 300);
  --color-text-muted: oklch(44% 0.02 50);
  --color-text-on-ink: oklch(93% 0.02 50);
  --color-ink-ruby: oklch(52% 0.197 32);
  --color-ink-copper: oklch(48% 0.05 76.4);
  --color-ink-gold: oklch(51.9% 0.108 77.2);
  --color-ink-jade: oklch(48.3% 0.131 150.1);
  --color-ink-turquoise: oklch(50.7% 0.085 193.7);
  --color-ink-steel: oklch(46.4% 0.028 199.6);
  --color-ink-sapphire: oklch(49.2% 0.096 240.6);
  --color-ink-amethyst: oklch(51.4% 0.155 299.1);
  --color-ink-rose: oklch(53% 0.245 326.9);
  --color-ink-lapis: oklch(49.4% 0.239 262.6);
  --color-status-danger: oklch(52% 0.197 32);
  --color-status-warning: oklch(48% 0.05 76.4);
  --color-status-success: oklch(48.3% 0.131 150.1);
  --color-status-info: oklch(49.2% 0.096 240.6);
  --color-status-hint: oklch(49.4% 0.239 262.6);
  --color-border-muted: oklch(74% 0.028 50);
  --color-border-default: oklch(44% 0.02 50);
  --color-border-strong: oklch(44% 0.05 300);
  --color-border-focus: oklch(50.7% 0.085 193.7);
  --color-selection: oklch(75.1% 0.164 307.17);
  --color-highlight: oklch(93% 0.032 263);
  --color-nvim-cursorline: oklch(93% 0.032 263);
  --color-nvim-visual: oklch(75.1% 0.164 307.17);
  --color-diff-add: oklch(94.66% 0.0422 155);
  --color-diff-delete: oklch(92.8% 0.0373 10);
  --color-diff-change: oklch(94.52% 0.0259 265);
  --color-syntax-foreground: oklch(22% 0.05 300);
  --color-syntax-background: oklch(96.5% 0.01 50);
  --color-syntax-comment: oklch(49.4% 0.239 262.6);
  --color-syntax-keyword: oklch(52% 0.197 32);
  --color-syntax-string: oklch(48.3% 0.131 150.1);
  --color-syntax-string-special: oklch(46.4% 0.028 199.6);
  --color-syntax-number: oklch(48% 0.05 76.4);
  --color-syntax-constant: oklch(48% 0.05 76.4);
  --color-syntax-function: oklch(49.2% 0.096 240.6);
  --color-syntax-type: oklch(46.4% 0.028 199.6);
  --color-syntax-variable: oklch(22% 0.05 300);
  --color-syntax-parameter: oklch(51.9% 0.108 77.2);
  --color-syntax-property: oklch(22% 0.05 300);
  --color-syntax-tag: oklch(53% 0.245 326.9);
  --color-syntax-tag-attribute: oklch(51.4% 0.155 299.1);
  --color-syntax-operator: oklch(37% 0.06 300);
  --color-syntax-punctuation: oklch(37% 0.06 300);
  --color-syntax-diff-plus: oklch(48.3% 0.131 150.1);
  --color-syntax-diff-minus: oklch(52% 0.197 32);
  --color-cursor: oklch(50.7% 0.085 193.7);
  --color-cursor-text: oklch(93% 0.02 50);
  --color-match: oklch(51.9% 0.108 77.2);
  --color-match-current: oklch(52% 0.197 32);
  --color-link: oklch(50.7% 0.085 193.7);
  --color-brand-primary: oklch(50.7% 0.085 193.7);
  --color-brand-secondary: oklch(52% 0.197 32);
  --color-demo-1: oklch(52% 0.197 32);
  --color-demo-2: oklch(48.3% 0.131 150.1);
  --color-demo-3: oklch(49.2% 0.096 240.6);
  --color-demo-4: oklch(48% 0.05 76.4);
  --color-demo-5: oklch(50.7% 0.085 193.7);
  --color-demo-6: oklch(53% 0.245 326.9);
  --color-demo-7: oklch(51.9% 0.108 77.2);
  --color-shadow: oklch(15% 0.05 300);
}
```
