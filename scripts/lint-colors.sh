#!/bin/bash

# Lint hardcoded hex colors in styled components
# Fails if any hex colors (#xxx or #xxxxxx) are found outside of allowed files

set -e

# Search for hex colors in styled components
# Pattern: matches #rgb or #rrggbb in styled`` templates and inline styles
RESULTS=$(grep -rn \
  --include="*.tsx" \
  --include="*.ts" \
  --exclude-dir=node_modules \
  --exclude-dir=.next \
  --exclude-dir=dist \
  --exclude-dir=storybook-static \
  --exclude-dir=.storybook \
  --exclude="*MiniPano.tsx" \
  --exclude="*DemoAnimationsMorphHills.tsx" \
  -E "(fill|stroke|background|color|border-color|stop-color):\s*(#[0-9a-fA-F]{3,6}|'#[0-9a-fA-F]{3,6}'|\"#[0-9a-fA-F]{3,6}\")" \
  packages/website/ packages/ui-components/ packages/storybook/ 2>/dev/null || true)

if [ -n "$RESULTS" ]; then
  echo "❌ Found hardcoded hex colors in styled components:"
  echo ""
  echo "$RESULTS"
  echo ""
  echo "Please use CSS custom properties (tokens) instead:"
  echo "  var(--color-ink-ruby), var(--color-surface-default), etc."
  echo ""
  echo "Available tokens: see packages/ui-components/src/tokens/"
  exit 1
fi

# Architecture: level 1 (palette) never reaches CSS as a variable, and the
# pre-scheme variable names are gone. Panorama's own `--color-aubergine`
# (no suffix) is intentionally not matched.
ARCH_RESULTS=$(grep -rnE \
  --include="*.tsx" \
  --include="*.ts" \
  --include="*.css" \
  --exclude-dir=node_modules \
  --exclude-dir=.next \
  --exclude-dir=dist \
  --exclude-dir=storybook-static \
  --exclude-dir=.storybook \
  --exclude-dir=codesandboxes \
  --exclude-dir=templates \
  "var\(--primitive-|var\(--color-[a-z]+-[0-9]{2,}|--color-(background|foreground)|-on-(dark|light)|--color-(aubergine|ivory)-(deep|base|raised|subtle|muted|bright|soft|dim)" \
  packages/website/ packages/ui-components/ packages/storybook/ 2>/dev/null || true)

if [ -n "$ARCH_RESULTS" ]; then
  echo "❌ Found palette variables or removed color names:"
  echo ""
  echo "$ARCH_RESULTS"
  echo ""
  echo "Use level 2 variables (var(--color-surface-default), var(--color-text-default),"
  echo "var(--color-ink-ruby), …) or import level 1 values from @samisdat/color-scheme."
  exit 1
fi

# Architecture: no colour literals (oklch/rgb/hsl) in components. Colours come
# from level 2 variables or typed imports from @samisdat/color-scheme.
# Excluded on purpose:
# - packages/ui-components/src/tokens/** (theme definition and its consumers)
# - packages/storybook/src/color-scheme/** (tooling stories that visualise values)
# - packages/ui-components/src/ColorSpace/color/** (color math: formats and tests oklch() values as data)
# - MiniPano, DemoAnimationsMorphHills, codesandboxes/templates (as above)
# - ColorSpace/HueLightness (draws the HSL and OKLCH hue rings themselves, not theme colours)
# - relative colours (`oklch(from <token> …)`): derived from a token, not a literal
# - black drop shadows (`box-shadow`/`text-shadow`, in JSX `boxShadow`/`textShadow`,
#   with rgba(0, 0, 0, a)): an
#   alpha black shadow is not a theme colour
LITERAL_RESULTS=$(grep -rnE \
  --include="*.tsx" \
  --include="*.ts" \
  --include="*.css" \
  --exclude-dir=node_modules \
  --exclude-dir=.next \
  --exclude-dir=dist \
  --exclude-dir=storybook-static \
  --exclude-dir=.storybook \
  --exclude-dir=codesandboxes \
  --exclude-dir=templates \
  --exclude="*MiniPano.tsx" \
  --exclude="*DemoAnimationsMorphHills.tsx" \
  --exclude="*CodeBlock.stories.ts" \
  --exclude="HueLightness.tsx" \
  "\b(oklch|rgba?|hsla?)\(" \
  packages/website/src packages/ui-components/src packages/storybook/src 2>/dev/null \
  | grep -vE "^packages/(ui-components/src/tokens|ui-components/src/ColorSpace/color|storybook/src/color-scheme)/" \
  | grep -vE "(box|text)(-s|S)hadow:[^;]*rgba\(0, 0, 0, [0-9.]+\)" \
  | grep -vE "\boklch\(from " \
  || true)

if [ -n "$LITERAL_RESULTS" ]; then
  echo "❌ Found oklch()/rgb()/hsl() color literals:"
  echo ""
  echo "$LITERAL_RESULTS"
  echo ""
  echo "Use level 2 variables (var(--color-ink-rose), …) or import level 1 values from @samisdat/color-scheme."
  exit 1
fi

echo "✅ No hardcoded hex colors found"
echo "✅ No palette variables or removed color names found"
echo "✅ No oklch/rgb/hsl color literals found"
exit 0
