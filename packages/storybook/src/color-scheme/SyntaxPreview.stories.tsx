import { styled } from '@linaria/react';
import { syntaxForegrounds } from '@samisdat/color-scheme/contrast';
import { CodeBlock } from '@samisdat/ui-components/CodeBlock';
import { getDarkTheme, getLightTheme } from '@samisdat/ui-components/tokens/themes';

import type { Meta, StoryObj } from '@storybook/react';

const Panels = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
    gap: 1rem;
    padding: 1rem;
`;

const Panel = styled.section`
    padding: 1rem;
    font-family: var(--font-body);
    background: var(--color-surface-default);
    color: var(--color-text-default);
    min-width: 0;

    pre {
        overflow-x: auto;
    }
`;

// The theme variables are set locally per panel (runtime <style>, not a
// Linaria interpolation), so both modes render side by side regardless of the
// Storybook theme. Light needs --theme-progress: 1.
const panelThemes = `
  .color-scheme-dark { ${getDarkTheme()} }
  .color-scheme-light { --theme-progress: 1; ${getLightTheme()} }
`;

const Prose = styled.p`
    line-height: 1.7;

    code {
        font-family: var(--font-code);
        font-size: 0.9em;
    }
`;

// Token id `syntax.tag-attribute` -> CSS variable `--color-syntax-tag-attribute`.
const captures = syntaxForegrounds('dark').map(t => ({
    name: t.id.replace('syntax.', ''),
    variable: `var(--color-${t.id.replaceAll('.', '-')})`,
}));

// CSS inside styled templates is a string for Shiki's TS grammar, so the
// real comments sit outside the template.
const code = `// Box keeps the label readable on any surface.
const Box = styled.div\`
  color: var(--color-ink-ruby);
  padding: \${space[4]};
\`;

/* Renders the label text; size comes from the parent. */
export const Label = ({ text }: { text: string }) => (
  <span className="label">{text}</span> // TODO: truncate long text
);`;

const Preview = ({ title }: { title: string }) => (
    <>
        <h2>{title}</h2>
        <CodeBlock
            code={code}
            language="tsx"
        />
        <Prose>
            Inline code in running text uses the same variables on the page background:{' '}
            {captures.map(({ name, variable }) => (
                <span key={name}>
                    <code style={{ color: variable }}>{name}</code>{' '}
                </span>
            ))}
            sit next to ordinary body text, as in{' '}
            <code>
                <span style={{ color: 'var(--color-syntax-tag)' }}>&lt;animateTransform</span>{' '}
                <span style={{ color: 'var(--color-syntax-tag-attribute)' }}>repeatCount</span>
                <span style={{ color: 'var(--color-syntax-operator)' }}>=</span>
                <span style={{ color: 'var(--color-syntax-string)' }}>&quot;indefinite&quot;</span>
                <span style={{ color: 'var(--color-syntax-tag)' }}>/&gt;</span>
            </code>
            .
        </Prose>
    </>
);

const SyntaxPreview = () => (
    <Panels>
        <style>{panelThemes}</style>
        <Panel
            className="color-scheme-dark"
            aria-label="Dark"
        >
            <Preview title="Dark" />
        </Panel>
        <Panel
            className="color-scheme-light"
            aria-label="Light"
        >
            <Preview title="Light" />
        </Panel>
    </Panels>
);

const meta = {
    title: 'Color Scheme/Syntax Preview',
    component: SyntaxPreview,
    parameters: { layout: 'fullscreen' },
    tags: ['!autodocs'],
} satisfies Meta<typeof SyntaxPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
