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
        delete next[key];
    }
    return next;
}
