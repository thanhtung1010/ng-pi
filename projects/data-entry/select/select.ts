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
import { PiOverlayService } from '@ng-pi/base/internal/overlay';
import { IconComponent } from '@ng-pi/base/icon';
import { ResultComponent } from '@ng-pi/base/result';
import { IPiSelectOption, PI_SELECT_SIZE } from './select.types';

@Component({
    selector: 'pi-select',
    imports: [IconComponent, NgTemplateOutlet, ResultComponent, Combobox, ComboboxPopup, ComboboxWidget, Listbox, Option],
    templateUrl: './select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiSelect),
            multi: true,
        },
    ],
    host: {
        class: 'pi-select-host',
    },
})
export class PiSelect
    implements ControlValueAccessor, FormValueControl<string | readonly string[] | null>
{
    private readonly _overlay = inject(PiOverlayService);

    readonly options = input<readonly IPiSelectOption[]>([]);
    readonly value = model<string | readonly string[] | null>(null);
    readonly placeholder = input<string>('Select...');
    readonly searchPlaceholder = input<string>('Search...');
    readonly emptyText = input<string>('No options found');
    readonly clearAriaLabel = input<string>('Clear selection');
    readonly size = input<PI_SELECT_SIZE>('md');
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly loading = input(false, { transform: booleanAttribute });
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly optionTemplate = input<TemplateRef<{ $implicit: IPiSelectOption; selected: boolean }> | null>(null);
    readonly tagTemplate = input<TemplateRef<{ $implicit: { value: string; label: string } }> | null>(null);

    readonly searchChange = output<string>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly query = signal('');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        width: 240,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | readonly string[] | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {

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
                    width: trigger.offsetWidth,
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

    protected readonly selectedArray = computed<readonly string[]>(() => {
        const v = this.value();
        if (Array.isArray(v)) return v;
        return typeof v === 'string' && v.length > 0 ? [v] : [];
    });

    protected readonly ariaSelectedValues = computed<string[]>(() => [...this.selectedArray()]);

    protected readonly selectedLabels = computed(() => {
        const map = new Map(this.options().map((o) => [o.value, o.label]));
        return this.selectedArray().map((val) => ({ value: val, label: map.get(val) ?? val }));
    });

    protected readonly hasValue = computed(() => this.selectedArray().length > 0);

    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-select-trigger', `pi-select-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-select-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-select-trigger--invalid');
        } else if (this.status() === 'warning') {
            classes.push('pi-select-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-select-trigger--open');
        }
        return classes.join(' ');
    });

    protected readonly filteredOptions = computed(() => {
        const q = this.query().trim().toLowerCase();
        const selected = new Set(this.selectedArray());
        return this.options()
            .filter((o) => !q || o.label.toLowerCase().includes(q))
            .map((o) => {
                const isSelected = selected.has(o.value);
                const classes = ['pi-select-option'];
                if (o.disabled) {
                    classes.push('pi-select-option--disabled');
                } else if (isSelected) {
                    classes.push('pi-select-option--selected');
                }
                return {
                    ...o,
                    selected: isSelected,
                    classes: classes.join(' '),
                };
            });
    });

    protected onExpandedChange(next: boolean): void {
        if (this.isDisabled()) return;
        this.open.set(next);
        if (next) {
            this.query.set('');
        } else {
            this._onTouched();
            this.touch.emit();
        }
    }

    protected readonly groupedOptions = computed(() => {
        const opts = this.filteredOptions();
        const groups = new Map<string, typeof opts>();
        const ungrouped: Array<(typeof opts)[number]> = [];

        for (const opt of opts) {
            if (opt.group) {
                const list = groups.get(opt.group) ?? [];
                groups.set(opt.group, [...list, opt]);
            } else {
                ungrouped.push(opt);
            }
        }

        const result: Array<{ label: string | null; options: typeof opts }> = [];
        if (ungrouped.length > 0) {
            result.push({ label: null, options: ungrouped });
        }
        for (const [label, list] of groups.entries()) {
            result.push({ label, options: list });
        }
        return result;
    });

    protected onSearchInput(event: Event): void {
        const val = (event.target as HTMLInputElement).value;
        this.query.set(val);
        this.searchChange.emit(val);
    }

    protected onAriaValueChange(values: string[]): void {
        if (this.isDisabled()) return;
        if (this.multiple()) {
            this._commit(values);
        } else {
            const next = values[0] ?? this.selectedArray()[0] ?? null;
            if (next !== null) {
                this._commit(next);
            }
            this.open.set(false);
        }
    }

    protected removeTag(val: string, event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.selectedArray().filter((v) => v !== val));
    }

    protected clearAll(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.multiple() ? [] : null);
    }

    private _commit(val: string | readonly string[] | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
            this.touch.emit();
    }

    writeValue(value: string | readonly string[] | null): void {
        this.value.set(value);
    }

    registerOnChange(fn: (value: string | readonly string[] | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
