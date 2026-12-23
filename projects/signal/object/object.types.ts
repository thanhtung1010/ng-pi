import { Signal } from '@angular/core';

/**
 * Reactive signal-backed object wrapper with derived selectors and immutable mutations.
 */
export interface ObjectSignal<T extends object> {
    readonly value: Signal<T>;
    readonly keys: Signal<(keyof T)[]>;
    readonly values: Signal<T[keyof T][]>;
    readonly entries: Signal<[keyof T, T[keyof T]][]>;

    select<K extends keyof T>(key: K): Signal<T[K]>;
    compute<U>(selector: (value: T) => U): Signal<U>;

    set(next: T): void;
    patch(partial: Partial<T>): void;
    setKey<K extends keyof T>(key: K, val: T[K]): void;
    updateKey<K extends keyof T>(key: K, updater: (prev: T[K]) => T[K]): void;
    omit<K extends keyof T>(...keys: K[]): void;
    reset(): void;
    clone(): T;
}
