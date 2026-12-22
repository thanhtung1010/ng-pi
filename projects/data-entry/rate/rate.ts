import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { IPiRateItemView, PI_RATE_SIZE, PI_RATE_STATUS, PI_RATE_STEP } from './rate.types';

const MIN_COUNT = 1;
const MAX_COUNT = 20;

const ICON_SIZE_MAP: Readonly<Record<PI_RATE_SIZE, number>> = {
    sm: 16,
    md: 20,
    lg: 28,
};

@Component({
    selector: 'pi-rate',
    imports: [IconComponent],
    templateUrl: './rate.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiRate),
            multi: true,
        },
        providePiFormControlBridge(() => PiRate),
    ],
    host: {
        class: 'pi-rate-host',
    },
})
export class PiRate implements ControlValueAccessor, FormValueControl<number> {
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<number>(0);
    readonly count = input(5, { transform: numberAttribute });
    readonly step = input<PI_RATE_STEP>(1);
    readonly allowHalf = input(false, { transform: booleanAttribute });
    readonly allowClear = input(true, { transform: booleanAttribute });
    readonly size = input<PI_RATE_SIZE>('md');
    readonly status = input<PI_RATE_STATUS>('default');
    readonly icon = input<string>('star');
    readonly character = input<string>('');
    readonly tooltips = input<readonly string[]>([]);
    readonly showTooltipLabel = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly ariaLabel = input<string>('Rating');

    readonly hoverChange = output<number>();
    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private readonly _hoverValue = signal<number | null>(null);

    private _onChange: (value: number) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly safeCount = computed(() => {
        const raw = Math.round(this.count());
        if (!Number.isFinite(raw)) return 5;
        return Math.max(MIN_COUNT, Math.min(MAX_COUNT, raw));
    });

    protected readonly effectiveStep = computed<PI_RATE_STEP>(() => {
        const configured = this.step();
        if (configured === 0.25 || configured === 0.5) {
            return configured;
        }
        return this.allowHalf() ? 0.5 : 1;
    });

    protected readonly iconSize = computed(() => ICON_SIZE_MAP[this.size()] ?? 20);

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInteractive = computed(() => !this.isDisabled() && !this.readonly());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );
    protected readonly tabIndex = computed(() => (this.isDisabled() ? -1 : 0));

    protected readonly normalizedValue = computed(() => this._clampValue(this.value()));
    protected readonly displayValue = computed(() => this._hoverValue() ?? this.normalizedValue());

    protected readonly hasCharacter = computed(() => this.character().length > 0);

    protected readonly activeTooltip = computed(() => {
        const tips = this.tooltips();
        const activeVal = this.displayValue();
        if (tips.length === 0 || activeVal <= 0) return '';
        const idx = Math.max(0, Math.min(tips.length - 1, Math.ceil(activeVal) - 1));
        return tips[idx] ?? '';
    });

    protected readonly ariaValueText = computed(() => {
        const val = this.normalizedValue();
        const tip = this.activeTooltip();
        const base = `${val} of ${this.safeCount()}`;
        return tip ? `${base} (${tip})` : base;
    });

    protected readonly groupClasses = computed(() => {
        const classes = ['pi-rate', `pi-rate--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-rate--disabled');
        } else if (this.readonly()) {
            classes.push('pi-rate--readonly');
        }
        if (this.isInvalid()) {
            classes.push('pi-rate--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-rate--warning');
        }
        return classes.join(' ');
    });

    protected readonly items = computed<readonly IPiRateItemView[]>(() => {
        const total = this.safeCount();
        const current = this.displayValue();
        const tips = this.tooltips();

        return Array.from({ length: total }, (_, index) => {
            const fullValue = index + 1;
            const fill = Math.max(0, Math.min(1, current - index));
            let state: 'full' | 'partial' | 'empty' = 'empty';
            if (fill >= 1) {
                state = 'full';
            } else if (fill > 0) {
                state = 'partial';
            }
            const classes = ['pi-rate-item', `pi-rate-item--${state}`];
            if (fill === 0.5) {
                classes.push('pi-rate-item--half');
            }
            return {
                index,
                value: fullValue,
                fill,
                state,
                tooltip: tips[index] ?? '',
                classes: classes.join(' '),
            };
        });
    });

    writeValue(value: number | null): void {
        this.value.set(this._clampValue(value ?? 0));
    }

    registerOnChange(fn: (value: number) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onItemPointerMove(event: MouseEvent, index: number): void {
        if (!this.isInteractive()) return;
        const targetValue = this._valueFromPointerEvent(event, index);
        if (this._hoverValue() !== targetValue) {
            this._hoverValue.set(targetValue);
            this.hoverChange.emit(targetValue);
        }
    }

    protected onMouseLeave(): void {
        if (this._hoverValue() !== null) {
            this._hoverValue.set(null);
            this.hoverChange.emit(0);
        }
    }

    protected onItemPointerClick(event: MouseEvent, index: number): void {
        if (!this.isInteractive()) return;
        const targetValue = this._valueFromPointerEvent(event, index);
        const current = this.normalizedValue();
        const next = this.allowClear() && current === targetValue ? 0 : targetValue;
        this._commit(next);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (!this.isInteractive()) return;

        const step = this.effectiveStep();
        const max = this.safeCount();
        const current = this.normalizedValue();

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                event.preventDefault();
                this._commit(Math.min(max, current + step));
                return;
            case 'ArrowLeft':
            case 'ArrowDown':
                event.preventDefault();
                this._commit(Math.max(0, current - step));
                return;
            case 'Home':
                event.preventDefault();
                this._commit(this.allowClear() ? 0 : step);
                return;
            case 'End':
                event.preventDefault();
                this._commit(max);
                return;
            case 'Backspace':
            case 'Delete':
                if (this.allowClear()) {
                    event.preventDefault();
                    this._commit(0);
                }
                return;
            default: {
                if (/^[0-9]$/.test(event.key)) {
                    const num = Number(event.key);
                    if (num === 0 && !this.allowClear()) return;
                    event.preventDefault();
                    this._commit(Math.min(max, num));
                }
            }
        }
    }

    protected onBlur(): void {
        this._onTouched();
        this.touch.emit();
    }

    private _valueFromPointerEvent(event: MouseEvent, index: number): number {
        const step = this.effectiveStep();
        if (step === 1) {
            return index + 1;
        }
        const itemEl = event.currentTarget as HTMLElement | null;
        if (!itemEl) {
            return index + 1;
        }
        const rect = itemEl.getBoundingClientRect();
        if (rect.width <= 0) {
            return index + 1;
        }
        const rawRatio = (event.clientX - rect.left) / rect.width;
        const clampedRatio = Math.max(0, Math.min(1, rawRatio));
        const quantized = Math.max(step, Math.ceil(clampedRatio / step) * step);
        return this._clampValue(index + Math.min(1, quantized));
    }

    private _commit(nextRaw: number): void {
        const next = this._clampValue(nextRaw);
        if (this.value() !== next) {
            this.value.set(next);
            this._onChange(next);
        }
        this._onTouched();
        this.touch.emit();
    }

    private _clampValue(raw: number): number {
        if (!Number.isFinite(raw) || raw <= 0) return 0;
        const max = this.safeCount();
        const clamped = Math.min(max, raw);
        const factor = Math.round(1 / this.effectiveStep());
        return Math.round(clamped * factor) / factor;
    }
}
