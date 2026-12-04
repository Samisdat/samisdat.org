import { Paragraph as ParagraphComponent } from '@samisdat/ui-components/Paragraph';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Typo/Paragraph',
    component: ParagraphComponent,
    tags: ['autodocs'],
} satisfies Meta<typeof ParagraphComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Paragraph: Story = {
    args: {
        children: 'Paragraph',
    },
};
