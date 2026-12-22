import { formatYmd, pad2 } from '@ng-pi/base/utils';
import { SHORT_MONTHS } from './date-picker.constant';

export function formatDateWithPattern(d: Date, pattern: string): string {
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();
    return pattern.replace(/YYYY|YY|MMM|MM|M|DD|D/g, (token) => {
        switch (token) {
            case 'YYYY':
                return String(year);
            case 'YY':
                return String(year).slice(-2);
            case 'MMM':
                return SHORT_MONTHS[month];
            case 'MM':
                return pad2(month + 1);
            case 'M':
                return String(month + 1);
            case 'DD':
                return pad2(day);
            case 'D':
                return String(day);
            default:
                return token;
        }
    });
}

export function parseToDate(raw: string | null | undefined, formatPattern?: string): Date | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    if (formatPattern === 'DD/MM/YYYY') {
        const m = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (m) {
            const d = Number.parseInt(m[1], 10);
            const mo = Number.parseInt(m[2], 10) - 1;
            const y = Number.parseInt(m[3], 10);
            const date = new Date(y, mo, d);
            if (date.getFullYear() === y && date.getMonth() === mo && date.getDate() === d) {
                return date;
            }
            return null;
        }
    }

    const ymdMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (ymdMatch) {
        const y = Number.parseInt(ymdMatch[1], 10);
        const m = Number.parseInt(ymdMatch[2], 10) - 1;
        const d = Number.parseInt(ymdMatch[3], 10);
        const date = new Date(y, m, d);
        if (date.getFullYear() === y && date.getMonth() === m && date.getDate() === d) {
            return date;
        }
        return null;
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function toLocalYmd(raw: string | null | undefined, formatPattern?: string): string | null {
    const d = parseToDate(raw, formatPattern);
    return d ? formatYmd(d.getFullYear(), d.getMonth(), d.getDate()) : null;
}

export function formatDisplayFromRaw(raw: string | null | undefined, pattern: string): string {
    const d = parseToDate(raw);
    return d ? formatDateWithPattern(d, pattern) : '';
}

export function buildIsoFromYmd(ymd: string, existingRaw: string | null | undefined): string {
    const [yStr, mStr, dStr] = ymd.split('-');
    const y = Number.parseInt(yStr, 10);
    const m = Number.parseInt(mStr, 10) - 1;
    const d = Number.parseInt(dStr, 10);
    const existing = parseToDate(existingRaw);
    if (existing) {
        const next = new Date(
            y,
            m,
            d,
            existing.getHours(),
            existing.getMinutes(),
            existing.getSeconds(),
            existing.getMilliseconds()
        );
        return next.toISOString();
    }
    return new Date(y, m, d).toISOString();
}
