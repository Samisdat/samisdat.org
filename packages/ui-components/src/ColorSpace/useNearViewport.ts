import { useEffect, useRef, useState } from 'react';

/** True once the element comes within 200px of the viewport; stays true. */
export const useNearViewport = () => {
    const ref = useRef<HTMLElement>(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
        if (!ref.current) return;
        const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '200px' });
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    return [ref, near] as const;
};
