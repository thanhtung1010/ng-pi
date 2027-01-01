import { pad2, parseIsoOrDate } from '@ng-pi/base/utils';
import { LEGACY_TIME_REGEX } from './time-picker.constant';

export function clampNumber(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

export function rangeStrings(count: number, start = 0): readonly string[] {
    return Array.from({ length: count }, (_, i) => pad2(i + start));
}

export function parseTimePickerValue(raw: string | null | undefined): Date | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    const timeMatch = trimmed.match(LEGACY_TIME_REGEX);
    if (timeMatch) {
        const now = new Date();
        let h = Number.parseInt(timeMatch[1], 10);
        const m = clampNumber(Number.parseInt(timeMatch[2], 10), 0, 59);
        const s = timeMatch[3] ? clampNumber(Number.parseInt(timeMatch[3], 10), 0, 59) : 0;
        if (timeMatch[4]) {
            const isPm = timeMatch[4].toUpperCase() === 'PM';
            h = (clampNumber(h, 1, 12) % 12) + (isPm ? 12 : 0);
        } else {
            h = clampNumber(h, 0, 23);
        }
        now.setHours(h, m, s, 0);
        return now;
    }

    return parseIsoOrDate(trimmed);
}
