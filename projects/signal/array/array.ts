import { Signal, computed, isSignal, signal } from '@angular/core';
import { ArraySignal, PiArrayAtOptions } from './array.types';
import { cloneArrayItem, resolveArrayIndex } from './array.util';

/**
 * Creates a reactive array signal with immutable mutations and computed query helpers.
 */
export function arraySignal<T>(initialValue: T[] = []): ArraySignal<T> {
    const s = signal<T[]>([...initialValue]);

    const items: Signal<T[]> = s.asReadonly();
    const length: Signal<number> = computed(() => s().length);
    const isEmpty: Signal<boolean> = computed(() => s().length === 0);

    return {
        items,
        length,
        isEmpty,

        set(next: T[]): void {
            s.set([...next]);
        },

        push(...newItems: T[]): void {
            if (newItems.length === 0) return;
            s.update((prev) => [...prev, ...newItems]);
        },

        unshift(...newItems: T[]): void {
            if (newItems.length === 0) return;
            s.update((prev) => [...newItems, ...prev]);
        },

        pop(): T | undefined {
            const current = s();
            if (current.length === 0) return undefined;
            const popped = current[current.length - 1];
            s.set(current.slice(0, -1));
            return popped;
        },

        shift(): T | undefined {
            const current = s();
            if (current.length === 0) return undefined;
            const shifted = current[0];
            s.set(current.slice(1));
            return shifted;
        },

        remove(predicate: (item: T, index: number) => boolean): void {
            s.update((prev) => prev.filter((item, index) => !predicate(item, index)));
        },

        updateAt(index: number, newItem: T): void {
            s.update((prev) => {
                if (index < 0 || index >= prev.length) return prev;
                const next = [...prev];
                next[index] = newItem;
                return next;
            });
        },

        sort(compareFn?: (a: T, b: T) => number): void {
            s.update((prev) => [...prev].sort(compareFn));
        },

        clear(): void {
            s.set([]);
        },

        clone(): T[] {
            return [...s()];
        },

        filter(predicate: (item: T, index: number) => boolean): Signal<T[]> {
            return computed(() => s().filter((item, index) => predicate(item, index)));
        },

        find(predicate: (item: T, index: number) => boolean): Signal<T | undefined> {
            return computed(() => s().find((item, index) => predicate(item, index)));
        },

        some(predicate: (item: T, index: number) => boolean): Signal<boolean> {
            return computed(() => s().some((item, index) => predicate(item, index)));
        },

        map<U>(mapper: (item: T, index: number) => U): Signal<U[]> {
            return computed(() => s().map((item, index) => mapper(item, index)));
        },

        slice(start?: number, end?: number): Signal<T[]> {
            return computed(() => s().slice(start, end));
        },

        at(index: number | Signal<number>, options?: PiArrayAtOptions): Signal<T | undefined> {
            const shouldClone = options?.clone === true;
            return computed(() => {
                const current = s();
                const rawIndex = isSignal(index) ? index() : index;
                const resolved = resolveArrayIndex(current.length, rawIndex);
                if (resolved < 0) return undefined;
                const item = current[resolved];
                return shouldClone ? cloneArrayItem(item) : item;
            });
        },
    };
}
