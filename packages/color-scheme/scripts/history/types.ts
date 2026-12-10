/** Format of the color history file (content/history/<id>.json). Bump `version` on breaking changes. */

export type HistoryState = {
    /** Short commit, or `heute` for the working tree. */
    id: string;
    /** `YYYY-MM-DD`, empty for the working tree. */
    date: string;
    /** Dark mode, CSS `oklch()`. `null` where the ink did not exist yet. */
    inks: Record<string, string | null>;
    surface: string;
    text: string;
    textSecondary: string;
};

export type HistoryNote = {
    /** Index of the state the note explains (the change from the state before). */
    state: number;
    /** Ink the note is about, empty for the whole step. */
    ink?: string;
    text: string;
};

/** An alternative syntax mapping, rendered as an extra code card on the inks of the last state. */
export type HistoryVariant = {
    /** Caption of the card. */
    id: string;
    /** Syntax role -> ink name, or `text` for the foreground; roles not listed keep the scheme's mapping. */
    mapping: Record<string, string>;
};

export type History = {
    version: 1;
    id: string;
    /** Today's ink names, in display order. */
    inks: string[];
    states: HistoryState[];
    /** ΔE OK of each ink to its predecessor state; `states.length - 1` entries, `null` for a new ink. */
    delta: Record<string, number | null>[];
    notes: HistoryNote[];
    variants?: HistoryVariant[];
};
