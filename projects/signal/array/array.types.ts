import { Signal } from '@angular/core';

/**
 * Options for `ArraySignal.at()`.
 */
export interface PiArrayAtOptions {
    /**
     * When `true`, returns a deep/structured clone of the selected item so local edits
     * never mutate the underlying `arraySignal` state. Defaults to `false` (returns exact reference
     * to preserve Angular `Object.is` memoization).
     */
    readonly clone?: boolean;
}

/**
 * Reactive signal-backed array wrapper with immutable mutations and derived queries.
 */
export interface ArraySignal<T> {
    /** Readonly signal containing the current array items. */
    readonly items: Signal<T[]>;
    /** Computed signal tracking the current number of items in the array. */
    readonly length: Signal<number>;
    /** Computed signal that is `true` when the array has no items. */
    readonly isEmpty: Signal<boolean>;

    /** Replaces the entire array with a shallow copy of `items`. */
    set(items: T[]): void;
    /** Appends one or more items to the end of the array immutably. */
    push(...items: T[]): void;
    /** Prepends one or more items to the beginning of the array immutably. */
    unshift(...items: T[]): void;
    /** Removes and returns the last item, or `undefined` if the array is empty. */
    pop(): T | undefined;
    /** Removes and returns the first item, or `undefined` if the array is empty. */
    shift(): T | undefined;
    /** Removes all items matching the given `predicate`. */
    remove(predicate: (item: T, index: number) => boolean): void;
    /** Replaces the item at `index` with `newItem` when `index` is within bounds. */
    updateAt(index: number, newItem: T): void;
    /** Sorts a shallow copy of the array using an optional `compareFn`. */
    sort(compareFn?: (a: T, b: T) => number): void;
    /** Removes all items from the array. */
    clear(): void;
    /** Returns a shallow copy of the current array. */
    clone(): T[];

    /** Returns a computed signal of items matching `predicate`. */
    filter(predicate: (item: T, index: number) => boolean): Signal<T[]>;
    /** Returns a computed signal of the first item matching `predicate`, or `undefined`. */
    find(predicate: (item: T, index: number) => boolean): Signal<T | undefined>;
    /** Returns a computed signal indicating whether any item matches `predicate`. */
    some(predicate: (item: T, index: number) => boolean): Signal<boolean>;
    /** Returns a computed signal of items transformed by `mapper`. */
    map<U>(mapper: (item: T, index: number) => U): Signal<U[]>;
    /** Returns a computed signal containing a slice of the array from `start` to `end`. */
    slice(start?: number, end?: number): Signal<T[]>;
    /**
     * Returns a computed signal for the item at `index` (supporting negative indices and
     * reactive `Signal<number>` inputs), or `undefined` if out of bounds.
     * By default (`clone: false`), returns the exact item reference to preserve `Object.is`
     * memoization; pass `{ clone: true }` for a deep/structured clone safe for local mutations.
     */
    at(index: number | Signal<number>, options?: PiArrayAtOptions): Signal<T | undefined>;
}
