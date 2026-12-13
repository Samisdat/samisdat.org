import { styled } from '@linaria/react';

import { FOREGROUNDS, GROUND, type MeasuredFill } from './color/fillPlan';
import { toHex } from './color/oklab';

const Root = styled.pre`
    margin: 0;
    padding-block: 0.75rem;
    overflow-x: auto;
    border-radius: 0.5rem;
    font: 0.8125rem/1.7 var(--font-code, monospace);

    .line {
        display: grid;
        grid-template-columns: 7rem 1fr;
        padding-inline: 0.5rem;
    }

    .tag {
        opacity: 0.7;
        font-style: normal;
    }

    .c {
        font-style: italic;
    }

    .k {
        font-weight: 650;
    }
`;

const hex = Object.fromEntries(FOREGROUNDS.map(f => [f.id, toHex(f.rgb)]));
const ROLE: Record<string, string> = {
    k: hex.ruby,
    s: hex.jade,
    f: hex.sapphire,
    t: hex.turquoise,
    p: hex.gold,
    pr: hex.copper,
    g: hex.rose,
    c: hex.lapis,
    v: hex['text.default'],
};

// k keyword, s string, f function, t type, p parameter, pr property, g tag, c comment, v variable; rest punctuation
const LINES: [string, string][] = [
    ['default', '«c|// Cache invalidation, the hard part»'],
    ['default', '«k|export» «k|function» «f|readCache»(«p|store»: «t|Store», «p|key»: «t|string») {'],
    ['raised', '  «k|const» «v|entry» = «p|store».«f|get»(«p|key»);'],
    ['selection', '  «k|if» (!«v|entry») «k|return» «k|undefined»; «c|// stale»'],
    ['default', '  «k|return» «v|entry».«pr|value»;'],
    ['diff.delete', "  «k|throw» «k|new» «t|Error»(«s|'stale'»);"],
    ['diff.add', '  «k|return» <«g|Card» «pr|title»={«v|entry».«pr|label»} />;'],
    ['default', '}'],
];

const tokens = (text: string) => {
    const out: { text: string; role?: string; at: number }[] = [];
    let last = 0;
    for (const m of text.matchAll(/«(\w+)\|([^»]*)»/g)) {
        out.push({ text: text.slice(last, m.index), at: last });
        out.push({ text: m[2], role: m[1], at: m.index ?? 0 });
        last = (m.index ?? 0) + m[0].length;
    }
    out.push({ text: text.slice(last), at: last });
    // empty gaps would share their offset with the next token
    return out.filter(t => t.text);
};

/** The same code lines on the page, CursorLine (raised), selection and both diff fills */
export const FillPreview = ({ fills }: { fills: MeasuredFill[] }) => {
    const bg: Record<string, string> = {
        default: toHex(GROUND.default),
        raised: toHex(GROUND.raised),
        ...Object.fromEntries(fills.map(f => [f.id, f.hex])),
    };
    return (
        <Root style={{ background: bg.default }}>
            {LINES.map(([surface, text]) => (
                <span
                    key={text}
                    className="line"
                    style={{ background: bg[surface] }}
                >
                    <span
                        className="tag"
                        style={{ color: hex['text.secondary'] }}
                    >
                        {surface === 'default' ? '' : surface}
                    </span>
                    <span>
                        {tokens(text).map(t => (
                            <span
                                key={t.at}
                                className={t.role === 'c' ? 'c' : t.role === 'k' ? 'k' : undefined}
                                style={{ color: t.role ? ROLE[t.role] : hex['text.secondary'] }}
                            >
                                {t.text}
                            </span>
                        ))}
                    </span>
                </span>
            ))}
        </Root>
    );
};
