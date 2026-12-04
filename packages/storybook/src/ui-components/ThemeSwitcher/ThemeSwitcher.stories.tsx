import { ThemeName, ThemeSwitcher } from '@samisdat/ui-components/ThemeSwitcher';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Controls/ThemeSwitcher',
    component: ThemeSwitcher,
    tags: ['autodocs'],
} satisfies Meta<typeof ThemeSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

// Wrapper to demonstrate state management
const ThemeSwitcherWithState = () => {
    const [theme, setTheme] = useState<ThemeName>('light');
    return (
        <ThemeSwitcher
            theme={theme}
            onUpdate={setTheme}
        />
    );
};

export const LightMode: Story = {
    args: {
        theme: 'light',
        onUpdate: fn(),
    },
    play: async ({ canvas, args: _args }) => {
        // Find the checkbox
        const checkbox = canvas.getByRole('checkbox');
        await expect(checkbox).toBeInTheDocument();
        await expect(checkbox).not.toBeChecked(); // light = unchecked

        // Label is static; the checked state conveys on/off
        await expect(canvas.getByRole('checkbox', { name: 'Dark Mode' })).toBeInTheDocument();
    },
};

export const DarkMode: Story = {
    args: {
        theme: 'dark',
        onUpdate: fn(),
    },
    play: async ({ canvas, args: _args }) => {
        // Find the checkbox
        const checkbox = canvas.getByRole('checkbox');
        await expect(checkbox).toBeInTheDocument();
        await expect(checkbox).toBeChecked(); // dark = checked

        // Label is static; the checked state conveys on/off
        await expect(canvas.getByRole('checkbox', { name: 'Dark Mode' })).toBeInTheDocument();
    },
};

export const ToggleTheme: Story = {
    args: {
        theme: 'light',
        onUpdate: fn(),
    },
    play: async ({ canvas, args }) => {
        // Find the checkbox
        const checkbox = canvas.getByRole('checkbox');

        // Initially light (unchecked)
        await expect(checkbox).not.toBeChecked();

        // Click to toggle to dark
        await userEvent.click(checkbox);
        await expect(args.onUpdate).toHaveBeenCalledWith('dark');
    },
};

export const ToggleFromDark: Story = {
    args: {
        theme: 'dark',
        onUpdate: fn(),
    },
    play: async ({ canvas, args }) => {
        // Find the checkbox
        const checkbox = canvas.getByRole('checkbox');

        // Initially dark (checked)
        await expect(checkbox).toBeChecked();

        // Click to toggle to light
        await userEvent.click(checkbox);
        await expect(args.onUpdate).toHaveBeenCalledWith('light');
    },
};

export const Interactive: StoryObj = {
    render: () => <ThemeSwitcherWithState />,
};
