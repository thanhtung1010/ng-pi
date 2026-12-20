import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    forwardRef,
    inject,
    input,
    model,
    numberAttribute,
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
import {
    IPiSliderMark,
    IPiSliderThumbContext,
    PI_SLIDER_THUMB_ICON,
    PI_SLIDER_VALUE,
} from './slider.types';

@Directive({
    selector: '[piSliderThumb]',
})
export class PiSliderThumbDirective {
    readonly templateRef = inject<TemplateRef<IPiSliderThumbContext>>(TemplateRef);
}

@Component({
    selector: 'pi-slider',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './slider.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiSlider),
            multi: true,
        },
        providePiFormControlBridge(() => PiSlider),
    ],
    host: {
        class: 'pi-slider-host',
    },
})
export class PiSlider
    implements ControlValueAccessor, Omit<FormValueControl<PI_SLIDER_VALUE>, 'min' | 'max'>
{
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly value = model<PI_SLIDER_VALUE>(0);
    readonly min = input<number, unknown>(0, { transform: numberAttribute });
    readonly max = input<number, unknown>(100, { transform: numberAttribute });
    readonly step = input<number, unknown>(1, { transform: numberAttribute });
    readonly range = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly showTooltip = input(true, { transform: booleanAttribute });
    readonly marks = input<readonly IPiSliderMark[]>([]);
    readonly thumbIcon = input<PI_SLIDER_THUMB_ICON | undefined>(undefined);
    readonly ariaLabel = input<string>('Slider');
    readonly startAriaLabel = input<string>('Range start');

    readonly touch = output<void>();

    protected readonly trackRef = viewChild<ElementRef<HTMLElement>>('trackRef');
    protected readonly customThumbDir = contentChild(PiSliderThumbDirective);

    private readonly _cvaDisabled = signal(false);
    private readonly _dragging = signal(false);
    private _cleanupDrag: (() => void) | null = null;
    private _onChange: (val: PI_SLIDER_VALUE) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._cleanupDrag?.();
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly startValue = computed(() => {
        const val = this.value();
        if (Array.isArray(val)) return this._clamp(val[0]);
        return this.min();
    });

    protected readonly endValue = computed(() => {
        const val = this.value();
        if (Array.isArray(val)) return this._clamp(val[1]);
        return this._clamp(typeof val === 'number' ? val : this.min());
    });

    protected readonly startPercent = computed(() => this._toPercent(this.startValue()));
    protected readonly endPercent = computed(() => this._toPercent(this.endValue()));

    protected readonly fillLeftPercent = computed(() =>
        this.range() ? Math.min(this.startPercent(), this.endPercent()) : 0
    );

    protected readonly fillWidthPercent = computed(() =>
        this.range()
            ? Math.abs(this.endPercent() - this.startPercent())
            : this.endPercent()
    );

    protected readonly markViews = computed(() =>
        this.marks().map((m) => ({
            value: m.value,
            label: m.label,
            percent: this._toPercent(m.value),
        }))
    );

    protected readonly customThumbTemplate = computed<TemplateRef<IPiSliderThumbContext> | null>(
        () => this.customThumbDir()?.templateRef ?? null
    );

    protected readonly startThumbIcon = computed<string | null>(() => {
        const icon = this.thumbIcon();
        if (Array.isArray(icon)) return icon[0] || null;
        return typeof icon === 'string' && icon ? icon : null;
    });

    protected readonly endThumbIcon = computed<string | null>(() => {
        const icon = this.thumbIcon();
        if (Array.isArray(icon)) return icon[1] || null;
        return typeof icon === 'string' && icon ? icon : null;
    });

    protected readonly startThumbClasses = computed(() => {
        const hasContent = Boolean(this.customThumbTemplate() || this.startThumbIcon());
        return hasContent
            ? 'pi-slider-thumb pi-slider-thumb--with-icon pi-slider__thumb--with-icon'
            : 'pi-slider-thumb';
    });

    protected readonly endThumbClasses = computed(() => {
        const hasContent = Boolean(this.customThumbTemplate() || this.endThumbIcon());
        return hasContent
            ? 'pi-slider-thumb pi-slider-thumb--with-icon pi-slider__thumb--with-icon'
            : 'pi-slider-thumb';
    });

    protected readonly startThumbContext = computed<IPiSliderThumbContext>(() => ({
        $implicit: this.startValue(),
        index: 0,
        thumb: 'start',
    }));

    protected readonly endThumbContext = computed<IPiSliderThumbContext>(() => ({
        $implicit: this.endValue(),
        index: this.range() ? 1 : 0,
        thumb: 'end',
    }));

    protected readonly rootClasses = computed(() => {
        const classes = ['pi-slider'];
        if (this._dragging()) classes.push('pi-slider--dragging');
        if (this.isDisabled()) classes.push('pi-slider--disabled');
        if (this.isInvalid()) classes.push('pi-slider--error');
        else if (this.status() === 'warning') classes.push('pi-slider--warning');
        return classes.join(' ');
    });

    writeValue(val: PI_SLIDER_VALUE | null): void {
        if (val === null || val === undefined) {
            this.value.set(this.range() ? [this.min(), this.min()] : this.min());
            return;
        }
        this.value.set(val);
    }

    registerOnChange(fn: (value: PI_SLIDER_VALUE) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onTrackPointerDown(event: PointerEvent): void {
        if (this.isDisabled() || !this._isBrowser) return;
        const nextVal = this._valueFromClientX(event.clientX);
        if (!this.range()) {
            this._commit(nextVal);
            this._startDrag('end', false);
            return;
        }
        const distStart = Math.abs(nextVal - this.startValue());
        const distEnd = Math.abs(nextVal - this.endValue());
        const thumb: 'start' | 'end' = distStart <= distEnd ? 'start' : 'end';
        this._updateRangeThumb(thumb, nextVal);
        this._startDrag(thumb, false);
    }

    protected onThumbPointerDown(event: PointerEvent, thumb: 'start' | 'end'): void {
        if (this.isDisabled() || !this._isBrowser) return;
        event.stopPropagation();
        this._startDrag(thumb, true);
    }

    protected onThumbKeyDown(event: KeyboardEvent, thumb: 'start' | 'end'): void {
        if (this.isDisabled()) return;
        const step = Math.max(0.0001, this.step());
        const current = thumb === 'start' ? this.startValue() : this.endValue();
        let next = current;

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowDown':
                next = current - step;
                break;
            case 'ArrowRight':
            case 'ArrowUp':
                next = current + step;
                break;
            case 'PageDown':
                next = current - step * 10;
                break;
            case 'PageUp':
                next = current + step * 10;
                break;
            case 'Home':
                next = this.min();
                break;
            case 'End':
                next = this.max();
                break;
            default:
                return;
        }

        event.preventDefault();
        const clamped = this._snap(next);
        if (this.range()) {
            this._updateRangeThumb(thumb, clamped);
        } else {
            this._commit(clamped);
        }
    }

    protected onThumbBlur(): void {
        this._onTouched();
        this.touch.emit();
    }

    private _startDrag(thumb: 'start' | 'end', immediate: boolean): void {
        this._cleanupDrag?.();
        if (immediate) {
            this._dragging.set(true);
        }
        const onMove = (ev: PointerEvent): void => {
            if (!this._dragging()) {
                this._dragging.set(true);
            }
            const nextVal = this._valueFromClientX(ev.clientX);
            if (this.range()) {
                this._updateRangeThumb(thumb, nextVal);
            } else {
                this._commit(nextVal);
            }
        };
        const cleanup = (): void => {
            this._document.removeEventListener('pointermove', onMove);
            this._document.removeEventListener('pointerup', onUp);
            this._document.removeEventListener('pointercancel', onUp);
            this._cleanupDrag = null;
        };
        const onUp = (): void => {
            this._dragging.set(false);
            cleanup();
            this._onTouched();
            this.touch.emit();
        };
        this._cleanupDrag = cleanup;
        this._document.addEventListener('pointermove', onMove);
        this._document.addEventListener('pointerup', onUp);
        this._document.addEventListener('pointercancel', onUp);
    }

    private _updateRangeThumb(thumb: 'start' | 'end', nextVal: number): void {
        const start = this.startValue();
        const end = this.endValue();
        if (thumb === 'start') {
            this._commit([Math.min(nextVal, end), end]);
        } else {
            this._commit([start, Math.max(nextVal, start)]);
        }
    }

    private _commit(val: PI_SLIDER_VALUE): void {
        this.value.set(val);
        this._onChange(val);
    }

    private _valueFromClientX(clientX: number): number {
        const rect = this.trackRef()?.nativeElement.getBoundingClientRect();
        if (!rect || rect.width <= 0) return this.min();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        return this._snap(this.min() + ratio * (this.max() - this.min()));
    }

    private _snap(raw: number): number {
        const min = this.min();
        const step = Math.max(0.0001, this.step());
        const snapped = Math.round((raw - min) / step) * step + min;
        return this._clamp(Number(snapped.toFixed(6)));
    }

    private _clamp(val: number): number {
        return Math.min(this.max(), Math.max(this.min(), val));
    }

    private _toPercent(val: number): number {
        const span = this.max() - this.min();
        if (span <= 0) return 0;
        return Math.min(100, Math.max(0, ((val - this.min()) / span) * 100));
    }
}
