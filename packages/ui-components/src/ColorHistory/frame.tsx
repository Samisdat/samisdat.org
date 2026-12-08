'use client';

import { styled } from '@linaria/react';
import { createContext, useContext, type FC, type ReactNode } from 'react';

import type { History } from '@samisdat/color-scheme/history-types';

const HistoryContext = createContext<History | null>(null);

export const useHistory = (): History => {
    const ctx = useContext(HistoryContext);
    if (!ctx) throw new Error('History blocks must be placed inside <ColorHistory>');
    return ctx;
};

const Root = styled.div`
    display: grid;
    gap: 2.5rem;
    margin: 2rem 0;
    min-width: 0;
`;

/** Block heading and intro; the intro is markdown from the post. */
const Section = styled.section`
    display: grid;
    gap: 0.75rem;
    min-width: 0;

    h3 {
        margin: 0;
        font-size: 1.25rem;
        line-height: 1.2;
    }
`;

const Intro = styled.div`
    max-width: 62ch;
    font-size: 0.875rem;
    color: var(--color-text-secondary);

    p {
        margin: 0 0 0.5rem;
    }

    p:last-child {
        margin-bottom: 0;
    }
`;

export type BlockProps = { title?: string; children?: ReactNode };

export const Block: FC<BlockProps & { body: ReactNode }> = ({ title, children, body }) => (
    <Section>
        <div>
            {title ? <h3>{title}</h3> : null}
            {children ? <Intro>{children}</Intro> : null}
        </div>
        {body}
    </Section>
);

type Props = { data: History; children?: ReactNode };

export const ColorHistory: FC<Props> = ({ data, children }) => (
    <HistoryContext.Provider value={data}>
        <Root data-history={data.id}>{children}</Root>
    </HistoryContext.Provider>
);
