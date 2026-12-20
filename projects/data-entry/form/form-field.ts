import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    InjectionToken,
    PLATFORM_ID,
    Signal,
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    forwardRef,
    inject,
    input,
    isDevMode,
    signal,
} from '@angular/core';
import { NgControl, ValidationErrors, Validators } from '@angular/forms';
import { PI_FORM_PARENT } from './form';
import { PI_FORM_CONTROL_BRIDGE, PiSignalValidationError } from './form-control-bridge';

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

let nextFormFieldId = 0;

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

const DEFAULT_ERROR_MESSAGES: IPiFormErrorMessages = {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    minlength: 'Input is too short.',
    maxlength: 'Input is too long.',
    min: 'Value is too small.',
    max: 'Value is too large.',
    pattern: 'Invalid format.',
    invalid: 'Invalid value.',
};

function formatSignalValidationErrors(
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

function formatValidationError(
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

@Directive({ selector: '[piLabel]' })
export class PiFormFieldLabelDirective {}

@Directive({ selector: '[piHint]' })
export class PiFormFieldHintDirective {}

@Directive({ selector: '[piError]' })
export class PiFormFieldErrorDirective {}

@Directive({ selector: '[piFormFieldControl]' })
export class PiFormFieldControlDirective {}

@Component({
    selector: 'pi-form-field',
    templateUrl: './form-field.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_FORM_FIELD_CONTEXT,
            useExisting: forwardRef(() => PiFormFieldComponent),
        },
    ],
    host: {
        class: 'pi-form-field-host',
    },
})
export class PiFormFieldComponent implements IPiFormFieldContext {
    private readonly _hostRef = inject(ElementRef<HTMLElement>);
    private readonly _parent = inject(PI_FORM_PARENT, { optional: true });
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _autoControlId = `pi-field-${++nextFormFieldId}`;

    readonly label = input<string>('');
    readonly required = input<boolean | undefined, unknown>(undefined, {
        transform: (value: unknown) =>
            value === undefined || value === null ? undefined : booleanAttribute(value),
    });
    readonly hint = input<string>('');
    readonly error = input<string>('');
    readonly errorMessages = input<Partial<IPiFormErrorMessages>>({});
    readonly forId = input<string>('');

    readonly controlId = computed(() => this.forId() || this._autoControlId);
    protected readonly errorId = `${this._autoControlId}-error`;
    protected readonly hintId = `${this._autoControlId}-hint`;

    private readonly _customLabel = contentChild(PiFormFieldLabelDirective);
    private readonly _customHint = contentChild(PiFormFieldHintDirective);
    private readonly _customError = contentChild(PiFormFieldErrorDirective);
    private readonly _customControl = contentChild(PiFormFieldControlDirective, {
        descendants: true,
    });
    private readonly _ngControl = contentChild(NgControl, { descendants: true });
    private readonly _bridgeControl = contentChild(PI_FORM_CONTROL_BRIDGE, { descendants: true });

    private readonly _controlTick = signal(0);

    protected readonly isHorizontal = computed(
        () => this._parent?.layout() === 'horizontal'
    );
    protected readonly labelWidth = computed(
        () => this._parent?.labelWidth() ?? '140px'
    );

    protected readonly containerClasses = computed(() => {
        const classes = ['pi-form-field'];
        if (this.isHorizontal()) classes.push('pi-form-field--horizontal');
        if (this.isInvalid()) classes.push('pi-form-field--invalid');
        if (this.isDisabled()) classes.push('pi-form-field--disabled');
        return classes.join(' ');
    });

    protected readonly labelClasses = computed(() =>
        this.isHorizontal() ? 'pi-form-field-label pi-form-field-label--horizontal' : 'pi-form-field-label'
    );

    protected readonly hasLabel = computed(() => Boolean(this.label() || this._customLabel()));
    protected readonly hasCustomHint = computed(() => Boolean(this._customHint()));
    protected readonly hasCustomError = computed(() => Boolean(this._customError()));

    protected readonly isRequired = computed(() => {
        const explicit = this.required();
        if (explicit !== undefined) return explicit;
        const bridge = this._bridgeControl();
        if (bridge?.required && bridge.required()) return true;
        this._controlTick();
        const ctrl = this._ngControl()?.control;
        return ctrl ? ctrl.hasValidator(Validators.required) : false;
    });

    readonly isDisabled = computed(() => {
        const bridge = this._bridgeControl();
        if (bridge && bridge.disabled()) return true;
        this._controlTick();
        return Boolean(this._ngControl()?.control?.disabled);
    });

    readonly isTouched = computed(() => {
        const bridge = this._bridgeControl();
        if (bridge && bridge.touched()) return true;
        this._controlTick();
        const ctrl = this._ngControl()?.control;
        return Boolean(ctrl && (ctrl.touched || ctrl.dirty));
    });

    protected readonly resolvedError = computed(() => {
        const explicit = this.error();
        if (explicit) return explicit;

        const bridge = this._bridgeControl();
        if (bridge && bridge.invalid() && bridge.touched()) {
            const signalMsg = formatSignalValidationErrors(bridge.errors?.(), this.errorMessages());
            if (signalMsg) return signalMsg;
            return this.errorMessages().invalid ?? DEFAULT_ERROR_MESSAGES.invalid;
        }

        this._controlTick();
        const ctrl = this._ngControl()?.control;
        if (!ctrl || !ctrl.invalid || !(ctrl.touched || ctrl.dirty)) {
            return '';
        }
        return formatValidationError(ctrl.errors, this.errorMessages());
    });

    readonly isInvalid = computed(() => {
        if (this.resolvedError() || this.hasCustomError()) return true;
        const bridge = this._bridgeControl();
        return Boolean(bridge && bridge.invalid() && bridge.touched());
    });

    readonly describedBy = computed<string | null>(() => {
        if (this.isInvalid()) return this.errorId;
        if (this.hint() || this.hasCustomHint()) return this.hintId;
        return null;
    });

    constructor() {
        effect((onCleanup) => {
            const ngCtrl = this._ngControl();
            const control = ngCtrl?.control;
            if (!control) return;
            const sub = control.events.subscribe(() => {
                this._controlTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });

        afterRenderEffect(() => {
            if (!this._isBrowser) return;
            const controlId = this.controlId();
            const describedBy = this.describedBy();
            const invalid = this.isInvalid();

            const hostEl = this._hostRef.nativeElement as HTMLElement;
            const container = hostEl.querySelector('.pi-form-field-control');
            if (!container) return;

            const controlEl = container.querySelector<HTMLElement>(
                'input:not([type="hidden"]), textarea, select, [role="combobox"], [role="switch"], [contenteditable="true"]'
            );
            if (!controlEl) return;

            if (!controlEl.id || controlEl.id === this._autoControlId) {
                controlEl.id = controlId;
            }

            if (describedBy) {
                controlEl.setAttribute('aria-describedby', describedBy);
            } else if (
                controlEl.getAttribute('aria-describedby') === this.errorId ||
                controlEl.getAttribute('aria-describedby') === this.hintId
            ) {
                controlEl.removeAttribute('aria-describedby');
            }

            if (invalid) {
                controlEl.setAttribute('aria-invalid', 'true');
                controlEl.dataset['piFieldInvalid'] = 'true';
            } else if (controlEl.dataset['piFieldInvalid'] === 'true') {
                controlEl.removeAttribute('aria-invalid');
                delete controlEl.dataset['piFieldInvalid'];
            }
        });

        afterNextRender(() => {
            if (!isDevMode()) return;
            if (this._ngControl() || this._customControl() || this._bridgeControl()) return;
            const hasControlEl = Boolean(
                this._hostRef.nativeElement.querySelector(
                    'input, select, textarea, pi-input, pi-textarea, pi-editor, pi-input-number, pi-select, pi-autocomplete, pi-date-picker, pi-date-range-picker, pi-time-picker, pi-cascader, pi-tree-select, pi-otp-input, pi-color-picker, pi-mention, [role="combobox"], [role="textbox"]'
                )
            );
            if (!hasControlEl) {
                console.warn(
                    '<pi-form-field> requires a form control child (e.g. pi-input, pi-textarea, pi-select, pi-date-picker, or a native input).'
                );
            }
        });
    }
}

export { PiFormFieldComponent as PiFormField };
