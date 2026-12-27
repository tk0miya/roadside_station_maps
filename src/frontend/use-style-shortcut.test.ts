/**
 * @vitest-environment jsdom
 */

import { fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createMockFeature, createMockMap } from '#test-utils/test-utils';
import type { Feature } from './google-maps-types';
import { MARKER_ICONS } from './marker-icons';
import { MemoryStorage } from './storage';
import { getStyle } from './style';
import { useStyleShortcut } from './use-style-shortcut';

describe('useStyleShortcut', () => {
    const station = createMockFeature('001');

    const renderShortcut = (openStation: Feature | null = station) => {
        const map = createMockMap();
        const storage = new MemoryStorage([['001', '2']]);
        const onStyleChange = vi.fn();
        const hook = renderHook((props) => useStyleShortcut({ map, storage, onStyleChange, ...props }), {
            initialProps: { openStation },
        });
        return { map, storage, onStyleChange, ...hook };
    };

    it.each([
        ['1', 0],
        ['2', 1],
        ['3', 2],
        ['4', 3],
        ['5', 4],
    ])('paints the open station with key %s as style %i', (key, styleId) => {
        const { map, storage, onStyleChange } = renderShortcut();

        fireEvent.keyDown(window, { key });

        expect(getStyle(storage, '001')).toBe(styleId);
        expect(map.data.overrideStyle).toHaveBeenCalledWith(station, { icon: MARKER_ICONS[styleId] });
        expect(onStyleChange).toHaveBeenCalledTimes(1);
    });

    it.each(['0', '6', 'a', ' ', 'Enter'])('ignores key "%s"', (key) => {
        const { storage, onStyleChange } = renderShortcut();

        fireEvent.keyDown(window, { key });

        expect(getStyle(storage, '001')).toBe(2);
        expect(onStyleChange).not.toHaveBeenCalled();
    });

    it.each(['metaKey', 'ctrlKey', 'altKey'])('leaves a number pressed with %s to the browser', (modifier) => {
        const { storage, onStyleChange } = renderShortcut();

        fireEvent.keyDown(window, { key: '1', [modifier]: true });

        expect(getStyle(storage, '001')).toBe(2);
        expect(onStyleChange).not.toHaveBeenCalled();
    });

    it('does nothing while no station is open', () => {
        const { map, onStyleChange } = renderShortcut(null);

        fireEvent.keyDown(window, { key: '1' });

        expect(map.data.overrideStyle).not.toHaveBeenCalled();
        expect(onStyleChange).not.toHaveBeenCalled();
    });

    it('follows the open station', () => {
        const { storage, rerender } = renderShortcut();

        rerender({ openStation: createMockFeature('002') });
        fireEvent.keyDown(window, { key: '5' });

        expect(getStyle(storage, '001')).toBe(2);
        expect(getStyle(storage, '002')).toBe(4);
    });
});
