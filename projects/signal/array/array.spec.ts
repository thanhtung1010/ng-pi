import { computed, signal } from '@angular/core';
import { arraySignal } from './array';

interface TodoItem {
    readonly id: number;
    readonly title: string;
    readonly done: boolean;
}

describe('arraySignal', () => {
    it('initializes with empty array by default and reactive length/isEmpty', () => {
        const list = arraySignal<number>();

        expect(list.items()).toEqual([]);
        expect(list.length()).toBe(0);
        expect(list.isEmpty()).toBe(true);
    });

    it('initializes with a shallow copy of initialValue', () => {
        const source = [1, 2, 3];
        const list = arraySignal(source);
        source.push(4);

        expect(list.items()).toEqual([1, 2, 3]);
        expect(list.length()).toBe(3);
        expect(list.isEmpty()).toBe(false);
    });

    it('supports set, push, unshift, pop, shift, and clear', () => {
        const list = arraySignal<string>(['b']);

        list.push('c', 'd');
        expect(list.items()).toEqual(['b', 'c', 'd']);

        list.unshift('a');
        expect(list.items()).toEqual(['a', 'b', 'c', 'd']);
        expect(list.length()).toBe(4);

        expect(list.pop()).toBe('d');
        expect(list.items()).toEqual(['a', 'b', 'c']);

        expect(list.shift()).toBe('a');
        expect(list.items()).toEqual(['b', 'c']);

        list.set(['x', 'y']);
        expect(list.items()).toEqual(['x', 'y']);

        list.clear();
        expect(list.items()).toEqual([]);
        expect(list.length()).toBe(0);
        expect(list.isEmpty()).toBe(true);
        expect(list.pop()).toBeUndefined();
        expect(list.shift()).toBeUndefined();
    });

    it('supports remove, updateAt, sort, and clone', () => {
        const list = arraySignal<number>([3, 1, 2, 4]);

        list.sort((a, b) => a - b);
        expect(list.items()).toEqual([1, 2, 3, 4]);

        list.updateAt(1, 20);
        expect(list.items()).toEqual([1, 20, 3, 4]);

        // Out-of-bounds updateAt is a no-op
        const before = list.items();
        list.updateAt(-1, 99);
        list.updateAt(10, 99);
        expect(list.items()).toBe(before);

        list.remove((n) => n > 10);
        expect(list.items()).toEqual([1, 3, 4]);

        const cloned = list.clone();
        cloned.push(5);
        expect(cloned).toEqual([1, 3, 4, 5]);
        expect(list.items()).toEqual([1, 3, 4]);
    });

    it('provides reactive filter, find, some, map, and slice queries', () => {
        const todos = arraySignal<TodoItem>([
            { id: 1, title: 'Design', done: true },
            { id: 2, title: 'Build', done: false },
        ]);

        const completed = todos.filter((t) => t.done);
        const buildTask = todos.find((t) => t.title === 'Build');
        const hasPending = todos.some((t) => !t.done);
        const titles = todos.map((t) => t.title);
        const firstOne = todos.slice(0, 1);

        expect(completed()).toHaveLength(1);
        expect(buildTask()?.id).toBe(2);
        expect(hasPending()).toBe(true);
        expect(titles()).toEqual(['Design', 'Build']);
        expect(firstOne()).toEqual([{ id: 1, title: 'Design', done: true }]);

        todos.updateAt(1, { id: 2, title: 'Build', done: true });
        expect(completed()).toHaveLength(2);
        expect(hasPending()).toBe(false);

        todos.push({ id: 3, title: 'Test', done: false });
        expect(titles()).toEqual(['Design', 'Build', 'Test']);
        expect(hasPending()).toBe(true);
    });

    describe('at()', () => {
        it('selects items by positive, negative, and truncated fractional indices', () => {
            const list = arraySignal<string>(['alpha', 'beta', 'gamma', 'delta']);

            expect(list.at(0)()).toBe('alpha');
            expect(list.at(2)()).toBe('gamma');
            expect(list.at(-1)()).toBe('delta');
            expect(list.at(-2)()).toBe('gamma');
            expect(list.at(-4)()).toBe('alpha');

            // Fractional indices use Math.trunc
            expect(list.at(1.9)()).toBe('beta');
            expect(list.at(-1.8)()).toBe('delta');
            expect(list.at(-0.7)()).toBe('alpha');
        });

        it('returns undefined for out-of-bounds, non-finite, empty, or undefined items', () => {
            const empty = arraySignal<number>([]);
            expect(empty.at(0)()).toBeUndefined();
            expect(empty.at(-1)()).toBeUndefined();

            const list = arraySignal<string | undefined>(['first', undefined, 'third']);
            expect(list.at(1)()).toBeUndefined();
            expect(list.at(3)()).toBeUndefined();
            expect(list.at(-4)()).toBeUndefined();
            expect(list.at(Number.NaN)()).toBeUndefined();
            expect(list.at(Number.POSITIVE_INFINITY)()).toBeUndefined();
            expect(list.at(Number.NEGATIVE_INFINITY)()).toBeUndefined();
        });

        it('reacts to both Signal<number> index changes and array mutations', () => {
            const list = arraySignal<TodoItem>([
                { id: 1, title: 'First', done: false },
                { id: 2, title: 'Second', done: true },
            ]);
            const selectedIndex = signal(0);
            const selected = list.at(selectedIndex);

            expect(selected()).toEqual({ id: 1, title: 'First', done: false });

            selectedIndex.set(-1);
            expect(selected()).toEqual({ id: 2, title: 'Second', done: true });

            list.push({ id: 3, title: 'Third', done: false });
            expect(selected()).toEqual({ id: 3, title: 'Third', done: false });

            selectedIndex.set(99);
            expect(selected()).toBeUndefined();

            selectedIndex.set(0);
            list.clear();
            expect(selected()).toBeUndefined();
        });

        it('preserves exact element reference and computed Object.is memoization by default (clone: false)', () => {
            const first: TodoItem = { id: 1, title: 'First', done: false };
            const second: TodoItem = { id: 2, title: 'Second', done: true };
            const list = arraySignal<TodoItem>([first, second]);

            const pickedDefault = list.at(0);
            const pickedFalse = list.at(0, { clone: false });

            expect(Object.is(pickedDefault(), first)).toBe(true);
            expect(Object.is(pickedFalse(), first)).toBe(true);

            let computeRuns = 0;
            const derivedTitle = computed(() => {
                computeRuns++;
                return pickedDefault()?.title ?? '';
            });

            expect(derivedTitle()).toBe('First');
            expect(computeRuns).toBe(1);

            // Mutating an unrelated item should NOT re-run downstream computed because Object.is(first, first) is true
            list.updateAt(1, { id: 2, title: 'Second Updated', done: false });
            list.push({ id: 3, title: 'Third', done: false });
            expect(derivedTitle()).toBe('First');
            expect(computeRuns).toBe(1);

            // Replacing index 0 DOES re-run downstream computed
            list.updateAt(0, { id: 1, title: 'First Updated', done: true });
            expect(derivedTitle()).toBe('First Updated');
            expect(computeRuns).toBe(2);
        });

        it('deep clones objects, arrays, Dates, Maps, and Sets when { clone: true }', () => {
            interface RichItem {
                id: number;
                nested: { label: string };
                tags: string[];
                createdAt: Date;
                meta: Map<string, { score: number }>;
                roles: Set<string>;
            }

            const originalDate = new Date('2026-01-15T00:00:00.000Z');
            const list = arraySignal<RichItem>([
                {
                    id: 1,
                    nested: { label: 'Original' },
                    tags: ['angular', 'signals'],
                    createdAt: originalDate,
                    meta: new Map([['rank', { score: 10 }]]),
                    roles: new Set(['viewer']),
                },
            ]);

            const picked = list.at(0, { clone: true })();
            expect(picked).toBeDefined();
            expect(picked).not.toBe(list.items()[0]);

            picked!.nested.label = 'Mutated';
            picked!.tags.push('hacked');
            picked!.createdAt.setUTCFullYear(1999);
            picked!.meta.get('rank')!.score = 999;
            picked!.meta.set('extra', { score: 1 });
            picked!.roles.add('admin');

            const source = list.items()[0];
            expect(source.nested.label).toBe('Original');
            expect(source.tags).toEqual(['angular', 'signals']);
            expect(source.createdAt.getUTCFullYear()).toBe(2026);
            expect(source.meta.get('rank')?.score).toBe(10);
            expect(source.meta.has('extra')).toBe(false);
            expect(source.roles.has('admin')).toBe(false);
        });

        it('uses safe recursive fallback clone without prototype traversal when structuredClone throws', () => {
            interface NonCloneableItem {
                name: string;
                nested: { count: number };
                tags: string[];
                when: Date;
                map: Map<string, number>;
                set: Set<string>;
                onClick: () => string;
                self?: NonCloneableItem;
            }

            const item: NonCloneableItem = {
                name: 'Fallback',
                nested: { count: 1 },
                tags: ['a'],
                when: new Date('2026-05-01T00:00:00.000Z'),
                map: new Map([['k', 1]]),
                set: new Set(['s1']),
                onClick: () => 'ok',
            };
            Object.defineProperty(item, '__proto__', {
                value: { polluted: true },
                enumerable: true,
                configurable: true,
            });
            item.self = item;

            const list = arraySignal<NonCloneableItem>([item]);
            const cloned = list.at(-1, { clone: true })();

            expect(cloned).toBeDefined();
            expect(cloned).not.toBe(item);
            expect(cloned!.self).toBe(cloned);
            expect(cloned!.onClick()).toBe('ok');
            expect(Object.hasOwn(cloned as object, '__proto__')).toBe(false);
            expect((Object.prototype as Record<string, unknown>)['polluted']).toBeUndefined();

            cloned!.nested.count = 42;
            cloned!.tags.push('b');
            cloned!.when.setUTCFullYear(2000);
            cloned!.map.set('k', 99);
            cloned!.set.add('s2');

            const source = list.items()[0];
            expect(source.nested.count).toBe(1);
            expect(source.tags).toEqual(['a']);
            expect(source.when.getUTCFullYear()).toBe(2026);
            expect(source.map.get('k')).toBe(1);
            expect(source.set.has('s2')).toBe(false);
        });
    });
});
