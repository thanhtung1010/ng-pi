import { Signal } from '@angular/core';

/**
 * Reactive signal-backed array wrapper with immutable mutations and derived queries.
 */
export interface ArraySignal<T> {
    readonly items: Signal<T[]>;
    readonly length: Signal<number>;
    readonly isEmpty: Signal<boolean>;

    set(items: T[]): void;
    push(...items: T[]): void;
    unshift(...items: T[]): void;
    pop(): T | undefined;
    shift(): T | undefined;
    remove(predicate: (item: T, index: number) => boolean): void;
    updateAt(index: number, newItem: T): void;
    sort(compareFn?: (a: T, b: T) => number): void;
    clear(): void;
    clone(): T[];

    filter(predicate: (item: T, index: number) => boolean): Signal<T[]>;
    find(predicate: (item: T, index: number) => boolean): Signal<T | undefined>;
    some(predicate: (item: T, index: number) => boolean): Signal<boolean>;
    map<U>(mapper: (item: T, index: number) => U): Signal<U[]>;
    slice(start?: number, end?: number): Signal<T[]>;
}
