export const PI_SCHEDULE_VIEW = {
    DAY: 'day',
    WEEK: 'week',
    MONTH: 'month',
    AGENDA: 'agenda',
} as const;
export type PI_SCHEDULE_VIEW = (typeof PI_SCHEDULE_VIEW)[keyof typeof PI_SCHEDULE_VIEW];
export const PI_SCHEDULE_VIEWS: ReadonlySet<string> = new Set(Object.values(PI_SCHEDULE_VIEW));
export function isPiScheduleView(value: unknown): value is PI_SCHEDULE_VIEW {
    return typeof value === 'string' && PI_SCHEDULE_VIEWS.has(value);
}

export type PI_SCHEDULE_SLOT_DURATION = 30 | 60;
export type PI_SCHEDULE_FIRST_DAY = 0 | 1;
export type PiScheduleDateInput = Date | string;

export interface IPiScheduleEvent<T = unknown> {
    readonly id: string;
    readonly title: string;
    readonly start: PiScheduleDateInput;
    readonly end: PiScheduleDateInput;
    readonly allDay?: boolean;
    readonly color?: string;
    readonly category?: string;
    readonly description?: string;
    readonly data?: T;
}

export interface IPiScheduleSlotClick {
    readonly date: string;
    readonly allDay: boolean;
}

export interface IPiScheduleRangeChange {
    readonly start: string;
    readonly end: string;
    readonly view: PI_SCHEDULE_VIEW;
}

export interface IPiScheduleEventTemplateContext {
    readonly $implicit: IPiScheduleEvent;
    readonly view: PI_SCHEDULE_VIEW;
}

export interface IPiScheduleTimeSlot {
    readonly hour: number;
    readonly minute: number;
    readonly label: string;
    readonly isHourStart: boolean;
    readonly topPct: number;
    readonly heightPct: number;
}

export interface IPiSchedulePositionedEvent {
    readonly event: IPiScheduleEvent;
    readonly topPct: number;
    readonly heightPct: number;
    readonly leftPct: number;
    readonly widthPct: number;
    readonly timeLabel: string;
    readonly color: string;
}

export interface IPiScheduleDayColumn {
    readonly key: string;
    readonly date: Date;
    readonly weekdayLabel: string;
    readonly dayNumber: number;
    readonly isToday: boolean;
    readonly allDayEvents: readonly IPiScheduleEvent[];
    readonly positionedEvents: readonly IPiSchedulePositionedEvent[];
}

export interface IPiScheduleMonthCell {
    readonly key: string;
    readonly date: Date;
    readonly dayNumber: number;
    readonly isCurrentMonth: boolean;
    readonly isToday: boolean;
    readonly visibleEvents: readonly IPiScheduleEvent[];
    readonly overflowEvents: readonly IPiScheduleEvent[];
    readonly overflowCount: number;
    readonly allEvents: readonly IPiScheduleEvent[];
}

export interface IPiScheduleAgendaGroup {
    readonly key: string;
    readonly date: Date;
    readonly dayLabel: string;
    readonly dateLabel: string;
    readonly isToday: boolean;
    readonly events: readonly {
        readonly event: IPiScheduleEvent;
        readonly timeLabel: string;
        readonly color: string;
    }[];
}
