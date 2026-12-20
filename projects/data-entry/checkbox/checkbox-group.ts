import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { PI_CHECKBOX_DIRECTION, PI_CHECKBOX_SIZE } from './checkbox.types';

@Component({
    selector: 'pi-checkbox-group',
    templateUrl: './checkbox-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiCheckboxGroup),
            multi: true,
        },
        providePiFormControlBridge(() => PiCheckboxGroup),
    ],
    host: {
        class: 'pi-checkbox-group-host',
        role: 'group',
        '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    },
})
export class PiCheckboxGroup
    implements ControlValueAccessor, FormValueControl<ReadonlyArray<string | number>>
{
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<ReadonlyArray<string | number>>([]);
    readonly direction = input<PI_CHECKBOX_DIRECTION>('horizontal');
    readonly size = input<PI_CHECKBOX_SIZE>('md');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly status = input<'default' | 'error' | 'warning'>('default');

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private _onChange: (value: ReadonlyArray<string | number>) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly containerClasses = computed(() =>
        this.direction() === 'vertical'
            ? 'pi-checkbox-group pi-checkbox-group--vertical'
            : 'pi-checkbox-group'
    );

    isValueSelected(itemValue: string | number): boolean {
        return this.value().includes(itemValue);
    }

    toggleValue(itemValue: string | number): void {
        if (this.isDisabled()) return;
        const current = this.value();
        const next = current.includes(itemValue)
            ? current.filter((v) => v !== itemValue)
            : [...current, itemValue];
        this.value.set(next);
        this._onChange(next);
        this._onTouched();
        this.touch.emit();
    }

    writeValue(value: ReadonlyArray<string | number> | null): void {
        this.value.set(Array.isArray(value) ? value : []);
    }

    registerOnChange(fn: (value: ReadonlyArray<string | number>) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
