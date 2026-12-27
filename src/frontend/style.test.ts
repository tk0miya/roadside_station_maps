import { describe, expect, it } from 'vitest';
import { MemoryStorage } from './storage';
import { changeStyle, entries, getStyle, resetStyle, setStyle } from './style';

describe('getStyle', () => {
    it('should return 0 when no style is stored', () => {
        const storage = new MemoryStorage();

        expect(getStyle(storage, '001')).toBe(0);
    });

    it('should return stored style id', () => {
        const storage = new MemoryStorage();
        storage.setItem('002', '2');

        expect(getStyle(storage, '002')).toBe(2);
    });
});

describe('changeStyle', () => {
    it('should increment style from 0 to 1', () => {
        const storage = new MemoryStorage();
        storage.setItem('001', '0');

        expect(changeStyle(storage, '001')).toBe(1);
        expect(storage.getItem('001')).toBe('1');
    });

    it('should increment style from 3 to 4', () => {
        const storage = new MemoryStorage();
        storage.setItem('002', '3');

        expect(changeStyle(storage, '002')).toBe(4);
        expect(storage.getItem('002')).toBe('4');
    });

    it('should reset style when at maximum (4)', () => {
        const storage = new MemoryStorage();
        storage.setItem('003', '4');

        expect(changeStyle(storage, '003')).toBe(0);
        expect(storage.getItem('003')).toBeNull();
    });

    it('should handle no stored style (default to 0 then increment to 1)', () => {
        const storage = new MemoryStorage();

        expect(changeStyle(storage, '004')).toBe(1);
        expect(storage.getItem('004')).toBe('1');
    });
});

describe('setStyle', () => {
    it('should store the given style', () => {
        const storage = new MemoryStorage();

        expect(setStyle(storage, '001', 3)).toBe(3);
        expect(storage.getItem('001')).toBe('3');
    });

    it('should remove stored style when set to 0', () => {
        const storage = new MemoryStorage();
        storage.setItem('001', '3');

        expect(setStyle(storage, '001', 0)).toBe(0);
        expect(storage.getItem('001')).toBeNull();
    });
});

describe('resetStyle', () => {
    it('should remove stored style and return 0', () => {
        const storage = new MemoryStorage();
        storage.setItem('001', '3');

        expect(resetStyle(storage, '001')).toBe(0);
        expect(storage.getItem('001')).toBeNull();
    });
});

describe('entries', () => {
    it('should return an empty array when no styles are stored', () => {
        const storage = new MemoryStorage();

        expect(entries(storage)).toEqual([]);
    });

    it('should return [stationId, styleId] pairs for stored styles', () => {
        const storage = new MemoryStorage();
        storage.setItem('001', '1');
        storage.setItem('002', '4');

        expect(entries(storage).sort((a, b) => a[0].localeCompare(b[0]))).toEqual([
            ['001', 1],
            ['002', 4],
        ]);
    });
});
