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
    numberAttribute,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/internal/overlay';
import { IPiAutocompleteOption, PI_AUTOCOMPLETE_SIZE } from './autocomplete.types';

let nextAutocompleteId = 0;

@Component({
    selector: 'pi-autocomplete',
    imports: [IconComponent, NgTemplateOutlet],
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
    readonly status = input<'default' | 'error' | 'warning'>('default');
    readonly optionTemplate = input<TemplateRef<{ $implicit: IPiAutocompleteOption }> | null>(null);

    readonly searchChange = output<string>();
    readonly optionSelected = output<IPiAutocompleteOption>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly activeIndex = signal(-1);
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
            if (!this.isPanelOpen()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            // Track option count so repositioning runs when filtered height changes.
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
        this.activeIndex.set(-1);
        this.open.set(this.canOpen());
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled()) return;

        switch (event.key) {
            case 'ArrowDown':
                if (!this.isPanelOpen()) {
                    if (this.canOpen()) {
                        event.preventDefault();
                        this.open.set(true);
                        this._moveActive(1);
                    }
                    return;
                }
                event.preventDefault();
                this._moveActive(1);
                return;

            case 'ArrowUp':
                if (!this.isPanelOpen()) {
                    if (this.canOpen()) {
                        event.preventDefault();
                        this.open.set(true);
                        this._moveActive(-1);
                    }
                    return;
                }
                event.preventDefault();
                this._moveActive(-1);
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
        if (this.activeIndex() !== -1) {
            this.activeIndex.set(-1);
        }
    }

    private _moveActive(delta: 1 | -1): void {
        const views = this.optionViews();
        const len = views.length;
        if (len === 0) {
            this.activeIndex.set(-1);
            return;
        }

        const current = this.activeIndex();
        let next = current === -1 ? (delta === 1 ? 0 : len - 1) : (current + delta + len) % len;

        for (let step = 0; step < len; step++) {
            if (!views[next].disabled) {
                this.activeIndex.set(next);
                return;
            }
            next = (next + delta + len) % len;
        }

        this.activeIndex.set(-1);
    }
}
