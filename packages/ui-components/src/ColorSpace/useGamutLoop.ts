import { type RefObject, useEffect, useRef, useState } from 'react';

import { labAt, type GradientSpace } from './color/gradient';
import { parseHex, srgbToOklab } from './color/oklab';
import { createGamutScene, type GamutScene } from './three/gamutScene';
import { readTokenColors, resolveColors, watchTheme } from './tokenColors';

import type { Rotation } from './rotation';
import type { GamutModel } from './three/gamutGeometry';

export type LoopProps = {
    model: GamutModel;
    cut: boolean;
    cutColor: string;
    rotation: Rotation;
    autoRotate: boolean;
    tipCube: boolean;
    /** grey axis and cube edges; off for the poster image */
    lines?: boolean;
    /** below 1 the body turns see-through */
    opacity?: number;
    /**
     * a gradient drawn as a tube through the body; `from` and `to` are any CSS colors, tokens included,
     * `at` (0..1) puts a dot on the way
     */
    path?: { space: GradientSpace; from: string; to: string; at?: number };
};

const CUT_MS = 1800;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const hasWebGl = () => {
    if (typeof document === 'undefined') return true;
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
};
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hands a new cut color to the scene, once per change. */
const cutSync = (scene: GamutScene) => {
    let color = '';
    return (next: string) => {
        if (next === color) return;
        color = next;
        scene.setCutColor(parseHex(color) ?? [0.5, 0.5, 0.5]);
    };
};

/** Keeps the scene's path in step with the props and the theme; resolving reads styles, so only on change. */
const pathSync = (scene: GamutScene, host: HTMLElement) => {
    let key = '';
    return (path: LoopProps['path'], themeChanged = false) => {
        if (!path) return;
        const spec = `${path.space}|${path.from}|${path.to}`;
        if (!themeChanged && key.startsWith(`${spec}#`)) return;
        // the browser's own midpoint tells which arc it takes when the hues are 180° apart
        const colors = resolveColors(host, [path.from, path.to, `color-mix(in oklch, ${path.from}, ${path.to})`]);
        if (key === `${spec}#${colors.key}`) return;
        key = `${spec}#${colors.key}`;
        const [a, b, mid] = colors.read();
        const [, A, B] = srgbToOklab(mid);
        const [, sa, sb] = labAt('oklch', a, b, 0.5);
        const longer = path.space === 'oklch' && Math.hypot(A - sa, B - sb) > Math.hypot(A + sa, B + sb);
        scene.setPath(path.space, a, b, longer);
    };
};

type Anim = { from: number; to: number; t0: number; now: number; tip: number };

/** One frame of the cut transition (eased) and of the tip (eased towards its target); mutates `a`. */
const advance = (a: Anim, tipCube: boolean, now: number, dt: number, reduced: boolean) => {
    const t = reduced ? 1 : Math.min(1, (now - a.t0) / CUT_MS);
    a.now = a.from + (a.to - a.from) * ease(t);
    const tipTo = +tipCube;
    a.tip = reduced || Math.abs(tipTo - a.tip) < 1e-3 ? tipTo : a.tip + (tipTo - a.tip) * Math.min(1, dt * 0.005);
    return { t, tipTo };
};

/**
 * Drives one scene: renders on demand, keeps a rAF loop only while something moves and the
 * canvas is on screen. `ok` is false without WebGL, `ready` turns true after the first frame.
 */
export const useGamutLoop = (
    host: RefObject<HTMLElement | null>,
    canvas: RefObject<HTMLCanvasElement | null>,
    props: LoopProps
) => {
    const [ok, setOk] = useState(hasWebGl);
    const [ready, setReady] = useState(false);
    const live = useRef(props);
    useEffect(() => {
        live.current = props;
    });
    const anim = useRef<Anim>({ from: +props.cut, to: +props.cut, t0: 0, now: +props.cut, tip: +props.tipCube });
    const invalidate = useRef(() => {});

    // one scene per model; everything else is read per frame from `live`
    useEffect(() => {
        if (!host.current || !canvas.current) return;
        const hostEl = host.current;
        let scene: GamutScene;
        try {
            scene = createGamutScene(canvas.current, props.model);
        } catch {
            // oxlint-disable-next-line react/set-state-in-effect -- WebGL failed only now, at context creation
            setOk(false);
            return;
        }
        scene.setLinesVisible(props.lines ?? true);
        scene.setBodyOpacity(props.opacity ?? 1);
        const syncPath = pathSync(scene, hostEl);
        const syncCut = cutSync(scene);
        const reduced = reducedMotion();
        let raf = 0;
        let last = 0;
        let visible = false;
        let themeKey = '';

        // reads computed styles, so only on theme signals while visible, never per frame
        const syncLines = () => {
            const tokens = readTokenColors(hostEl);
            if (tokens.key === themeKey) return false;
            themeKey = tokens.key;
            scene.setLineColors(tokens.read());
            syncPath(live.current.path, true);
            return true;
        };

        const frame = (now: number) => {
            raf = 0;
            const p = live.current;
            const a = anim.current;
            const dt = last ? Math.min(now - last, 50) : 0;
            last = now;
            // reduced motion only sets the default (GamutComparison); an explicit autoRotate is honoured
            if (p.autoRotate) p.rotation.spin(now, dt);
            const { t, tipTo } = advance(a, p.tipCube, now, dt, reduced);
            syncCut(p.cutColor);
            syncPath(p.path);
            scene.setPathAt(p.path?.at);
            scene.render({ ry: p.rotation.ry, rx: p.rotation.rx, tip: a.tip, cut: a.now });
            setReady(true); // React bails out after the first frame
            const busy = p.autoRotate || t < 1 || a.tip !== tipTo || p.rotation.dragging;
            if (busy && visible) raf = requestAnimationFrame(frame);
            else last = 0;
        };
        const request = () => {
            if (visible && !raf) raf = requestAnimationFrame(frame);
        };
        invalidate.current = request;

        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) syncLines();
            request();
        });
        io.observe(hostEl);
        const ro = new ResizeObserver(() => {
            if (!hostEl.clientWidth || !hostEl.clientHeight) return;
            scene.resize(hostEl.clientWidth, hostEl.clientHeight);
            request();
        });
        ro.observe(hostEl);
        const unwatch = watchTheme(() => visible && syncLines() && request());

        return () => {
            cancelAnimationFrame(raf);
            invalidate.current = () => {};
            io.disconnect();
            ro.disconnect();
            unwatch();
            scene.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the other props are read live from `live`
    }, [props.model]);

    // a new rotation instance must wake this viewer too
    useEffect(() => {
        invalidate.current();
        return props.rotation.subscribe(() => invalidate.current());
    }, [props.rotation]);

    useEffect(() => {
        const a = anim.current;
        if (a.to === +props.cut) return;
        a.from = a.now;
        a.to = +props.cut;
        a.t0 = performance.now();
        invalidate.current();
    }, [props.cut]);

    useEffect(() => invalidate.current(), [props.autoRotate, props.tipCube, props.cutColor]);
    const { space, from, to, at } = props.path ?? {};
    useEffect(() => invalidate.current(), [space, from, to, at]);

    return { ok, ready };
};
