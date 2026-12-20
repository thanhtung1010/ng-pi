export type PI_CALENDAR_MODE = 'month' | 'year';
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
