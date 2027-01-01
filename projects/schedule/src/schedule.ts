import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    Directive,
    PLATFORM_ID,
    TemplateRef,
    afterNextRender,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import {
    PI_DATE_VALUE_FORMAT,
    PiDateValueFormat,
    formatDateValue,
    formatIsoWithOffset,
    isSameDay,
    startOfDay,
} from '@ng-pi/base/utils';
import {
    CURRENT_TIME_INTERVAL_MS,
    DEFAULT_EVENT_COLOR,
    MAX_MONTH_VISIBLE_EVENTS,
} from './schedule.constant';
import {
    IPiScheduleAgendaGroup,
    IPiScheduleDayColumn,
    IPiScheduleEvent,
    IPiScheduleEventTemplateContext,
    IPiScheduleMonthCell,
    IPiSchedulePositionedEvent,
    IPiScheduleRangeChange,
    IPiScheduleSlotClick,
    IPiScheduleTimeSlot,
    PI_SCHEDULE_FIRST_DAY,
    PI_SCHEDULE_SLOT_DURATION,
    PI_SCHEDULE_VIEW,
    PiScheduleDateInput,
} from './schedule.types';
import {
    addDays,
    dayKey,
    eventOverlapsDay,
    formatEventTimeRange,
    formatHour,
    layoutTimedEventsForDay,
    startOfWeek,
    toScheduleDate,
} from './schedule.util';

@Directive({
    selector: 'ng-template[piScheduleEvent]',
})
export class PiScheduleEventTemplate {
    readonly templateRef = inject(TemplateRef<IPiScheduleEventTemplateContext>);
}

@Component({
    selector: 'pi-schedule',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './schedule.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-schedule-host',
    },
})
export class PiSchedule {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);

    readonly events = input<readonly IPiScheduleEvent[]>([]);
    readonly view = model<PI_SCHEDULE_VIEW>('week');
    readonly date = model<PiScheduleDateInput>(formatIsoWithOffset(new Date()));
    readonly valueFormat = input<PiDateValueFormat>(PI_DATE_VALUE_FORMAT.ISO);
    readonly startHour = input(7, { transform: numberAttribute });
    readonly endHour = input(21, { transform: numberAttribute });
    readonly slotDuration = input<PI_SCHEDULE_SLOT_DURATION>(60);
    readonly firstDayOfWeek = input<PI_SCHEDULE_FIRST_DAY>(1);
    readonly showCurrentTime = input(true, { transform: booleanAttribute });
    readonly height = input<number | string>('640px');

    readonly eventClick = output<IPiScheduleEvent>();
    readonly slotClick = output<IPiScheduleSlotClick>();
    readonly rangeChange = output<IPiScheduleRangeChange>();

    protected readonly eventTemplate = contentChild(PiScheduleEventTemplate);

    private readonly _now = signal<Date | null>(null);
    protected readonly expandedOverflowKey = signal<string | null>(null);

    protected readonly views: readonly { readonly value: PI_SCHEDULE_VIEW; readonly label: string }[] = [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'agenda', label: 'Agenda' },
    ];

    protected readonly safeStartHour = computed(() =>
        Math.max(0, Math.min(22, Math.floor(this.startHour())))
    );
    protected readonly safeEndHour = computed(() =>
        Math.max(this.safeStartHour() + 1, Math.min(24, Math.ceil(this.endHour())))
    );

    protected readonly hostHeight = computed(() => {
        const h = this.height();
        return typeof h === 'number' ? `${h}px` : h;
    });

    protected readonly timeSlots = computed<readonly IPiScheduleTimeSlot[]>(() => {
        const start = this.safeStartHour();
        const end = this.safeEndHour();
        const step = this.slotDuration();
        const totalMinutes = (end - start) * 60;
        const slots: IPiScheduleTimeSlot[] = [];

        for (let m = start * 60; m < end * 60; m += step) {
            const hour = Math.floor(m / 60);
            const minute = m % 60;
            slots.push({
                hour,
                minute,
                label: formatHour(hour, minute),
                isHourStart: minute === 0,
                topPct: ((m - start * 60) / totalMinutes) * 100,
                heightPct: (step / totalMinutes) * 100,
            });
        }
        return slots;
    });

    protected readonly activeDate = computed<Date>(() => toScheduleDate(this.date()));

    protected readonly visibleRange = computed<{
        readonly start: Date;
        readonly end: Date;
        readonly view: PI_SCHEDULE_VIEW;
    }>(() => {
        const currentView = this.view();
        const currentDate = startOfDay(this.activeDate());
        const firstDay = this.firstDayOfWeek();

        if (currentView === PI_SCHEDULE_VIEW.DAY) {
            return {
                start: currentDate,
                end: addDays(currentDate, 1),
                view: currentView,
            };
        }
        if (currentView === PI_SCHEDULE_VIEW.WEEK) {
            const start = startOfWeek(currentDate, firstDay);
            return {
                start,
                end: addDays(start, 7),
                view: currentView,
            };
        }
        if (currentView === PI_SCHEDULE_VIEW.MONTH) {
            const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const gridStart = startOfWeek(monthStart, firstDay);
            return {
                start: gridStart,
                end: addDays(gridStart, 42),
                view: currentView,
            };
        }
        // agenda: 30-day rolling window starting at current date
        return {
            start: currentDate,
            end: addDays(currentDate, 30),
            view: currentView,
        };
    });

    protected readonly rangeTitle = computed(() => {
        const currentView = this.view();
        const range = this.visibleRange();
        const d = this.activeDate();

        if (currentView === PI_SCHEDULE_VIEW.DAY) {
            return d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        }
        if (currentView === PI_SCHEDULE_VIEW.MONTH) {
            return d.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
            });
        }
        const inclusiveEnd = addDays(range.end, -1);
        const startStr = range.start.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
        const endStr = inclusiveEnd.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
        return `${startStr} – ${endStr}`;
    });

    protected readonly dayColumns = computed<readonly IPiScheduleDayColumn[]>(() => {
        const currentView = this.view();
        if (currentView !== PI_SCHEDULE_VIEW.DAY && currentView !== PI_SCHEDULE_VIEW.WEEK) return [];
        const range = this.visibleRange();
        const allEvents = this.events();
        const today = this._now();
        const startH = this.safeStartHour();
        const endH = this.safeEndHour();
        const count = currentView === PI_SCHEDULE_VIEW.DAY ? 1 : 7;

        return Array.from({ length: count }, (_, idx) => {
            const colDate = addDays(range.start, idx);
            return {
                key: dayKey(colDate),
                date: colDate,
                weekdayLabel: colDate.toLocaleDateString('en-US', { weekday: 'short' }),
                dayNumber: colDate.getDate(),
                isToday: today !== null && isSameDay(colDate, today),
                allDayEvents: allEvents.filter((ev) => ev.allDay && eventOverlapsDay(ev, colDate)),
                positionedEvents: layoutTimedEventsForDay(allEvents, colDate, startH, endH),
            };
        });
    });

    protected readonly hasAnyAllDay = computed(() =>
        this.dayColumns().some((col) => col.allDayEvents.length > 0)
    );

    protected readonly currentTimeTopPct = computed<number | null>(() => {
        if (!this.showCurrentTime()) return null;
        const now = this._now();
        if (!now) return null;
        const minWindow = this.safeStartHour() * 60;
        const maxWindow = this.safeEndHour() * 60;
        const nowMin = now.getHours() * 60 + now.getMinutes();
        if (nowMin < minWindow || nowMin > maxWindow) return null;
        return ((nowMin - minWindow) / Math.max(60, maxWindow - minWindow)) * 100;
    });

    protected readonly weekdayHeaders = computed<readonly string[]>(() => {
        const start = startOfWeek(new Date(2024, 0, 7), this.firstDayOfWeek());
        return Array.from({ length: 7 }, (_, i) =>
            addDays(start, i).toLocaleDateString('en-US', { weekday: 'short' })
        );
    });

    protected readonly monthCells = computed<readonly IPiScheduleMonthCell[]>(() => {
        if (this.view() !== PI_SCHEDULE_VIEW.MONTH) return [];
        const range = this.visibleRange();
        const activeMonth = this.activeDate().getMonth();
        const allEvents = this.events();
        const today = this._now();

        return Array.from({ length: 42 }, (_, idx) => {
            const cellDate = addDays(range.start, idx);
            const cellEvents = allEvents
                .filter((ev) => eventOverlapsDay(ev, cellDate))
                .sort(
                    (a, b) =>
                        toScheduleDate(a.start).getTime() - toScheduleDate(b.start).getTime()
                );
            const visibleEvents = cellEvents.slice(0, MAX_MONTH_VISIBLE_EVENTS);
            const overflowEvents = cellEvents.slice(MAX_MONTH_VISIBLE_EVENTS);
            return {
                key: dayKey(cellDate),
                date: cellDate,
                dayNumber: cellDate.getDate(),
                isCurrentMonth: cellDate.getMonth() === activeMonth,
                isToday: today !== null && isSameDay(cellDate, today),
                visibleEvents,
                overflowEvents,
                overflowCount: overflowEvents.length,
                allEvents: cellEvents,
            };
        });
    });

    protected readonly agendaGroups = computed<readonly IPiScheduleAgendaGroup[]>(() => {
        if (this.view() !== PI_SCHEDULE_VIEW.AGENDA) return [];
        const range = this.visibleRange();
        const allEvents = this.events();
        const today = this._now();
        const groups: IPiScheduleAgendaGroup[] = [];

        for (let i = 0; i < 30; i++) {
            const gDate = addDays(range.start, i);
            const dayEvents = allEvents
                .filter((ev) => eventOverlapsDay(ev, gDate))
                .sort(
                    (a, b) =>
                        toScheduleDate(a.start).getTime() - toScheduleDate(b.start).getTime()
                );
            if (dayEvents.length === 0) continue;
            groups.push({
                key: dayKey(gDate),
                date: gDate,
                dayLabel: gDate.toLocaleDateString('en-US', { weekday: 'short' }),
                dateLabel: gDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                }),
                isToday: today !== null && isSameDay(gDate, today),
                events: dayEvents.map((ev) => ({
                    event: ev,
                    timeLabel: formatEventTimeRange(ev),
                    color: ev.color ?? DEFAULT_EVENT_COLOR,
                })),
            });
        }
        return groups;
    });

    protected readonly gridTemplateCols = computed(() =>
        this.view() === PI_SCHEDULE_VIEW.DAY
            ? 'var(--pi-schedule-gutter-width) minmax(0, 1fr)'
            : 'var(--pi-schedule-gutter-width) repeat(7, minmax(0, 1fr))'
    );

    constructor() {
        let timerId: ReturnType<typeof setInterval> | null = null;
        if (isPlatformBrowser(this._platformId)) {
            afterNextRender(() => {
                this._now.set(new Date());
                timerId = setInterval(() => {
                    this._now.set(new Date());
                }, CURRENT_TIME_INTERVAL_MS);
            });
        }
        this._destroyRef.onDestroy(() => {
            if (timerId !== null) {
                clearInterval(timerId);
            }
        });

        effect(() => {
            const range = this.visibleRange();
            const fmt = this.valueFormat();
            this.rangeChange.emit({
                start: formatDateValue(range.start, fmt),
                end: formatDateValue(range.end, fmt),
                view: range.view,
            });
        });
    }

    protected setView(next: PI_SCHEDULE_VIEW): void {
        if (this.view() !== next) {
            this.expandedOverflowKey.set(null);
            this.view.set(next);
        }
    }

    protected goToday(): void {
        this.expandedOverflowKey.set(null);
        this.date.set(formatDateValue(new Date(), this.valueFormat()));
    }

    protected navigate(direction: -1 | 1): void {
        this.expandedOverflowKey.set(null);
        const current = this.activeDate();
        const v = this.view();
        const fmt = this.valueFormat();
        if (v === PI_SCHEDULE_VIEW.DAY) {
            this.date.set(formatDateValue(addDays(current, direction), fmt));
        } else if (v === PI_SCHEDULE_VIEW.WEEK) {
            this.date.set(formatDateValue(addDays(current, direction * 7), fmt));
        } else if (v === PI_SCHEDULE_VIEW.MONTH) {
            this.date.set(
                formatDateValue(new Date(current.getFullYear(), current.getMonth() + direction, 1), fmt)
            );
        } else {
            this.date.set(formatDateValue(addDays(current, direction * 30), fmt));
        }
    }

    protected onEventClick(event: MouseEvent, item: IPiScheduleEvent): void {
        event.stopPropagation();
        this.eventClick.emit(item);
    }

    protected onSlotClick(day: Date, hour: number, minute: number, allDay = false): void {
        this.expandedOverflowKey.set(null);
        const clicked = new Date(
            day.getFullYear(),
            day.getMonth(),
            day.getDate(),
            allDay ? 0 : hour,
            allDay ? 0 : minute
        );
        this.slotClick.emit({
            date: formatDateValue(clicked, this.valueFormat()),
            allDay,
        });
    }

    protected toggleOverflow(event: MouseEvent, key: string): void {
        event.stopPropagation();
        this.expandedOverflowKey.update((curr) => (curr === key ? null : key));
    }

    protected closeOverflow(): void {
        this.expandedOverflowKey.set(null);
    }
}
