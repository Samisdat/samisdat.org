import { SandpackFiles } from '@codesandbox/sandpack-react';
import { BlogCollectorCard } from '@samisdat/ui-components/BlogCollectorCard';
import { HistoryCode, HistorySteps } from '@samisdat/ui-components/ColorHistory';
import {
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
import { DemoContext } from '@samisdat/ui-components/Demo/DemoContext';
import { DemoBox } from '@samisdat/ui-components/DemoBox';
import { Grid } from '@samisdat/ui-components/Grid';
import { Heading } from '@samisdat/ui-components/Heading';
import { Lead } from '@samisdat/ui-components/Lead';
import { Stack } from '@samisdat/ui-components/Stack';
import { Typo } from '@samisdat/ui-components/Typo';
import { FC, HTMLAttributes, useMemo } from 'react';

import { Code } from '../Code';
import { Link } from '../Link';
import { Quote } from '../Quote';
import { Sandbox } from '../Sandbox';
import { SandPackCSS } from '../Sandbox/SandPackCSS';
import { TypeSpecimen } from '../TypeSpecimen';
import * as ClientDemos from './ClientAnimations';
import { HistoryFrame } from './HistoryFrame';
import { InkWheelFrame } from './InkWheelFrame';
import { SnapshotFrame } from './SnapshotFrame';
import { TypographySnapshotFrame } from './TypographySnapshotFrame';

const baseComponents = {
    h1: (props: any) => (
        <Heading
            level={1}
            {...props}
        />
    ),
    h2: (props: any) => (
        <Heading
            level={2}
            {...props}
        />
    ),
    h3: (props: any) => (
        <Heading
            level={3}
            {...props}
        />
    ),
    Lead: (props: any) => <Lead {...props} />,
    p: (props: any) => (
        <Typo
            variant="p"
            {...props}
        />
    ),
    em: (props: any) => (
        <Typo
            variant="em"
            {...props}
        />
    ),
    strong: (props: any) => (
        <Typo
            variant="strong"
            {...props}
        />
    ),
    a: (props: any) => <Link {...props} />,
    Quote: (props: any) => <Quote {...props} />,
    pre: (props: any) => <Code {...props} />,
    // wide tables scroll on their own instead of widening the page
    table: (props: any) => (
        <div style={{ overflowX: 'auto' }}>
            <table {...props} />
        </div>
    ),
    DemoContext: (props: any) => <DemoContext {...props} />,
    DemoBox: (props: any) => {
        return <DemoBox {...props} />;
    },
    Grid: (props: any) => {
        return <Grid {...props} />;
    },
    Stack: (props: any) => {
        return <Stack {...props} />;
    },
    BlogCollectorCard: (props: any) => <BlogCollectorCard {...props} />,
    // Demo-Komponenten aus Registry: explizite Named Exports für MDX-Build-Zeit-Analyse
    DemoAnimationsCompare: ClientDemos.DemoAnimationsCompare,
    DemoAnimationsCssJs: ClientDemos.DemoAnimationsCssJs,
    DemoAnimationsJsAttributes: ClientDemos.DemoAnimationsJsAttributes,
    DemoAnimationsMorphThumb: ClientDemos.DemoAnimationsMorphThumb,
    DemoAnimationsMorphCoffee: ClientDemos.DemoAnimationsMorphCoffee,
    DemoSmilMorphMistakes: ClientDemos.DemoSmilMorphMistakes,
    DemoSmilSchwebebahn: ClientDemos.DemoSmilSchwebebahn,
    DemoSmilMorphIcons: ClientDemos.DemoSmilMorphIcons,
    DemoSmilMorphHills: ClientDemos.DemoSmilMorphHills,
    DemoParallaxSectors: ClientDemos.DemoParallaxSectors,
    DemoParallaxHills: ClientDemos.DemoParallaxHills,
    DemoGhostSectors: ClientDemos.DemoGhostSectors,
    DemoGhostCircles: ClientDemos.DemoGhostCircles,
    DemoGhostHills: ClientDemos.DemoGhostHills,
    DemoGhostRecorder: ClientDemos.DemoGhostRecorder,
    DemoParallaxRays: ClientDemos.DemoParallaxRays,
    DemoParallaxCircles: ClientDemos.DemoParallaxCircles,
    DemoParallaxCirclesScroll: ClientDemos.DemoParallaxCirclesScroll,
    DemoParallaxHillsHybrid: ClientDemos.DemoParallaxHillsHybrid,
    DemoParallaxHillsScroll: ClientDemos.DemoParallaxHillsScroll,
    DemoParallaxScroll: ClientDemos.DemoParallaxScroll,
    DemoSmilDisc: ClientDemos.DemoSmilDisc,
    DemoSmilCrank: ClientDemos.DemoSmilCrank,
    DemoSmilCrankFormula: ClientDemos.DemoSmilCrankFormula,
    GamutComparison: ClientDemos.GamutComparison,
    HueSlice: ClientDemos.HueSlice,
    GradientCompare: ClientDemos.GradientCompare,
    GradientPaths: ClientDemos.GradientPaths,
    GradientExplorer: ClientDemos.GradientExplorer,
    RampCompare: ClientDemos.RampCompare,
    RampPairs: ClientDemos.RampPairs,
    HueLightness: ClientDemos.HueLightness,
    NeutralAxis: ClientDemos.NeutralAxis,
    InkPlanner: ClientDemos.InkPlanner,
    RampBuilder: ClientDemos.RampBuilder,
    FillPlanner: ClientDemos.FillPlanner,
    // Color scheme snapshot: frame loads content/snapshots/<id>.json, blocks render it
    ColorSchemeSnapshot: SnapshotFrame,
    SnapshotInks,
    SnapshotMatrix,
    SnapshotCode,
    SnapshotModes,
    SnapshotCvd,
    SnapshotDistinct,
    SnapshotScales,
    SnapshotExceptions,
    SnapshotEditor,
    // Color history: frame loads content/history/<id>.json
    ColorHistory: HistoryFrame,
    HistorySteps,
    HistoryCode,
    // Ink hue wheel: frame loads content/history/ink-history.json
    InkWheel: InkWheelFrame,
    TypeSpecimen,
    TypographySnapshot: TypographySnapshotFrame,
};

const createSandbox = (sandboxFiles?: Record<string, SandpackFiles>) => {
    const SandboxWithFiles = (props: any) => (
        <Sandbox
            {...props}
            files={sandboxFiles?.[props.name]}
        />
    );
    return SandboxWithFiles;
};

interface MarkdownProps extends HTMLAttributes<HTMLDivElement> {
    MDXContent: React.ComponentType<{ components?: Record<string, React.ComponentType<any>> }>;
    slug?: string;
    mdxDir?: string;
    sandboxFiles?: Record<string, SandpackFiles>;
}

export const Markdown: FC<MarkdownProps> = ({ MDXContent, slug: _slug, mdxDir: _mdxDir, sandboxFiles }) => {
    const components = useMemo(() => ({ ...baseComponents, Sandbox: createSandbox(sandboxFiles) }), [sandboxFiles]);

    const hasSandbox = sandboxFiles && Object.keys(sandboxFiles).length > 0;

    return (
        <div>
            {hasSandbox && <SandPackCSS />}
            <MDXContent components={components} />
        </div>
    );
};
