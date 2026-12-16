export const borderWidth = {
    default: '1px',
} as const;

export const borderRadius = {
    none: '0',
    /** Chips, inline highlights. */
    sm: '0.25rem',
    /** Cards, panels, strips, and controls (Segmented). */
    md: '0.5rem',
    /** Round things only: badges, round icon buttons, toggle knobs. Never on boxes of variable height. */
    full: '999px',
} as const;
