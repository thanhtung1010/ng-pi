/** Zero-pads an integer below 10 to two digits. */
export function pad2(value: number): string {
    return value < 10 ? `0${value}` : String(value);
}

/** Formats a local year, 0-based month index, and day into `YYYY-MM-DD`. */
export function formatYmd(year: number, monthIndex: number, day: number): string {
    return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

/** Returns a new `Date` set to local midnight for the given date. */
export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Checks whether two `Date` values fall on the same local calendar day. */
export function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

/** Escapes XML/SVG special characters in text or attribute values. */
export function escapeXml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
