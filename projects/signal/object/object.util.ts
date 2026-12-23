import { UNSAFE_OBJECT_KEYS } from './object.constant';

/**
 * Returns true if `key` is a prototype-sensitive key that must not be read or mutated dynamically.
 */
export function isUnsafeObjectKey(key: PropertyKey): boolean {
    return UNSAFE_OBJECT_KEYS.has(key);
}

/**
 * Creates a deep clone when possible via `structuredClone`, falling back to a shallow copy.
 */
export function cloneObject<T extends object>(value: T): T {
    if (typeof structuredClone === 'function') {
        try {
            return structuredClone(value);
        } catch {
            return { ...value };
        }
    }
    return { ...value };
}

/**
 * Returns a sanitized copy of `partial` containing only safe own enumerable keys.
 */
export function sanitizeObjectPatch<T extends object>(partial: Partial<T>): Partial<T> {
    const clean: Partial<T> = {};
    for (const key of Object.keys(partial) as (keyof T)[]) {
        if (!isUnsafeObjectKey(key)) {
            clean[key] = partial[key];
        }
    }
    return clean;
}

/**
 * Returns a shallow copy of `source` without the specified `keys`.
 */
export function omitObjectKeys<T extends object, K extends keyof T>(
    source: T,
    keys: readonly K[]
): T {
    if (keys.length === 0) return source;
    const keySet = new Set<keyof T>(keys);
    const next = { ...source };
    for (const key of keySet) {
        if (!isUnsafeObjectKey(key)) {
            delete next[key];
        }
    }
    return next;
}
