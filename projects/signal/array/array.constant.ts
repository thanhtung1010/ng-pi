export const UNSAFE_ARRAY_CLONE_KEYS: ReadonlySet<PropertyKey> = new Set([
    '__proto__',
    'constructor',
    'prototype',
]);
