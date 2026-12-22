import { numberAttribute } from '@angular/core';

export function parseOptionalNumber(v: unknown): number | undefined {
    if (v === undefined || v === null || v === '') return undefined;
    const n = numberAttribute(v);
    return Number.isNaN(n) ? undefined : n;
}
