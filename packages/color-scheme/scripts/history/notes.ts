import type { HistoryNote } from './types';

/** Why the colors changed, from the commit messages. `state` counts from 1 (the change from the state before). */
export const NOTES: HistoryNote[] = [
    {
        state: 1,
        text: 'APCA-Gate und Farbfehlsichtigkeits-Lint: Fast alle Inks werden heller, die Kommentarfarbe kommt dazu.',
    },
    {
        state: 1,
        ink: 'ruby',
        text: 'Bleibt kräftig, obwohl es die APCA-Marke nicht erreicht. Die Entscheidung fiel gegen einen Lachs-Ton.',
    },
    { state: 1, ink: 'copper', text: 'Für die APCA-Marke Lc 60,5 aufgehellt.' },
    { state: 1, ink: 'steel', text: 'Heller und blasser, damit es sich von Turquoise trennt.' },
    { state: 1, ink: 'sapphire', text: 'Stufe 600 war für APCA zu dunkel, Wechsel auf Stufe 400.' },
    {
        state: 1,
        ink: 'amethyst',
        text: 'Heller für APCA, dann die Sättigung halbiert, damit der Abstand zu Rose ΔE 0,082 hält. Daher fast Grau.',
    },
    { state: 1, ink: 'lapis', text: 'Neue Farbe für Kommentare.' },
    {
        state: 2,
        ink: 'ruby',
        text: 'Muss auch auf Raised, Highlight und Selection 4,5:1 erreichen. Das gelang nur mit dem helleren, lachsfarbenen Ton.',
    },
    {
        state: 3,
        text: 'Zurück zu den gesättigten Inks, aber mit AAA auf der Fläche und 4,5:1 auf Raised. Ruby bleibt als bewusste Ausnahme das Original (AA).',
    },
    {
        state: 4,
        text: '45°-Palette: Farbtöne in 45°-Schritten mit Gelb bei 95° als Anker, jede Farbe mit der höchsten Chroma, die bei ihrer Helligkeit in sRGB möglich ist.',
    },
];
