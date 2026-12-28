import { isPlatformBrowser } from '@angular/common';
import {
    DestroyRef,
    Directive,
    ElementRef,
    PLATFORM_ID,
    computed,
    effect,
    inject,
    input,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PI_CURRENCY_FORMAT_ON } from './currency.constants';
import { PiCurrencyService } from './currency.service';
import type { PiCurrencyCode, PiCurrencyConfig, PiCurrencyFormatOn } from './currency.types';
import {
    computeCurrencyCaretIndex,
    countNumericCharsBeforeCaret,
    formatCurrencyInputMask,
    formatCurrencyValue,
    formatEditableCurrencyNumber,
    getCurrencyAffixes,
    getLocaleSeparators,
    parseCurrencyValue,
    sanitizeCurrencyInput,
    toOptionalBoolean,
    toOptionalNumber,
} from './currency.utils';

@Directive({
    selector: 'input[piCurrency], pi-input[piCurrency]',
    host: {
        '(keydown)': 'onKeyDown($event)',
        '(input)': 'onInput($event)',
        '(focusin)': 'onFocusIn()',
        '(focusout)': 'onFocusOut($event)',
        '(compositionstart)': 'onCompositionStart()',
        '(compositionend)': 'onCompositionEnd($event)',
    },
})
export class PiCurrencyDirective implements ControlValueAccessor {
    private readonly _el = inject(ElementRef<HTMLElement>);
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _currencyService = inject(PiCurrencyService);
    private readonly _piInput = inject(InputComponent, { self: true, optional: true });
    private readonly _ngControl = inject(NgControl, { self: true, optional: true });

    readonly piCurrency = input<PiCurrencyCode | '' | boolean>('');
    readonly currency = input<PiCurrencyCode | undefined>(undefined);
    readonly locale = input<string | undefined>(undefined);
    readonly precision = input<number | undefined, unknown>(undefined, {
        transform: toOptionalNumber,
    });
    readonly min = input<number | undefined, unknown>(undefined, {
        transform: toOptionalNumber,
    });
    readonly max = input<number | undefined, unknown>(undefined, {
        transform: toOptionalNumber,
    });
    readonly allowNegative = input<boolean | undefined, unknown>(undefined, {
        transform: toOptionalBoolean,
    });
    readonly showSymbol = input<boolean | undefined, unknown>(undefined, {
        transform: toOptionalBoolean,
    });
    readonly formatOn = input<PiCurrencyFormatOn>(PI_CURRENCY_FORMAT_ON.INPUT);

    private _onChange: (value: number | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;
    private _modelValue: number | null = null;
    private _focused = false;
    private _initialized = false;
    private _isComposing = false;

    private readonly _resolvedConfig = computed(() => {
        const inlineCurrency = this.piCurrency();
        const explicitCurrency =
            this.currency() ??
            (typeof inlineCurrency === 'string' && inlineCurrency.trim().length > 0
                ? inlineCurrency.trim()
                : undefined);

        const overrides: PiCurrencyConfig = {
            ...(explicitCurrency !== undefined ? { currency: explicitCurrency } : {}),
            ...(this.locale() !== undefined ? { locale: this.locale() } : {}),
            ...(this.precision() !== undefined ? { precision: this.precision() } : {}),
            ...(this.min() !== undefined ? { min: this.min() } : {}),
            ...(this.max() !== undefined ? { max: this.max() } : {}),
            ...(this.allowNegative() !== undefined
                ? { allowNegative: this.allowNegative() }
                : {}),
            ...(this.showSymbol() !== undefined ? { showSymbol: this.showSymbol() } : {}),
        };

        return this._currencyService.resolveConfig(overrides);
    });

    constructor() {
        if (this._ngControl) {
            this._ngControl.valueAccessor = this;
        }

        if (this._piInput) {
            const clearedSub = this._piInput.cleared.subscribe(() => {
                this._modelValue = null;
                this._onChange(null);
                this._onTouched();
            });
            this._destroyRef.onDestroy(() => clearedSub.unsubscribe());
        }

        effect(() => {
            const config = this._resolvedConfig();
            if (!this._initialized || this._focused) {
                return;
            }
            this._syncDisplayValue(formatCurrencyValue(this._modelValue, config));
        });

        this._destroyRef.onDestroy(() => {
            this._isComposing = false;
            this._onChange = () => undefined;
            this._onTouched = () => undefined;
        });
    }

    writeValue(value: number | null): void {
        this._initialized = true;
        this._modelValue =
            value !== null && value !== undefined && Number.isFinite(value) ? value : null;
        const formatted = formatCurrencyValue(this._modelValue, this._resolvedConfig());
        this._syncDisplayValue(formatted);
    }

    registerOnChange(fn: (value: number | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        if (this._piInput) {
            this._piInput.setDisabledState(isDisabled);
            return;
        }
        const inputEl = this._resolveNativeInput();
        if (inputEl) {
            inputEl.disabled = isDisabled;
        }
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (
            !this._isBrowser ||
            this._isComposing ||
            this.formatOn() !== PI_CURRENCY_FORMAT_ON.INPUT ||
            (event.key !== 'Backspace' && event.key !== 'Delete')
        ) {
            return;
        }

        const inputEl =
            event.target instanceof HTMLInputElement ? event.target : this._resolveNativeInput();
        if (!inputEl || inputEl.readOnly || inputEl.disabled) {
            return;
        }

        const start = inputEl.selectionStart;
        const end = inputEl.selectionEnd;
        if (start === null || end === null || start !== end) {
            return;
        }

        const separators = getLocaleSeparators(this._resolvedConfig().locale);
        if (!separators.group) {
            return;
        }

        if (event.key === 'Backspace' && start > 1 && inputEl.value[start - 1] === separators.group) {
            inputEl.setSelectionRange(start - 1, start - 1);
        } else if (
            event.key === 'Delete' &&
            start < inputEl.value.length - 1 &&
            inputEl.value[start] === separators.group
        ) {
            inputEl.setSelectionRange(start + 1, start + 1);
        }
    }

    protected onCompositionStart(): void {
        this._isComposing = true;
    }

    protected onCompositionEnd(event: Event): void {
        this._isComposing = false;
        this.onInput(event);
    }

    protected onInput(event: Event): void {
        if (this._isComposing) {
            return;
        }

        const inputEl =
            event.target instanceof HTMLInputElement ? event.target : this._resolveNativeInput();
        if (!inputEl || inputEl.readOnly || inputEl.disabled) {
            return;
        }

        this._initialized = true;
        const config = this._resolvedConfig();
        const separators = getLocaleSeparators(config.locale);
        const raw = inputEl.value;

        if (this.formatOn() === PI_CURRENCY_FORMAT_ON.INPUT) {
            const caret = inputEl.selectionStart ?? raw.length;
            const numericBefore = countNumericCharsBeforeCaret(
                raw,
                caret,
                separators,
                config.precision,
                config.allowNegative
            );

            const canonical = sanitizeCurrencyInput(
                raw,
                separators,
                config.precision,
                config.allowNegative
            );
            const affixes = getCurrencyAffixes(config);
            const formatted = formatCurrencyInputMask(canonical, separators, affixes);

            if (inputEl.value !== formatted) {
                inputEl.value = formatted;
                if (this._isBrowser) {
                    const nextCaret = computeCurrencyCaretIndex(
                        formatted,
                        numericBefore,
                        separators.decimal
                    );
                    inputEl.setSelectionRange(nextCaret, nextCaret);
                }
            }

            if (this._piInput) {
                this._piInput.value.set(formatted);
            }

            const parsed =
                canonical === '' || canonical === '-' || canonical === '.'
                    ? null
                    : Number(canonical);
            const nextValue =
                parsed !== null && Number.isFinite(parsed) ? parsed : null;
            this._modelValue = nextValue;
            this._onChange(nextValue);
            return;
        }

        const parsed = parseCurrencyValue(raw, {
            ...config,
            min: undefined,
            max: undefined,
        });
        this._modelValue = parsed;
        this._onChange(parsed);
    }

    protected onFocusIn(): void {
        const inputEl = this._resolveNativeInput();
        if (inputEl?.readOnly || inputEl?.disabled) {
            return;
        }
        this._focused = true;
        if (this.formatOn() !== PI_CURRENCY_FORMAT_ON.BLUR || this._modelValue === null) {
            return;
        }
        const config = this._resolvedConfig();
        const separators = getLocaleSeparators(config.locale);
        const editable = formatEditableCurrencyNumber(
            this._modelValue,
            separators,
            config.precision
        );
        this._syncDisplayValue(editable);
    }

    protected onFocusOut(event: FocusEvent): void {
        if (
            this._piInput &&
            this._isBrowser &&
            event.relatedTarget instanceof Node &&
            this._el.nativeElement.contains(event.relatedTarget)
        ) {
            return;
        }

        this._focused = false;
        const inputEl = this._resolveNativeInput();
        if (inputEl?.readOnly || inputEl?.disabled) {
            this._onTouched();
            return;
        }
        const config = this._resolvedConfig();
        const raw = inputEl ? inputEl.value : '';
        const clamped = parseCurrencyValue(raw, config);
        const formatted = formatCurrencyValue(clamped, config);

        this._syncDisplayValue(formatted);

        if (clamped !== this._modelValue) {
            this._modelValue = clamped;
            this._onChange(clamped);
        }

        this._onTouched();
    }

    private _resolveNativeInput(): HTMLInputElement | null {
        const host = this._el.nativeElement;
        if (this._isBrowser && host instanceof HTMLInputElement) {
            return host;
        }
        if (host && host.tagName === 'INPUT') {
            return host as HTMLInputElement;
        }
        return host?.querySelector?.('input') ?? null;
    }

    private _syncDisplayValue(formatted: string): void {
        if (this._piInput) {
            this._piInput.value.set(formatted);
        }
        const inputEl = this._resolveNativeInput();
        if (inputEl && inputEl.value !== formatted) {
            inputEl.value = formatted;
        }
    }
}
