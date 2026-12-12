/**
 * Renders the poster stills of the gamut viewers (ADR 0030) from a running Storybook:
 *   pnpm --filter @samisdat/storybook gamut-posters [storybook-url]
 * Writes packages/website/public/color-space/gamut-<model>.webp (1040 × 1040, transparent), see-through
 * with the opacity of GLASS in ui-components ColorSpace/Stage.tsx.
 * Run again whenever the bodies, the start view or the camera change.
 */
import { mkdirSync, writeFileSync } from 'node:fs';

import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:6006';
const out = new URL('../../website/public/color-space/', import.meta.url);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 520, height: 520 }, deviceScaleFactor: 2 });

const GLASS = 0.45;

for (const model of ['rgb', 'oklch']) {
    const args = `model:${model};opacity:${GLASS}`;
    await page.goto(`${base}/iframe.html?id=colorspace-gamutviewer--poster&viewMode=story&args=${args}`);
    await page.locator('[data-gamut-poster] [data-ready="true"]').waitFor();
    await page.addStyleTag({ content: 'html, body, #storybook-root { background: transparent !important; }' });
    // let the canvas finish fading in over the still
    await page.waitForTimeout(400);
    const png = await page.locator('[data-gamut-poster] canvas').screenshot({ omitBackground: true });
    const webp = await page.evaluate(async b64 => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        return canvas.toDataURL('image/webp', 0.9);
    }, png.toString('base64'));
    const file = new URL(`gamut-${model}.webp`, out);
    writeFileSync(file, Buffer.from(webp.split(',')[1], 'base64'));
    console.log(`${file.pathname} ${Math.round((webp.length * 0.75) / 1024)} KB`);
}

await browser.close();
