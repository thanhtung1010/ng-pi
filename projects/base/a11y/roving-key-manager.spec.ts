import { signal } from '@angular/core';
import { createRovingKeyManager } from './roving-key-manager';

interface ITestItem {
    readonly id: string;
    readonly label: string;
    readonly disabled?: boolean;
}

describe('createRovingKeyManager', () => {
    it('should navigate with arrows, Home, End, and skip disabled items', () => {
        const items = signal<readonly ITestItem[]>([
            { id: '1', label: 'Alpha' },
            { id: '2', label: 'Beta', disabled: true },
            { id: '3', label: 'Charlie' },
            { id: '4', label: 'Delta' },
        ]);

        const mgr = createRovingKeyManager({
            items,
            orientation: 'vertical',
            isDisabled: (item) => Boolean(item.disabled),
            getLabel: (item) => item.label,
        });

        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' })).index).toBe(0);
        // Skips disabled Beta (index 1) -> Charlie (index 2)
        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' })).index).toBe(2);
        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'End' })).index).toBe(3);
        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'Home' })).index).toBe(0);
        mgr.destroy();
    });

    it('should match buffered alphanumeric typeahead', () => {
        const items = signal<readonly ITestItem[]>([
            { id: '1', label: 'Apple' },
            { id: '2', label: 'Apricot' },
            { id: '3', label: 'Banana' },
        ]);

        const mgr = createRovingKeyManager({
            items,
            getLabel: (item) => item.label,
            typeaheadDebounceMs: 300,
        });

        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'a' })).index).toBe(0);
        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'p' })).index).toBe(0);
        expect(mgr.onKeyDown(new KeyboardEvent('keydown', { key: 'r' })).index).toBe(1);
        mgr.destroy();
    });
});
