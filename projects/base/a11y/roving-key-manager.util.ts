import { Signal } from '@angular/core';

export function readMaybeSignal<V>(value: V | Signal<V> | undefined, fallback: V): V {
    if (value === undefined) return fallback;
    return typeof value === 'function' ? (value as Signal<V>)() : value;
}
