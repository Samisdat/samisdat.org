import { PostExcerpt } from '@samisdat/ui-components/PostExcerpt';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Blog/PostExcerpt',
    component: PostExcerpt,
    tags: ['autodocs'],
    parameters: { a11y: { test: 'todo' } },
} satisfies Meta<typeof PostExcerpt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Excerpt: Story = {
    args: {
        children: 'Heading',
    },
};
