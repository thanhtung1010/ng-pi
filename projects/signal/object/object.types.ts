import { Signal } from '@angular/core';

/**
 * Reactive signal-backed object wrapper with derived selectors and immutable mutations.
 */
export interface ObjectSignal<T extends object> {
    /** Readonly signal containing the current object value. */
    readonly value: Signal<T>;
    /** Computed signal of `Object.keys()` for the current object. */
    readonly keys: Signal<(keyof T)[]>;
    /** Computed signal of `Object.values()` for the current object. */
    readonly values: Signal<T[keyof T][]>;
    /** Computed signal of `Object.entries()` for the current object. */
    readonly entries: Signal<[keyof T, T[keyof T]][]>;
    /** Computed signal tracking the number of own enumerable keys on the object. */
    readonly size: Signal<number>;

    /** Returns a computed signal tracking the value of `key`. */
    select<K extends keyof T>(key: K): Signal<T[K]>;
    /** Returns a computed signal derived from the object via `selector`. */
    compute<U>(selector: (value: T) => U): Signal<U>;

    /** Replaces the entire object with a cloned copy of `next`. */
    set(next: T): void;
    /** Shallow-merges `partial` properties into the object immutably. */
    patch(partial: Partial<T>): void;
    /** Sets a single property `key` to `val` immutably. */
    setKey<K extends keyof T>(key: K, val: T[K]): void;
    /** Updates a single property `key` using its previous value via `updater`. */
    updateKey<K extends keyof T>(key: K, updater: (prev: T[K]) => T[K]): void;
    /** Removes one or more `keys` from the object immutably. */
    omit<K extends keyof T>(...keys: K[]): void;
    /** Resets the object back to a cloned copy of its initial value. */
    reset(): void;
    /** Returns a cloned snapshot of the current object. */
    clone(): T;
}
