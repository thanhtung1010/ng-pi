import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    linkedSignal,
    model,
    numberAttribute,
    output,
    signal,
    viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { PI_OTP_INPUT_SIZE, PI_OTP_INPUT_STATUS, PI_OTP_INPUT_TYPE } from './otp-input.types';

let nextOtpId = 0;

@Component({
    selector: 'pi-otp-input',
    templateUrl: './otp-input.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiOtpInput),
            multi: true,
        },
        providePiFormControlBridge(() => PiOtpInput),
    ],
    host: {
        class: 'pi-otp-input-host',
    },
})
export class PiOtpInput implements ControlValueAccessor, FormValueControl<string> {
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });
    private readonly _groupId = `pi-otp-${++nextOtpId}`;

    readonly value = model<string>('');
    readonly length = input(6, { transform: numberAttribute });
    readonly type = input<PI_OTP_INPUT_TYPE>('numeric');
    readonly size = input<PI_OTP_INPUT_SIZE>('md');
    readonly status = input<PI_OTP_INPUT_STATUS>('default');
    readonly mask = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly separatorIndex = input<number | null>(null);
    readonly ariaLabel = input<string>('Verification code');

    readonly completed = output<string>();
    readonly touch = output<void>();

    protected readonly slotRefs = viewChildren<ElementRef<HTMLInputElement>>('slotInput');
    private readonly _cvaDisabled = signal(false);
    private readonly _focusedIndex = signal<number | null>(null);

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );
    protected readonly ariaInvalid = computed(() => (this.isInvalid() ? 'true' : null));
    protected readonly ariaRequired = computed(() => (this.required() ? 'true' : null));
    protected readonly safeLength = computed(() => {
        const raw = this.length();
        if (!Number.isFinite(raw)) return 6;
        return Math.max(1, Math.min(12, Math.trunc(raw)));
    });
    protected readonly inputMode = computed(() =>
        this.type() === 'numeric' ? 'numeric' : 'text'
    );
    protected readonly nativeType = computed(() => (this.mask() ? 'password' : 'text'));

    private readonly _chars = linkedSignal<
        { value: string; length: number; type: PI_OTP_INPUT_TYPE },
        readonly string[]
    >({
        source: () => ({
            value: this.value(),
            length: this.safeLength(),
            type: this.type(),
        }),
        computation: (src, previous) => {
            const sanitized = this._sanitizeForType(src.value ?? '', src.type).slice(0, src.length);
            if (
                previous &&
                previous.value.length === src.length &&
                previous.source.type === src.type &&
                previous.value.join('') === sanitized
            ) {
                return previous.value;
            }
            return Array.from({ length: src.length }, (_, i) => sanitized[i] ?? '');
        },
    });

    protected readonly slots = computed(() => {
        const len = this.safeLength();
        const chars = this._chars();
        const sepIdx = this.separatorIndex();
        const focused = this._focusedIndex();
        const sizeClass = `pi-otp-slot--${this.size()}`;
        const disabled = this.isDisabled();
        const isReadonly = this.readonly();
        const invalid = this.isInvalid();
        const status = this.status();

        return Array.from({ length: len }, (_, index) => {
            const char = chars[index] ?? '';
            const classes = ['pi-otp-slot', sizeClass];
            if (disabled) {
                classes.push('pi-otp-slot--disabled');
            } else {
                if (isReadonly) classes.push('pi-otp-slot--readonly');
                if (invalid) {
                    classes.push('pi-otp-slot--error');
                } else if (status === 'warning') {
                    classes.push('pi-otp-slot--warning');
                }
                if (focused === index) {
                    classes.push('pi-otp-slot--focused');
                } else if (char && !invalid && status !== 'warning') {
                    classes.push('pi-otp-slot--filled');
                }
            }
            return {
                id: `${this._groupId}-slot-${index}`,
                index,
                char,
                autocomplete: index === 0 ? 'one-time-code' : 'off',
                showSeparatorAfter: sepIdx !== null && index === sepIdx - 1 && index < len - 1,
                ariaLabel: `${this.ariaLabel()} character ${index + 1} of ${len}`,
                classes: classes.join(' '),
            };
        });
    });

    writeValue(value: string | null): void {
        const len = this.safeLength();
        const sanitized = this._sanitize(value ?? '').slice(0, len);
        const chars = Array.from({ length: len }, (_, i) => sanitized[i] ?? '');
        this._chars.set(chars);
        this.value.set(sanitized);
        this._syncInputsFromChars(chars);
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    focus(options?: FocusOptions): void {
        this.focusSlot(0, options);
    }

    focusSlot(index = 0, options?: FocusOptions): void {
        const clamped = Math.max(0, Math.min(index, this.safeLength() - 1));
        const inputEl = this.slotRefs()[clamped]?.nativeElement;
        if (inputEl && !inputEl.disabled) {
            inputEl.focus(options);
            inputEl.select();
        }
    }

    protected onSlotFocus(index: number, event: FocusEvent): void {
        this._focusedIndex.set(index);
        (event.target as HTMLInputElement).select();
    }

    protected onSlotBlur(event: FocusEvent): void {
        const related = event.relatedTarget as Node | null;
        const stayingInside =
            related !== null && this.slotRefs().some((ref) => ref.nativeElement === related);
        if (!stayingInside) {
            this._focusedIndex.set(null);
            this._onTouched();
            this.touch.emit();
        }
    }

    protected onSlotInput(index: number, event: Event): void {
        if (this.isDisabled() || this.readonly()) return;
        const inputEl = event.target as HTMLInputElement;
        const raw = inputEl.value;
        const clean = this._sanitize(raw);
        const len = this.safeLength();
        const chars = [...this._chars()];

        if (raw.length === 0) {
            chars[index] = '';
            inputEl.value = '';
            this._commitChars(chars);
            return;
        }

        if (clean.length === 0) {
            inputEl.value = chars[index] ?? '';
            return;
        }

        if (clean.length > 1) {
            for (let i = 0; i < clean.length && index + i < len; i++) {
                chars[index + i] = clean[i];
            }
            this._commitChars(chars);
            this._syncInputsFromChars(chars);
            const nextFocus = Math.min(index + clean.length, len - 1);
            this.focusSlot(nextFocus);
            return;
        }

        chars[index] = clean[0];
        inputEl.value = clean[0];
        this._commitChars(chars);
        if (index < len - 1) {
            this.focusSlot(index + 1);
        }
    }

    protected onSlotKeyDown(index: number, event: KeyboardEvent): void {
        if (this.isDisabled()) return;
        const len = this.safeLength();

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            if (index > 0) this.focusSlot(index - 1);
            return;
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (index < len - 1) this.focusSlot(index + 1);
            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            this.focusSlot(0);
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            this.focusSlot(len - 1);
            return;
        }

        if (this.readonly()) return;

        if (event.key === 'Backspace') {
            event.preventDefault();
            const chars = [...this._chars()];
            if (chars[index]) {
                chars[index] = '';
                this._commitChars(chars);
                this._syncInputsFromChars(chars);
            } else if (index > 0) {
                chars[index - 1] = '';
                this._commitChars(chars);
                this._syncInputsFromChars(chars);
                this.focusSlot(index - 1);
            }
            return;
        }

        if (event.key === 'Delete') {
            event.preventDefault();
            const chars = [...this._chars()];
            if (chars[index]) {
                chars[index] = '';
                this._commitChars(chars);
                this._syncInputsFromChars(chars);
            }
            return;
        }
    }

    protected onSlotPaste(index: number, event: ClipboardEvent): void {
        if (this.isDisabled() || this.readonly()) {
            event.preventDefault();
            return;
        }
        event.preventDefault();
        const raw = event.clipboardData?.getData('text') ?? '';
        const clean = this._sanitize(raw);
        if (!clean) return;

        const len = this.safeLength();
        const chars = [...this._chars()];
        for (let i = 0; i < clean.length && index + i < len; i++) {
            chars[index + i] = clean[i];
        }
        this._commitChars(chars);
        this._syncInputsFromChars(chars);
        const nextFocus = Math.min(index + clean.length, len - 1);
        this.focusSlot(nextFocus);
    }

    private _sanitize(raw: string): string {
        return this._sanitizeForType(raw, this.type());
    }

    private _sanitizeForType(raw: string, type: PI_OTP_INPUT_TYPE): string {
        return type === 'numeric'
            ? raw.replace(/\D+/g, '')
            : raw.replace(/[^a-zA-Z0-9]+/g, '');
    }

    private _syncInputsFromChars(chars: readonly string[]): void {
        const refs = this.slotRefs();
        refs.forEach((ref, i) => {
            ref.nativeElement.value = chars[i] ?? '';
        });
    }

    private _commitChars(chars: readonly string[]): void {
        const len = this.safeLength();
        const normalized = Array.from({ length: len }, (_, i) => chars[i] ?? '');
        const next = normalized.join('').slice(0, len);
        this._chars.set(normalized);
        this.value.set(next);
        this._onChange(next);
        if (next.length === len && normalized.every((c) => c.length === 1)) {
            this.completed.emit(next);
        }
    }
}
