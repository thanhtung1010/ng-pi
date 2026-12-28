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
    untracked,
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
import { formatYmd } from '@ng-pi/base/utils';
import {
    DEFAULT_MONTHS,
    DEFAULT_WEEKDAYS,
} from './date-range-picker.constant';
import {
    IPiDateRangeCell,
    IPiDateRangePreset,
    IPiDateRangeValue,
    PI_DATE_RANGE_PICKER_SIZE,
    PI_DATE_RANGE_PICKER_STATUS,
} from './date-range-picker.types';
import {
    addMonths,
    buildMonthGrid,
    isIsoDateDisabled,
    normalizeIsoDate,
    parseYmd,
} from './date-range-picker.util';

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
    protected readonly triggerTabIndex = computed(() => (this.isDisabled() ? -1 : 0));

    protected readonly normalizedMinDate = computed(() => normalizeIsoDate(this.minDate()));
    protected readonly normalizedMaxDate = computed(() => normalizeIsoDate(this.maxDate()));

    protected readonly startText = computed(() => this.value()?.start ?? '');
    protected readonly endText = computed(() => this.value()?.end ?? '');
    protected readonly hasValue = computed(() => Boolean(this.startText() || this.endText()));
    protected readonly showClearButton = computed(
        () => this.clearable() && this.hasValue() && !this.isDisabled()
    );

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
            this.normalizedMinDate(),
            this.normalizedMaxDate(),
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
            this.normalizedMinDate(),
            this.normalizedMaxDate(),
            this.disabledDate()
        );
    });

    protected readonly presetViews = computed(() => {
        const cur = this.value();
        const curStart = normalizeIsoDate(cur?.start);
        const curEnd = normalizeIsoDate(cur?.end);
        const minIso = this.normalizedMinDate();
        const maxIso = this.normalizedMaxDate();
        const pred = this.disabledDate();

        return this.presets().map((preset) => {
            const rawStart = normalizeIsoDate(preset.value.start);
            const rawEnd = normalizeIsoDate(preset.value.end);
            const start = rawStart && rawEnd && rawStart > rawEnd ? rawEnd : rawStart;
            const end = rawStart && rawEnd && rawStart > rawEnd ? rawStart : rawEnd;

            const disabled =
                Boolean(start && isIsoDateDisabled(start, minIso, maxIso, pred)) ||
                Boolean(end && isIsoDateDisabled(end, minIso, maxIso, pred));
            const active = Boolean(start && end && curStart === start && curEnd === end);

            const classes = ['pi-date-range-preset-btn'];
            if (active) classes.push('pi-date-range-preset-btn--active');
            if (disabled) classes.push('pi-date-range-preset-btn--disabled');

            return {
                label: preset.label,
                raw: preset,
                disabled,
                active,
                classes: classes.join(' '),
            };
        });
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
        effect(() => {
            const current = this.value();
            this.draftStart.set(current?.start ?? null);
            this.draftEnd.set(current?.end ?? null);
            this.hoverIso.set(null);
        });

        effect(() => {
            if (this.isDisabled() && untracked(() => this.open())) {
                this.open.set(false);
                this.hoverIso.set(null);
            }
        });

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
        const next = value ? { start: value.start ?? null, end: value.end ?? null } : null;
        this.value.set(next);
        this.draftStart.set(next?.start ?? null);
        this.draftEnd.set(next?.end ?? null);
        this.hoverIso.set(null);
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

    focus(options?: FocusOptions): void {
        this.triggerRef()?.nativeElement.focus(options);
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

        const parsed = parseYmd(current?.start) ?? parseYmd(current?.end);
        if (parsed) {
            this.leftYear.set(parsed.year);
            this.leftMonth.set(parsed.month);
        }
        this.open.set(true);
    }

    protected close(emitTouch = true): void {
        if (!this.open()) return;
        this.open.set(false);
        this.hoverIso.set(null);
        if (emitTouch) {
            this._onTouched();
            this.touch.emit();
        }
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

    protected onCalendarsMouseLeave(): void {
        if (this.hoverIso() !== null) {
            this.hoverIso.set(null);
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
        this.close(false);
    }

    protected onSelectPreset(preset: IPiDateRangePreset): void {
        if (this.isDisabled()) return;
        const normStart = normalizeIsoDate(preset.value.start);
        const normEnd = normalizeIsoDate(preset.value.end);
        const minIso = this.normalizedMinDate();
        const maxIso = this.normalizedMaxDate();
        const pred = this.disabledDate();
        if (
            (normStart && isIsoDateDisabled(normStart, minIso, maxIso, pred)) ||
            (normEnd && isIsoDateDisabled(normEnd, minIso, maxIso, pred))
        ) {
            return;
        }

        const ordered: IPiDateRangeValue =
            normStart && normEnd && normStart > normEnd
                ? { start: normEnd, end: normStart }
                : {
                      start: normStart ?? preset.value.start,
                      end: normEnd ?? preset.value.end,
                  };

        this.draftStart.set(ordered.start);
        this.draftEnd.set(ordered.end);
        this.hoverIso.set(null);
        const parsed = parseYmd(ordered.start) ?? parseYmd(ordered.end);
        if (parsed) {
            this.leftYear.set(parsed.year);
            this.leftMonth.set(parsed.month);
        }
        this._commit(ordered);
        this.close(false);
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.draftStart.set(null);
        this.draftEnd.set(null);
        this.hoverIso.set(null);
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
