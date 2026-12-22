export const PI_CALENDAR_MODE = {
    MONTH: 'month',
    YEAR: 'year',
} as const;
export type PI_CALENDAR_MODE = (typeof PI_CALENDAR_MODE)[keyof typeof PI_CALENDAR_MODE];
export const PI_CALENDAR_MODES: ReadonlySet<string> = new Set(Object.values(PI_CALENDAR_MODE));
export function isPiCalendarMode(value: unknown): value is PI_CALENDAR_MODE {
    return typeof value === 'string' && PI_CALENDAR_MODES.has(value);
}

export type PI_CALENDAR_FIRST_DAY = 0 | 1;

export interface IPiCalendarDateCellContext {
    readonly $implicit: Date;
    readonly key: string;
    readonly day: number;
    readonly isToday: boolean;
    readonly isSelected: boolean;
    readonly isCurrentMonth: boolean;
    readonly isDisabled: boolean;
}

export interface IPiCalendarMonthCellContext {
    readonly $implicit: Date;
    readonly month: number;
    readonly year: number;
    readonly label: string;
    readonly isCurrentMonth: boolean;
    readonly isSelected: boolean;
}

export interface IPiCalendarPanelChangeEvent {
    readonly date: Date;
    readonly mode: PI_CALENDAR_MODE;
}
