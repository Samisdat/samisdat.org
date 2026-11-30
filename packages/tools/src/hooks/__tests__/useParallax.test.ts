import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useParallax } from '../useParallax';

// Run the effect inline, so the hook can be called without a renderer.
const cleanups = vi.hoisted(() => [] as (() => void)[]);

vi.mock('react', () => ({
    useEffect: (effect: () => (() => void) | void) => {
        const cleanup = effect();
        if (cleanup) cleanups.push(cleanup);
    },
}));
vi.mock('../usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => false }));

const setup = () => {
    const props: Record<string, string> = {};
    const el = {
        style: {
            touchAction: '',
            setProperty: (name: string, value: string) => {
                props[name] = value;
            },
        },
        getBoundingClientRect: () => ({ y: 0, height: 100 }),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    };

    return { el, props, ref: { current: el as unknown as HTMLElement } };
};

describe('useParallax', () => {
    let windowListeners: string[];

    beforeEach(() => {
        cleanups.length = 0;
        windowListeners = [];
        vi.stubGlobal('window', {
            addEventListener: (type: string) => windowListeners.push(type),
            removeEventListener: vi.fn(),
        });
        vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
            callback(0);

            return 1;
        });
        vi.stubGlobal('cancelAnimationFrame', vi.fn());
    });

    it('listens to the pointer by default', () => {
        const { el, ref } = setup();

        useParallax(ref);

        expect(el.addEventListener).toHaveBeenCalledWith('pointermove', expect.any(Function), expect.anything());
        expect(el.style.touchAction).toBe('pan-y');
    });

    it('with pointer: false attaches no pointer listener and keeps the position at 0', () => {
        const { el, props, ref } = setup();

        useParallax(ref, { pointer: false });

        expect(el.addEventListener).not.toHaveBeenCalled();
        expect(el.style.touchAction).toBe('');
        expect(props['--parallax-x']).toBe('0');
        expect(props['--parallax-y']).toBe('0');
    });

    it('with pointer and scroll off attaches no listener at all', () => {
        const { el, ref } = setup();

        useParallax(ref, { pointer: false, scroll: false });
        cleanups.forEach(cleanup => cleanup());

        expect(el.addEventListener).not.toHaveBeenCalled();
        expect(windowListeners).toEqual([]);
    });

    it('switches scroll independently of the pointer', () => {
        const { el, ref } = setup();

        useParallax(ref, { pointer: false, scroll: true });

        expect(el.addEventListener).not.toHaveBeenCalled();
        expect(windowListeners).toEqual(['scroll', 'resize']);
    });
});
