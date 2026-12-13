import { styled } from '@linaria/react';
import { FC, HTMLAttributes } from 'react';

// Hue names onto the demo.* slots that carry that hue (ADR 0032)
const demoBoxColors = {
    red: { background: 'var(--color-demo-1)' },
    green: { background: 'var(--color-demo-2)' },
    blue: { background: 'var(--color-demo-3)' },
    orange: { background: 'var(--color-demo-4)' },
    cyan: { background: 'var(--color-demo-5)' },
    pink: { background: 'var(--color-demo-6)' },
    yellow: { background: 'var(--color-demo-7)' },
};

type DemoBoxColors = keyof typeof demoBoxColors;

interface DemoBoxProps extends HTMLAttributes<HTMLDivElement> {
    color?: DemoBoxColors;
}

const DemoBoxStyling = styled.div<{
    $color: DemoBoxColors;
}>`
    padding: 1rem;
    margin-bottom: 1rem;
    background: ${props => demoBoxColors[props.$color].background};
    color: var(--color-text-on-ink);
`;

export const DemoBox: FC<DemoBoxProps> = ({ color = 'blue', children, ...props }) => {
    return (
        <DemoBoxStyling
            $color={color}
            {...props}
        >
            {children}
        </DemoBoxStyling>
    );
};
