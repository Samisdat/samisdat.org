/** Format of content/history/ink-history.json. Bump `version` on breaking changes. */

export type InkPoint = {
    l: number;
    c: number;
    h: number;
    /** The value as CSS `oklch()`. */
    css: string;
};

export type InkVersion = {
    /** Short commit hash, or `heute` for the working tree. */
    hash: string;
    /** `YYYY-MM-DD`, empty for the working tree. */
    date: string;
    /** Commit subject. */
    message: string;
    /** Dark ink values; `null` where the ink did not exist yet. */
    inks: Record<string, InkPoint | null>;
};

export type InkHistory = {
    version: 1;
    /** Ink names in display order (today's names). */
    inks: string[];
    /** Maximum sRGB chroma per hue at `l`, hues 0, 5, …, 355. */
    gamut: { l: number; step: number; chroma: number[] };
    versions: InkVersion[];
};
