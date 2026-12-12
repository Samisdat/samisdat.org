import { chromaCurve, type GradientSpace } from './color/gradient';
import { LineChart } from './LineChart';

import type { Rgb } from './color/oklab';

const COLORS: Record<GradientSpace, string> = {
    srgb: 'var(--color-ink-rose)',
    oklab: 'var(--color-ink-turquoise)',
    oklch: 'var(--color-ink-gold)',
};

export const SPACES: GradientSpace[] = ['srgb', 'oklab', 'oklch'];
export const SPACE_NAMES: Record<GradientSpace, string> = { srgb: 'sRGB', oklab: 'OKLab', oklch: 'OKLCH' };

type Props = { a: Rgb; b: Rgb; from: string; to: string };

/** OKLCH chroma along each gradient; the bar labels above serve as the legend. */
export const GradientChart = ({ a, b, from, to }: Props) => {
    const series = SPACES.map(key => ({
        key,
        values: chromaCurve(key, a, b),
        color: COLORS[key],
    }));
    const lows = series.map(s => `in ${SPACE_NAMES[s.key]} ${Math.min(...s.values).toFixed(3)}`).join(', ');

    return (
        <LineChart
            series={series}
            step={0.04}
            xLabels={[from, 'Mitte', to]}
            label={`Chroma entlang des Verlaufs von ${from} nach ${to}. Tiefster Wert ${lows}.`}
        />
    );
};
