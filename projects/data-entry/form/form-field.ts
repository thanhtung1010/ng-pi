import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    PLATFORM_ID,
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
import { NgControl, Validators } from '@angular/forms';
import { PI_FORM_PARENT } from './form.constant';
import { PI_FORM_CONTROL_BRIDGE, PiSignalValidationError } from './form-control-bridge';
import {
    DEFAULT_ERROR_MESSAGES,
    IPiFormErrorMessages,
    IPiFormFieldContext,
    PI_FORM_FIELD_CONTEXT,
} from './form-field.constant';
import {
    formatSignalValidationErrors,
    formatValidationError,
} from './form-field.util';

let nextFormFieldId = 0;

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
