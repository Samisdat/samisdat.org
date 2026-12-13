import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { watchTheme } from './tokenColors';

import type { Slice } from './color/slices';

const PAD = 30;

type Painted = { image: ImageData; dpr: number; inner: [number, number] };

const rasterize = (slice: Slice, width: number, height: number, dpr: number): Painted => {
    const W = Math.round(width * dpr);
    const H = Math.round(height * dpr);
    const pad = Math.round(PAD * dpr);
    const iw = W - 2 * pad;
    const ih = H - 2 * pad;
    const image = new ImageData(W, H);
    for (let y = 0; y < ih; y++) {
        for (let x = 0; x < iw; x++) {
            const c = slice.at(x / iw, y / ih);
            if (!c) continue;
            const k = ((y + pad) * W + x + pad) * 4;
            image.data.set([c[0] * 255, c[1] * 255, c[2] * 255, 255], k);
        }
    }
    return { image, dpr, inner: [iw, ih] };
};

const ring = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    light: string,
    dark: string,
    dpr: number
) => {
    for (const [width, color] of [
        [3, dark],
        [1.6, light],
    ] as const) {
        ctx.lineWidth = width * dpr;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r * dpr, 0, Math.PI * 2);
        ctx.stroke();
    }
};

/**
 * Paints `slice` into `canvas` (once per size), then the ring at the color and a small ring at
 * `point`. Ring colors follow the box's text and background tokens.
 */
export const useSlicePaint = (
    canvas: RefObject<HTMLCanvasElement | null>,
    slice: Slice | null,
    point: [number, number] | null
) => {
    const box = useRef<HTMLDivElement>(null);
    const painted = useRef<Painted | null>(null);
    const live = useRef({ slice, point });
    useEffect(() => {
        live.current = { slice, point };
    });
    const draw = useRef(() => {});

    useEffect(() => {
        const cv = canvas.current;
        const ctx = cv?.getContext('2d');
        if (!cv || !ctx || !box.current) return;
        const style = getComputedStyle(box.current);
        let colors = '';

        draw.current = () => {
            const p = painted.current;
            const s = live.current.slice;
            if (!p || !s) return;
            colors = style.color + style.backgroundColor;
            ctx.putImageData(p.image, 0, 0);
            const [iw, ih] = p.inner;
            const pad = Math.round(PAD * p.dpr);
            ring(ctx, pad + s.mark[0] * iw, pad + s.mark[1] * ih, 9, style.color, style.backgroundColor, p.dpr);
            const pt = live.current.point;
            if (pt) ring(ctx, pad + pt[0] * iw, pad + pt[1] * ih, 4, style.color, style.backgroundColor, p.dpr);
        };

        const ro = new ResizeObserver(() => {
            const s = live.current.slice;
            if (!s || !cv.clientWidth || !cv.clientHeight) return;
            const dpr = Math.min(window.devicePixelRatio, 1.5);
            painted.current = rasterize(s, cv.clientWidth, cv.clientHeight, dpr);
            cv.width = painted.current.image.width;
            cv.height = painted.current.image.height;
            draw.current();
        });
        ro.observe(cv);
        const unwatch = watchTheme(() => {
            if (style.color + style.backgroundColor !== colors) requestAnimationFrame(draw.current);
        });
        return () => {
            ro.disconnect();
            unwatch();
        };
    }, [canvas, slice]);

    useEffect(() => draw.current(), [point]);

    /** client coordinates → u, v in the painted area, or null outside */
    const toUnit = useCallback(
        (x: number, y: number): [number, number] | null => {
            const cv = canvas.current;
            const p = painted.current;
            if (!cv || !p) return null;
            const r = cv.getBoundingClientRect();
            const u = (x - r.left - PAD) / (p.inner[0] / p.dpr);
            const v = (y - r.top - PAD) / (p.inner[1] / p.dpr);
            return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
        },
        [canvas]
    );

    return { box, toUnit };
};
