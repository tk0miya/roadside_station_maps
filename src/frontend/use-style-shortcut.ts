import { useEffect, useRef } from 'react';
import { setStyle } from './components/Markers';
import type { Feature, GoogleMap } from './google-maps-types';
import type { Storage } from './storage';
import { STYLE_COUNT } from './style';

interface StyleShortcutProps {
    map: GoogleMap | null;
    // The station whose info window is open. Null whenever there is none, which
    // covers route mode too.
    openStation: Feature | null;
    storage: Storage | null;
    onStyleChange: () => void;
}

// The style id a pressed key stands for, or null when it stands for none. Keys
// count from 1, following the order StationCounter lists the colors in.
function styleIdForKey(key: string): number | null {
    if (!/^[0-9]$/.test(key)) return null;
    const styleId = Number(key) - 1;
    return styleId >= 0 && styleId < STYLE_COUNT ? styleId : null;
}

// Number keys: paint the open station directly, without cycling through the
// colors in between. The station stays open so that a wrong key can be corrected
// by pressing another.
export function useStyleShortcut({ map, openStation, storage, onStyleChange }: StyleShortcutProps): void {
    // The listener outlives the render it was created in, so what it calls has
    // to come from a ref.
    const onStyleChangeRef = useRef(onStyleChange);

    useEffect(() => {
        onStyleChangeRef.current = onStyleChange;
    }, [onStyleChange]);

    useEffect(() => {
        if (!map || !openStation || !storage) return;

        const onKeyDown = (event: KeyboardEvent) => {
            // Combinations such as Cmd + 1 belong to the browser.
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const styleId = styleIdForKey(event.key);
            if (styleId === null) return;
            setStyle(map, openStation, storage, styleId);
            onStyleChangeRef.current();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [map, openStation, storage]);
}
