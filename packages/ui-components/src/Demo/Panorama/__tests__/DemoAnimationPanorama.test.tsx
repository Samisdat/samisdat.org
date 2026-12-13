import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DemoAnimationPanorama, type DemoAnimationPanoramaProps } from '../DemoAnimationPanorama';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mount = (props: DemoAnimationPanoramaProps) => {
    const host = document.createElement('div');
    const root = createRoot(host);

    act(() => root.render(<DemoAnimationPanorama {...props} />));

    return { host, unmount: () => act(() => root.unmount()) };
};

describe('DemoAnimationPanorama', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
        vi.stubGlobal(
            'IntersectionObserver',
            class {
                observe() {}
                disconnect() {}
            }
        );
        vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('says what is wrong instead of drawing something else', () => {
        const { host, unmount } = mount({ at: 'sunrise', weather: 'clear-heavy' });

        expect(host.querySelector('[role="alert"]')?.textContent).toMatch(/rain needs clouds/);
        expect(host.querySelector('.panorama')).toBeNull();
        unmount();
    });

    it('stands still until it is in view: paused, with no frame requested', () => {
        const frames = vi.fn();

        vi.stubGlobal('requestAnimationFrame', frames);
        const { host, unmount } = mount({ at: 'sunset', timeTo: 'sunset+1h', duration: '10', weather: 'cloudy' });

        expect(host.querySelector('.panorama.paused')).not.toBeNull();
        // The only frame is the one-off write of the parallax properties; nothing loops.
        expect(frames.mock.calls.length).toBeLessThanOrEqual(1);
        unmount();
    });
});
