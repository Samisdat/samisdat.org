import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

import {
    clamp01,
    lchToLinearSrgb,
    maxChroma,
    pureTone,
    srgbToLinear,
    srgbToOklab,
    toOklch,
    type Rgb,
} from '../color/oklab';

export type GamutModel = 'oklch' | 'rgb';
type Vec3 = [number, number, number];
type Mapper = (c: Rgb) => Vec3;

/** OKLab body: a·S sideways, L·H up */
export const OK_S = 6.4;
export const OK_H = 3.3;
/** Cube edge: on its black tip the diagonal black to white is as tall as the OKLCH body (L 0 to 1). */
export const CUBE = OK_H / Math.sqrt(3);

export const labPos = ([L, a, b]: Vec3): Vec3 => [a * OK_S, (L - 0.5) * OK_H, -b * OK_S];
export const okPos: Mapper = c => labPos(srgbToOklab(c));
export const cubePos: Mapper = c => c.map(x => (x - 0.5) * CUBE) as Vec3;
const okLchPos = (L: number, C: number, h: number): Vec3 => [
    C * Math.cos(h) * OK_S,
    (L - 0.5) * OK_H,
    -C * Math.sin(h) * OK_S,
];

export const positionOf = (model: GamutModel, c: Rgb) => (model === 'oklch' ? okPos(c) : cubePos(c));

/** Colors are stored linear: three (r152+) treats vertex colors as linear and encodes to sRGB on output. */
const linear = (c: Rgb) => c.map(x => srgbToLinear(clamp01(x)));

const geometry = (P: number[], C: number[], I: number[]) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3));
    g.setAttribute('color', new Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
};

/** (M+1)×(K+1) vertices from fn(u, v) → [position, linear color], two triangles per cell */
const grid = (M: number, K: number, fn: (u: number, v: number) => [Vec3, number[]]) => {
    const P: number[] = [];
    const C: number[] = [];
    const I: number[] = [];
    for (let i = 0; i <= M; i++) {
        for (let j = 0; j <= K; j++) {
            const [p, c] = fn(i / M, j / K);
            P.push(...p);
            C.push(...c);
        }
    }
    for (let i = 0; i < M; i++) {
        for (let j = 0; j < K; j++) {
            const a = i * (K + 1) + j;
            const c = a + K + 1;
            I.push(a, c, a + 1, a + 1, c, c + 1);
        }
    }
    return { P, C, I };
};

/** The six faces of the sRGB cube, each N×N, placed by `mapper`. */
export const buildCubeSurface = (mapper: Mapper, N = 48) => {
    const P: number[] = [];
    const C: number[] = [];
    const I: number[] = [];
    for (let ax = 0; ax < 3; ax++) {
        for (const val of [0, 1]) {
            const face = grid(N, N, (u, v) => {
                const c: Rgb = [0, 0, 0];
                c[ax] = val;
                c[(ax + 1) % 3] = u;
                c[(ax + 2) % 3] = v;
                return [mapper(c), linear(c)];
            });
            const base = P.length / 3;
            P.push(...face.P);
            C.push(...face.C);
            I.push(...face.I.map(k => k + base));
        }
    }
    return geometry(P, C, I);
};

/** Full plane through the grey axis at hue h: t < 0 is the opposite hue (negative C). */
export const buildOklchCutCap = (h: number, M = 96, K = 48) => {
    const rows = Array.from({ length: M + 1 }, (_, i) => [maxChroma(i / M, h), maxChroma(i / M, h + Math.PI)]);
    const { P, C, I } = grid(M, K, (L, u) => {
        const t = u * 2 - 1;
        const [own, opposite] = rows[Math.round(L * M)];
        const chroma = t < 0 ? t * opposite : t * own;
        return [okLchPos(L, chroma, h), lchToLinearSrgb(L, chroma, h).map(clamp01)];
    });
    return geometry(P, C, I);
};

/** Parallelogram s·P + t·(1 − P): black, pure tone, white and the complement. */
export const buildRgbCutCap = (pure: Rgb, N = 48) => {
    const { P, C, I } = grid(N, N, (s, t) => {
        const c = pure.map(p => s * p + t * (1 - p)) as Rgb;
        return [cubePos(c), linear(c)];
    });
    return geometry(P, C, I);
};

/** Normal of the cut plane in the body's local space; null when the color has no hue. */
export const cutNormal = (model: GamutModel, color: Rgb) => {
    if (model === 'oklch') {
        const h = toOklch(color)[2];
        return new Vector3(Math.sin(h), 0, Math.cos(h)).normalize();
    }
    const pure = pureTone(color);
    if (!pure) return null;
    return new Vector3(...cubePos(pure)).cross(new Vector3(1, 1, 1)).normalize();
};

const surfaces = new Map<GamutModel, BufferGeometry>();
const caps = new Map<string, BufferGeometry>();

/** Built once per model; three re-uploads it if a renderer disposed it. */
export const cubeSurfaceFor = (model: GamutModel) => {
    if (!surfaces.has(model)) surfaces.set(model, buildCubeSurface(model === 'oklch' ? okPos : cubePos));
    return surfaces.get(model)!;
};

/** Built once per model and color. */
export const cutCapFor = (model: GamutModel, color: Rgb) => {
    const key = model + color.join(',');
    if (!caps.has(key)) {
        const pure = pureTone(color) ?? color;
        caps.set(key, model === 'oklch' ? buildOklchCutCap(toOklch(color)[2]) : buildRgbCutCap(pure));
    }
    return caps.get(key)!;
};
