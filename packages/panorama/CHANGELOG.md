# Changelog

## [Unreleased]

### Added

- `WtalPanorama` takes the optional props `weather`, `stars` and `controls`. The library exports `COVERS`, `RAINS`, `percentToOktas`, `skyFromCover`, `skyFromPercent`, `MoonPhaseIcon`, `useSkyJump`, `LAT`, `LNG` and the types `Cover`, `Rain`, `Weather`, `Oktas`, `Sky`, `SkyBand`, `CloudType` and `Star`.
- A static glow on the horizon at dusk and dawn: a yellow core in a red halo, two blurred ellipses behind the hills where the sun sets and rises, independent of the parallax. They fade in and out with the twilight.
- `PanoramaScene`, a controlled export that draws sky, clouds, stars, rain and landscape for the `time`, `weather` and `sunTimes` it is given. It has no clock and runs no clock loop, so a host drives it with its own time. Content passed as children is laid over the scene.
- `PanoramaScene` takes `view` (a crop in viewBox units, default the whole panorama; the box takes the aspect ratio of the crop and fills the width of its parent), `moon` (0 to 1, overrides only the moon phase: the time still decides the path and whether the moon is up) and `parallax` (`pointer` and `scroll`, both off by default; with both off no listener is attached). `fit="header"` keeps the old sizing; the header sets it and both parallax switches explicitly.
- The parallax strength follows `--parallax-unit`: 1px in the header as before, `100cqw / view.width` in a scene that fills its parent.
- `PanoramaScene` takes the optional prop `playing` (default `true`). While it is `false` the scene stands still: the clouds' frame loop stops (and resumes where it was) and the CSS animations (rain, star flashes) and the SMIL animations (cars) pause. What is drawn for `time` does not change, and the header, which does not set it, behaves as before.
- The library exports `computeSunTimes`, the sun times and window/sky opacities for a moment at the panorama's location.

### Changed

- Sun and moon are placed by the custom property `--sun-progress` or `--moon-progress`, the share of the length of the day's path (`--arc`, which the season scales) at which they are, instead of by attributes, and glide along that path to their next place with a CSS transition, also over a big jump. `PanoramaScene` takes `glide`, the milliseconds that takes (default 1000); the header sets it to what the clock needs for the next second and none from ten times normal speed on, where the time changes every few frames. With reduced motion they move in one step.
- The ids inside the SVG of a scene (sky gradient, moon, dusk glow, star mask) are unique to the scene. With several scenes on a page they used to resolve to the first one, so every scene was drawn with the sky of the first.
- The time and weather context is split in two: the scene part (time, weather, sun times) is read by the sky, and the clock part (speed, pause, reset, jumps) only by the time control. The header looks the same.
- Sun and moon positions are computed from the time instead of being read from the document after rendering and set in state. The sun no longer starts at a default position before it moves into place, and Heaven, Moon and Stars render once per simulated second instead of twice.
- On a phone the time control is smaller and sits in the bottom right corner, where the hill leaves room; its overlay opens to the left.
- Cumulus, stratocumulus, altocumulus and cirrocumulus are drawn by a new generator in the look of hand-drawn
  comic clouds: a row of round lobes with sharp notches, a round crown, pointed tails and a lens-shaped darker
  underside, all as exact SVG arcs. Every placed cloud has its own shape, the same sky always draws the same clouds.
- Clouds of one layer that overlap merge into one cloud instead of lying on top of each other.
- The bump clouds drift on four lanes between the cirrus and the hills, never behind a hill. As the wind picks up
  with the height, the higher lanes carry smaller, faster clouds and the lower ones bigger, slower clouds; cirrus,
  the highest, now drifts fastest.
- Bump clouds drift at speeds of their own on their lane. A faster cloud pushes into a slower one on its
  lane until their dark undersides touch, then both drift on as one; merged clouds part again after a while, and some
  wide clouds start as two halves that come apart.
- Every bump cloud is a flow of lobes under a wind from the right: lobes are blown up on the windward side, travel
  slowly through the cloud and let their air out on the lee side, so the windward side stands higher and the shape
  keeps changing.
- Clouds dissolve by letting the air out of their lobes one by one, like balloons, and new ones are blown up lobe by
  lobe elsewhere on the layer, so the cover stays the same. `?cloudspeed=20` runs it twenty times as fast.
- With reduced motion the bump clouds stand still, as the other clouds do.
- Cloud tones: the day body and underside follow the hand-drawn clouds (`#d7d7d7` / `#a7bed0`), the night tones are
  darker. The other cover tones moved by the same amount.
- Stars at dusk: the three brightest ones above the horizon show through twilight, the others come in one by one with nautical twilight, when the afterglow has faded. Only the brightest stars flash, on small screens the stars are smaller and their tints paler.
- Time control: the disc sits in the bottom left corner of the panorama and its overlay hangs down over the page, above the page header, so the panorama stays visible while the time is changed. On phones the disc is smaller (38 px) and moves to the bottom right corner; the overlay opens to the left and fits the width.
- The low sun lights only the clouds near where it sets or rises: every cloud catches the light by its horizontal distance to that place, with a soft falloff, so the clouds on the far side stay in the cool dusk tone.

### Removed

- The noise-filter clouds and the old ellipse lobes for the bump cloud types.
- The grey nimbostratus deck that came with rain. The rain falls as before, under the same clouds as without it.
- The sun no longer grows towards the horizon; its disc and halo keep their size.
- The digital time readout in the time control; the clock face shows the time.

### Fixed

- At dusk a star no longer disappears while it is still inside the sky window: which stars show depends on the star's own magnitude now, not on how many stars happen to be in the window.
- Heavy rain no longer makes the browser work so hard that Chrome flickers: the drops of one opacity are drawn as one path instead of one element each (about ten times less layout and paint work per frame, same look).
- The sun keeps its size at dawn and dusk: the flat halo circle that moved with it and made it look bigger is gone; the glow on the horizon stays.
- `suncalc` is now a runtime dependency (it was a devDependency and got bundled into `dist`).
- `astronomy-engine` is no longer a dependency of the library; it stays a devDependency for the test that checks the star positions.
- The panorama no longer renders again on every animation frame, but when the second changes (more at high clock speeds).
- The sun shows over the hill when it rises, not a while after: the path of the sun and the moon starts higher. The season scales the arc over the line between its ends now, so both ends stay put all year.

## [2.0.0] - 2026-10-07

### Breaking Changes

- CSS custom properties renamed from `--color-*` to `--panorama-*` in `panorama.css` and `colors.css`.
  Any consumer referencing e.g. `var(--color-deep-pine)` must update to `var(--panorama-deep-pine)`.

### Added

- New subpath export `@samisdat/wtal-panorama/colors` — typed JS module exporting `panoramaColors`
  (raw oklch values) and `panoramaCssVars` (CSS variable references).
- New subpath export `@samisdat/wtal-panorama/colors.css` — generated CSS with all `--panorama-*`
  custom properties as `:root` declarations.
