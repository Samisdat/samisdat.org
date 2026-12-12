/** Tilt limit for vertical drag, in radians */
export const MAX_TILT = 1.2;
const SPIN_PER_MS = 0.0003;
const START = { ry: -0.6, rx: 0.22 };

/**
 * Orientation shared by one or more viewers. Mutable on purpose: it changes every frame,
 * React only hands the same instance to the viewers that turn together.
 */
export class Rotation {
    ry = START.ry;
    rx = START.rx;
    /** multiplier for the auto rotation */
    speed = 1;
    /** a pointer drag is running on one of the viewers */
    dragging = false;
    private lastTick = -1;
    private listeners = new Set<() => void>();

    set(ry: number, rx: number) {
        this.ry = ry;
        this.rx = Math.max(-MAX_TILT, Math.min(MAX_TILT, rx));
        this.listeners.forEach(f => f());
    }

    /** Auto rotation step; viewers sharing this instance call it in the same frame, only the first counts. */
    spin(now: number, dt: number) {
        if (this.lastTick === now || this.dragging) return;
        this.lastTick = now;
        this.ry += dt * SPIN_PER_MS * this.speed;
    }

    setSpeed(speed: number) {
        this.speed = speed;
    }

    /** Back to the start orientation and speed. */
    reset() {
        this.speed = 1;
        this.set(START.ry, START.rx);
    }

    /** Start or end a drag: auto rotation pauses meanwhile, listeners are woken either way. */
    grab(dragging: boolean) {
        this.dragging = dragging;
        this.set(this.ry, this.rx);
    }

    subscribe(f: () => void) {
        this.listeners.add(f);
        return () => {
            this.listeners.delete(f);
        };
    }
}
