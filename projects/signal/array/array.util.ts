import { UNSAFE_ARRAY_CLONE_KEYS } from './array.constant';

/**
 * Resolves a raw numeric index (positive, negative, or fractional) against `length`.
 * Returns `-1` when `rawIndex` is non-finite or resolves outside `[0, length)`.
 */
export function resolveArrayIndex(length: number, rawIndex: number): number {
    if (length <= 0 || !Number.isFinite(rawIndex)) {
        return -1;
    }
    const truncated = Math.trunc(rawIndex);
    const normalized = truncated < 0 ? length + truncated : truncated;
    if (normalized < 0 || normalized >= length) {
        return -1;
    }
    return normalized;
}

/**
 * Recursive fallback cloner for values that `structuredClone` cannot clone
 * (or environments without `structuredClone`).
 * Supports plain objects, arrays, Dates, RegExps, Maps, Sets, and circular references
 * without prototype traversal or prototype-pollution keys.
 */
function cloneFallback<T>(value: T, seen: WeakMap<object, unknown>): T {
    if (value === null || typeof value !== 'object') {
        return value;
    }

    const obj = value as object;
    if (seen.has(obj)) {
        return seen.get(obj) as T;
    }

    if (value instanceof Date) {
        return new Date(value.getTime()) as T;
    }

    if (value instanceof RegExp) {
        return new RegExp(value.source, value.flags) as T;
    }

    if (Array.isArray(value)) {
        const clonedArray: unknown[] = [];
        seen.set(obj, clonedArray);
        for (let i = 0; i < value.length; i++) {
            clonedArray[i] = cloneFallback(value[i], seen);
        }
        return clonedArray as T;
    }

    if (value instanceof Map) {
        const clonedMap = new Map<unknown, unknown>();
        seen.set(obj, clonedMap);
        for (const [k, v] of value.entries()) {
            clonedMap.set(cloneFallback(k, seen), cloneFallback(v, seen));
        }
        return clonedMap as T;
    }

    if (value instanceof Set) {
        const clonedSet = new Set<unknown>();
        seen.set(obj, clonedSet);
        for (const item of value.values()) {
            clonedSet.add(cloneFallback(item, seen));
        }
        return clonedSet as T;
    }

    const clonedObj: Record<string, unknown> =
        Object.getPrototypeOf(obj) === null ? Object.create(null) : {};
    seen.set(obj, clonedObj);

    const record = value as Record<string, unknown>;
    for (const key of Object.keys(record)) {
        if (!Object.hasOwn(record, key) || UNSAFE_ARRAY_CLONE_KEYS.has(key)) {
            continue;
        }
        Object.defineProperty(clonedObj, key, {
            value: cloneFallback(record[key], seen),
            enumerable: true,
            writable: true,
            configurable: true,
        });
    }

    return clonedObj as T;
}

/**
 * Returns a deep/structured clone of `value` so callers cannot mutate the source array state.
 */
export function cloneArrayItem<T>(value: T): T {
    if (value === null || typeof value !== 'object') {
        return value;
    }
    if (typeof structuredClone === 'function') {
        try {
            return structuredClone(value);
        } catch {
            return cloneFallback(value, new WeakMap<object, unknown>());
        }
    }
    return cloneFallback(value, new WeakMap<object, unknown>());
}
