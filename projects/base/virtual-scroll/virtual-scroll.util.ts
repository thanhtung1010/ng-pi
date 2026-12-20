import { Signal, computed, signal } from '@angular/core';
import { IPiVirtualScrollItem, IPiVirtualScrollRange } from './virtual-scroll.types';

export interface IPiVirtualWindowOptions<T> {
    readonly items: Signal<readonly T[]>;
    readonly itemSize: Signal<number>;
    readonly overscan: Signal<number>;
    readonly viewportHeight: Signal<number>;
    readonly scrollTop?: Signal<number>;
}

export interface IPiVirtualWindowState<T> {
    readonly scrollTop: ReturnType<typeof signal<number>>;
    readonly totalCount: Signal<number>;
    readonly totalHeight: Signal<number>;
    readonly range: Signal<IPiVirtualScrollRange>;
    readonly visibleItems: Signal<readonly IPiVirtualScrollItem<T>[]>;
    readonly offsetTop: Signal<number>;
    readonly offsetBottom: Signal<number>;
}

/**
 * Pure signal-based virtual window calculator.
 * Shared by PiVirtualScrollComponent, PiTable, PiSelect, PiAutocomplete, and PiTree.
 */
export function createVirtualScrollWindow<T>(
    options: IPiVirtualWindowOptions<T>
): IPiVirtualWindowState<T> {
    const internalScrollTop = signal(0);
    const readScrollTop = options.scrollTop ?? internalScrollTop;

    const totalCount = computed(() => options.items().length);
    const safeItemSize = computed(() => Math.max(1, options.itemSize()));
    const totalHeight = computed(() => totalCount() * safeItemSize());

    const range = computed<IPiVirtualScrollRange>(() => {
        const count = totalCount();
        if (count === 0) {
            return { start: 0, end: 0 };
        }
        const size = safeItemSize();
        const vh = Math.max(size, options.viewportHeight());
        const overscan = Math.max(0, options.overscan());
        const scrollTop = Math.max(0, readScrollTop());

        const rawStart = Math.floor(scrollTop / size);
        const visibleCount = Math.ceil(vh / size);
        const start = Math.max(0, rawStart - overscan);
        const end = Math.min(count, rawStart + visibleCount + overscan);
        return { start, end };
    });

    const visibleItems = computed<readonly IPiVirtualScrollItem<T>[]>(() => {
        const list = options.items();
        const { start, end } = range();
        const size = safeItemSize();
        const result: IPiVirtualScrollItem<T>[] = [];
        for (let i = start; i < end; i++) {
            result.push({
                item: list[i],
                index: i,
                offsetTop: i * size,
            });
        }
        return result;
    });

    const offsetTop = computed(() => range().start * safeItemSize());
    const offsetBottom = computed(() => {
        const remaining = Math.max(0, totalCount() - range().end);
        return remaining * safeItemSize();
    });

    return {
        scrollTop: internalScrollTop,
        totalCount,
        totalHeight,
        range,
        visibleItems,
        offsetTop,
        offsetBottom,
    };
}
