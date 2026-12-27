import type { Storage } from './storage';

export const STYLE_COUNT = 5;
const MAX_STYLE_ID = STYLE_COUNT - 1;

export function getStyle(storage: Storage, stationId: string): number {
    const styleId = storage.getItem(stationId);
    if (styleId) {
        return Number.parseInt(styleId, 10);
    }
    return 0;
}

export function changeStyle(storage: Storage, stationId: string): number {
    const current = getStyle(storage, stationId);
    if (current >= MAX_STYLE_ID) {
        return resetStyle(storage, stationId);
    }
    return setStyle(storage, stationId, current + 1);
}

// Style 0 is the absence of a record, so setting it removes the stored one.
export function setStyle(storage: Storage, stationId: string, styleId: number): number {
    if (styleId === 0) {
        return resetStyle(storage, stationId);
    }
    storage.setItem(stationId, styleId.toString());
    return styleId;
}

export function resetStyle(storage: Storage, stationId: string): number {
    storage.removeItem(stationId);
    return 0;
}

export function entries(storage: Storage): Array<[string, number]> {
    return storage.listItems().map((stationId) => [stationId, getStyle(storage, stationId)]);
}
