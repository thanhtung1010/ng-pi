import {
    PI_DATE_VALUE_FORMAT,
    PiDateValueFormat,
    formatDateValue,
    formatIsoWithOffset,
    formatYmd,
    hasIsoTimeComponent,
    pad2,
    parseIsoOrDate,
} from '@ng-pi/base/utils';
import {
    DATE_FORMAT_TOKEN_REGEX,
    DMY_SLASH_REGEX,
    SHORT_MONTHS,
} from './date-picker.constant';

export function formatDateWithPattern(d: Date, pattern: string): string {
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();
    return pattern.replace(DATE_FORMAT_TOKEN_REGEX, (token) => {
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
        const m = trimmed.match(DMY_SLASH_REGEX);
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

    return parseIsoOrDate(trimmed);
}

export function toLocalYmd(raw: string | null | undefined, formatPattern?: string): string | null {
    const d = parseToDate(raw, formatPattern);
    return d ? formatYmd(d.getFullYear(), d.getMonth(), d.getDate()) : null;
}

export function formatDisplayFromRaw(raw: string | null | undefined, pattern: string): string {
    const d = parseToDate(raw);
    return d ? formatDateWithPattern(d, pattern) : '';
}

export function buildDateValueFromYmd(
    ymd: string,
    existingRaw: string | null | undefined,
    valueFormat: PiDateValueFormat = PI_DATE_VALUE_FORMAT.ISO
): string {
    if (valueFormat === PI_DATE_VALUE_FORMAT.DATE) {
        return ymd;
    }
    const [yStr, mStr, dStr] = ymd.split('-');
    const y = Number.parseInt(yStr, 10);
    const m = Number.parseInt(mStr, 10) - 1;
    const d = Number.parseInt(dStr, 10);
    const existing = hasIsoTimeComponent(existingRaw) ? parseToDate(existingRaw) : null;
    if (existing) {
        const next = new Date(
            y,
            m,
            d,
            existing.getHours(),
            existing.getMinutes(),
            existing.getSeconds(),
            0
        );
        return formatIsoWithOffset(next);
    }
    return formatIsoWithOffset(new Date(y, m, d, 0, 0, 0, 0));
}

export function buildIsoFromYmd(ymd: string, existingRaw: string | null | undefined): string {
    return buildDateValueFromYmd(ymd, existingRaw, PI_DATE_VALUE_FORMAT.ISO);
}

export function formatRawToValueFormat(
    raw: string | null | undefined,
    valueFormat: PiDateValueFormat
): string | null {
    const d = parseToDate(raw);
    return d ? formatDateValue(d, valueFormat) : null;
}
