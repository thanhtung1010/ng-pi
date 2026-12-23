import { Signal, computed, signal } from '@angular/core';
import { ObjectSignal } from './object.types';
import { cloneObject, omitObjectKeys } from './object.util';

/**
 * Creates a reactive object signal with derived key/value/entry signals and immutable updates.
 */
export function objectSignal<T extends object>(initialValue: T): ObjectSignal<T> {
    const initialSnapshot = cloneObject(initialValue);
    const s = signal<T>(cloneObject(initialSnapshot));

    const value: Signal<T> = s.asReadonly();
    const keys: Signal<(keyof T)[]> = computed(() => Object.keys(s()) as (keyof T)[]);
    const values: Signal<T[keyof T][]> = computed(() => Object.values(s()) as T[keyof T][]);
    const entries: Signal<[keyof T, T[keyof T]][]> = computed(
        () => Object.entries(s()) as [keyof T, T[keyof T]][]
    );
    const size: Signal<number> = computed(() => Object.keys(s()).length);

    return {
        value,
        keys,
        values,
        entries,
        size,

        select<K extends keyof T>(key: K): Signal<T[K]> {
            return computed(() => s()[key]);
        },

        compute<U>(selector: (val: T) => U): Signal<U> {
            return computed(() => selector(s()));
        },

        set(next: T): void {
            s.set(cloneObject(next));
        },

        patch(partial: Partial<T>): void {
            s.update((prev) => ({ ...prev, ...partial }));
        },

        setKey<K extends keyof T>(key: K, val: T[K]): void {
            s.update((prev) => ({ ...prev, [key]: val }));
        },

        updateKey<K extends keyof T>(key: K, updater: (prev: T[K]) => T[K]): void {
            s.update((prev) => ({ ...prev, [key]: updater(prev[key]) }));
        },

        omit<K extends keyof T>(...omittedKeys: K[]): void {
            s.update((prev) => omitObjectKeys(prev, omittedKeys));
        },

        reset(): void {
            s.set(cloneObject(initialSnapshot));
        },

        clone(): T {
            return cloneObject(s());
        },
    };
}
