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
import { PI_DATE_VALUE_FORMAT, PiDateValueFormat, formatYmd } from '@ng-pi/base/utils';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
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
    formatRangeDateValue,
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
    readonly valueFormat = input<PiDateValueFormat>(PI_DATE_VALUE_FORMAT.ISO);
    readonly startPlaceholder = input<string>('YYYY-MM-DD');
    readonly endPlaceholder = input<string>('YYYY-MM-DD');
    readonly editable = input(true, { transform: booleanAttribute });
    readonly separatorIcon = input<string>('arrow-right');
    readonly separator = input<string | null>(null);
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
    private readonly _initialRight = addMonths(this._now.getFullYear(), this._now.getMonth(), 1);
    protected readonly todayIso = formatYmd(
        this._now.getFullYear(),
        this._now.getMonth(),
        this._now.getDate()
    );

    protected readonly open = signal(false);
    protected readonly leftYear = signal(this._now.getFullYear());
    protected readonly leftMonth = signal(this._now.getMonth());
    protected readonly rightYear = signal(this._initialRight.year);
    protected readonly rightMonth = signal(this._initialRight.month);
    protected readonly draftStart = signal<string | null>(null);
    protected readonly draftEnd = signal<string | null>(null);
    protected readonly startInputText = signal('');
    protected readonly endInputText = signal('');
    protected readonly startInputInvalid = signal(false);
    protected readonly endInputInvalid = signal(false);
    protected readonly hoverIso = signal<string | null>(null);
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly startInputRef = viewChild<ElementRef<HTMLInputElement>>('startInputRef');
    protected readonly endInputRef = viewChild<ElementRef<HTMLInputElement>>('endInputRef');

    private _onChange: (value: IPiDateRangeValue | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () =>
            this.invalid() ||
            this.status() === 'error' ||
            this.startInputInvalid() ||
            this.endInputInvalid() ||
            Boolean(this._formField?.isInvalid())
    );
    protected readonly triggerTabIndex = computed(() => (this.isDisabled() ? -1 : 0));

    protected readonly normalizedMinDate = computed(() => normalizeIsoDate(this.minDate()));
    protected readonly normalizedMaxDate = computed(() => normalizeIsoDate(this.maxDate()));

    protected readonly startText = computed(() => normalizeIsoDate(this.value()?.start) ?? '');
    protected readonly endText = computed(() => normalizeIsoDate(this.value()?.end) ?? '');
    protected readonly hasValue = computed(() =>
        Boolean(this.startText() || this.endText() || this.startInputText() || this.endInputText())
    );
    protected readonly showClearButton = computed(
        () => this.clearable() && this.hasValue() && !this.isDisabled()
    );
    protected readonly hasCustomSeparator = computed(() =>
        Boolean(this.separator()?.trim())
    );
    protected readonly inputClasses = computed(() =>
        this.editable()
            ? 'pi-date-range-input'
            : 'pi-date-range-input pi-date-range-input--readonly'
    );

    protected readonly leftMonthTitle = computed(
        () => `${this.months()[this.leftMonth()] ?? ''} ${this.leftYear()}`
    );

    protected readonly rightMonthTitle = computed(
        () => `${this.months()[this.rightMonth()] ?? ''} ${this.rightYear()}`
    );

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

    protected readonly rightCells = computed(() =>
        buildMonthGrid(
            this.rightYear(),
            this.rightMonth(),
            this.todayIso,
            this.draftStart(),
            this.draftEnd(),
            this.hoverIso(),
            this.normalizedMinDate(),
            this.normalizedMaxDate(),
            this.disabledDate()
        )
    );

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
            const s = normalizeIsoDate(current?.start);
            const e = normalizeIsoDate(current?.end);
            this.draftStart.set(s);
            this.draftEnd.set(e);
            this.startInputText.set(s ?? '');
            this.endInputText.set(e ?? '');
            this.startInputInvalid.set(false);
            this.endInputInvalid.set(false);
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
                restoreFocus: false,
                onReposition: updatePosition,
                onDismiss: () => this.close(),
            });
            onCleanup(unbind);
        });
    }

    writeValue(value: IPiDateRangeValue | null): void {
        const fmt = this.valueFormat();
        const next = value
            ? {
                  start: formatRangeDateValue(value.start, fmt) ?? value.start ?? null,
                  end: formatRangeDateValue(value.end, fmt) ?? value.end ?? null,
              }
            : null;
        const startYmd = normalizeIsoDate(next?.start);
        const endYmd = normalizeIsoDate(next?.end);
        this.value.set(next);
        this.draftStart.set(startYmd);
        this.draftEnd.set(endYmd);
        this.startInputText.set(startYmd ?? '');
        this.endInputText.set(endYmd ?? '');
        this.startInputInvalid.set(false);
        this.endInputInvalid.set(false);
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
        const inputEl = this.startInputRef()?.nativeElement;
        if (inputEl) {
            inputEl.focus(options);
            return;
        }
        this.triggerRef()?.nativeElement.focus(options);
    }

    protected openPanel(): void {
        if (this.isDisabled() || this.open()) return;
        const current = this.value();
        const startYmd = normalizeIsoDate(current?.start);
        const endYmd = normalizeIsoDate(current?.end);
        this.draftStart.set(startYmd);
        this.draftEnd.set(endYmd);
        this.hoverIso.set(null);
        this._syncPanelsToRange(startYmd, endYmd);
        this.open.set(true);
    }

    protected toggleOpen(): void {
        if (this.isDisabled()) return;
        if (this.open()) {
            this.close();
            return;
        }
        this.openPanel();
    }

    protected onTriggerClick(event: MouseEvent): void {
        if (this.isDisabled()) return;
        const target = event.target as HTMLElement | null;
        if (target?.tagName === 'INPUT' && this.editable()) {
            this.openPanel();
            return;
        }
        this.toggleOpen();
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

    protected onStartInput(event: Event): void {
        if (this.isDisabled() || !this.editable()) return;
        const raw = (event.target as HTMLInputElement).value;
        this.startInputText.set(raw);
        this._tryLiveParse('start', raw);
    }

    protected onEndInput(event: Event): void {
        if (this.isDisabled() || !this.editable()) return;
        const raw = (event.target as HTMLInputElement).value;
        this.endInputText.set(raw);
        this._tryLiveParse('end', raw);
    }

    protected onStartBlur(): void {
        if (!this.editable()) return;
        this._commitTypedInput('start');
    }

    protected onEndBlur(): void {
        if (!this.editable()) return;
        this._commitTypedInput('end');
    }

    protected onFieldFocus(): void {
        if (this.isDisabled() || !this.editable()) return;
        this.openPanel();
    }

    protected onFieldKeyDown(event: KeyboardEvent, field: 'start' | 'end'): void {
        if (this.isDisabled()) return;
        if (!this.editable()) {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
                event.preventDefault();
                if (!this.open()) {
                    this.openPanel();
                }
            } else if (event.key === 'Escape' && this.open()) {
                event.preventDefault();
                this.close();
            }
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            this._commitTypedInput(field);
            if (field === 'start') {
                this.endInputRef()?.nativeElement.focus();
            } else {
                this.close(false);
            }
            return;
        }
        if (event.key === 'Escape' && this.open()) {
            event.preventDefault();
            this.close();
            return;
        }
        if (event.key === 'ArrowDown' && !this.open()) {
            event.preventDefault();
            this.openPanel();
        }
    }

    protected prevLeftMonth(): void {
        const prev = addMonths(this.leftYear(), this.leftMonth(), -1);
        this.leftYear.set(prev.year);
        this.leftMonth.set(prev.month);
    }

    protected nextLeftMonth(): void {
        const next = addMonths(this.leftYear(), this.leftMonth(), 1);
        this.leftYear.set(next.year);
        this.leftMonth.set(next.month);
    }

    protected prevLeftYear(): void {
        this.leftYear.update((y) => y - 1);
    }

    protected nextLeftYear(): void {
        this.leftYear.update((y) => y + 1);
    }

    protected prevRightMonth(): void {
        const prev = addMonths(this.rightYear(), this.rightMonth(), -1);
        this.rightYear.set(prev.year);
        this.rightMonth.set(prev.month);
    }

    protected nextRightMonth(): void {
        const next = addMonths(this.rightYear(), this.rightMonth(), 1);
        this.rightYear.set(next.year);
        this.rightMonth.set(next.month);
    }

    protected prevRightYear(): void {
        this.rightYear.update((y) => y - 1);
    }

    protected nextRightYear(): void {
        this.rightYear.update((y) => y + 1);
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
            this.startInputText.set(cell.iso);
            this.endInputText.set('');
            this.startInputInvalid.set(false);
            this.endInputInvalid.set(false);
            this.hoverIso.set(null);
            return;
        }

        const orderedYmd =
            cell.iso < start
                ? { start: cell.iso, end: start }
                : { start, end: cell.iso };

        const fmt = this.valueFormat();
        const ordered: IPiDateRangeValue = {
            start: formatRangeDateValue(orderedYmd.start, fmt),
            end: formatRangeDateValue(orderedYmd.end, fmt),
        };

        this.draftStart.set(orderedYmd.start);
        this.draftEnd.set(orderedYmd.end);
        this.startInputText.set(orderedYmd.start);
        this.endInputText.set(orderedYmd.end);
        this.startInputInvalid.set(false);
        this.endInputInvalid.set(false);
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

        const swapped = Boolean(normStart && normEnd && normStart > normEnd);
        const orderedStartYmd = swapped ? normEnd : normStart;
        const orderedEndYmd = swapped ? normStart : normEnd;
        const rawStart = swapped ? preset.value.end : preset.value.start;
        const rawEnd = swapped ? preset.value.start : preset.value.end;
        const fmt = this.valueFormat();

        const ordered: IPiDateRangeValue = {
            start: formatRangeDateValue(rawStart, fmt) ?? rawStart,
            end: formatRangeDateValue(rawEnd, fmt) ?? rawEnd,
        };

        this.draftStart.set(orderedStartYmd);
        this.draftEnd.set(orderedEndYmd);
        this.startInputText.set(orderedStartYmd ?? '');
        this.endInputText.set(orderedEndYmd ?? '');
        this.startInputInvalid.set(false);
        this.endInputInvalid.set(false);
        this.hoverIso.set(null);
        this._syncPanelsToRange(orderedStartYmd, orderedEndYmd);
        this._commit(ordered);
        this.close(false);
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.draftStart.set(null);
        this.draftEnd.set(null);
        this.startInputText.set('');
        this.endInputText.set('');
        this.startInputInvalid.set(false);
        this.endInputInvalid.set(false);
        this.hoverIso.set(null);
        this._commit(null);
    }

    protected onTriggerKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled()) return;
        const target = event.target as HTMLElement | null;
        if (target?.tagName === 'INPUT') return;

        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault();
            if (!this.open()) {
                this.openPanel();
            }
        } else if (event.key === 'Escape' && this.open()) {
            event.preventDefault();
            this.close();
        }
    }

    private _tryLiveParse(field: 'start' | 'end', raw: string): void {
        const trimmed = raw.trim();
        if (!trimmed) {
            if (field === 'start') this.startInputInvalid.set(false);
            else this.endInputInvalid.set(false);
            return;
        }
        const normalized = normalizeIsoDate(trimmed);
        if (!normalized) return;

        const disabled = isIsoDateDisabled(
            normalized,
            this.normalizedMinDate(),
            this.normalizedMaxDate(),
            this.disabledDate()
        );
        if (disabled) {
            if (field === 'start') this.startInputInvalid.set(true);
            else this.endInputInvalid.set(true);
            return;
        }

        const parsed = parseYmd(normalized);
        if (field === 'start') {
            this.startInputInvalid.set(false);
            this.draftStart.set(normalized);
            if (parsed) {
                this.leftYear.set(parsed.year);
                this.leftMonth.set(parsed.month);
            }
        } else {
            this.endInputInvalid.set(false);
            this.draftEnd.set(normalized);
            if (parsed) {
                this.rightYear.set(parsed.year);
                this.rightMonth.set(parsed.month);
            }
        }
    }

    private _commitTypedInput(field: 'start' | 'end'): void {
        if (this.isDisabled()) return;
        const raw = (field === 'start' ? this.startInputText() : this.endInputText()).trim();
        const current = this.value();
        const currentStartYmd = normalizeIsoDate(current?.start);
        const currentEndYmd = normalizeIsoDate(current?.end);
        const fmt = this.valueFormat();

        if (!raw) {
            if (field === 'start') {
                this.startInputInvalid.set(false);
                this.draftStart.set(null);
            } else {
                this.endInputInvalid.set(false);
                this.draftEnd.set(null);
            }
            const nextStartYmd = this.draftStart();
            const nextEndYmd = this.draftEnd();
            if (!nextStartYmd && !nextEndYmd) {
                if (current !== null) {
                    this._commit(null);
                }
            } else {
                this._commit({
                    start: nextStartYmd
                        ? formatRangeDateValue(
                              nextStartYmd === currentStartYmd ? current?.start : nextStartYmd,
                              fmt
                          )
                        : null,
                    end: nextEndYmd
                        ? formatRangeDateValue(
                              nextEndYmd === currentEndYmd ? current?.end : nextEndYmd,
                              fmt
                          )
                        : null,
                });
            }
            return;
        }

        const normalized = normalizeIsoDate(raw);
        const disabled = normalized
            ? isIsoDateDisabled(
                  normalized,
                  this.normalizedMinDate(),
                  this.normalizedMaxDate(),
                  this.disabledDate()
              )
            : true;

        if (!normalized || disabled) {
            if (field === 'start') {
                const reverted = currentStartYmd ?? '';
                this.startInputInvalid.set(true);
                this.startInputText.set(reverted);
                this.draftStart.set(currentStartYmd);
                const el = this.startInputRef()?.nativeElement;
                if (el) el.value = reverted;
            } else {
                const reverted = currentEndYmd ?? '';
                this.endInputInvalid.set(true);
                this.endInputText.set(reverted);
                this.draftEnd.set(currentEndYmd);
                const el = this.endInputRef()?.nativeElement;
                if (el) el.value = reverted;
            }
            this._onTouched();
            this.touch.emit();
            return;
        }

        const nextStartYmd = field === 'start' ? normalized : (this.draftStart() ?? currentStartYmd);
        const nextEndYmd = field === 'end' ? normalized : (this.draftEnd() ?? currentEndYmd);
        const rawStart =
            field === 'start'
                ? raw
                : nextStartYmd === currentStartYmd
                  ? (current?.start ?? nextStartYmd)
                  : nextStartYmd;
        const rawEnd =
            field === 'end'
                ? raw
                : nextEndYmd === currentEndYmd
                  ? (current?.end ?? nextEndYmd)
                  : nextEndYmd;

        const swapped = Boolean(nextStartYmd && nextEndYmd && nextStartYmd > nextEndYmd);
        const orderedStartYmd = swapped ? nextEndYmd : nextStartYmd;
        const orderedEndYmd = swapped ? nextStartYmd : nextEndYmd;
        const ordered: IPiDateRangeValue = {
            start: formatRangeDateValue(swapped ? rawEnd : rawStart, fmt),
            end: formatRangeDateValue(swapped ? rawStart : rawEnd, fmt),
        };

        this.draftStart.set(orderedStartYmd);
        this.draftEnd.set(orderedEndYmd);
        this.startInputText.set(orderedStartYmd ?? '');
        this.endInputText.set(orderedEndYmd ?? '');
        this.startInputInvalid.set(false);
        this.endInputInvalid.set(false);

        const parsed = parseYmd(normalized);
        if (parsed) {
            if (field === 'start') {
                this.leftYear.set(parsed.year);
                this.leftMonth.set(parsed.month);
            } else {
                this.rightYear.set(parsed.year);
                this.rightMonth.set(parsed.month);
            }
        }

        if (ordered.start !== (current?.start ?? null) || ordered.end !== (current?.end ?? null)) {
            this._commit(ordered);
        }
    }

    private _syncPanelsToRange(start: string | null, end: string | null): void {
        const parsedStart = parseYmd(start);
        const parsedEnd = parseYmd(end);
        if (parsedStart) {
            this.leftYear.set(parsedStart.year);
            this.leftMonth.set(parsedStart.month);
            if (
                parsedEnd &&
                (parsedEnd.year !== parsedStart.year || parsedEnd.month !== parsedStart.month)
            ) {
                this.rightYear.set(parsedEnd.year);
                this.rightMonth.set(parsedEnd.month);
            } else {
                const next = addMonths(parsedStart.year, parsedStart.month, 1);
                this.rightYear.set(next.year);
                this.rightMonth.set(next.month);
            }
        } else if (parsedEnd) {
            const prev = addMonths(parsedEnd.year, parsedEnd.month, -1);
            this.leftYear.set(prev.year);
            this.leftMonth.set(prev.month);
            this.rightYear.set(parsedEnd.year);
            this.rightMonth.set(parsedEnd.month);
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
