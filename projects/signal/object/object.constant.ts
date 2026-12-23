export const UNSAFE_OBJECT_KEYS: ReadonlySet<PropertyKey> = new Set([
    '__proto__',
    'constructor',
    'prototype',
]);
