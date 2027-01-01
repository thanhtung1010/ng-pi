import { parseIsoOrDate, startOfDay } from '@ng-pi/base/utils';
import { DEFAULT_EVENT_COLOR } from './schedule.constant';
import {
    IPiScheduleEvent,
    IPiSchedulePositionedEvent,
    PI_SCHEDULE_FIRST_DAY,
    PiScheduleDateInput,
} from './schedule.types';

export function toScheduleDate(value: PiScheduleDateInput | null | undefined): Date {
    return parseIsoOrDate(value) ?? new Date();
}

export function addDays(d: Date, days: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

export function dayKey(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

export function startOfWeek(d: Date, firstDay: PI_SCHEDULE_FIRST_DAY): Date {
    const base = startOfDay(d);
    const diff = (base.getDay() - firstDay + 7) % 7;
    return addDays(base, -diff);
}

export function formatHour(hour: number, minute: number): string {
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return `${hh}:${mm}`;
}

export function formatEventTimeRange(ev: IPiScheduleEvent): string {
    if (ev.allDay) return 'All day';
    const start = toScheduleDate(ev.start);
    const end = toScheduleDate(ev.end);
    const sh = formatHour(start.getHours(), start.getMinutes());
    const eh = formatHour(end.getHours(), end.getMinutes());
    return `${sh} – ${eh}`;
}

export function eventOverlapsDay(ev: IPiScheduleEvent, day: Date): boolean {
    const dStart = startOfDay(day).getTime();
    const dEnd = addDays(day, 1).getTime();
    const eStart = toScheduleDate(ev.start).getTime();
    const eEnd = toScheduleDate(ev.end).getTime();
    if (eEnd <= eStart) {
        return eStart >= dStart && eStart < dEnd;
    }
    return eStart < dEnd && eEnd > dStart;
}

export function layoutTimedEventsForDay(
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
        const evStart = toScheduleDate(ev.start);
        const evEnd = toScheduleDate(ev.end);
        const clampedStartMs = Math.max(evStart.getTime(), dStart.getTime());
        const clampedEndMs = Math.min(evEnd.getTime(), dEnd.getTime());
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
