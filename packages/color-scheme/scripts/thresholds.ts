/**
 * Distinguishability thresholds per mode (ΔE OK, OKLab, Euclidean).
 *
 * Dark keeps 0.08 / 0.04. Light is lower because inks on a light ground have a
 * narrow lightness band (AA already needs L <= ~0.52); the values sit at the
 * weaker end of the light themes measured by `compare:themes` (min accent ΔE
 * 0.053-0.099, min CVD 0.010-0.049). See README, "Unterscheidbarkeit der Inks".
 */
import type { Mode } from '../src/contrast';

export const MIN_INK_DELTA_E: Record<Mode, number> = { dark: 0.08, light: 0.05 };
export const MIN_CVD_DELTA_E: Record<Mode, number> = { dark: 0.04, light: 0.02 };

/** Fill distinguishability (ADR 0032): ΔE OK of each fill to the page, to raised and between fills. */
export const MIN_FILL_DELTA_E = { ground: 0.1, raised: 0.08, between: 0.08 };
