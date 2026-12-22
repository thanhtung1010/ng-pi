import { pad2 } from '@ng-pi/base/utils';

export function clampNumber(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

export function rangeStrings(count: number, start = 0): readonly string[] {
    return Array.from({ length: count }, (_, i) => pad2(i + start));
}
