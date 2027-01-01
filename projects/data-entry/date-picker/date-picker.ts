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
    PI_DATE_VALUE_FORMAT,
    PiDateValueFormat,
    formatDateValue,
    formatYmd,
    hasIsoTimeComponent,
} from '@ng-pi/base/utils';
import {
    MONTHS,
    WEEKDAYS,
} from './date-picker.constant';
import {
    IPiDatePreset,
    IPiDateRange,
    PI_DATE_PICKER_MODE,
    PI_DATE_PICKER_SIZE,
} from './date-picker.types';
import {
    buildDateValueFromYmd,
    formatDisplayFromRaw,
    formatRawToValueFormat,
    parseToDate,
    toLocalYmd,
} from './date-picker.util';

@Component({
    selector: 'pi-date-picker',
    imports: [IconComponent],
    templateUrl: './date-picker.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiDatePicker),
            multi: true,
        },
        providePiFormControlBridge(() => PiDatePicker),
    ],
    host: {
        class: 'pi-date-picker-host',
    },
})
export class PiDatePicker
    implements ControlValueAccessor, FormValueControl<string | IPiDateRange | null>
{
    private readonly _overlay = inject(PiOverlayService);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly mode = input<PI_DATE_PICKER_MODE>('single');
    readonly value = model<string | IPiDateRange | null>(null);
    readonly valueFormat = input<PiDateValueFormat>(PI_DATE_VALUE_FORMAT.ISO);
    readonly placeholder = input<string>('YYYY-MM-DD');
    readonly format = input<string>('YYYY-MM-DD');
    readonly allowInput = input(true, { transform: booleanAttribute });
    readonly size = input<PI_DATE_PICKER_SIZE>('md');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly minDate = input<string | null>(null);
    readonly maxDate = input<string | null>(null);
    readonly disabledDate = input<((isoDate: string) => boolean) | null>(null);
    readonly presets = input<readonly IPiDatePreset[]>([]);

    readonly touch = output<void>();
    readonly weekdays = input<readonly string[]>(WEEKDAYS);
    readonly months = input<readonly string[]>(MONTHS);
    readonly toggleAriaLabel = input<string>('Toggle calendar');
    readonly prevMonthAriaLabel = input<string>('Previous month');
    readonly nextMonthAriaLabel = input<string>('Next month');

    protected readonly open = signal(false);
    protected readonly focused = signal(false);
    protected readonly focusedIso = signal<string | null>(null);
    protected readonly inputText = signal('');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    private readonly _now = new Date();
    protected readonly viewYear = signal(this._now.getFullYear());
    protected readonly viewMonth = signal(this._now.getMonth());
    protected readonly todayIso = formatYmd(
        this._now.getFullYear(),
        this._now.getMonth(),
        this._now.getDate()
    );

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | IPiDateRange | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        effect(() => {
            const text = this.displayText();
            if (!this.focused()) {
                this.inputText.set(text);
            }
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            this._syncCalendarViewFromValue();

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
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isEditableInput = computed(
        () => this.allowInput() && this.mode() === 'single'
    );
    protected readonly monthLabel = computed(
        () => `${this.months()[this.viewMonth()]} ${this.viewYear()}`
    );

    protected readonly displayText = computed(() => {
        const v = this.value();
        const pattern = this.format();
        if (!v) return '';
        if (typeof v === 'string') return formatDisplayFromRaw(v, pattern);
        const startText = formatDisplayFromRaw(v.start, pattern);
        const endText = formatDisplayFromRaw(v.end, pattern);
        if (startText && endText) return `${startText} → ${endText}`;
        return startText;
    });

    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-date-picker-trigger', `pi-date-picker-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-date-picker-trigger--disabled');
        } else {
            if (!this.isEditableInput()) classes.push('pi-date-picker-trigger--readonly');
            if (this.isInvalid()) classes.push('pi-date-picker-trigger--error');
            else if (this.status() === 'warning') classes.push('pi-date-picker-trigger--warning');
            if (this.open() || this.focused()) classes.push('pi-date-picker-trigger--focused');
        }
        return classes.join(' ');
    });

    protected readonly inputClasses = computed(() => {
        const classes = ['pi-date-picker-input'];
        if (this.isDisabled()) {
            classes.push('pi-date-picker-input--disabled');
        } else if (!this.isEditableInput()) {
            classes.push('pi-date-picker-input--readonly');
        }
        return classes.join(' ');
    });

    protected readonly calendarCells = computed(() => {
        const y = this.viewYear();
        const m = this.viewMonth();
        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();

        const val = this.value();
        const singleYmd = typeof val === 'string' ? toLocalYmd(val) : null;
        const rangeStart = typeof val === 'object' && val ? toLocalYmd(val.start) : null;
        const rangeEnd = typeof val === 'object' && val ? toLocalYmd(val.end) : null;

        const minIso = toLocalYmd(this.minDate());
        const maxIso = toLocalYmd(this.maxDate());
        const disabledPredicate = this.disabledDate();
        const activeFocus = this.focusedIso() ?? singleYmd ?? rangeStart ?? this.todayIso;

        const cells: Array<{
            key: string;
            day: number | null;
            iso: string;
            disabled: boolean;
            tabIndex: number;
            classes: string;
        }> = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push({
                key: `empty-${i}`,
                day: null,
                iso: '',
                disabled: true,
                tabIndex: -1,
                classes: 'pi-date-picker-cell-empty',
            });
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const iso = formatYmd(y, m, d);
            const isDisabled =
                Boolean(minIso && iso < minIso) ||
                Boolean(maxIso && iso > maxIso) ||
                Boolean(disabledPredicate && disabledPredicate(iso));
            const isSelected = iso === singleYmd || iso === rangeStart || iso === rangeEnd;
            const inRange = Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);
            const isToday = iso === this.todayIso;

            const classes = ['pi-date-picker-day'];
            if (isDisabled) {
                classes.push('pi-date-picker-day--disabled');
            } else if (isSelected) {
                classes.push('pi-date-picker-day--selected');
            } else if (inRange) {
                classes.push('pi-date-picker-day--in-range');
            } else if (isToday) {
                classes.push('pi-date-picker-day--today');
            }

            cells.push({
                key: iso,
                day: d,
                iso,
                disabled: isDisabled,
                tabIndex: iso === activeFocus ? 0 : -1,
                classes: classes.join(' '),
            });
        }

        return cells;
    });

    protected toggle(event?: Event): void {
        event?.stopPropagation();
        if (!this.isDisabled()) this.open.update((v) => !v);
    }

    protected onTriggerClick(): void {
        if (this.isDisabled()) return;
        if (!this.isEditableInput()) {
            this.open.update((v) => !v);
        } else if (!this.open()) {
            this.open.set(true);
        }
    }

    protected onTriggerInputClick(event?: Event): void {
        event?.stopPropagation();
        this.onTriggerClick();
    }

    protected onInputFocus(): void {
        if (!this.isEditableInput()) return;
        this.focused.set(true);
    }

    protected onInputBlur(): void {
        if (!this.isEditableInput()) return;
        this.focused.set(false);
        this._commitManualInput();
        this._onTouched();
        this.touch.emit();
    }

    protected onDateInput(event: Event): void {
        if (this.isDisabled() || !this.isEditableInput()) return;
        const inputEl = event.target as HTMLInputElement;
        this.inputText.set(inputEl.value);
    }

    protected onInputKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled() || !this.isEditableInput()) return;
        if (event.key === 'Escape') {
            this.inputText.set(this.displayText());
            this.open.set(false);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            this._commitManualInput();
            this.open.set(false);
        }
    }

    protected prevMonth(): void {
        if (this.viewMonth() === 0) {
            this.viewMonth.set(11);
            this.viewYear.update((y) => y - 1);
        } else {
            this.viewMonth.update((m) => m - 1);
        }
    }

    protected nextMonth(): void {
        if (this.viewMonth() === 11) {
            this.viewMonth.set(0);
            this.viewYear.update((y) => y + 1);
        } else {
            this.viewMonth.update((m) => m + 1);
        }
    }

    protected isDateDisabled(iso: string): boolean {
        const minIso = toLocalYmd(this.minDate());
        const maxIso = toLocalYmd(this.maxDate());
        const pred = this.disabledDate();
        return (
            Boolean(minIso && iso < minIso) ||
            Boolean(maxIso && iso > maxIso) ||
            Boolean(pred && pred(iso))
        );
    }

    protected selectPreset(preset: IPiDatePreset): void {
        if (this.isDisabled()) return;
        const fmt = this.valueFormat();
        if (typeof preset.value === 'string') {
            this._commit(formatRawToValueFormat(preset.value, fmt) ?? preset.value);
        } else {
            this._commit({
                start: formatRawToValueFormat(preset.value.start, fmt) ?? preset.value.start,
                end: formatRawToValueFormat(preset.value.end, fmt) ?? preset.value.end,
            });
        }
        this.open.set(false);
    }

    protected onCalendarKeyDown(event: KeyboardEvent, currentIso: string): void {
        const parts = currentIso.split('-').map(Number);
        if (parts.length !== 3) return;
        const date = new Date(parts[0], parts[1] - 1, parts[2]);

        switch (event.key) {
            case 'ArrowLeft':
                date.setDate(date.getDate() - 1);
                break;
            case 'ArrowRight':
                date.setDate(date.getDate() + 1);
                break;
            case 'ArrowUp':
                date.setDate(date.getDate() - 7);
                break;
            case 'ArrowDown':
                date.setDate(date.getDate() + 7);
                break;
            case 'PageUp':
                date.setMonth(date.getMonth() - 1);
                break;
            case 'PageDown':
                date.setMonth(date.getMonth() + 1);
                break;
            case 'Home':
                date.setDate(1);
                break;
            case 'End':
                date.setMonth(date.getMonth() + 1, 0);
                break;
            default:
                return;
        }

        event.preventDefault();
        const nextIso = formatYmd(date.getFullYear(), date.getMonth(), date.getDate());
        this.viewYear.set(date.getFullYear());
        this.viewMonth.set(date.getMonth());
        this.focusedIso.set(nextIso);

        queueMicrotask(() => {
            const btn = this.panelRef()?.nativeElement.querySelector<HTMLButtonElement>(
                `button[data-iso="${nextIso}"]`
            );
            btn?.focus({ preventScroll: true });
        });
    }

    protected selectDay(ymd: string): void {
        if (!ymd || this.isDateDisabled(ymd)) return;
        const fmt = this.valueFormat();
        if (this.mode() === 'single') {
            const existing = typeof this.value() === 'string' ? (this.value() as string) : null;
            this._commit(buildDateValueFromYmd(ymd, existing, fmt));
            this.open.set(false);
            return;
        }

        const cur = this.value();
        const range: IPiDateRange =
            typeof cur === 'object' && cur ? cur : { start: null, end: null };
        const startYmd = toLocalYmd(range.start);

        if (!startYmd || (startYmd && range.end)) {
            this._commit({ start: buildDateValueFromYmd(ymd, range.start, fmt), end: null });
        } else if (ymd < startYmd) {
            this._commit({
                start: buildDateValueFromYmd(ymd, null, fmt),
                end: buildDateValueFromYmd(startYmd, range.start, fmt),
            });
            this.open.set(false);
        } else {
            this._commit({
                start: buildDateValueFromYmd(startYmd, range.start, fmt),
                end: buildDateValueFromYmd(ymd, range.end, fmt),
            });
            this.open.set(false);
        }
    }

    private _commitManualInput(): void {
        const raw = this.inputText().trim();
        if (!raw) {
            this._commit(null);
            return;
        }
        const parsed = parseToDate(raw, this.format());
        if (!parsed) {
            this.inputText.set(this.displayText());
            return;
        }
        const ymd = formatYmd(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
        if (this.isDateDisabled(ymd)) {
            this.inputText.set(this.displayText());
            return;
        }
        const fmt = this.valueFormat();
        if (hasIsoTimeComponent(raw)) {
            this._commit(formatDateValue(parsed, fmt));
        } else {
            const existing = typeof this.value() === 'string' ? (this.value() as string) : null;
            this._commit(buildDateValueFromYmd(ymd, existing, fmt));
        }
        this._syncCalendarViewFromValue();
    }

    private _syncCalendarViewFromValue(): void {
        const v = this.value();
        const raw = typeof v === 'string' ? v : v?.start ?? null;
        const d = parseToDate(raw);
        if (d) {
            this.viewYear.set(d.getFullYear());
            this.viewMonth.set(d.getMonth());
        }
    }

    private _commit(val: string | IPiDateRange | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
        this.touch.emit();
    }

    writeValue(value: string | IPiDateRange | null): void {
        this.value.set(value);
        this.inputText.set(this.displayText());
    }

    registerOnChange(fn: (value: string | IPiDateRange | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
