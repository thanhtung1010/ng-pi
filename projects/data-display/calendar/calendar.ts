import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import {
    IPiCalendarDateCellContext,
    IPiCalendarMonthCellContext,
    IPiCalendarPanelChangeEvent,
    PI_CALENDAR_FIRST_DAY,
    PI_CALENDAR_MODE,
} from './calendar.types';

const MONTH_NAMES: readonly string[] = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

const SHORT_MONTH_NAMES: readonly string[] = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

const WEEKDAYS_SUN_START: readonly string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_MON_START: readonly string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface IPiCalendarDayCellView {
    readonly key: string;
    readonly date: Date;
    readonly day: number;
    readonly isToday: boolean;
    readonly isSelected: boolean;
    readonly isCurrentMonth: boolean;
    readonly isDisabled: boolean;
    readonly classes: string;
    readonly ariaLabel: string;
    readonly context: IPiCalendarDateCellContext;
}

interface IPiCalendarMonthCellView {
    readonly month: number;
    readonly date: Date;
    readonly label: string;
    readonly isCurrentMonth: boolean;
    readonly isSelected: boolean;
    readonly classes: string;
    readonly context: IPiCalendarMonthCellContext;
}

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

@Directive({ selector: 'ng-template[piCalendarDateCell]' })
export class PiCalendarDateCellDirective {
    readonly templateRef = inject(TemplateRef<IPiCalendarDateCellContext>);
}

@Directive({ selector: 'ng-template[piCalendarMonthCell]' })
export class PiCalendarMonthCellDirective {
    readonly templateRef = inject(TemplateRef<IPiCalendarMonthCellContext>);
}

@Component({
    selector: 'pi-calendar',
    imports: [ButtonComponent, IconComponent, NgTemplateOutlet],
    templateUrl: './calendar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-calendar-host',
    },
})
export class PiCalendar {
    readonly value = model<Date>(startOfDay(new Date()));
    readonly mode = model<PI_CALENDAR_MODE>('month');
    readonly fullscreen = input(true, { transform: booleanAttribute });
    readonly firstDayOfWeek = input<PI_CALENDAR_FIRST_DAY>(1);
    readonly showHeader = input(true, { transform: booleanAttribute });
    readonly showTodayButton = input(true, { transform: booleanAttribute });
    readonly disabledDate = input<((date: Date) => boolean) | null>(null);
    readonly todayLabel = input<string>('Today');
    readonly monthLabel = input<string>('Month');
    readonly yearLabel = input<string>('Year');

    readonly dateSelect = output<Date>();
    readonly panelChange = output<IPiCalendarPanelChangeEvent>();

    protected readonly dateCellTemplate = contentChild(PiCalendarDateCellDirective);
    protected readonly monthCellTemplate = contentChild(PiCalendarMonthCellDirective);

    private readonly _today = startOfDay(new Date());
    private readonly _viewDate = signal<Date>(startOfDay(new Date()));

    protected readonly containerClasses = computed(() =>
        this.fullscreen() ? 'pi-calendar pi-calendar--fullscreen' : 'pi-calendar pi-calendar--card'
    );

    protected readonly weekdays = computed(() =>
        this.firstDayOfWeek() === 1 ? WEEKDAYS_MON_START : WEEKDAYS_SUN_START
    );

    protected readonly headerTitle = computed(() => {
        const view = this._viewDate();
        if (this.mode() === PI_CALENDAR_MODE.YEAR) {
            return String(view.getFullYear());
        }
        return `${MONTH_NAMES[view.getMonth()] ?? ''} ${view.getFullYear()}`;
    });

    protected readonly isMonthMode = computed(() => this.mode() === PI_CALENDAR_MODE.MONTH);
    protected readonly monthModeBtnClasses = computed(() =>
        this.isMonthMode()
            ? 'pi-calendar-mode-btn pi-calendar-mode-btn--active'
            : 'pi-calendar-mode-btn'
    );
    protected readonly yearModeBtnClasses = computed(() =>
        !this.isMonthMode()
            ? 'pi-calendar-mode-btn pi-calendar-mode-btn--active'
            : 'pi-calendar-mode-btn'
    );

    protected readonly dayCells = computed<readonly IPiCalendarDayCellView[]>(() => {
        const view = this._viewDate();
        const year = view.getFullYear();
        const month = view.getMonth();
        const selected = startOfDay(this.value());
        const disabledPredicate = this.disabledDate();
        const firstDay = this.firstDayOfWeek();

        const firstOfMonth = new Date(year, month, 1);
        const startOffset = (firstOfMonth.getDay() - firstDay + 7) % 7;
        const gridStart = new Date(year, month, 1 - startOffset);

        return Array.from({ length: 42 }, (_, idx) => {
            const date = new Date(
                gridStart.getFullYear(),
                gridStart.getMonth(),
                gridStart.getDate() + idx
            );
            const isCurrentMonth = date.getMonth() === month && date.getFullYear() === year;
            const isToday = isSameDay(date, this._today);
            const isSelected = isSameDay(date, selected);
            const isDisabled = disabledPredicate ? disabledPredicate(date) : false;

            const classes = ['pi-calendar-cell'];
            if (!isCurrentMonth) classes.push('pi-calendar-cell--outside');
            if (isToday) classes.push('pi-calendar-cell--today');
            if (isSelected) classes.push('pi-calendar-cell--selected');
            if (isDisabled) classes.push('pi-calendar-cell--disabled');

            const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
            const day = date.getDate();
            const context: IPiCalendarDateCellContext = {
                $implicit: date,
                key,
                day,
                isToday,
                isSelected,
                isCurrentMonth,
                isDisabled,
            };

            return {
                key,
                date,
                day,
                isToday,
                isSelected,
                isCurrentMonth,
                isDisabled,
                classes: classes.join(' '),
                ariaLabel: `${MONTH_NAMES[date.getMonth()] ?? ''} ${date.getDate()}, ${date.getFullYear()}`,
                context,
            };
        });
    });

    protected readonly monthCells = computed<readonly IPiCalendarMonthCellView[]>(() => {
        const view = this._viewDate();
        const year = view.getFullYear();
        const selected = startOfDay(this.value());

        return SHORT_MONTH_NAMES.map((label, month) => {
            const date = new Date(year, month, 1);
            const isCurrentMonth =
                this._today.getFullYear() === year && this._today.getMonth() === month;
            const isSelected = selected.getFullYear() === year && selected.getMonth() === month;
            const classes = ['pi-calendar-month-cell'];
            if (isCurrentMonth) classes.push('pi-calendar-month-cell--today');
            if (isSelected) classes.push('pi-calendar-month-cell--selected');

            const context: IPiCalendarMonthCellContext = {
                $implicit: date,
                month,
                year,
                label,
                isCurrentMonth,
                isSelected,
            };

            return {
                month,
                date,
                label,
                isCurrentMonth,
                isSelected,
                classes: classes.join(' '),
                context,
            };
        });
    });

    constructor() {
        effect(() => {
            const current = this.value();
            if (current instanceof Date && !Number.isNaN(current.getTime())) {
                this._viewDate.set(new Date(current.getFullYear(), current.getMonth(), 1));
            }
        });
    }

    protected prevPanel(): void {
        const current = this._viewDate();
        const next =
            this.mode() === PI_CALENDAR_MODE.YEAR
                ? new Date(current.getFullYear() - 1, current.getMonth(), 1)
                : new Date(current.getFullYear(), current.getMonth() - 1, 1);
        this._viewDate.set(next);
        this.panelChange.emit({ date: next, mode: this.mode() });
    }

    protected nextPanel(): void {
        const current = this._viewDate();
        const next =
            this.mode() === PI_CALENDAR_MODE.YEAR
                ? new Date(current.getFullYear() + 1, current.getMonth(), 1)
                : new Date(current.getFullYear(), current.getMonth() + 1, 1);
        this._viewDate.set(next);
        this.panelChange.emit({ date: next, mode: this.mode() });
    }

    protected goToday(): void {
        const today = startOfDay(new Date());
        this._viewDate.set(new Date(today.getFullYear(), today.getMonth(), 1));
        if (!this.disabledDate()?.(today)) {
            this.value.set(today);
            this.dateSelect.emit(today);
        }
        this.panelChange.emit({ date: today, mode: this.mode() });
    }

    protected setMode(nextMode: PI_CALENDAR_MODE): void {
        if (this.mode() === nextMode) return;
        this.mode.set(nextMode);
        this.panelChange.emit({ date: this._viewDate(), mode: nextMode });
    }

    protected onSelectDay(cell: IPiCalendarDayCellView): void {
        if (cell.isDisabled) return;
        const normalized = startOfDay(cell.date);
        this.value.set(normalized);
        this._viewDate.set(new Date(normalized.getFullYear(), normalized.getMonth(), 1));
        this.dateSelect.emit(normalized);
    }

    protected onSelectMonth(cell: IPiCalendarMonthCellView): void {
        const selected = this.value();
        const maxDayInMonth = new Date(cell.date.getFullYear(), cell.month + 1, 0).getDate();
        const targetDay = Math.min(selected.getDate(), maxDayInMonth);
        const nextDate = new Date(cell.date.getFullYear(), cell.month, targetDay);

        this._viewDate.set(new Date(cell.date.getFullYear(), cell.month, 1));
        if (!this.disabledDate()?.(nextDate)) {
            this.value.set(nextDate);
            this.dateSelect.emit(nextDate);
        }
        this.mode.set('month');
        this.panelChange.emit({ date: nextDate, mode: 'month' });
    }

    protected onGridKeyDown(event: KeyboardEvent): void {
        if (!this.isMonthMode()) return;
        let deltaDays = 0;
        switch (event.key) {
            case 'ArrowLeft':
                deltaDays = -1;
                break;
            case 'ArrowRight':
                deltaDays = 1;
                break;
            case 'ArrowUp':
                deltaDays = -7;
                break;
            case 'ArrowDown':
                deltaDays = 7;
                break;
            default:
                return;
        }
        event.preventDefault();
        const current = startOfDay(this.value());
        const candidate = new Date(
            current.getFullYear(),
            current.getMonth(),
            current.getDate() + deltaDays
        );
        if (this.disabledDate()?.(candidate)) return;
        this.value.set(candidate);
        this._viewDate.set(new Date(candidate.getFullYear(), candidate.getMonth(), 1));
        this.dateSelect.emit(candidate);
    }
}
