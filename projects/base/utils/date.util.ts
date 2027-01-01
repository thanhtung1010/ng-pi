import { formatYmd, pad2 } from './common.util';
import {
    COMPACT_TZ_OFFSET_REGEX,
    ISO_DATETIME_REGEX,
    ISO_YMD_REGEX,
    PI_DATE_VALUE_FORMAT,
    PI_DATE_VALUE_FORMATS,
} from './date.constant';
import { PiDateValueFormat } from './date.types';

/** Type guard for `PiDateValueFormat` (`'iso' | 'date'`). */
export function isPiDateValueFormat(value: unknown): value is PiDateValueFormat {
    return typeof value === 'string' && PI_DATE_VALUE_FORMATS.has(value);
}

/** Returns whether a raw string contains an explicit ISO 8601 time component. */
export function hasIsoTimeComponent(raw: string | null | undefined): boolean {
    if (!raw) return false;
    return ISO_DATETIME_REGEX.test(raw.trim());
}

/**
 * Formats a `Date` as a full ISO 8601 Date-Time string with the local timezone offset:
 * `YYYY-MM-DDTHH:mm:ss±HH:mm` (e.g., `2027-01-02T00:00:00+07:00`).
 */
export function formatIsoWithOffset(date: Date): string {
    const year = String(date.getFullYear()).padStart(4, '0');
    const month = pad2(date.getMonth() + 1);
    const day = pad2(date.getDate());
    const hours = pad2(date.getHours());
    const minutes = pad2(date.getMinutes());
    const seconds = pad2(date.getSeconds());

    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const absOffset = Math.abs(offsetMinutes);
    const offsetHours = pad2(Math.floor(absOffset / 60));
    const offsetMins = pad2(absOffset % 60);

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetMins}`;
}

/**
 * Formats a `Date` according to `valueFormat`:
 * - `'iso'` (default): `YYYY-MM-DDTHH:mm:ss±HH:mm`
 * - `'date'`: `YYYY-MM-DD`
 */
export function formatDateValue(
    date: Date,
    valueFormat: PiDateValueFormat = PI_DATE_VALUE_FORMAT.ISO
): string {
    if (valueFormat === PI_DATE_VALUE_FORMAT.DATE) {
        return formatYmd(date.getFullYear(), date.getMonth(), date.getDate());
    }
    return formatIsoWithOffset(date);
}

/**
 * Parses a `Date`, full ISO 8601 Date-Time string (`±HH:mm`, `Z`, or naive local time),
 * or calendar date string (`YYYY-MM-DD` / `YYYY/M/D`) into a local `Date`.
 * Rejects impossible calendar dates such as `2026-02-31`.
 */
export function parseIsoOrDate(raw: string | Date | null | undefined): Date | null {
    if (raw === null || raw === undefined) return null;
    if (raw instanceof Date) {
        return Number.isNaN(raw.getTime()) ? null : new Date(raw.getTime());
    }

    const trimmed = raw.trim();
    if (!trimmed) return null;

    const ymdMatch = trimmed.match(ISO_YMD_REGEX);
    if (ymdMatch) {
        const year = Number.parseInt(ymdMatch[1], 10);
        const month = Number.parseInt(ymdMatch[2], 10) - 1;
        const day = Number.parseInt(ymdMatch[3], 10);
        if (month < 0 || month > 11 || day < 1 || day > 31) return null;
        const date = new Date(year, month, day, 0, 0, 0, 0);
        if (
            date.getFullYear() === year &&
            date.getMonth() === month &&
            date.getDate() === day
        ) {
            return date;
        }
        return null;
    }

    const dtMatch = trimmed.match(ISO_DATETIME_REGEX);
    if (dtMatch) {
        const year = Number.parseInt(dtMatch[1], 10);
        const month = Number.parseInt(dtMatch[2], 10) - 1;
        const day = Number.parseInt(dtMatch[3], 10);
        const hours = Number.parseInt(dtMatch[4], 10);
        const minutes = Number.parseInt(dtMatch[5], 10);
        const seconds = dtMatch[6] ? Number.parseInt(dtMatch[6], 10) : 0;
        const ms = dtMatch[7] ? Number.parseInt(dtMatch[7].padEnd(3, '0'), 10) : 0;
        const tz = dtMatch[8];

        if (
            month < 0 ||
            month > 11 ||
            day < 1 ||
            day > 31 ||
            hours > 23 ||
            minutes > 59 ||
            seconds > 59
        ) {
            return null;
        }

        const calendarCheck = new Date(year, month, day);
        if (
            calendarCheck.getFullYear() !== year ||
            calendarCheck.getMonth() !== month ||
            calendarCheck.getDate() !== day
        ) {
            return null;
        }

        if (tz) {
            const normalized = trimmed
                .replace(' ', 'T')
                .replace(COMPACT_TZ_OFFSET_REGEX, '$1:$2');
            const parsed = new Date(normalized);
            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }

        return new Date(year, month, day, hours, minutes, seconds, ms);
    }

    return null;
}
