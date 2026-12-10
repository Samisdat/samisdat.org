import { ColorHistory, HistoryCode, HistorySteps } from '@samisdat/ui-components/ColorHistory';
import { expect } from 'storybook/test';

import historyJson from '../../../../website/content/history/2026-12.json';

import type { History } from '@samisdat/color-scheme/history-types';
import type { Meta, StoryObj } from '@storybook/react';

// The same generated file the website renders, so the blocks are exercised with real data.
const data = historyJson as unknown as History;

const meta = {
    title: 'Color Scheme/History',
    component: ColorHistory,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { data },
} satisfies Meta<typeof ColorHistory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Chips of every state per ink, with the ΔE OK jump to the state before. */
export const Steps: Story = {
    args: { children: <HistorySteps title="Stände und Sprünge" /> },
    play: async ({ canvas }) => {
        // Once as row name, once in the note of the step that changed it.
        await expect(canvas.getAllByText('amethyst')).toHaveLength(2);
        // A new ink has no jump into its first state.
        await expect(canvas.getAllByText('neu')).toHaveLength(1);
    },
};

/** The same sample in every state and variant, only the inks change. */
export const Code: Story = {
    args: { children: <HistoryCode title="Derselbe Code in vier Ständen" /> },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelectorAll('pre')).toHaveLength(
            data.states.length + (data.variants?.length ?? 0)
        );
    },
};
