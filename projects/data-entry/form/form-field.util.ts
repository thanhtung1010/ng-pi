import { ValidationErrors } from '@angular/forms';
import { PiSignalValidationError } from './form-control-bridge';
import {
    DEFAULT_ERROR_MESSAGES,
    IPiFormErrorMessages,
} from './form-field.constant';

export function formatSignalValidationErrors(
    errors: readonly PiSignalValidationError[] | undefined,
    overrides: Partial<IPiFormErrorMessages>
): string {
    if (!errors || errors.length === 0) return '';
    const first = errors[0];
    if (first.message) return first.message;
    const msgs = { ...DEFAULT_ERROR_MESSAGES, ...overrides };
    const kind = (first.kind ?? '').toLowerCase();
    if (kind === 'required') return msgs.required;
    if (kind === 'email') return msgs.email;
    if (kind === 'minlength' || kind === 'min_length') return msgs.minlength;
    if (kind === 'maxlength' || kind === 'max_length') return msgs.maxlength;
    if (kind === 'min') return msgs.min;
    if (kind === 'max') return msgs.max;
    if (kind === 'pattern') return msgs.pattern;
    return msgs.invalid;
}

export function formatValidationError(
    errors: ValidationErrors | null,
    overrides: Partial<IPiFormErrorMessages>
): string {
    if (!errors) return '';
    const msgs = { ...DEFAULT_ERROR_MESSAGES, ...overrides };
    if (errors['required']) return msgs.required;
    if (errors['email']) return msgs.email;
    if (errors['minlength']) {
        if (overrides.minlength) return overrides.minlength;
        const req = (errors['minlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at least ${req} characters.` : msgs.minlength;
    }
    if (errors['maxlength']) {
        if (overrides.maxlength) return overrides.maxlength;
        const req = (errors['maxlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at most ${req} characters.` : msgs.maxlength;
    }
    if (errors['min']) {
        if (overrides.min) return overrides.min;
        const min = (errors['min'] as { min?: number }).min;
        return min !== undefined ? `Value must be at least ${min}.` : msgs.min;
    }
    if (errors['max']) {
        if (overrides.max) return overrides.max;
        const max = (errors['max'] as { max?: number }).max;
        return max !== undefined ? `Value must be at most ${max}.` : msgs.max;
    }
    if (errors['pattern']) return msgs.pattern;
    const firstKey = Object.keys(errors)[0];
    const firstVal = firstKey ? errors[firstKey] : undefined;
    return typeof firstVal === 'string' ? firstVal : msgs.invalid;
}
