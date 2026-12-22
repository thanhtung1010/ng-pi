import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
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
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { PASTE_SPLIT_RE } from './tag-input.constant';
import {
    IPiTagRejectEvent,
    PI_TAG_INPUT_SIZE,
    PI_TAG_INPUT_STATUS,
} from './tag-input.types';

interface IPiTagChipView {
    readonly index: number;
    readonly label: string;
    readonly removeAriaLabel: string;
}

@Component({
    selector: 'pi-tag-input',
    imports: [IconComponent],
    templateUrl: './tag-input.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiTagInput),
            multi: true,
        },
        providePiFormControlBridge(() => PiTagInput),
    ],
    host: {
        class: 'pi-tag-input-host',
    },
})
export class PiTagInput implements ControlValueAccessor, FormValueControl<readonly string[]> {
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<readonly string[]>([]);
    readonly placeholder = input<string>('Add tag...');
    readonly separators = input<readonly string[]>(['Enter', ',']);
    readonly addOnBlur = input(true, { transform: booleanAttribute });
    readonly allowDuplicates = input(false, { transform: booleanAttribute });
    readonly maxTags = input<number | null>(null);
    readonly maxTagLength = input<number | null>(null);
    readonly validateTag = input<((tag: string) => boolean) | null>(null);
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly size = input<PI_TAG_INPUT_SIZE>('md');
    readonly status = input<PI_TAG_INPUT_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly ariaLabel = input<string>('Tag input');

    readonly tagAdded = output<string>();
    readonly tagRemoved = output<string>();
    readonly tagRejected = output<IPiTagRejectEvent>();
    readonly cleared = output<void>();
    readonly touch = output<void>();

    protected readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('inputRef');

    private readonly _cvaDisabled = signal(false);
    protected readonly focused = signal(false);
    protected readonly draft = signal('');

    private _onChange: (value: readonly string[]) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInteractive = computed(() => !this.isDisabled() && !this.readonly());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );
    protected readonly isAtMax = computed(() => {
        const limit = this.maxTags();
        return limit !== null && this.value().length >= limit;
    });

    protected readonly resolvedPlaceholder = computed(() =>
        this.value().length === 0 ? this.placeholder() : ''
    );

    protected readonly showClear = computed(
        () => this.clearable() && this.isInteractive() && this.value().length > 0
    );

    protected readonly tagChips = computed<readonly IPiTagChipView[]>(() =>
        this.value().map((label, index) => ({
            index,
            label,
            removeAriaLabel: `Remove ${label}`,
        }))
    );

    protected readonly containerClasses = computed(() => {
        const classes = ['pi-tag-input', `pi-tag-input--${this.size()}`];
        if (this.focused()) classes.push('pi-tag-input--focused');
        if (this.isDisabled()) {
            classes.push('pi-tag-input--disabled');
        } else if (this.readonly()) {
            classes.push('pi-tag-input--readonly');
        }
        if (this.isInvalid()) {
            classes.push('pi-tag-input--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-tag-input--warning');
        }
        return classes.join(' ');
    });

    writeValue(value: readonly string[] | null): void {
        this.value.set(Array.isArray(value) ? [...value] : []);
    }

    registerOnChange(fn: (value: readonly string[]) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected focusInput(): void {
        if (this.isDisabled()) return;
        this.inputRef()?.nativeElement.focus();
    }

    protected onFocus(): void {
        this.focused.set(true);
    }

    protected onBlur(): void {
        this.focused.set(false);
        if (this.addOnBlur() && this.draft().trim().length > 0) {
            this._tryAddTags([this.draft()]);
            this.draft.set('');
        }
        this._onTouched();
        this.touch.emit();
    }

    protected onInput(event: Event): void {
        if (!this.isInteractive()) return;
        const val = (event.target as HTMLInputElement).value;
        this.draft.set(val);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (!this.isInteractive()) return;

        if (this.separators().includes(event.key)) {
            const raw = this.draft();
            if (raw.trim().length > 0 || event.key !== 'Enter') {
                event.preventDefault();
                this._tryAddTags([raw]);
                this.draft.set('');
            }
            return;
        }

        if (event.key === 'Backspace' && this.draft().length === 0) {
            const current = this.value();
            if (current.length > 0) {
                event.preventDefault();
                this.removeAt(current.length - 1);
            }
        }
    }

    protected onPaste(event: ClipboardEvent): void {
        if (!this.isInteractive()) return;
        const pasted = event.clipboardData?.getData('text') ?? '';
        if (!PASTE_SPLIT_RE.test(pasted)) return;
        event.preventDefault();
        const combined = `${this.draft()}${pasted}`;
        const tokens = combined.split(PASTE_SPLIT_RE);
        this._tryAddTags(tokens);
        this.draft.set('');
    }

    protected removeAt(index: number): void {
        if (!this.isInteractive()) return;
        const current = this.value();
        if (index < 0 || index >= current.length) return;
        const removed = current[index];
        const next = [...current.slice(0, index), ...current.slice(index + 1)];
        this._commit(next);
        this.tagRemoved.emit(removed);
    }

    protected clearAll(event: MouseEvent): void {
        event.stopPropagation();
        if (!this.isInteractive() || this.value().length === 0) return;
        this.draft.set('');
        this._commit([]);
        this.cleared.emit();
    }

    private _tryAddTags(rawTags: readonly string[]): void {
        const current = [...this.value()];
        const added: string[] = [];
        const maxTags = this.maxTags();
        const maxLength = this.maxTagLength();
        const validator = this.validateTag();
        const allowDupes = this.allowDuplicates();

        for (const raw of rawTags) {
            const trimmed = raw.trim();
            if (!trimmed) continue;

            if (maxTags !== null && current.length >= maxTags) {
                this.tagRejected.emit({ value: trimmed, reason: 'max-tags' });
                continue;
            }
            if (maxLength !== null && trimmed.length > maxLength) {
                this.tagRejected.emit({ value: trimmed, reason: 'max-length' });
                continue;
            }
            if (!allowDupes && current.includes(trimmed)) {
                this.tagRejected.emit({ value: trimmed, reason: 'duplicate' });
                continue;
            }
            if (validator && !validator(trimmed)) {
                this.tagRejected.emit({ value: trimmed, reason: 'invalid' });
                continue;
            }

            current.push(trimmed);
            added.push(trimmed);
        }

        if (added.length > 0) {
            this._commit(current);
            for (const tag of added) {
                this.tagAdded.emit(tag);
            }
        }
    }

    private _commit(next: readonly string[]): void {
        this.value.set(next);
        this._onChange(next);
        this._onTouched();
        this.touch.emit();
    }
}
