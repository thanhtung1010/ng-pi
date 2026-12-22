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
} from './schedule.types';

const DEFAULT_EVENT_COLOR = 'var(--pi-primary)';
const MAX_MONTH_VISIBLE_EVENTS = 3;
const CURRENT_TIME_INTERVAL_MS = 60_000;

function startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function dayKey(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

function startOfWeek(d: Date, firstDay: PI_SCHEDULE_FIRST_DAY): Date {
    const base = startOfDay(d);
    const diff = (base.getDay() - firstDay + 7) % 7;
    return addDays(base, -diff);
}

function formatHour(hour: number, minute: number): string {
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return `${hh}:${mm}`;
}

function formatEventTimeRange(ev: IPiScheduleEvent): string {
    if (ev.allDay) return 'All day';
    const sh = formatHour(ev.start.getHours(), ev.start.getMinutes());
    const eh = formatHour(ev.end.getHours(), ev.end.getMinutes());
    return `${sh} – ${eh}`;
}

function eventOverlapsDay(ev: IPiScheduleEvent, day: Date): boolean {
    const dStart = startOfDay(day).getTime();
    const dEnd = addDays(day, 1).getTime();
    const eStart = ev.start.getTime();
    const eEnd = ev.end.getTime();
    if (eEnd <= eStart) {
        return eStart >= dStart && eStart < dEnd;
    }
    return eStart < dEnd && eEnd > dStart;
}

function layoutTimedEventsForDay(
    events: readonly IPiScheduleEvent[],
    day: Date,
    startHour: number,
    endHour: number
): readonly IPiSchedulePositionedEvent[] {
    const minWindow = startHour * 60;
    const maxWindow = endHour * 60;
    const span = Math.max(60, maxWindow - minWindow);
    const dStart = startOfDay(day);
    const dEnd = addDays(day, 1);

    interface IEntry {
        readonly event: IPiScheduleEvent;
        readonly startMin: number;
        readonly endMin: number;
    }

    const entries: IEntry[] = [];
    for (const ev of events) {
        if (ev.allDay || !eventOverlapsDay(ev, day)) continue;
        const clampedStartMs = Math.max(ev.start.getTime(), dStart.getTime());
        const clampedEndMs = Math.min(ev.end.getTime(), dEnd.getTime());
        const sDate = new Date(clampedStartMs);
        const eDate = new Date(clampedEndMs);
        const rawStart = sDate.getHours() * 60 + sDate.getMinutes();
        const rawEnd =
            eDate.getDate() !== dStart.getDate()
                ? 24 * 60
                : eDate.getHours() * 60 + eDate.getMinutes();

        if (rawEnd <= minWindow || rawStart >= maxWindow) continue;
        const startMin = Math.max(minWindow, rawStart);
        const endMin = Math.min(maxWindow, Math.max(startMin + 15, rawEnd));
        entries.push({ event: ev, startMin, endMin });
    }

    entries.sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

    // Partition into overlapping clusters for greedy column assignment
    const positioned: IPiSchedulePositionedEvent[] = [];
    let cluster: IEntry[] = [];
    let clusterEnd = -1;

    const flushCluster = (): void => {
        if (cluster.length === 0) return;
        const colEnds: number[] = [];
        const assignments: { entry: IEntry; col: number }[] = [];

        for (const item of cluster) {
            let assignedCol = colEnds.findIndex((end) => end <= item.startMin);
            if (assignedCol === -1) {
                assignedCol = colEnds.length;
                colEnds.push(item.endMin);
            } else {
                colEnds[assignedCol] = item.endMin;
            }
            assignments.push({ entry: item, col: assignedCol });
        }

        const totalCols = Math.max(1, colEnds.length);
        for (const { entry, col } of assignments) {
            const topPct = ((entry.startMin - minWindow) / span) * 100;
            const heightPct = Math.max(2.5, ((entry.endMin - entry.startMin) / span) * 100);
            positioned.push({
                event: entry.event,
                topPct,
                heightPct,
                leftPct: (col / totalCols) * 100,
                widthPct: 100 / totalCols,
                timeLabel: formatEventTimeRange(entry.event),
                color: entry.event.color ?? DEFAULT_EVENT_COLOR,
            });
        }
        cluster = [];
        clusterEnd = -1;
    };

    for (const entry of entries) {
        if (cluster.length === 0 || entry.startMin < clusterEnd) {
            cluster.push(entry);
            clusterEnd = Math.max(clusterEnd, entry.endMin);
        } else {
            flushCluster();
            cluster.push(entry);
            clusterEnd = entry.endMin;
        }
    }
    flushCluster();

    return positioned;
}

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
    readonly date = model<Date>(new Date());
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

    protected readonly visibleRange = computed<IPiScheduleRangeChange>(() => {
        const currentView = this.view();
        const currentDate = startOfDay(this.date());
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
        const d = this.date();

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
        const activeMonth = this.date().getMonth();
        const allEvents = this.events();
        const today = this._now();

        return Array.from({ length: 42 }, (_, idx) => {
            const cellDate = addDays(range.start, idx);
            const cellEvents = allEvents
                .filter((ev) => eventOverlapsDay(ev, cellDate))
                .sort((a, b) => a.start.getTime() - b.start.getTime());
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
                .sort((a, b) => a.start.getTime() - b.start.getTime());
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
            this.rangeChange.emit(range);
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
        this.date.set(new Date());
    }

    protected navigate(direction: -1 | 1): void {
        this.expandedOverflowKey.set(null);
        const current = this.date();
        const v = this.view();
        if (v === PI_SCHEDULE_VIEW.DAY) {
            this.date.set(addDays(current, direction));
        } else if (v === PI_SCHEDULE_VIEW.WEEK) {
            this.date.set(addDays(current, direction * 7));
        } else if (v === PI_SCHEDULE_VIEW.MONTH) {
            this.date.set(new Date(current.getFullYear(), current.getMonth() + direction, 1));
        } else {
            this.date.set(addDays(current, direction * 30));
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
        this.slotClick.emit({ date: clicked, allDay });
    }

    protected toggleOverflow(event: MouseEvent, key: string): void {
        event.stopPropagation();
        this.expandedOverflowKey.update((curr) => (curr === key ? null : key));
    }

    protected closeOverflow(): void {
        this.expandedOverflowKey.set(null);
    }
}
