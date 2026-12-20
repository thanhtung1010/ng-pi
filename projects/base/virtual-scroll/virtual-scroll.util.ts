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
    const safeItemSize = computed(() => {
        const size = options.itemSize();
        return Number.isFinite(size) && size > 0 ? size : 1;
    });
    const totalHeight = computed(() => totalCount() * safeItemSize());

    const range = computed<IPiVirtualScrollRange>(
        () => {
            const count = totalCount();
            if (count === 0) {
                return { start: 0, end: 0 };
            }
            const size = safeItemSize();
            const rawVh = options.viewportHeight();
            const vh = Number.isFinite(rawVh) ? Math.max(size, rawVh) : size;
            const rawOverscan = options.overscan();
            const overscan = Number.isFinite(rawOverscan)
                ? Math.max(0, Math.floor(rawOverscan))
                : 0;
            const rawScroll = readScrollTop();
            const maxScrollTop = Math.max(0, count * size - vh);
            const scrollTop = Number.isFinite(rawScroll)
                ? Math.max(0, Math.min(rawScroll, maxScrollTop))
                : 0;

            const rawStart = Math.floor(scrollTop / size);
            const rawEnd = Math.ceil((scrollTop + vh) / size);
            const start = Math.min(count, Math.max(0, rawStart - overscan));
            const end = Math.min(count, Math.max(start, rawEnd + overscan));
            return { start, end };
        },
        { equal: (a, b) => a.start === b.start && a.end === b.end }
    );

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
