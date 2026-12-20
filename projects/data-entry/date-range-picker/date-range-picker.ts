import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiDateRangeCell,
    IPiDateRangePreset,
    IPiDateRangeValue,
    PI_DATE_RANGE_PICKER_SIZE,
    PI_DATE_RANGE_PICKER_STATUS,
} from './date-range-picker.types';

const DEFAULT_WEEKDAYS: readonly string[] = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DEFAULT_MONTHS: readonly string[] = [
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

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

function formatYmd(year: number, monthIndex: number, day: number): string {
    return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseYmd(iso: string | null | undefined): { year: number; month: number; day: number } | null {
    if (!iso) return null;
    const match = iso.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    return {
        year: Number(match[1]),
        month: Number(match[2]) - 1,
        day: Number(match[3]),
    };
}

function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
    const d = new Date(year, month + delta, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
}

function buildMonthGrid(
    year: number,
    month: number,
    todayIso: string,
    startIso: string | null,
    endIso: string | null,
    hoverIso: string | null,
    minDate: string | null,
    maxDate: string | null,
    disabledDate: ((iso: string) => boolean) | null
): readonly IPiDateRangeCell[] {
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    const previewStart =
        startIso && !endIso && hoverIso
            ? hoverIso < startIso
                ? hoverIso
                : startIso
            : null;
    const previewEnd =
        startIso && !endIso && hoverIso
            ? hoverIso < startIso
                ? startIso
                : hoverIso
            : null;

    const cells: IPiDateRangeCell[] = [];
    for (let slot = 0; slot < 42; slot++) {
        let cy = year;
        let cm = month;
        let cd: number;
        let inMonth = true;

        if (slot < firstDayOfWeek) {
            const prev = addMonths(year, month, -1);
            cy = prev.year;
            cm = prev.month;
            cd = daysInPrev - firstDayOfWeek + slot + 1;
            inMonth = false;
        } else if (slot >= firstDayOfWeek + daysInMonth) {
            const next = addMonths(year, month, 1);
            cy = next.year;
            cm = next.month;
            cd = slot - (firstDayOfWeek + daysInMonth) + 1;
            inMonth = false;
        } else {
            cd = slot - firstDayOfWeek + 1;
        }

        const iso = formatYmd(cy, cm, cd);
        const disabled =
            Boolean(minDate && iso < minDate) ||
            Boolean(maxDate && iso > maxDate) ||
            Boolean(disabledDate && disabledDate(iso));

        const isStart = Boolean(inMonth && startIso && iso === startIso);
        const isEnd = Boolean(inMonth && endIso && iso === endIso);
        const inRange = Boolean(
            inMonth && startIso && endIso && iso > startIso && iso < endIso
        );
        const inPreview = Boolean(
            inMonth &&
                previewStart &&
                previewEnd &&
                iso >= previewStart &&
                iso <= previewEnd &&
                iso !== startIso
        );
        const isToday = iso === todayIso;

        const classes = ['pi-date-range-cell'];
        if (!inMonth) classes.push('pi-date-range-cell--outside');
        if (disabled) classes.push('pi-date-range-cell--disabled');
        if (isToday) classes.push('pi-date-range-cell--today');
        if (isStart) classes.push('pi-date-range-cell--start');
        if (isEnd) classes.push('pi-date-range-cell--end');
        if (inRange) classes.push('pi-date-range-cell--in-range');
        if (inPreview) classes.push('pi-date-range-cell--in-preview');

        cells.push({
            iso,
            day: cd,
            inMonth,
            isToday,
            isStart,
            isEnd,
            inRange,
            inPreview,
            disabled,
            classes: classes.join(' '),
        });
    }

    return cells;
}

@Component({
    selector: 'pi-date-range-picker',
    imports: [IconComponent],
    templateUrl: './date-range-picker.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiDateRangePicker),
            multi: true,
        },
        providePiFormControlBridge(() => PiDateRangePicker),
    ],
    host: {
        class: 'pi-date-range-picker-host',
    },
})
export class PiDateRangePicker
    implements ControlValueAccessor, FormValueControl<IPiDateRangeValue | null>
{
    private readonly _overlay = inject(PiOverlayService);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<IPiDateRangeValue | null>(null);
    readonly startPlaceholder = input<string>('Start date');
    readonly endPlaceholder = input<string>('End date');
    readonly separator = input<string>('→');
    readonly size = input<PI_DATE_RANGE_PICKER_SIZE>('md');
    readonly status = input<PI_DATE_RANGE_PICKER_STATUS>('default');
    readonly clearable = input(true, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly minDate = input<string | null>(null);
    readonly maxDate = input<string | null>(null);
    readonly disabledDate = input<((isoDate: string) => boolean) | null>(null);
    readonly presets = input<readonly IPiDateRangePreset[]>([]);
    readonly weekdays = input<readonly string[]>(DEFAULT_WEEKDAYS);
    readonly months = input<readonly string[]>(DEFAULT_MONTHS);
    readonly clearAriaLabel = input<string>('Clear date range');

    readonly rangeChange = output<IPiDateRangeValue | null>();
    readonly touch = output<void>();

    private readonly _now = new Date();
    protected readonly todayIso = formatYmd(
        this._now.getFullYear(),
        this._now.getMonth(),
        this._now.getDate()
    );

    protected readonly open = signal(false);
    protected readonly leftYear = signal(this._now.getFullYear());
    protected readonly leftMonth = signal(this._now.getMonth());
    protected readonly draftStart = signal<string | null>(null);
    protected readonly draftEnd = signal<string | null>(null);
    protected readonly hoverIso = signal<string | null>(null);
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: IPiDateRangeValue | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly startText = computed(() => this.value()?.start ?? '');
    protected readonly endText = computed(() => this.value()?.end ?? '');
    protected readonly hasValue = computed(() => Boolean(this.startText() || this.endText()));

    protected readonly rightCalendar = computed(() =>
        addMonths(this.leftYear(), this.leftMonth(), 1)
    );

    protected readonly leftMonthTitle = computed(
        () => `${this.months()[this.leftMonth()] ?? ''} ${this.leftYear()}`
    );

    protected readonly rightMonthTitle = computed(() => {
        const right = this.rightCalendar();
        return `${this.months()[right.month] ?? ''} ${right.year}`;
    });

    protected readonly leftCells = computed(() =>
        buildMonthGrid(
            this.leftYear(),
            this.leftMonth(),
            this.todayIso,
            this.draftStart(),
            this.draftEnd(),
            this.hoverIso(),
            this.minDate(),
            this.maxDate(),
            this.disabledDate()
        )
    );

    protected readonly rightCells = computed(() => {
        const right = this.rightCalendar();
        return buildMonthGrid(
            right.year,
            right.month,
            this.todayIso,
            this.draftStart(),
            this.draftEnd(),
            this.hoverIso(),
            this.minDate(),
            this.maxDate(),
            this.disabledDate()
        );
    });

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-date-range-trigger', `pi-date-range-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-date-range-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-date-range-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-date-range-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-date-range-trigger--open');
        }
        return classes.join(' ');
    });

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.close(),
            });
            onCleanup(unbind);
        });
    }

    writeValue(value: IPiDateRangeValue | null): void {
        this.value.set(value ? { start: value.start ?? null, end: value.end ?? null } : null);
    }

    registerOnChange(fn: (value: IPiDateRangeValue | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected toggleOpen(): void {
        if (this.isDisabled()) return;
        if (this.open()) {
            this.close();
            return;
        }

        const current = this.value();
        this.draftStart.set(current?.start ?? null);
        this.draftEnd.set(current?.end ?? null);
        this.hoverIso.set(null);

        const parsed = parseYmd(current?.start);
        if (parsed) {
            this.leftYear.set(parsed.year);
            this.leftMonth.set(parsed.month);
        }
        this.open.set(true);
    }

    protected close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.hoverIso.set(null);
        this._onTouched();
        this.touch.emit();
    }

    protected prevMonth(): void {
        const prev = addMonths(this.leftYear(), this.leftMonth(), -1);
        this.leftYear.set(prev.year);
        this.leftMonth.set(prev.month);
    }

    protected nextMonth(): void {
        const next = addMonths(this.leftYear(), this.leftMonth(), 1);
        this.leftYear.set(next.year);
        this.leftMonth.set(next.month);
    }

    protected prevYear(): void {
        this.leftYear.update((y) => y - 1);
    }

    protected nextYear(): void {
        this.leftYear.update((y) => y + 1);
    }

    protected onCellHover(cell: IPiDateRangeCell): void {
        if (!cell.inMonth || cell.disabled) return;
        if (this.draftStart() && !this.draftEnd()) {
            this.hoverIso.set(cell.iso);
        }
    }

    protected onCellClick(cell: IPiDateRangeCell): void {
        if (this.isDisabled() || !cell.inMonth || cell.disabled) return;
        const start = this.draftStart();
        const end = this.draftEnd();

        if (!start || (start && end)) {
            this.draftStart.set(cell.iso);
            this.draftEnd.set(null);
            this.hoverIso.set(null);
            return;
        }

        const ordered: IPiDateRangeValue =
            cell.iso < start
                ? { start: cell.iso, end: start }
                : { start, end: cell.iso };

        this.draftStart.set(ordered.start);
        this.draftEnd.set(ordered.end);
        this._commit(ordered);
        this.close();
    }

    protected onSelectPreset(preset: IPiDateRangePreset): void {
        if (this.isDisabled()) return;
        this.draftStart.set(preset.value.start);
        this.draftEnd.set(preset.value.end);
        const parsed = parseYmd(preset.value.start);
        if (parsed) {
            this.leftYear.set(parsed.year);
            this.leftMonth.set(parsed.month);
        }
        this._commit(preset.value);
        this.close();
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.draftStart.set(null);
        this.draftEnd.set(null);
        this._commit(null);
    }

    protected onTriggerKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled()) return;
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault();
            if (!this.open()) {
                this.toggleOpen();
            }
        } else if (event.key === 'Escape' && this.open()) {
            event.preventDefault();
            this.close();
        }
    }

    private _commit(next: IPiDateRangeValue | null): void {
        this.value.set(next);
        this._onChange(next);
        this.rangeChange.emit(next);
        this._onTouched();
        this.touch.emit();
    }
}
