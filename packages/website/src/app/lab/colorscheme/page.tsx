import fs from 'fs';
import path from 'path';

import matter from 'gray-matter';
import { notFound } from 'next/navigation';

import { PostArticle } from '@/components/PostArticle';

import type { Metadata } from 'next';

const LAB_DIR = path.join(process.cwd(), 'content/labs/colorscheme');

export const metadata: Metadata = {
    title: 'Color scheme lab',
    robots: { index: false, follow: false },
};

/** Dev only: the page rebuilds and measures the tokens on every request. */
export default function ColorSchemeLab() {
    if (process.env.NODE_ENV !== 'development') {
        return notFound();
    }

    const source = fs.readFileSync(path.join(LAB_DIR, 'index.mdx'), 'utf8');

    return (
        <PostArticle
            slug="colorscheme-lab"
            frontmatter={{ title: matter(source).data.title }}
            source={source}
            contentDir={LAB_DIR}
        />
    );
}
