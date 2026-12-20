import { Signal, computed, signal } from '@angular/core';
import {
    IPiRovingKeyManager,
    IPiRovingKeyManagerOptions,
    IPiRovingKeyResult,
    PI_ROVING_ORIENTATION,
} from './roving-key-manager.types';

const DEFAULT_TYPEAHEAD_DEBOUNCE_MS = 500;

function readMaybeSignal<V>(value: V | Signal<V> | undefined, fallback: V): V {
    if (value === undefined) return fallback;
    return typeof value === 'function' ? (value as Signal<V>)() : value;
}

/**
 * Signal-driven roving focus / active-descendant keyboard manager with disabled-item
 * skipping, Home/End jumps, orientation awareness, and buffered alphanumeric typeahead.
 */
export function createRovingKeyManager<T>(
    options: IPiRovingKeyManagerOptions<T>
): IPiRovingKeyManager<T> {
    const activeIndex = signal(-1);
    const typeaheadBuffer = signal('');

    const wrap = options.wrap ?? true;
    const enableTypeahead = options.typeahead ?? true;
    const debounceMs = options.typeaheadDebounceMs ?? DEFAULT_TYPEAHEAD_DEBOUNCE_MS;
    const isDisabled = options.isDisabled ?? (() => false);
    const getLabel = options.getLabel ?? ((item: T) => String(item ?? ''));

    let typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

    const activeItem = computed<T | null>(() => {
        const idx = activeIndex();
        const list = options.items();
        return idx >= 0 && idx < list.length ? list[idx] : null;
    });

    const clearTypeaheadTimer = (): void => {
        if (typeaheadTimer !== null) {
            clearTimeout(typeaheadTimer);
            typeaheadTimer = null;
        }
    };

    const commitIndex = (nextIndex: number): number => {
        const list = options.items();
        const clamped = nextIndex >= 0 && nextIndex < list.length ? nextIndex : -1;
        activeIndex.set(clamped);
        options.onActiveIndexChange?.(clamped, clamped >= 0 ? list[clamped] : null);
        return clamped;
    };

    const findNextEnabled = (startIndex: number, delta: 1 | -1): number => {
        const list = options.items();
        const len = list.length;
        if (len === 0) return -1;

        let idx: number;
        if (startIndex < 0 || startIndex >= len) {
            idx = delta === 1 ? 0 : len - 1;
        } else {
            idx = startIndex + delta;
            if (wrap) {
                idx = (idx + len) % len;
            } else if (idx < 0 || idx >= len) {
                return startIndex;
            }
        }

        for (let step = 0; step < len; step++) {
            if (!isDisabled(list[idx], idx)) {
                return idx;
            }
            const next = idx + delta;
            if (wrap) {
                idx = (next + len) % len;
            } else if (next < 0 || next >= len) {
                return startIndex >= 0 && startIndex < len && !isDisabled(list[startIndex], startIndex)
                    ? startIndex
                    : -1;
            } else {
                idx = next;
            }
        }

        return -1;
    };

    const moveNext = (): number => commitIndex(findNextEnabled(activeIndex(), 1));
    const movePrev = (): number => commitIndex(findNextEnabled(activeIndex(), -1));

    const moveFirst = (): number => {
        const list = options.items();
        for (let i = 0; i < list.length; i++) {
            if (!isDisabled(list[i], i)) {
                return commitIndex(i);
            }
        }
        return commitIndex(-1);
    };

    const moveLast = (): number => {
        const list = options.items();
        for (let i = list.length - 1; i >= 0; i--) {
            if (!isDisabled(list[i], i)) {
                return commitIndex(i);
            }
        }
        return commitIndex(-1);
    };

    const setActiveIndex = (index: number): number => {
        const list = options.items();
        if (index < 0 || index >= list.length || isDisabled(list[index], index)) {
            return commitIndex(-1);
        }
        return commitIndex(index);
    };

    const setActiveByPredicate = (predicate: (item: T, index: number) => boolean): number => {
        const list = options.items();
        for (let i = 0; i < list.length; i++) {
            if (!isDisabled(list[i], i) && predicate(list[i], i)) {
                return commitIndex(i);
            }
        }
        return commitIndex(-1);
    };

    const matchTypeahead = (char: string): number => {
        const list = options.items();
        const len = list.length;
        if (len === 0) return -1;

        const lowerChar = char.toLowerCase();
        const prevBuffer = typeaheadBuffer();
        const nextBuffer = prevBuffer + lowerChar;

        clearTypeaheadTimer();
        typeaheadBuffer.set(nextBuffer);
        typeaheadTimer = setTimeout(() => {
            typeaheadBuffer.set('');
            typeaheadTimer = null;
        }, debounceMs);

        const allSameChar =
            nextBuffer.length > 1 && nextBuffer.split('').every((c) => c === lowerChar);
        const searchQuery = allSameChar ? lowerChar : nextBuffer;
        const startOffset =
            allSameChar || nextBuffer.length === 1
                ? (Math.max(-1, activeIndex()) + 1) % len
                : Math.max(0, activeIndex());

        for (let step = 0; step < len; step++) {
            const idx = (startOffset + step) % len;
            const item = list[idx];
            if (isDisabled(item, idx)) continue;
            const label = getLabel(item, idx).trim().toLowerCase();
            if (label.startsWith(searchQuery)) {
                return commitIndex(idx);
            }
        }

        // Fallback: try single character match if multi-char buffer had no match
        if (searchQuery.length > 1) {
            typeaheadBuffer.set(lowerChar);
            const fallbackStart = (Math.max(-1, activeIndex()) + 1) % len;
            for (let step = 0; step < len; step++) {
                const idx = (fallbackStart + step) % len;
                const item = list[idx];
                if (isDisabled(item, idx)) continue;
                const label = getLabel(item, idx).trim().toLowerCase();
                if (label.startsWith(lowerChar)) {
                    return commitIndex(idx);
                }
            }
        }

        return -1;
    };

    const onKeyDown = (event: KeyboardEvent): IPiRovingKeyResult<T> => {
        const orientation: PI_ROVING_ORIENTATION = readMaybeSignal(
            options.orientation,
            'vertical'
        );
        const isRtl = readMaybeSignal(options.rtl, false);
        const allowVertical = orientation === 'vertical' || orientation === 'both';
        const allowHorizontal = orientation === 'horizontal' || orientation === 'both';

        const list = options.items();
        const key = event.key;

        if (key === 'Home') {
            event.preventDefault();
            const idx = moveFirst();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'home' };
        }

        if (key === 'End') {
            event.preventDefault();
            const idx = moveLast();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'end' };
        }

        if (allowVertical && key === 'ArrowDown') {
            event.preventDefault();
            const idx = moveNext();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'arrow' };
        }

        if (allowVertical && key === 'ArrowUp') {
            event.preventDefault();
            const idx = movePrev();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'arrow' };
        }

        if (allowHorizontal && key === 'ArrowRight') {
            event.preventDefault();
            const idx = isRtl ? movePrev() : moveNext();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'arrow' };
        }

        if (allowHorizontal && key === 'ArrowLeft') {
            event.preventDefault();
            const idx = isRtl ? moveNext() : movePrev();
            return { handled: true, index: idx, item: idx >= 0 ? list[idx] : null, source: 'arrow' };
        }

        if (
            enableTypeahead &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey &&
            key.length === 1 &&
            /[a-zA-Z0-9]/.test(key)
        ) {
            const idx = matchTypeahead(key);
            if (idx >= 0) {
                event.preventDefault();
                return {
                    handled: true,
                    index: idx,
                    item: list[idx] ?? null,
                    source: 'typeahead',
                };
            }
        }

        return {
            handled: false,
            index: activeIndex(),
            item: activeItem(),
            source: 'none',
        };
    };

    const reset = (): void => {
        clearTypeaheadTimer();
        typeaheadBuffer.set('');
        activeIndex.set(-1);
    };

    const destroy = (): void => {
        clearTypeaheadTimer();
        typeaheadBuffer.set('');
    };

    return {
        activeIndex,
        activeItem,
        typeaheadBuffer,
        onKeyDown,
        setActiveIndex,
        setActiveByPredicate,
        moveNext,
        movePrev,
        moveFirst,
        moveLast,
        reset,
        destroy,
    };
}
