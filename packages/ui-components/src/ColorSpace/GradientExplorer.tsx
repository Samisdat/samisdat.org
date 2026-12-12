import { GradientPaths } from './GradientPaths';

/** GradientCompare and GradientPaths in one, without the chart: the strips above, the ways below. */
export const GradientExplorer = () => (
    <GradientPaths
        from="ink.gold"
        to="ink.sapphire"
        bars
        caption={
            <>
                Ein Verlauf, gemischt in sRGB, OKLab und OKLCH, oben als Streifen, unten als Weg durch die Farbkörper.
                sRGB und OKLab nehmen die Gerade, im Würfel und im OK-Körper, OKLCH biegt um die Grauachse. Seitlich
                ziehen dreht, senkrecht ziehen kippt, im fokussierten Modell tun das die Pfeiltasten.
            </>
        }
    />
);

export default GradientExplorer;
