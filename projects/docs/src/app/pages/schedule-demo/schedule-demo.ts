import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { formatIsoWithOffset } from '@ng-pi/base/utils';
import {
    IPiScheduleEvent,
    IPiScheduleRangeChange,
    IPiScheduleSlotClick,
    PI_SCHEDULE_VIEW,
    PiSchedule,
    PiScheduleDateInput,
} from '@ng-pi/schedule';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

function offsetDayIso(base: Date, dayOffset: number, hour: number, minute = 0): string {
    return formatIsoWithOffset(
        new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, hour, minute)
    );
}

@Component({
    selector: 'docs-schedule-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSchedule],
    templateUrl: './schedule-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ScheduleDemoPageComponent {
    private readonly _today = new Date();

    protected readonly currentView = signal<PI_SCHEDULE_VIEW>('week');
    protected readonly activeDate = signal<PiScheduleDateInput>(formatIsoWithOffset(this._today));
    protected readonly lastAction = signal<string>('Click an event or time slot to inspect emitted ISO 8601 callbacks.');

    protected readonly events: readonly IPiScheduleEvent[] = [
        {
            id: 'sprint-launch',
            title: 'Sprint 14 Kickoff',
            start: offsetDayIso(this._today, 0, 0, 0),
            end: offsetDayIso(this._today, 0, 23, 59),
            allDay: true,
            category: 'Milestone',
            color: 'var(--pi-primary)',
        },
        {
            id: 'standup',
            title: 'Daily Standup',
            start: offsetDayIso(this._today, 0, 9, 0),
            end: offsetDayIso(this._today, 0, 9, 45),
            category: 'Team',
            description: 'Quick sync on blockers and priorities.',
            color: 'var(--pi-info)',
        },
        {
            id: 'design-review',
            title: 'Design System Review',
            start: offsetDayIso(this._today, 0, 10, 0),
            end: offsetDayIso(this._today, 0, 12, 0),
            category: 'Design',
            description: 'Review token parity and dark-mode contrast.',
            color: 'var(--pi-primary)',
        },
        {
            id: 'api-sync',
            title: 'API Schema Sync',
            start: offsetDayIso(this._today, 0, 11, 0),
            end: offsetDayIso(this._today, 0, 12, 30),
            category: 'Engineering',
            description: 'Overlaps with Design System Review to demo column partitioning.',
            color: 'var(--pi-warning)',
        },
        {
            id: 'demo-prep',
            title: 'Release Demo Prep',
            start: offsetDayIso(this._today, 0, 14, 0),
            end: offsetDayIso(this._today, 0, 15, 30),
            category: 'Release',
            color: 'var(--pi-success)',
        },
        {
            id: 'customer-call',
            title: 'Customer Feedback Call',
            start: offsetDayIso(this._today, 0, 16, 0),
            end: offsetDayIso(this._today, 0, 17, 0),
            category: 'Product',
            color: 'var(--pi-error)',
        },
        {
            id: 'workshop',
            title: 'Accessibility Workshop',
            start: offsetDayIso(this._today, 1, 13, 0),
            end: offsetDayIso(this._today, 1, 15, 0),
            category: 'Team',
            description: 'Keyboard navigation and ARIA audit.',
            color: 'var(--pi-info)',
        },
        {
            id: 'planning',
            title: 'Q3 Roadmap Planning',
            start: offsetDayIso(this._today, 2, 10, 0),
            end: offsetDayIso(this._today, 2, 12, 0),
            category: 'Product',
            color: 'var(--pi-primary)',
        },
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import {
    IPiScheduleEvent,
    IPiScheduleRangeChange,
    IPiScheduleSlotClick,
    PI_SCHEDULE_VIEW,
    PiSchedule,
    PiScheduleDateInput,
} from '@ng-pi/schedule';

@Component({
    selector: 'app-schedule-basic',
    imports: [PiSchedule],
    template: \`
        <pi-schedule
            [events]="events"
            [(view)]="currentView"
            [(date)]="activeDate"
            valueFormat="iso"
            [startHour]="7"
            [endHour]="21"
            [slotDuration]="60"
            (eventClick)="onEventClick($event)"
            (slotClick)="onSlotClick($event)"
            (rangeChange)="onRangeChange($event)"
        />
    \`,
})
export class ScheduleBasicComponent {
    readonly currentView = signal<PI_SCHEDULE_VIEW>('week');
    readonly activeDate = signal<PiScheduleDateInput>('2027-01-02T00:00:00+07:00');
    readonly lastAction = signal('');
    readonly events: readonly IPiScheduleEvent[] = [
        {
            id: 'standup',
            title: 'Daily Standup',
            start: '2027-01-02T09:00:00+07:00',
            end: '2027-01-02T09:45:00+07:00',
            category: 'Team',
            color: 'var(--pi-info)',
        },
    ];

    onEventClick(event: IPiScheduleEvent): void {
        this.lastAction.set(\`Clicked: \${event.title}\`);
    }

    onSlotClick(slot: IPiScheduleSlotClick): void {
        this.lastAction.set(\`Slot: \${slot.date}\`);
    }

    onRangeChange(range: IPiScheduleRangeChange): void {
        this.lastAction.set(\`Range: \${range.view} (\${range.start} – \${range.end})\`);
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'events', kind: 'input', type: 'readonly IPiScheduleEvent[]', defaultValue: '[]', description: 'List of timed or all-day schedule events (start/end accept Date, full ISO 8601, or YYYY-MM-DD).' },
        { name: 'view', kind: 'model', type: "'day' | 'week' | 'month' | 'agenda'", defaultValue: "'week'", description: 'Active timetable view.' },
        { name: 'date', kind: 'model', type: 'Date | string', defaultValue: 'YYYY-MM-DDTHH:mm:ss±HH:mm', description: 'Anchor date for the visible period; accepts Date, full ISO 8601, or YYYY-MM-DD and emits formatted string on navigation.' },
        { name: 'valueFormat', kind: 'input', type: "'iso' | 'date'", defaultValue: "'iso'", description: "Emitted format for date, slotClick, and rangeChange: 'iso' emits full ISO 8601 Date-Time with local timezone offset (YYYY-MM-DDTHH:mm:ss±HH:mm); 'date' emits calendar YYYY-MM-DD." },
        { name: 'startHour', kind: 'input', type: 'number', defaultValue: '7', description: 'First hour shown in Day/Week time grids (0–22).' },
        { name: 'endHour', kind: 'input', type: 'number', defaultValue: '21', description: 'Last hour shown in Day/Week time grids (1–24).' },
        { name: 'slotDuration', kind: 'input', type: '30 | 60', defaultValue: '60', description: 'Minutes per clickable grid row slot.' },
        { name: 'firstDayOfWeek', kind: 'input', type: '0 | 1', defaultValue: '1', description: '0 for Sunday, 1 for Monday.' },
        { name: 'showCurrentTime', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Displays an SSR-safe live current-time line in Day/Week views.' },
        { name: 'height', kind: 'input', type: 'number | string', defaultValue: "'640px'", description: 'Container height for the scrollable timetable.' },
        { name: 'ng-template[piScheduleEvent]', kind: 'input', type: 'TemplateRef<{ $implicit: IPiScheduleEvent; view }>', defaultValue: '—', description: 'Optional custom template for rendering event cards.' },
        { name: 'eventClick', kind: 'output', type: 'IPiScheduleEvent', defaultValue: '—', description: 'Emitted when an event card or pill is clicked.' },
        { name: 'slotClick', kind: 'output', type: '{ date: string; allDay: boolean }', defaultValue: '—', description: 'Emitted when an empty slot or day cell is clicked (date formatted per valueFormat).' },
        { name: 'rangeChange', kind: 'output', type: '{ start: string; end: string; view: PI_SCHEDULE_VIEW }', defaultValue: '—', description: 'Emitted whenever the visible date range or view changes (start/end formatted per valueFormat).' },
    ];

    protected onEventClick(event: IPiScheduleEvent): void {
        this.lastAction.set(`Event clicked: "${event.title}" (${event.category ?? 'General'})`);
    }

    protected onSlotClick(slot: IPiScheduleSlotClick): void {
        const label = slot.allDay ? `${slot.date} (All-day)` : slot.date;
        this.lastAction.set(`Slot clicked: ${label}`);
    }

    protected onRangeChange(range: IPiScheduleRangeChange): void {
        this.lastAction.set(`Range: ${range.view} (${range.start} – ${range.end})`);
    }
}
