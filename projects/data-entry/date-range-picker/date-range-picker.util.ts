import {
    PI_DATE_VALUE_FORMAT,
    PiDateValueFormat,
    formatDateValue,
    formatYmd,
    parseIsoOrDate,
} from '@ng-pi/base/utils';
import { IPiDateRangeCell } from './date-range-picker.types';

export function parseYmd(
    iso: string | null | undefined
): { year: number; month: number; day: number } | null {
    const parsed = parseIsoOrDate(iso);
    if (!parsed) return null;
    return {
        year: parsed.getFullYear(),
        month: parsed.getMonth(),
        day: parsed.getDate(),
    };
}

export function normalizeIsoDate(iso: string | null | undefined): string | null {
    const parsed = parseYmd(iso);
    return parsed ? formatYmd(parsed.year, parsed.month, parsed.day) : null;
}

export function formatRangeDateValue(
    raw: string | null | undefined,
    valueFormat: PiDateValueFormat = PI_DATE_VALUE_FORMAT.ISO
): string | null {
    const parsed = parseIsoOrDate(raw);
    return parsed ? formatDateValue(parsed, valueFormat) : null;
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
    const d = new Date(year, month + delta, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
}

export function isIsoDateDisabled(
    iso: string,
    minDate: string | null,
    maxDate: string | null,
    disabledDate: ((iso: string) => boolean) | null
): boolean {
    return (
        Boolean(minDate && iso < minDate) ||
        Boolean(maxDate && iso > maxDate) ||
        Boolean(disabledDate && disabledDate(iso))
    );
}

export function buildMonthGrid(
    year: number,
    month: number,
    todayIso: string,
    startIso: string | null,
    endIso: string | null,
    hoverIso: string | null,
    minDate: string | null,
    maxDate: string | null,
    disabledDate: ((iso: string) => boolean) | null
): readonly IPiDateRangeCell[] {
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    const orderedStart =
        startIso && endIso && startIso > endIso ? endIso : startIso;
    const orderedEnd =
        startIso && endIso && startIso > endIso ? startIso : endIso;

    const previewStart =
        orderedStart && !orderedEnd && hoverIso
            ? hoverIso < orderedStart
                ? hoverIso
                : orderedStart
            : null;
    const previewEnd =
        orderedStart && !orderedEnd && hoverIso
            ? hoverIso < orderedStart
                ? orderedStart
                : hoverIso
            : null;

    const cells: IPiDateRangeCell[] = [];
    for (let slot = 0; slot < 42; slot++) {
        let cy = year;
        let cm = month;
        let cd: number;
        let inMonth = true;

        if (slot < firstDayOfWeek) {
            const prev = addMonths(year, month, -1);
            cy = prev.year;
            cm = prev.month;
            cd = daysInPrev - firstDayOfWeek + slot + 1;
            inMonth = false;
        } else if (slot >= firstDayOfWeek + daysInMonth) {
            const next = addMonths(year, month, 1);
            cy = next.year;
            cm = next.month;
            cd = slot - (firstDayOfWeek + daysInMonth) + 1;
            inMonth = false;
        } else {
            cd = slot - firstDayOfWeek + 1;
        }

        const iso = formatYmd(cy, cm, cd);
        const disabled = isIsoDateDisabled(iso, minDate, maxDate, disabledDate);

        const isStart = Boolean(inMonth && orderedStart && iso === orderedStart);
        const isEnd = Boolean(inMonth && orderedEnd && iso === orderedEnd);
        const inRange = Boolean(
            inMonth && orderedStart && orderedEnd && iso > orderedStart && iso < orderedEnd
        );
        const inPreview = Boolean(
            inMonth &&
                previewStart &&
                previewEnd &&
                iso >= previewStart &&
                iso <= previewEnd &&
                iso !== orderedStart
        );
        const isToday = iso === todayIso;

        const classes = ['pi-date-range-cell'];
        if (!inMonth) classes.push('pi-date-range-cell--outside');
        if (disabled) classes.push('pi-date-range-cell--disabled');
        if (isToday) classes.push('pi-date-range-cell--today');
        if (isStart) classes.push('pi-date-range-cell--start');
        if (isEnd) classes.push('pi-date-range-cell--end');
        if (inRange) classes.push('pi-date-range-cell--in-range');
        if (inPreview) classes.push('pi-date-range-cell--in-preview');

        cells.push({
            iso,
            day: cd,
            inMonth,
            isToday,
            isStart,
            isEnd,
            inRange,
            inPreview,
            disabled,
            classes: classes.join(' '),
        });
    }

    return cells;
}
