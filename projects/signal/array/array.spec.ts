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
});
