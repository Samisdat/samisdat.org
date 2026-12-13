import { InkWheel } from '@samisdat/ui-components/InkWheel';
import { expect, userEvent } from 'storybook/test';

import inkHistoryJson from '../../../../website/content/history/ink-history.json';

import type { InkHistory } from '@samisdat/color-scheme/ink-history-types';
import type { Meta, StoryObj } from '@storybook/react';

// The same generated file the website renders.
const data = inkHistoryJson as unknown as InkHistory;

const meta = {
    title: 'Color Scheme/Ink Wheel',
    component: InkWheel,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { data },
} satisfies Meta<typeof InkWheel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Starts on the latest version; stepping back updates the scrubber text and the table. */
export const Default: Story = {
    play: async ({ canvas }) => {
        const scrubber = canvas.getByRole('slider', { name: 'Version' });
        await expect(scrubber).toHaveAttribute(
            'aria-valuetext',
            expect.stringContaining(`von ${data.versions.length}`)
        );
        await expect(canvas.getAllByRole('row')).toHaveLength(data.inks.length + 1);
        await userEvent.click(canvas.getByRole('button', { name: /Zurück/ }));
        await expect(scrubber).toHaveValue(String(data.versions.length - 2));
    },
};
