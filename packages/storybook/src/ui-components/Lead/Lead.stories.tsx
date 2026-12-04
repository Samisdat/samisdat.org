import { Lead } from '@samisdat/ui-components/Lead';
import { expect } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Typo/Lead',
    component: Lead,
    tags: ['autodocs'],
    decorators: [
        // `--measure` is a registered <length> with initial value 0px, so Lead's `var(--measure, none)` fallback never
        // applies. On the site, PostProse sets it to 68ch; without it the lead collapses to zero width.
        Story => (
            <div style={{ ['--measure' as string]: '68ch' }}>
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Lead>;

export default meta;
type Story = StoryObj<typeof meta>;

// In MDX the Markdown inside the wrapper becomes its own paragraph(s).
export const Default: Story = {
    args: {
        children: <p>A short lead of two or three lines that frames the post before the running text begins.</p>,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/short lead/)).toBeVisible();
    },
};

/** Props are forwarded to the wrapper, e.g. to limit the measure. */
export const WithMeasure: Story = {
    // `data-*` attributes are not part of the props type, so this story keeps a render function.
    render: args => (
        <Lead
            {...args}
            data-testid="lead"
            style={{ ['--measure' as string]: '24rem' }}
        >
            <p>A short lead of two or three lines that frames the post before the running text begins.</p>
            <p>A second paragraph keeps the same styling.</p>
        </Lead>
    ),
    play: async ({ canvas }) => {
        const lead = canvas.getByTestId('lead');
        await expect(lead.querySelectorAll('p')).toHaveLength(2);
        await expect(lead.getBoundingClientRect().width).toBeLessThanOrEqual(24 * 20 + 1);
    },
};
