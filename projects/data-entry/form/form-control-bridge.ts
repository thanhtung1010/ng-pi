import { InjectionToken, Provider, Signal, Type, forwardRef } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';

export type PiSignalValidationError = ValidationError.WithOptionalFieldTree;

/**
 * Unified validation & state bridge implemented by all `@ng-pi/data-entry` controls.
 * Enables `<pi-form-field>` to automatically display validation states and error messages
 * for both Angular Signal Forms (`[formField]`) and standard Reactive/Template-driven forms.
 */
export interface IPiFormControlBridge {
    readonly invalid: Signal<boolean>;
    readonly touched: Signal<boolean>;
    readonly disabled: Signal<boolean>;
    readonly required?: Signal<boolean>;
    readonly errors?: Signal<readonly PiSignalValidationError[]>;
}

export const PI_FORM_CONTROL_BRIDGE = new InjectionToken<IPiFormControlBridge>(
    'PI_FORM_CONTROL_BRIDGE'
);

export function providePiFormControlBridge(
    controlRef: () => Type<IPiFormControlBridge>
): Provider {
    return {
        provide: PI_FORM_CONTROL_BRIDGE,
        useExisting: forwardRef(controlRef),
    };
}
