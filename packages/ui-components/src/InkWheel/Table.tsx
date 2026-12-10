import { styled } from '@linaria/react';

import { ScreenReaderOnly } from '../ScreenReaderOnly';
import { changes, formatDelta, formatNumber } from './math';

import type { InkHistory } from '@samisdat/color-scheme/ink-history-types';
import type { FC } from 'react';

const Scroll = styled.div`
    overflow-x: auto;
`;

const Grid = styled.table`
    border-collapse: collapse;
    font: 0.8rem/1.4 var(--font-code, ui-monospace, monospace);
    font-variant-numeric: tabular-nums;

    th,
    td {
        padding: 0.15rem 0.6rem 0.15rem 0;
        text-align: right;
        white-space: nowrap;
    }

    th:first-child,
    td:first-child {
        text-align: left;
    }

    thead th {
        color: var(--color-text-secondary);
        font-weight: 500;
        border-bottom: 1px solid var(--color-border-muted);
    }
`;

/** The data of the selected version as a real table, with ΔH and ΔC to the version before. */
export const Table: FC<{ data: InkHistory; index: number; caption: string }> = ({ data, index, caption }) => {
    const version = data.versions[index];
    const deltas = changes(data.versions, data.inks, index);
    return (
        <Scroll>
            <Grid>
                <caption>
                    <ScreenReaderOnly>{caption}</ScreenReaderOnly>
                </caption>
                <thead>
                    <tr>
                        <th scope="col">Ink</th>
                        <th scope="col">L</th>
                        <th scope="col">C</th>
                        <th scope="col">H</th>
                        <th scope="col">ΔH</th>
                        <th scope="col">ΔC</th>
                    </tr>
                </thead>
                <tbody>
                    {deltas.map(({ ink, dh, dc }) => {
                        const p = version.inks[ink];
                        return (
                            <tr key={ink}>
                                <th
                                    scope="row"
                                    style={{ color: p?.css }}
                                >
                                    {ink}
                                </th>
                                <td>{p ? formatNumber(p.l * 100, 1) : '–'}</td>
                                <td>{p ? formatNumber(p.c, 3) : '–'}</td>
                                <td>{p ? `${formatNumber(p.h, 1)}°` : '–'}</td>
                                <td>{dh === null ? '–' : formatDelta.hue(dh)}</td>
                                <td>{dc === null ? '–' : formatDelta.chroma(dc)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </Grid>
        </Scroll>
    );
};
