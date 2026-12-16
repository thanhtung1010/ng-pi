import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    TemplateRef,
    booleanAttribute,
    computed,
    effect,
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
import { PiOverlayService } from '@ng-pi/base/internal/overlay';
import { ResultComponent } from '@ng-pi/base/result';
import { IPiAutocompleteOption, PI_AUTOCOMPLETE_SIZE } from './autocomplete.types';

@Component({
    selector: 'pi-autocomplete',
    imports: [
        IconComponent,
        NgTemplateOutlet,
        ResultComponent,
        Combobox,
        ComboboxPopup,
        ComboboxWidget,
        Listbox,
        Option,
    ],
    templateUrl: './autocomplete.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiAutocomplete),
            multi: true,
        },
    ],
    host: {
        class: 'pi-autocomplete-host',
    },
})
export class PiAutocomplete implements ControlValueAccessor, FormValueControl<string> {
    private readonly _overlay = inject(PiOverlayService);

    readonly value = model<string>('');
    readonly options = input<readonly (string | IPiAutocompleteOption)[]>([]);
    readonly placeholder = input<string>('');
    readonly emptyText = input<string>('No matching options');
    readonly clearAriaLabel = input<string>('Clear value');
    readonly size = input<PI_AUTOCOMPLETE_SIZE>('md');
    readonly filterOptions = input(true, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly optionTemplate = input<TemplateRef<{ $implicit: IPiAutocompleteOption }> | null>(null);

    readonly searchChange = output<string>();
    readonly optionSelected = output<IPiAutocompleteOption>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        width: 240,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                const triggerRect = trigger.getBoundingClientRect();
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    width: Math.round(triggerRect.width),
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                restoreFocus: false,
                onReposition: updatePosition,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly normalizedOptions = computed<readonly IPiAutocompleteOption[]>(() =>
        this.options().map((opt) =>
            typeof opt === 'string' ? { value: opt, label: opt } : opt
        )
    );

    protected readonly filteredOptions = computed<readonly IPiAutocompleteOption[]>(() => {
        const list = this.normalizedOptions();
        if (!this.filterOptions()) return list;
        const q = this.value().trim().toLowerCase();
        if (!q) return list;
        return list.filter(
            (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
        );
    });

    protected readonly optionViews = computed(() => {
        const currentVal = this.value();
        const query = currentVal.trim();
        const lowerQuery = query.toLowerCase();

        return this.filteredOptions().map((opt) => {
            const selected = opt.value === currentVal;
            if (!lowerQuery) {
                return {
                    raw: opt,
                    value: opt.value,
                    label: opt.label,
                    disabled: opt.disabled ?? false,
                    selected,
                    before: opt.label,
                    match: '',
                    after: '',
                };
            }

            const idx = opt.label.toLowerCase().indexOf(lowerQuery);
            if (idx === -1) {
                return {
                    raw: opt,
                    value: opt.value,
                    label: opt.label,
                    disabled: opt.disabled ?? false,
                    selected,
                    before: opt.label,
                    match: '',
                    after: '',
                };
            }

            return {
                raw: opt,
                value: opt.value,
                label: opt.label,
                disabled: opt.disabled ?? false,
                selected,
                before: opt.label.slice(0, idx),
                match: opt.label.slice(idx, idx + query.length),
                after: opt.label.slice(idx + query.length),
            };
        });
    });

    protected readonly ariaSelectedValues = computed<string[]>(() =>
        this.value() ? [this.value()] : []
    );

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-autocomplete-trigger', `pi-autocomplete-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-autocomplete-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-autocomplete-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-autocomplete-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-autocomplete-trigger--open');
        }
        return classes.join(' ');
    });

    writeValue(val: string | null): void {
        this.value.set(val ?? '');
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

    protected onExpandedChange(next: boolean): void {
        if (this.isDisabled()) return;
        this.open.set(next);
    }

    protected onFocus(): void {
        if (!this.isDisabled()) {
            this.open.set(true);
        }
    }

    protected onInputClick(): void {
        if (!this.isDisabled() && !this.open()) {
            this.open.set(true);
        }
    }

    protected onTabKeyDown(): void {
        if (this.open()) {
            this.open.set(false);
        }
    }

    protected onInput(event: Event): void {
        if (this.isDisabled()) return;
        const val = (event.target as HTMLInputElement).value;
        this.value.set(val);
        this._onChange(val);
        this.searchChange.emit(val);
        if (!this.open()) {
            this.open.set(true);
        }
    }

    protected onBlur(event: FocusEvent): void {
        const related = event.relatedTarget;
        if (typeof Node !== 'undefined' && related instanceof Node) {
            const insideTrigger = this.triggerRef()?.nativeElement.contains(related) ?? false;
            const insidePanel = this.panelRef()?.nativeElement.contains(related) ?? false;
            if (!insideTrigger && !insidePanel) {
                this.open.set(false);
            }
        }
        this._onTouched();
        this.touch.emit();
    }

    protected onAriaValueChange(values: string[]): void {
        const selectedVal = values[0];
        if (selectedVal === undefined) return;
        const match = this.normalizedOptions().find((o) => o.value === selectedVal);
        const nextText = match?.value ?? selectedVal;
        this.value.set(nextText);
        this._onChange(nextText);
        if (match) {
            this.optionSelected.emit(match);
        }
        this.open.set(false);
        this._onTouched();
        this.touch.emit();
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.value.set('');
        this._onChange('');
        this.searchChange.emit('');
        this._onTouched();
        this.touch.emit();
    }
}
