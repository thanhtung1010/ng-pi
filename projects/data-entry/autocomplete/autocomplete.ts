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
import { PiVirtualForDirective, PiVirtualScrollComponent } from '@ng-pi/base/virtual-scroll';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import { IPiAutocompleteOption, PI_AUTOCOMPLETE_SIZE } from './autocomplete.types';

let nextAutocompleteId = 0;

@Component({
    selector: 'pi-autocomplete',
    imports: [IconComponent, NgTemplateOutlet, PiVirtualScrollComponent, PiVirtualForDirective],
    templateUrl: './autocomplete.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiAutocomplete),
            multi: true,
        },
        providePiFormControlBridge(() => PiAutocomplete),
    ],
    host: {
        class: 'pi-autocomplete-host',
    },
})
export class PiAutocomplete implements ControlValueAccessor, FormValueControl<string> {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    protected readonly listboxId = `pi-autocomplete-listbox-${++nextAutocompleteId}`;

    readonly value = model<string>('');
    readonly options = input<readonly (string | IPiAutocompleteOption)[]>([]);
    readonly placeholder = input<string>('');
    readonly emptyText = input<string>('No matching options');
    readonly clearAriaLabel = input<string>('Clear value');
    readonly size = input<PI_AUTOCOMPLETE_SIZE>('md');
    readonly minLength = input<number | undefined, unknown>(1, {
        transform: (v: unknown) =>
            v === undefined || v === null || v === '' ? 1 : numberAttribute(v),
    });
    readonly filterOptions = input(true, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly virtualItemSize = input(36, { transform: numberAttribute });
    readonly virtualHeight = input(240, { transform: numberAttribute });
    readonly virtualOverscan = input(4, { transform: numberAttribute });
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
    protected readonly virtualScrollRef = viewChild<PiVirtualScrollComponent>('virtualScrollRef');

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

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

    protected readonly keyManager = createRovingKeyManager({
        items: this.filteredOptions,
        orientation: 'vertical',
        wrap: true,
        typeahead: false,
        isDisabled: (opt) => Boolean(opt.disabled),
        getLabel: (opt) => opt.label,
        onActiveIndexChange: (idx) => {
            if (idx >= 0 && this.virtualScroll()) {
                this.virtualScrollRef()?.ensureIndexVisible(idx);
            }
        },
    });

    protected readonly activeIndex = computed(() => this.keyManager.activeIndex());

    protected readonly canOpen = computed(() => {
        const minLen = Math.max(0, this.minLength() ?? 1);
        const queryLen = this.value().trim().length;
        if (queryLen < minLen) return false;
        return this.loading() || this.filteredOptions().length > 0;
    });

    protected readonly isPanelOpen = computed(
        () => !this.isDisabled() && this.open() && this.canOpen()
    );

    protected readonly optionViews = computed(() => {
        const query = this.value().trim();
        const lowerQuery = query.toLowerCase();
        const activeIdx = this.activeIndex();

        return this.filteredOptions().map((opt, idx) => {
            const id = `${this.listboxId}-opt-${idx}`;
            const active = idx === activeIdx;
            if (!lowerQuery) {
                return {
                    id,
                    raw: opt,
                    value: opt.value,
                    label: opt.label,
                    disabled: opt.disabled ?? false,
                    active,
                    before: opt.label,
                    match: '',
                    after: '',
                };
            }

            const matchIdx = opt.label.toLowerCase().indexOf(lowerQuery);
            if (matchIdx === -1) {
                return {
                    id,
                    raw: opt,
                    value: opt.value,
                    label: opt.label,
                    disabled: opt.disabled ?? false,
                    active,
                    before: opt.label,
                    match: '',
                    after: '',
                };
            }

            return {
                id,
                raw: opt,
                value: opt.value,
                label: opt.label,
                disabled: opt.disabled ?? false,
                active,
                before: opt.label.slice(0, matchIdx),
                match: opt.label.slice(matchIdx, matchIdx + query.length),
                after: opt.label.slice(matchIdx + query.length),
            };
        });
    });

    protected readonly trackOptionView = (
        _index: number,
        opt: { value: string }
    ): string => opt.value;

    protected readonly activeDescendantId = computed<string | null>(() => {
        if (!this.isPanelOpen()) return null;
        const idx = this.activeIndex();
        const views = this.optionViews();
        return idx >= 0 && idx < views.length ? views[idx].id : null;
    });

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-autocomplete-trigger', `pi-autocomplete-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-autocomplete-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-autocomplete-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-autocomplete-trigger--warning');
        } else if (this.isPanelOpen()) {
            classes.push('pi-autocomplete-trigger--open');
        }
        return classes.join(' ');
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect((onCleanup) => {
            if (!this.isPanelOpen()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            void this.optionViews().length;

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
                onDismiss: () => this._close(),
            });
            onCleanup(unbind);
        });
    }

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

    protected onFocus(): void {
        if (!this.isDisabled() && this.canOpen()) {
            this.open.set(true);
        }
    }

    protected onInputClick(): void {
        if (!this.isDisabled() && !this.open() && this.canOpen()) {
            this.open.set(true);
        }
    }

    protected onInput(event: Event): void {
        if (this.isDisabled()) return;
        const val = (event.target as HTMLInputElement).value;
        this.value.set(val);
        this._onChange(val);
        this.searchChange.emit(val);
        this.keyManager.reset();
        this.open.set(this.canOpen());
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled()) return;

        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp':
            case 'Home':
            case 'End':
                if (!this.isPanelOpen()) {
                    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && this.canOpen()) {
                        this.open.set(true);
                        this.keyManager.onKeyDown(event);
                    }
                    return;
                }
                this.keyManager.onKeyDown(event);
                return;

            case 'Enter': {
                if (!this.isPanelOpen()) return;
                const idx = this.activeIndex();
                const views = this.optionViews();
                if (idx >= 0 && idx < views.length && !views[idx].disabled) {
                    event.preventDefault();
                    this.selectOption(views[idx].raw);
                } else {
                    this._close();
                }
                return;
            }

            case 'Escape':
                if (this.isPanelOpen()) {
                    event.preventDefault();
                    event.stopPropagation();
                    this._close();
                }
                return;

            case 'Tab':
                this._close();
                return;
        }
    }

    protected onFocusOut(event: FocusEvent): void {
        const related = event.relatedTarget as Node | null;
        const insideTrigger = related
            ? (this.triggerRef()?.nativeElement.contains(related) ?? false)
            : false;
        const insidePanel = related
            ? (this.panelRef()?.nativeElement.contains(related) ?? false)
            : false;

        if (!insideTrigger && !insidePanel) {
            this._close();
            this._onTouched();
            this.touch.emit();
        }
    }

    protected onOptionPointerDown(event: PointerEvent): void {
        event.preventDefault();
    }

    protected selectOption(option: IPiAutocompleteOption): void {
        if (this.isDisabled() || option.disabled) return;
        this.value.set(option.value);
        this._onChange(option.value);
        this.optionSelected.emit(option);
        this._close();
        this._onTouched();
        this.touch.emit();
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.value.set('');
        this._onChange('');
        this.searchChange.emit('');
        this._close();
        this._onTouched();
        this.touch.emit();
    }

    private _close(): void {
        if (this.open()) {
            this.open.set(false);
        }
        this.keyManager.reset();
    }
}
