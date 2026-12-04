import { ScholionProvider } from '@samisdat/codeprose/scholion/runtime';
import { BottomDockContainer, DockProvider, TopDockContainer, useDockNodes } from '@samisdat/ui-components/Docks';
import { Typo } from '@samisdat/ui-components/Typo';
import { expect, userEvent, waitFor } from 'storybook/test';

import post from '../../../../website/content/posts/scholion-demo.mdx?raw';
import { Code } from '../../../../website/src/components/Code';
import { Link } from '../../../../website/src/components/Link';
import { parseMarkdown } from '../../../../website/src/components/Markdown/compile';

import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';

type Args = { markdown: string };

// Same elements the website maps for prose and code; the full Markdown component also pulls in Sandpack and demos.
const components = {
    p: (props: object) => (
        <Typo
            variant="p"
            {...props}
        />
    ),
    a: Link,
    pre: Code,
};

// The website's `Markdown/Scholion.tsx` wrapper, rebuilt here: importing it pulls `Docks` in through a second module
// URL in the Vite dev server, which creates a second dock context and breaks `useDockNodes`.
const Scholion = ({ children, contentKey }: { children: ReactNode; contentKey: string }) => {
    const docks = useDockNodes();
    return (
        <ScholionProvider
            contentKey={contentKey}
            docks={docks}
        >
            {children}
        </ScholionProvider>
    );
};

// The real pipeline: MDX is compiled with remarkScholion and the scholion Shiki transformer, then rendered inside
// the scholion provider and the real dock containers.
const meta = {
    title: 'Blog/Scholion',
    tags: ['autodocs'],
    // TODO(a11y): the real peek has color-contrast and label-content-name-mismatch violations; fix them in codeprose.
    parameters: {
        layout: 'padded',
        a11y: { test: 'todo' },
        // The scholion runtime scans the whole document and the post uses fixed ids, so each story needs its own page.
        docs: { story: { inline: false, height: '640px' } },
    },
    args: { markdown: post },
    loaders: [
        async ({ args }) => {
            const { MDXContent } = await parseMarkdown(args.markdown);
            return { MDXContent };
        },
    ],
    render: (_args, { loaded }) => (
        <DockProvider>
            <Scholion contentKey="scholion-story">
                <loaded.MDXContent components={components} />
            </Scholion>
            <TopDockContainer />
            <BottomDockContainer />
        </DockProvider>
    ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

const token = (canvasElement: HTMLElement) =>
    canvasElement.querySelector<HTMLElement>('a.ref[data-ref="anim"]') as HTMLElement;
const lemma = (canvasElement: HTMLElement) =>
    canvasElement.querySelector<HTMLElement>('a.ref-target[data-ref="anim"]') as HTMLElement;

/** The scholion-demo post as the website renders it: tokens in the code are underlined, the prose explains them. */
export const DemoPost: Story = {};

/** Hovering a token in the code shows the explanation from the text in a peek. */
export const HoverToken: Story = {
    play: async ({ canvas, canvasElement, step }) => {
        await step('Hover the token', async () => {
            await waitFor(() => expect(token(canvasElement)).toBeInTheDocument(), { timeout: 5000 });
            await userEvent.hover(token(canvasElement));
        });

        await step('Peek offers the jump to the explanation', async () => {
            await expect(await canvas.findByRole('button', { name: 'Zur Erklärung springen' })).toBeVisible();
        });
    },
};

/** Hovering the highlighted word in the text shows the code line it explains. */
export const HoverLemma: Story = {
    play: async ({ canvas, canvasElement, step }) => {
        await step('Hover the word in the text', async () => {
            await waitFor(() => expect(lemma(canvasElement)).toBeInTheDocument(), { timeout: 5000 });
            // The peek only shows when the code line is out of view, so bring the explanation up first.
            lemma(canvasElement).scrollIntoView({ block: 'center' });
            await userEvent.hover(lemma(canvasElement));
        });

        await step('Peek offers the jump to the code line', async () => {
            await expect(await canvas.findByRole('button', { name: 'Zur Codezeile springen' })).toBeVisible();
        });
    },
};

/** Jumping from the peek to the explanation leaves a chip that jumps back. */
export const JumpAndReturn: Story = {
    play: async ({ canvas, canvasElement, step }) => {
        await step('Jump to the explanation', async () => {
            await waitFor(() => expect(token(canvasElement)).toBeInTheDocument(), { timeout: 5000 });
            await userEvent.hover(token(canvasElement));
            await userEvent.click(await canvas.findByRole('button', { name: 'Zur Erklärung springen' }));
            await waitFor(() => expect(canvasElement.querySelector('#explain-anim')).toHaveFocus(), { timeout: 5000 });
        });

        await step('Return to the code', async () => {
            await userEvent.click(await canvas.findByRole('button', { name: 'Zurück' }));
            await waitFor(() => expect(token(canvasElement)).toHaveFocus(), { timeout: 5000 });
        });
    },
};
