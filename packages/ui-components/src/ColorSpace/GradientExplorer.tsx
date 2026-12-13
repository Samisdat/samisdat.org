import { GradientPaths } from './GradientPaths';

/** GradientCompare and GradientPaths in one, without the chart: the strips above, the ways below. */
export const GradientExplorer = () => (
    <GradientPaths
        from="ink.jade"
        to="ink.rose"
        bars
        caption={
            <>
                Ein Verlauf, gemischt in sRGB, OKLab und OKLCH, oben als Streifen, unten als Weg durch die Farbkörper.
                Jade und Rose liegen sich im Farbkreis gegenüber: sRGB und OKLab nehmen die Gerade und führen mitten
                durch die Grauachse, dort wird der Verlauf matschig grau. OKLCH biegt um die Achse herum und bleibt
                bunt. Der graue Streifen unter jedem Verlauf zeigt nur seine Helligkeit: In sRGB sackt sie unterwegs ab
                oder beult aus, in OKLab und OKLCH läuft sie gleichmäßig. Seitlich ziehen dreht, senkrecht ziehen kippt,
                im fokussierten Modell tun das die Pfeiltasten.
            </>
        }
    />
);

export default GradientExplorer;
