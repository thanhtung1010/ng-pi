import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    DEFAULT_PI_COLOR_PRESETS,
    IPiHsvColor,
    IPiRgbColor,
    PI_COLOR_FORMAT,
    PI_COLOR_PICKER_SIZE,
    PI_COLOR_PICKER_STATUS,
} from './color-picker.types';
import {
    clamp,
    formatColor,
    hsvToRgb,
    parseColorString,
    parseHsvString,
    rgbToHex,
    rgbToHsv,
} from './color-picker.util';

@Component({
    selector: 'pi-color-picker',
    imports: [IconComponent],
    templateUrl: './color-picker.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiColorPicker),
            multi: true,
        },
        providePiFormControlBridge(() => PiColorPicker),
    ],
    host: {
        class: 'pi-color-picker-host',
    },
})
export class PiColorPicker implements ControlValueAccessor, FormValueControl<string> {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<string>('#6622cc');
    readonly format = model<PI_COLOR_FORMAT>('hex');
    readonly presets = input<readonly string[]>(DEFAULT_PI_COLOR_PRESETS);
    readonly showText = input(true, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly size = input<PI_COLOR_PICKER_SIZE>('md');
    readonly status = input<PI_COLOR_PICKER_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly placeholder = input<string>('Pick a color');
    readonly ariaLabel = input<string>('Select color');

    readonly colorChange = output<string>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly rgb = signal<IPiRgbColor>({ r: 102, g: 34, b: 204 });
    protected readonly hsv = signal<IPiHsvColor>({ h: 264, s: 83, v: 80 });
    protected readonly hexInputText = signal('#6622cc');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);
    private _cleanupDrag: (() => void) | null = null;
    private _editingHex = false;

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly padRef = viewChild<ElementRef<HTMLElement>>('padRef');

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly formats: readonly { readonly key: PI_COLOR_FORMAT; readonly label: string }[] = [
        { key: 'hex', label: 'HEX' },
        { key: 'rgb', label: 'RGB' },
        { key: 'hsv', label: 'HSV' },
    ];

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly currentRgb = computed(() => this.rgb());
    protected readonly currentHex = computed(() => rgbToHex(this.rgb()));
    protected readonly hueHex = computed(() => rgbToHex(hsvToRgb({ h: this.hsv().h, s: 100, v: 100 })));
    protected readonly formattedValue = computed(() =>
        formatColor(this.rgb(), this.hsv(), this.format())
    );
    protected readonly isEmpty = computed(() => !this.value());
    protected readonly displayText = computed(() => this.value() || this.placeholder());
    protected readonly displaySwatch = computed(() =>
        this.value() ? this.currentHex() : 'transparent'
    );
    protected readonly showClearButton = computed(
        () => this.clearable() && Boolean(this.value()) && !this.isDisabled()
    );

    protected readonly thumbLeftPercent = computed(() => `${clamp(this.hsv().s, 0, 100)}%`);
    protected readonly thumbTopPercent = computed(() => `${clamp(100 - this.hsv().v, 0, 100)}%`);

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-color-picker-trigger', `pi-color-picker-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-color-picker-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-color-picker-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-color-picker-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-color-picker-trigger--open');
        }
        return classes.join(' ');
    });

    protected readonly presetViews = computed(() => {
        const activeHex = this.value() ? this.currentHex().toLowerCase() : '';
        return this.presets().map((color) => {
            const parsed = parseColorString(color);
            const normalized = parsed ? rgbToHex(parsed) : color.toLowerCase();
            return {
                color,
                active: Boolean(activeHex) && normalized === activeHex,
                ariaLabel: `Select color ${color}`,
            };
        });
    });

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._cleanupDrag?.();
            this._cleanupDrag = null;
        });

        effect(() => {
            this._syncFromValue(this.value());
        });

        effect(() => {
            if (this.isDisabled() && untracked(() => this.open())) {
                this._cleanupDrag?.();
                this._cleanupDrag = null;
                this._editingHex = false;
                this.open.set(false);
            }
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.close(),
            });
            onCleanup(unbind);
        });
    }

    writeValue(value: string | null): void {
        const next = value ?? '';
        this._editingHex = false;
        this.value.set(next);
        this._syncFromValue(next);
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
        this.triggerRef()?.nativeElement.focus(options);
    }

    protected toggleOpen(): void {
        if (this.isDisabled()) return;
        if (this.open()) {
            this.close();
        } else {
            this.open.set(true);
        }
    }

    protected close(): void {
        if (!this.open()) return;
        this._cleanupDrag?.();
        this._cleanupDrag = null;
        this._editingHex = false;
        this.open.set(false);
        this._onTouched();
        this.touch.emit();
    }

    protected onClear(event: Event): void {
        event.stopPropagation();
        if (event instanceof KeyboardEvent) {
            event.preventDefault();
        }
        if (this.isDisabled()) return;
        this._editingHex = false;
        this.value.set('');
        this.hexInputText.set('');
        this._onChange('');
        this.colorChange.emit('');
        this._onTouched();
        this.touch.emit();
    }

    protected onPadPointerDown(event: PointerEvent): void {
        if (!this._isBrowser || this.isDisabled()) return;
        const padEl = this.padRef()?.nativeElement;
        if (!padEl) return;
        event.preventDefault();
        this._editingHex = false;
        this._cleanupDrag?.();
        this._cleanupDrag = null;

        const pointerId = event.pointerId;
        if (typeof padEl.setPointerCapture === 'function') {
            try {
                padEl.setPointerCapture(pointerId);
            } catch {
                // Ignore synthetic pointer events.
            }
        }

        const updateFromEvent = (e: PointerEvent): void => {
            const rect = padEl.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const s = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
            const v = clamp(100 - ((e.clientY - rect.top) / rect.height) * 100, 0, 100);
            this._commitHsv({ h: this.hsv().h, s: Math.round(s), v: Math.round(v) });
        };

        updateFromEvent(event);

        const onMove = (e: PointerEvent) => updateFromEvent(e);
        const onUp = () => {
            this._cleanupDrag?.();
            this._cleanupDrag = null;
        };

        padEl.addEventListener('pointermove', onMove);
        padEl.addEventListener('pointerup', onUp);
        padEl.addEventListener('pointercancel', onUp);
        padEl.addEventListener('lostpointercapture', onUp);

        this._cleanupDrag = () => {
            padEl.removeEventListener('pointermove', onMove);
            padEl.removeEventListener('pointerup', onUp);
            padEl.removeEventListener('pointercancel', onUp);
            padEl.removeEventListener('lostpointercapture', onUp);
            if (typeof padEl.releasePointerCapture === 'function') {
                try {
                    padEl.releasePointerCapture(pointerId);
                } catch {
                    // Ignore if already released.
                }
            }
        };
    }

    protected onHueInput(event: Event): void {
        if (this.isDisabled()) return;
        this._editingHex = false;
        const h = clamp(Number((event.target as HTMLInputElement).value), 0, 360);
        this._commitHsv({ ...this.hsv(), h });
    }

    protected onHexInput(event: Event): void {
        if (this.isDisabled()) return;
        const raw = (event.target as HTMLInputElement).value;
        this._editingHex = true;
        this.hexInputText.set(raw);
        const parsedHsv = parseHsvString(raw);
        if (parsedHsv) {
            this._commitHsv(parsedHsv, false);
            return;
        }
        const parsedRgb = parseColorString(raw);
        if (parsedRgb) {
            this._commitRgb(parsedRgb, false);
        }
    }

    protected onHexBlur(): void {
        this._editingHex = false;
        this.hexInputText.set(this.value() ? this.currentHex() : '');
    }

    protected onRgbChannelInput(channel: 'r' | 'g' | 'b', event: Event): void {
        if (this.isDisabled()) return;
        this._editingHex = false;
        const num = clamp(Number((event.target as HTMLInputElement).value), 0, 255);
        const nextRgb: IPiRgbColor = { ...this.rgb(), [channel]: Math.round(num) };
        this._commitRgb(nextRgb);
    }

    protected onHsvChannelInput(channel: 'h' | 's' | 'v', event: Event): void {
        if (this.isDisabled()) return;
        this._editingHex = false;
        const max = channel === 'h' ? 360 : 100;
        const num = clamp(Number((event.target as HTMLInputElement).value), 0, max);
        this._commitHsv({ ...this.hsv(), [channel]: Math.round(num) });
    }

    protected onFormatChange(nextFormat: PI_COLOR_FORMAT): void {
        if (this.isDisabled()) return;
        this._editingHex = false;
        this.format.set(nextFormat);
        if (!this.value()) {
            return;
        }
        const formatted = formatColor(this.rgb(), this.hsv(), nextFormat);
        this.hexInputText.set(this.currentHex());
        this.value.set(formatted);
        this._onChange(formatted);
        this.colorChange.emit(formatted);
    }

    protected onSelectPreset(color: string): void {
        if (this.isDisabled()) return;
        this._editingHex = false;
        const parsed = parseColorString(color);
        if (!parsed) return;
        this._commitRgb(parsed);
    }

    private _syncFromValue(val: string): void {
        if (!val) {
            if (!this._editingHex) {
                this.hexInputText.set('');
            }
            return;
        }

        const parsedHsv = parseHsvString(val);
        if (parsedHsv) {
            const curHsv = untracked(() => this.hsv());
            if (
                curHsv.h !== parsedHsv.h ||
                curHsv.s !== parsedHsv.s ||
                curHsv.v !== parsedHsv.v
            ) {
                const nextRgb = hsvToRgb(parsedHsv);
                this.hsv.set(parsedHsv);
                this.rgb.set(nextRgb);
            }
            if (!this._editingHex) {
                this.hexInputText.set(untracked(() => this.currentHex()));
            }
            return;
        }

        const parsedRgb = parseColorString(val);
        if (parsedRgb) {
            const curHex = untracked(() => this.currentHex());
            const nextHex = rgbToHex(parsedRgb);
            if (nextHex.toLowerCase() !== curHex.toLowerCase()) {
                this.rgb.set(parsedRgb);
                this.hsv.set(rgbToHsv(parsedRgb));
            }
            if (!this._editingHex) {
                this.hexInputText.set(nextHex);
            }
        }
    }

    private _commitRgb(nextRgb: IPiRgbColor, syncHexInput = true): void {
        this.rgb.set(nextRgb);
        const nextHsv = rgbToHsv(nextRgb);
        this.hsv.set(nextHsv);
        const formatted = formatColor(nextRgb, nextHsv, this.format());
        if (syncHexInput) {
            this.hexInputText.set(rgbToHex(nextRgb));
        }
        this.value.set(formatted);
        this._onChange(formatted);
        this.colorChange.emit(formatted);
    }

    private _commitHsv(nextHsv: IPiHsvColor, syncHexInput = true): void {
        this.hsv.set(nextHsv);
        const nextRgb = hsvToRgb(nextHsv);
        this.rgb.set(nextRgb);
        const formatted = formatColor(nextRgb, nextHsv, this.format());
        if (syncHexInput) {
            this.hexInputText.set(rgbToHex(nextRgb));
        }
        this.value.set(formatted);
        this._onChange(formatted);
        this.colorChange.emit(formatted);
    }
}
