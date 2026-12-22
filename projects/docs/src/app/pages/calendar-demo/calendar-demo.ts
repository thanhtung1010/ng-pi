import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
    PI_CALENDAR_MODE,
    PiCalendar,
    PiCalendarDateCellDirective,
} from '@ng-pi/data-display/calendar';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-calendar-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCalendar, PiCalendarDateCellDirective],
    templateUrl: './calendar-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class CalendarDemoPageComponent {
    protected readonly selectedDate = signal<Date>(new Date(2026, 11, 20));
    protected readonly calendarMode = signal<PI_CALENDAR_MODE>('month');
    protected readonly compactDate = signal<Date>(new Date(2026, 11, 22));

    protected readonly selectedDateLabel = computed(() => {
        const d = this.selectedDate();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    });

    protected readonly eventsByDay: Readonly<Record<number, readonly string[]>> = {
        4: ['Design Sync'],
        10: ['v1.6 Release'],
        15: ['Sprint Review', 'QA Sign-off'],
        20: ['Pi UI Ship'],
        24: ['Holiday Eve'],
    };

    protected readonly disableWeekends = (date: Date): boolean =>
        date.getDay() === 0 || date.getDay() === 6;

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import {
    PI_CALENDAR_MODE,
    PiCalendar,
    PiCalendarDateCellDirective,
} from '@ng-pi/data-display/calendar';

@Component({
    selector: 'app-calendar-basic',
    imports: [PiCalendar, PiCalendarDateCellDirective],
    template: \`
        <pi-calendar [(value)]="selectedDate" [(mode)]="calendarMode">
            <ng-template piCalendarDateCell let-day="day" let-isCurrentMonth="isCurrentMonth">
                @if (isCurrentMonth && eventsByDay[day]; as events) {
                    @for (evt of events; track evt) {
                        <div class="truncate rounded bg-pi-sweet px-1.5 py-0.5 text-[11px] font-medium text-pi-on-sweet">
                            {{ evt }}
                        </div>
                    }
                }
            </ng-template>
        </pi-calendar>
    \`,
})
export class CalendarBasicComponent {
    readonly selectedDate = signal(new Date(2026, 11, 20));
    readonly calendarMode = signal<PI_CALENDAR_MODE>('month');
    readonly eventsByDay: Readonly<Record<number, readonly string[]>> = {
        4: ['Design Sync'],
        10: ['v1.6 Release'],
        15: ['Sprint Review', 'QA Sign-off'],
        20: ['Pi UI Ship'],
        24: ['Holiday Eve'],
    };
}`;

    protected readonly compactCode = `import { Component, signal } from '@angular/core';
import { PiCalendar } from '@ng-pi/data-display/calendar';

@Component({
    selector: 'app-calendar-compact',
    imports: [PiCalendar],
    template: \`
        <pi-calendar
            [(value)]="compactDate"
            [fullscreen]="false"
            [disabledDate]="disableWeekends"
        />
    \`,
})
export class CalendarCompactComponent {
    readonly compactDate = signal(new Date(2026, 11, 22));
    readonly disableWeekends = (date: Date): boolean =>
        date.getDay() === 0 || date.getDay() === 6;
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'Date', defaultValue: 'today', description: 'Selected local Date instance.' },
        { name: 'mode', kind: 'model', type: "'month' | 'year'", defaultValue: "'month'", description: 'Active calendar view panel.' },
        { name: 'fullscreen', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Toggles full-width schedule grid vs compact card layout.' },
        { name: 'firstDayOfWeek', kind: 'input', type: '0 | 1', defaultValue: '1', description: 'Week start day (1 = Monday, 0 = Sunday).' },
        { name: 'showHeader', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows month/year navigation, Today button, and mode toggle.' },
        { name: 'showTodayButton', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows quick jump Today action in header.' },
        { name: 'disabledDate', kind: 'input', type: '((date: Date) => boolean) | null', defaultValue: 'null', description: 'Predicate disabling specific dates from selection.' },
        { name: 'piCalendarDateCell', kind: 'slot', type: 'ng-template[piCalendarDateCell]', defaultValue: '—', description: 'Custom template rendered inside each day cell ($implicit, key, day, isToday, isSelected, isCurrentMonth, isDisabled).' },
        { name: 'piCalendarMonthCell', kind: 'slot', type: 'ng-template[piCalendarMonthCell]', defaultValue: '—', description: 'Custom template rendered inside each year-view month tile.' },
        { name: 'dateSelect', kind: 'output', type: 'Date', defaultValue: '—', description: 'Emitted when the user picks a date.' },
        { name: 'panelChange', kind: 'output', type: 'IPiCalendarPanelChangeEvent', defaultValue: '—', description: 'Emitted when navigating months/years or switching view mode.' },
    ];
}
