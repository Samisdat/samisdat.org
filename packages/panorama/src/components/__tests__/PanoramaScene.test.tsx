// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useScene } from '@/lib/SceneContext';
import { TalProvider } from '@/lib/TalContext';

import { Panorama } from '../Panorama';
import { PanoramaScene } from '../PanoramaScene';

import type { Star } from '@/lib/stars';
import type { FC, ReactElement } from 'react';

const renders = vi.hoisted(() => ({ Heaven: 0, Moon: 0, Stars: 0, Scene: 0 }));

// Count the renders of the parts that read the time, and run the real ones.
vi.mock('../Heaven/Heaven', async importOriginal => {
    const original = await importOriginal<typeof import('../Heaven/Heaven')>();

    return {
        Heaven: (props: Parameters<typeof original.Heaven>[0]) => {
            renders.Heaven += 1;

            return original.Heaven(props);
        },
    };
});
vi.mock('../Heaven/Moon', async importOriginal => {
    const original = await importOriginal<typeof import('../Heaven/Moon')>();

    return {
        Moon: (props: Parameters<typeof original.Moon>[0]) => {
            renders.Moon += 1;

            return original.Moon(props);
        },
    };
});
vi.mock('../Heaven/Stars', async importOriginal => {
    const original = await importOriginal<typeof import('../Heaven/Stars')>();

    return {
        Stars: (props: Parameters<typeof original.Stars>[0]) => {
            renders.Stars += 1;

            return original.Stars(props);
        },
    };
});
vi.mock('../Landscape', () => ({ Landscape: () => null }));

/** Renders whenever the scene changes, that is once per simulated second. */
const SceneProbe: FC = () => {
    useScene();
    renders.Scene += 1;

    return null;
};

// Stars around the celestial equator, so that some stand over Wuppertal at any hour.
const STARS: Star[] = [0, 60, 120, 180, 240, 300].map(ra => [ra, 20, 1, 0.2] as const);

const NIGHT = new Date('2026-12-21T22:00:00Z');
const SECOND = 1000;
const FRAME = 1000 / 60;

let root: Root;
let container: HTMLDivElement;

const runFor = async (seconds: number) => {
    for (let second = 0; second < seconds; second += 1) {
        await act(async () => {
            vi.advanceTimersByTime(SECOND);
        });
    }
};

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'] });
    // The window's own frames run on the wall clock; these run on the fake one, at 60 frames a second.
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
        setTimeout(() => callback(performance.now()), FRAME)
    );
    vi.stubGlobal('cancelAnimationFrame', (handle: number) => clearTimeout(handle));
    vi.setSystemTime(NIGHT);
    Object.assign(renders, { Heaven: 0, Moon: 0, Stars: 0, Scene: 0 });
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('header with a running clock', () => {
    it('draws Heaven, Moon and Stars at most once per simulated second', async () => {
        await act(async () => {
            root.render(
                <TalProvider>
                    <Panorama stars={STARS} />
                    <SceneProbe />
                </TalProvider>
            );
        });
        // Let the first second and the delayed `animate` settle, then count a window.
        await runFor(2);
        Object.assign(renders, { Heaven: 0, Moon: 0, Stars: 0, Scene: 0 });

        await runFor(10);

        expect(renders.Scene).toBeGreaterThanOrEqual(4);
        expect(renders.Heaven).toBeLessThanOrEqual(renders.Scene);
        expect(renders.Moon).toBeGreaterThan(0);
        expect(renders.Moon).toBeLessThanOrEqual(renders.Scene);
        expect(renders.Stars).toBeGreaterThan(0);
        expect(renders.Stars).toBeLessThanOrEqual(renders.Scene);
    });
});

describe('PanoramaScene', () => {
    it('starts no clock: with the same time it never draws again', async () => {
        await act(async () => {
            root.render(
                <PanoramaScene
                    time={NIGHT}
                    stars={STARS}
                />
            );
        });
        const drawn = { ...renders };

        await runFor(10);

        // Frames do run (the clouds drift), but none of them publishes a time.
        expect(renders).toEqual(drawn);
    });

    it('draws again when the host hands in a new time', async () => {
        const render = (time: Date) => root.render(<PanoramaScene time={time} />);

        await act(async () => render(NIGHT));
        const before = renders.Heaven;

        await act(async () => render(new Date(NIGHT.getTime() + SECOND)));

        expect(renders.Heaven).toBe(before + 1);
    });
});

describe('PanoramaScene view', () => {
    const draw = async (element: ReactElement) => {
        await act(async () => root.render(element));

        return container.querySelector<HTMLElement>('.panorama')!;
    };

    it('shows the whole panorama by default and takes its aspect ratio', async () => {
        const scene = await draw(<PanoramaScene time={NIGHT} />);

        expect(scene.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 1700 500');
        expect(scene.dataset.fit).toBe('view');
        expect(scene.style.aspectRatio).toBe('1700 / 500');
    });

    it('crops to the view and takes the aspect ratio of the crop', async () => {
        const scene = await draw(
            <PanoramaScene
                time={NIGHT}
                view={{ x: 400, y: 100, width: 800, height: 300 }}
            />
        );

        expect(scene.querySelector('svg')?.getAttribute('viewBox')).toBe('400 100 800 300');
        expect(scene.style.aspectRatio).toBe('800 / 300');
        expect(scene.style.getPropertyValue('--parallax-unit')).toBe('calc(100cqw / 800)');
    });

    it('keeps the header sizing: no inline aspect ratio and no unit override', async () => {
        const scene = await draw(
            <TalProvider>
                <Panorama />
            </TalProvider>
        );

        expect(scene.dataset.fit).toBe('header');
        expect(scene.style.aspectRatio).toBe('');
        expect(scene.style.getPropertyValue('--parallax-unit')).toBe('');
        expect(scene.querySelector('svg')?.getAttribute('height')).toBe('100%');
    });
});

describe('PanoramaScene moon', () => {
    const moonOf = async (moon?: number) => {
        await act(async () =>
            root.render(
                <PanoramaScene
                    time={NIGHT}
                    moon={moon}
                />
            )
        );

        return {
            lit: container.querySelector('[id^="moonLit"] path')?.getAttribute('d'),
            position: container
                .querySelector('[id^="moonLit"]')
                ?.parentElement?.parentElement?.getAttribute('transform'),
        };
    };

    it('overrides the phase and leaves the path of the moon alone', async () => {
        const fromTime = await moonOf();
        const full = await moonOf(0.5);
        const crescent = await moonOf(0.1);

        expect(fromTime.position).toBeDefined();
        expect(full.position).toBe(fromTime.position);
        expect(crescent.position).toBe(fromTime.position);
        expect(full.lit).not.toBe(crescent.lit);
        expect(full.lit).not.toBe(fromTime.lit);
    });

    it('does not show the moon by day, whatever the phase', async () => {
        await act(async () =>
            root.render(
                <PanoramaScene
                    time={new Date('2026-06-21T10:00:00Z')}
                    moon={0.5}
                />
            )
        );

        expect(container.querySelector('[id^="moonLit"]')).toBeNull();
    });
});

describe('PanoramaScene parallax', () => {
    let listeners: string[];

    beforeEach(() => {
        listeners = [];
        // happy-dom has its own addEventListener on elements and on the window; watch both.
        for (const target of [window, HTMLElement.prototype] as const) {
            const add = target.addEventListener;

            vi.spyOn(target, 'addEventListener').mockImplementation(function (this: EventTarget, ...args: unknown[]) {
                listeners.push(String(args[0]));

                return add.apply(this, args as Parameters<typeof add>);
            } as typeof add);
        }
    });

    afterEach(() => vi.restoreAllMocks());

    const attached = async (parallax?: { pointer?: boolean; scroll?: boolean }) => {
        await act(async () =>
            root.render(
                <PanoramaScene
                    time={NIGHT}
                    parallax={parallax}
                />
            )
        );

        return listeners.filter(type => ['pointermove', 'pointerdown', 'scroll', 'resize'].includes(type));
    };

    it('is off by default: no listener is attached', async () => {
        expect(await attached()).toEqual([]);
        expect(container.querySelector('.panorama')?.getAttribute('style')).not.toContain('touch-action');
    });

    it('switches pointer and scroll independently', async () => {
        const pointer = await attached({ pointer: true });
        expect(pointer).toEqual(['pointermove', 'pointerdown']);

        await act(async () => root.render(<div />));
        listeners.length = 0;

        const scroll = await attached({ scroll: true });
        expect(scroll).toEqual(['scroll', 'resize']);
    });
});

describe('PanoramaScene playing', () => {
    const CLOUDY = { cover: 'cloudy', rain: 'none' } as const;

    /** Frames asked for in `seconds` of simulated time, after the scene has settled. */
    const framesIn = async (seconds: number) => {
        const spy = vi.fn(globalThis.requestAnimationFrame);

        vi.stubGlobal('requestAnimationFrame', spy);
        await runFor(seconds);

        return spy.mock.calls.length;
    };

    const render = (playing?: boolean) =>
        act(async () => {
            root.render(
                <PanoramaScene
                    time={NIGHT}
                    weather={CLOUDY}
                    playing={playing}
                />
            );
        });

    it('runs the cloud frames by default', async () => {
        await render();
        await runFor(1);

        expect(await framesIn(1)).toBeGreaterThan(30);
    });

    it('starts no frame at all when it is not playing, and marks the scene as paused', async () => {
        await render(false);
        await runFor(1);

        expect(await framesIn(3)).toBe(0);
        expect(container.querySelector('.panorama')?.classList.contains('paused')).toBe(true);
    });

    it('stops the frames when playing turns false and goes on when it turns true again', async () => {
        await render(true);
        await runFor(1);
        await render(false);
        await runFor(1);

        expect(await framesIn(2)).toBe(0);

        await render(true);

        expect(await framesIn(1)).toBeGreaterThan(30);
        expect(container.querySelector('.panorama')?.classList.contains('paused')).toBe(false);
    });
});

describe('PanoramaScene ids', () => {
    it('gives every scene its own ids, so scenes on one page do not draw with each other', async () => {
        await act(async () =>
            root.render(
                <>
                    <PanoramaScene time={NIGHT} />
                    <PanoramaScene time={NIGHT} />
                </>
            )
        );

        const ids = [...container.querySelectorAll('[id]')].map(element => element.id);
        const references = new Set(
            [...container.innerHTML.matchAll(/(?:url\(|href="|href=\\")#([^)"\\]+)/g)].map(match => match[1])
        );

        expect(references.size).toBeGreaterThan(0);
        // Every id that something points at exists exactly once on the page.
        references.forEach(reference => expect(ids.filter(id => id === reference)).toHaveLength(1));
    });
});

describe('PanoramaScene placement', () => {
    const heaven = () => container.querySelector<SVGGElement>('#heaven')!;
    const DAY = new Date('2026-06-21T10:00:00Z');

    it('places the sun by a custom property, not by attributes', async () => {
        await act(async () => root.render(<PanoramaScene time={DAY} />));

        expect(heaven().style.getPropertyValue('--sun-progress')).not.toBe('');
        expect(heaven().style.getPropertyValue('--moon-progress')).toBe('');
        expect(container.querySelector('.sun')?.hasAttribute('cx')).toBe(false);
        expect(heaven().style.getPropertyValue('--arc')).toMatch(/^path\("M432\.054,220\.087C/);
    });

    it('places the moon by a custom property, and cuts its disc out of the stars at the same place', async () => {
        await act(async () => root.render(<PanoramaScene time={NIGHT} />));

        expect(heaven().style.getPropertyValue('--moon-progress')).not.toBe('');
        expect(heaven().style.getPropertyValue('--sun-progress')).toBe('');
        expect(container.querySelector('.moon-body')).not.toBeNull();
    });

    it('moves them to the next place when the time changes', async () => {
        await act(async () => root.render(<PanoramaScene time={NIGHT} />));
        const before = heaven().style.getPropertyValue('--moon-progress');

        await act(async () => root.render(<PanoramaScene time={new Date(NIGHT.getTime() + 60 * 60_000)} />));

        expect(heaven().style.getPropertyValue('--moon-progress')).not.toBe(before);
    });

    it('takes the time to glide from the glide prop', async () => {
        await act(async () =>
            root.render(
                <PanoramaScene
                    time={NIGHT}
                    glide={125}
                />
            )
        );

        expect(container.querySelector<HTMLElement>('.panorama')?.style.getPropertyValue('--glide')).toBe('125ms');
    });
});

describe('Panorama header glide', () => {
    it('glides for as long as the clock takes to publish the next second at normal speed', async () => {
        await act(async () =>
            root.render(
                <TalProvider>
                    <Panorama />
                </TalProvider>
            )
        );

        expect(container.querySelector<HTMLElement>('.panorama')?.style.getPropertyValue('--glide')).toBe('1000ms');
    });
});
