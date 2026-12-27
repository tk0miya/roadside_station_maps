import { useEffect, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { GoogleMap } from '../google-maps-types';
import { MARKER_ICONS } from '../marker-icons';
import type { Storage } from '../storage';
import { entries, STYLE_COUNT } from '../style';
import type { StationsGeoJSON } from '../types/geojson';

interface StationCounterProps {
    storage: Storage;
    stations: StationsGeoJSON | null;
    styleVersion: number;
    map: GoogleMap | null;
}

function countByStyle(storage: Storage, totalStations: number): Record<number, number> {
    const counts: Record<number, number> = {};
    for (let i = 0; i < STYLE_COUNT; i++) {
        counts[i] = 0;
    }

    for (const [, styleId] of entries(storage)) {
        counts[styleId]++;
    }

    // StyleId 0 = total stations - assigned stations
    const assignedCount = Object.values(counts).reduce((sum, count) => sum + count, 0) - counts[0];
    counts[0] = totalStations - assignedCount;

    return counts;
}

export function StationCounter({ storage, stations, styleVersion: _styleVersion, map }: StationCounterProps) {
    const contentElementRef = useRef<HTMLElement | null>(null);
    const contentRootRef = useRef<Root | null>(null);

    useEffect(() => {
        if (!map) return;

        // Create counter container
        const element = document.createElement('div');
        element.className = 'station-counter';
        contentElementRef.current = element;

        const root = createRoot(element);
        contentRootRef.current = root;

        // Add to map controls
        const controls = map.controls[google.maps.ControlPosition.RIGHT_TOP];
        controls.push(element);

        return () => {
            const index = controls.getArray().indexOf(element);
            if (index >= 0) {
                controls.removeAt(index);
            }
            // Defer unmount to avoid synchronous unmount during React render
            setTimeout(() => root.unmount(), 0);
            contentElementRef.current = null;
            contentRootRef.current = null;
        };
    }, [map]);

    // _styleVersion is a change signal for mutations to the mutable storage object, which doesn't
    // get a new reference on style changes.
    // biome-ignore lint/correctness/useExhaustiveDependencies: _styleVersion is a change signal
    useEffect(() => {
        if (!contentRootRef.current || !stations) return;

        const totalStations = stations.features.length;
        const counts = countByStyle(storage, totalStations);

        // Render React content
        contentRootRef.current.render(
            <div>
                {MARKER_ICONS.map((icon, styleId) => (
                    <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: the index is the styleId, a stable identifier
                        key={styleId}
                        className="station-counter-style"
                        // The keys useStyleShortcut answers to.
                        title={`駅を選んで ${styleId + 1} キーを押すと、この色になります`}
                    >
                        <img src={icon} alt="" />
                        <span>{counts[styleId]}</span>
                    </div>
                ))}
            </div>
        );
    }, [stations, _styleVersion, storage]);

    return null; // This component doesn't render anything directly
}
