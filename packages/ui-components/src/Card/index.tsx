import { styled } from '@linaria/react';
import { FC, HTMLAttributes } from 'react';

const CardStyling = styled.div`
    border: 1px solid var(--color-border-default);
    background-color: var(--color-surface-raised);
    padding: 1rem;
    border-radius: var(--radius-md);

    & > *:first-child {
        margin-block-start: 0;
    }

    & > *:last-child {
        margin-block-end: 0;
    }
`;

export const Card: FC<HTMLAttributes<HTMLDivElement>> = ({ children }) => <CardStyling>{children}</CardStyling>;
