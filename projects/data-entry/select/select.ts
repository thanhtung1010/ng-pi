import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    TemplateRef,
    booleanAttribute,
    computed,
    effect,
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
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { ResultComponent } from '@ng-pi/base/result';
import { PiVirtualForDirective, PiVirtualScrollComponent } from '@ng-pi/base/virtual-scroll';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { IPiSelectOption, PI_SELECT_SIZE } from './select.types';

@Component({
    selector: 'pi-select',
    imports: [
        IconComponent,
        NgTemplateOutlet,
        ResultComponent,
        Combobox,
        ComboboxPopup,
        ComboboxWidget,
        Listbox,
        Option,
        PiVirtualScrollComponent,
        PiVirtualForDirective,
    ],
    templateUrl: './select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiSelect),
            multi: true,
        },
        providePiFormControlBridge(() => PiSelect),
    ],
    host: {
        class: 'pi-select-host',
    },
})
export class PiSelect
    implements ControlValueAccessor, FormValueControl<string | readonly string[] | null>
{
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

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
    readonly showSelectedIcon = input(true, { transform: booleanAttribute });
    readonly autoSelectFirst = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly loading = input(false, { transform: booleanAttribute });
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly virtualItemSize = input(40, { transform: numberAttribute });
    readonly virtualHeight = input(240, { transform: numberAttribute });
    readonly virtualOverscan = input(4, { transform: numberAttribute });
    readonly panelMinWidth = input<number | null>(null);
    readonly panelAnchor = input<HTMLElement | null>(null);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly filterFn = input<((option: IPiSelectOption, query: string) => boolean) | null>(null);
    readonly optionTemplate = input<TemplateRef<{ $implicit: IPiSelectOption; selected: boolean }> | null>(null);
    readonly valueTemplate = input<TemplateRef<{ $implicit: IPiSelectOption }> | null>(null);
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
    protected readonly virtualScrollRef = viewChild<PiVirtualScrollComponent>('virtualScrollRef');

    private _onChange: (value: string | readonly string[] | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;
    private _suppressAutoSelectClose = false;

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

    protected readonly selectedOption = computed<IPiSelectOption | null>(() => {
        const val = this.selectedArray()[0];
        if (!val) return null;
        return this.options().find((o) => o.value === val) ?? null;
    });

    protected readonly hasValue = computed(() => this.selectedArray().length > 0);

    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-select-trigger', `pi-select-trigger--${this.size()}`];
        if (this.multiple()) {
            classes.push('pi-select-trigger--multiple');
        }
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
        const rawQuery = this.query().trim();
        const q = rawQuery.toLowerCase();
        const customFilter = this.filterFn();
        const selected = new Set(this.selectedArray());
        return this.options()
            .filter((o) => {
                if (!q) return true;
                if (customFilter) return customFilter(o, rawQuery);
                return (o.searchText ?? o.label).toLowerCase().includes(q);
            })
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

    protected readonly keyManager = createRovingKeyManager({
        items: this.filteredOptions,
        orientation: 'vertical',
        wrap: true,
        typeahead: true,
        isDisabled: (opt) => Boolean(opt.disabled),
        getLabel: (opt) => opt.label,
        onActiveIndexChange: (idx) => {
            if (idx >= 0 && this.virtualScroll()) {
                this.virtualScrollRef()?.ensureIndexVisible(idx);
            }
        },
    });

    protected readonly activeVirtualIndex = computed(() => this.keyManager.activeIndex());

    protected readonly trackOption = (
        _index: number,
        opt: IPiSelectOption & { selected: boolean; classes: string }
    ): string => opt.value;

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const anchor = this.panelAnchor() ?? trigger;
                const pos = this._overlay.computePosition(anchor, panel, 'bottom-start', 6);
                const minWidth = this.panelMinWidth() ?? 0;
                const anchorWidth = Math.round(
                    anchor.getBoundingClientRect().width || anchor.offsetWidth
                );
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    width: Math.max(anchorWidth, minWidth),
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

    protected onExpandedChange(next: boolean): void {
        if (this.isDisabled()) return;
        this.open.set(next);
        if (next) {
            this.query.set('');
            if (!this.multiple() && this.autoSelectFirst() && !this.hasValue()) {
                const firstEnabled = this.options().find((opt) => !opt.disabled);
                if (firstEnabled) {
                    this._suppressAutoSelectClose = true;
                    this._commit(firstEnabled.value);
                    this.keyManager.setActiveByPredicate((opt) => opt.value === firstEnabled.value);
                    queueMicrotask(() => {
                        this._suppressAutoSelectClose = false;
                    });
                    return;
                }
            }
            const selected = this.selectedArray()[0];
            if (selected) {
                this.keyManager.setActiveByPredicate((opt) => opt.value === selected);
            } else {
                this.keyManager.reset();
            }
        } else {
            this.keyManager.reset();
            this._onTouched();
            this.touch.emit();
        }
    }

    protected onVirtualKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled() || !this.open()) return;
        if (event.key === 'Enter' || event.key === ' ') {
            const active = this.keyManager.activeItem();
            if (active && !active.disabled) {
                event.preventDefault();
                this.selectVirtualOption(active);
            }
            return;
        }
        this.keyManager.onKeyDown(event);
    }

    protected selectVirtualOption(opt: IPiSelectOption): void {
        if (this.isDisabled() || opt.disabled) return;
        if (this.multiple()) {
            const current = this.selectedArray();
            const next = current.includes(opt.value)
                ? current.filter((v) => v !== opt.value)
                : [...current, opt.value];
            this._commit(next);
        } else {
            this._commit(opt.value);
            this.open.set(false);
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
        this.keyManager.reset();
        this.searchChange.emit(val);
    }

    protected onOptionClick(opt: IPiSelectOption): void {
        if (this.isDisabled() || opt.disabled || this.multiple()) return;
        if (this.selectedArray()[0] === opt.value) {
            this.open.set(false);
        }
    }

    protected onAriaValueChange(values: string[]): void {
        if (this.isDisabled()) return;
        if (this.multiple()) {
            this._commit(values);
        } else {
            if (values.length === 0) {
                return;
            }
            const next = values[0];
            if (this._suppressAutoSelectClose && next === this.selectedArray()[0]) {
                return;
            }
            this._commit(next);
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
