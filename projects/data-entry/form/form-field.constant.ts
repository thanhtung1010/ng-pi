import { InjectionToken, Signal } from '@angular/core';

export interface IPiFormFieldContext {
    readonly controlId: Signal<string>;
    readonly describedBy: Signal<string | null>;
    readonly isInvalid: Signal<boolean>;
    readonly isDisabled: Signal<boolean>;
    readonly isTouched: Signal<boolean>;
}

export const PI_FORM_FIELD_CONTEXT = new InjectionToken<IPiFormFieldContext>(
    'PI_FORM_FIELD_CONTEXT'
);

export interface IPiFormErrorMessages {
    readonly required: string;
    readonly email: string;
    readonly minlength: string;
    readonly maxlength: string;
    readonly min: string;
    readonly max: string;
    readonly pattern: string;
    readonly invalid: string;
}

export const DEFAULT_ERROR_MESSAGES: IPiFormErrorMessages = {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    minlength: 'Input is too short.',
    maxlength: 'Input is too long.',
    min: 'Value is too small.',
    max: 'Value is too large.',
    pattern: 'Invalid format.',
    invalid: 'Invalid value.',
};
