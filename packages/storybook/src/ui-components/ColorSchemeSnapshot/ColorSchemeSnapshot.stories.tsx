import {
    ColorSchemeSnapshot,
    SnapshotCode,
    SnapshotCvd,
    SnapshotDistinct,
    SnapshotEditor,
    SnapshotExceptions,
    SnapshotInks,
    SnapshotMatrix,
    SnapshotModes,
    SnapshotScales,
} from '@samisdat/ui-components/ColorSchemeSnapshot';
import { Component, type ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import snapshotJson from '../../../../website/content/snapshots/2026-10b.json';

import type { Snapshot } from '@samisdat/color-scheme/snapshot-types';
import type { Meta, StoryObj } from '@storybook/react';

// The same frozen file the website renders, so the blocks are exercised with real data.
const data = snapshotJson as unknown as Snapshot;

const meta = {
    title: 'Color Scheme/Snapshot',
    component: ColorSchemeSnapshot,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { data },
} satisfies Meta<typeof ColorSchemeSnapshot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Frame: Story = {
    args: {
        children: <p>Frozen content</p>,
    },
    play: async ({ canvas, canvasElement }) => {
        const figure = canvasElement.querySelector('figure');

        await expect(figure).toHaveAttribute('data-snapshot', data.id);
        await expect(canvas.getByText(data.date, { exact: false })).toBeVisible();
    },
};

/** Picking a mode freezes the frame to it: the body switches to that mode's tokens. */
export const ModeSwitch: Story = {
    args: {
        children: <p>Frozen content</p>,
    },
    play: async ({ canvas, canvasElement, step }) => {
        const body = canvasElement.querySelector('figure > div') as HTMLElement;

        await step('Light', async () => {
            await userEvent.click(canvas.getByLabelText('Light'));
            await expect(canvas.getByLabelText('Light')).toBeChecked();
            await expect(body.style.getPropertyValue('--cs-surface-default')).toBe(
                data.modes.light.colors['surface.default']
            );
        });

        await step('Dark', async () => {
            await userEvent.click(canvas.getByLabelText('Dark'));
            await expect(canvas.getByLabelText('Dark')).toBeChecked();
            await expect(body.style.getPropertyValue('--cs-surface-default')).toBe(
                data.modes.dark.colors['surface.default']
            );
        });
    },
};

/** A dirty working tree is marked with a plus after the commit. */
export const DirtyStamp: Story = {
    args: { data: { ...data, git: { commit: 'abc1234', dirty: true } } },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/abc1234\+/)).toBeVisible();
    },
};

class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
    state = { message: null as string | null };

    static getDerivedStateFromError(error: Error) {
        return { message: error.message };
    }

    render() {
        return this.state.message === null ? this.props.children : <p role="alert">{this.state.message}</p>;
    }
}

/** Blocks render only inside a frame; without one the hook fails loudly. */
export const BlockOutsideFrame: Story = {
    render: () => (
        <Boundary>
            <SnapshotScales title="Orphan" />
        </Boundary>
    ),
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('alert')).toHaveTextContent(
            'Snapshot blocks must be placed inside <ColorSchemeSnapshot>'
        );
    },
};

export const Inks: Story = {
    args: {
        children: <SnapshotInks title="Tinten">Contrast per accent colour.</SnapshotInks>,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('heading', { name: 'Tinten' })).toBeVisible();
        // Scoped to the block's own control: the frame's Dark/Light switch is a radio group too
        const surfaces = within(canvas.getByRole('group', { name: 'Gemessen auf' }));
        const initial = surfaces.getByLabelText('default');
        const raised = surfaces.getByLabelText('raised');
        await expect(initial).toBeChecked();

        await userEvent.click(raised);
        await expect(raised).toBeChecked();
        await expect(initial).not.toBeChecked();
    },
};

export const Matrix: Story = {
    args: {
        children: <SnapshotMatrix title="Text auf Flächen" />,
    },
    play: async ({ canvas, canvasElement }) => {
        await expect(canvas.getByRole('heading', { name: 'Text auf Flächen' })).toBeVisible();
        await expect(canvasElement.querySelector('table')).not.toBeNull();
    },
};

export const Code: Story = {
    args: {
        children: <SnapshotCode title="Code" />,
    },
    play: async ({ canvas, canvasElement, step }) => {
        const before = canvasElement.querySelector('pre')?.textContent;

        await step('Diff', async () => {
            await userEvent.click(canvas.getByLabelText('Diff'));
            await expect(canvas.getByLabelText('Diff')).toBeChecked();
            await expect(canvasElement.querySelector('pre')?.textContent).not.toBe(before);
        });

        await step('Theme', async () => {
            await userEvent.click(canvas.getByLabelText('Theme'));
            await expect(canvasElement.querySelector('pre')?.textContent).toBe(before);
        });
    },
};

export const Modes: Story = {
    args: {
        children: <SnapshotModes title="Dunkel und Hell" />,
    },
};

export const Cvd: Story = {
    args: {
        children: <SnapshotCvd title="Farbfehlsichtigkeit" />,
    },
    play: async ({ canvas }) => {
        // Scoped to the block's own control: the frame's Dark/Light switch is a radio group too
        const visions = within(canvas.getByRole('group', { name: 'Sehtyp' })).getAllByRole('radio');
        const checked = visions.find(v => (v as HTMLInputElement).checked);

        const other = visions.find(v => v !== checked)!;
        await userEvent.click(other);
        await expect(other).toBeChecked();
        await expect(checked).not.toBeChecked();
    },
};

export const Distinct: Story = {
    args: {
        children: <SnapshotDistinct title="Unterscheidbarkeit" />,
    },
};

export const Scales: Story = {
    parameters: { a11y: { test: 'todo' } },
    args: {
        children: <SnapshotScales title="Die Skalen" />,
    },
};

export const Exceptions: Story = {
    args: {
        children: <SnapshotExceptions title="Bewusste Ausnahmen" />,
    },
};

/** No exceptions: the block shows nothing to justify. */
export const NoExceptions: Story = {
    args: {
        data: {
            ...data,
            modes: {
                dark: { ...data.modes.dark, exceptions: [] },
                light: { ...data.modes.light, exceptions: [] },
            },
        },
        children: <SnapshotExceptions title="Bewusste Ausnahmen" />,
    },
};

export const Editor: Story = {
    args: {
        children: <SnapshotEditor title="Im Editor" />,
    },
};
