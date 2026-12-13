import { createContext, useContext } from 'react';

/** Makes the ids inside one scene's SVG unique, so that several scenes on a page do not draw with each other's. */
export const ScopeContext = createContext('');

/** `name`, made unique to the nearest scene: SVG ids are global to the page, and `url(#name)` finds the first one. */
export const useScopedId = (name: string): string => {
    const scope = useContext(ScopeContext);

    return scope ? `${name}-${scope}` : name;
};
