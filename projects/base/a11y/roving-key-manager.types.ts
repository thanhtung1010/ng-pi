import { Signal, WritableSignal } from '@angular/core';

export type PI_ROVING_ORIENTATION = 'vertical' | 'horizontal' | 'both';

export interface IPiRovingKeyManagerOptions<T> {
    readonly items: Signal<readonly T[]>;
    readonly orientation?: PI_ROVING_ORIENTATION | Signal<PI_ROVING_ORIENTATION>;
    readonly wrap?: boolean;
    readonly rtl?: boolean | Signal<boolean>;
    readonly typeahead?: boolean;
    readonly typeaheadDebounceMs?: number;
    readonly isDisabled?: (item: T, index: number) => boolean;
    readonly getLabel?: (item: T, index: number) => string;
    readonly onActiveIndexChange?: (index: number, item: T | null) => void;
}

export interface IPiRovingKeyResult<T> {
    readonly handled: boolean;
    readonly index: number;
    readonly item: T | null;
    readonly source: 'arrow' | 'home' | 'end' | 'typeahead' | 'none';
}

export interface IPiRovingKeyManager<T> {
    readonly activeIndex: WritableSignal<number>;
    readonly activeItem: Signal<T | null>;
    readonly typeaheadBuffer: Signal<string>;
    readonly onKeyDown: (event: KeyboardEvent) => IPiRovingKeyResult<T>;
    readonly setActiveIndex: (index: number) => number;
    readonly setActiveByPredicate: (predicate: (item: T, index: number) => boolean) => number;
    readonly moveNext: () => number;
    readonly movePrev: () => number;
    readonly moveFirst: () => number;
    readonly moveLast: () => number;
    readonly reset: () => void;
    readonly destroy: () => void;
}
