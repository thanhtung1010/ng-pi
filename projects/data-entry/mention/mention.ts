import { DOCUMENT } from '@angular/common';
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
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { IOverlayVirtualRect, PiOverlayService } from '@ng-pi/base/overlay';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiMentionOption,
    IPiMentionOptionTemplateContext,
    IPiMentionSelectEvent,
    PI_MENTION_SIZE,
    PI_MENTION_STATUS,
} from './mention.types';

import {
    IActiveMentionMatch,
    detectMentionTrigger,
    getCaretViewportRect,
} from './mention.util';

let nextMentionId = 0;

@Directive({
    selector: 'ng-template[piMentionOption]',
})
export class PiMentionOptionDirective {
    readonly templateRef = inject<TemplateRef<IPiMentionOptionTemplateContext>>(TemplateRef);
}

@Component({
    selector: 'pi-mention',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './mention.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiMention),
            multi: true,
        },
        providePiFormControlBridge(() => PiMention),
    ],
    host: {
        class: 'pi-mention-host',
    },
})
export class PiMention implements ControlValueAccessor, FormValueControl<string> {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    protected readonly listboxId = `pi-mention-listbox-${++nextMentionId}`;

    readonly value = model<string>('');
    readonly options = input<readonly (string | IPiMentionOption)[]>([]);
    readonly prefix = input<string | readonly string[]>('@');
    readonly split = input<string>(' ');
    readonly multiline = input(true, { transform: booleanAttribute });
    readonly rows = input(3, { transform: numberAttribute });
    readonly placeholder = input<string>('Type @ to mention...');
    readonly size = input<PI_MENTION_SIZE>('md');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly notFoundContent = input<string>('No matches found');
    readonly emptyText = input<string | undefined>(undefined);
    readonly maxLength = input<number | undefined>(undefined);
    readonly status = input<PI_MENTION_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly searchChange = output<{ readonly prefix: string; readonly query: string }>();
    readonly mentionSelect = output<IPiMentionSelectEvent>();
    readonly openChange = output<boolean>();
    readonly touch = output<void>();

    protected readonly optionTemplateDir = contentChild(PiMentionOptionDirective);

    protected readonly activeMatch = signal<IActiveMentionMatch | null>(null);
    protected readonly focused = signal(false);
    private readonly _activeIndex = signal(-1);
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        minWidth: 220,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);
    private _lastEmittedOpen = false;

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly inputElRef =
        viewChild<ElementRef<HTMLTextAreaElement | HTMLInputElement>>('inputElRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );
    protected readonly resolvedEmptyText = computed(
        () => this.emptyText() ?? this.notFoundContent()
    );
    protected readonly activePrefix = computed(() => this.activeMatch()?.prefix ?? '');
    protected readonly customOptionTemplate = computed(
        () => this.optionTemplateDir()?.templateRef ?? null
    );

    private readonly _prefixList = computed<readonly string[]>(() => {
        const p = this.prefix();
        return Array.isArray(p) ? p : [p];
    });

    protected readonly normalizedOptions = computed<readonly IPiMentionOption[]>(() =>
        this.options().map((opt) =>
            typeof opt === 'string' ? { value: opt, label: opt } : opt
        )
    );

    protected readonly filteredOptions = computed(() => {
        const match = this.activeMatch();
        if (!match) return [];
        const q = match.query.trim().toLowerCase();
        const activeIdx = this._activeIndex();
        return this.normalizedOptions()
            .filter((opt) => {
                if (!q) return true;
                const displayLabel = (opt.label ?? opt.value).toLowerCase();
                return (
                    displayLabel.includes(q) || opt.value.toLowerCase().includes(q)
                );
            })
            .map((opt, idx) => ({
                ...opt,
                displayLabel: opt.label ?? opt.value,
                id: `${this.listboxId}-opt-${idx}`,
                active: idx === activeIdx && !opt.disabled,
                disabled: Boolean(opt.disabled),
            }));
    });

    protected readonly isPanelOpen = computed(
        () => !this.isDisabled() && !this.readonly() && this.activeMatch() !== null
    );

    protected readonly activeDescendantId = computed<string | null>(() => {
        if (!this.isPanelOpen()) return null;
        const list = this.filteredOptions();
        const idx = this._activeIndex();
        return idx >= 0 && idx < list.length && !list[idx].disabled ? list[idx].id : null;
    });

    protected readonly wrapperClasses = computed(() => {
        const classes = ['pi-mention', `pi-mention--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-mention--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-mention--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-mention--warning');
        } else if (this.focused()) {
            classes.push('pi-mention--focused');
        }
        return classes.join(' ');
    });

    protected readonly keyManager = createRovingKeyManager({
        items: this.filteredOptions,
        orientation: 'vertical',
        wrap: true,
        typeahead: false,
        isDisabled: (opt) => opt.disabled,
        getLabel: (opt) => opt.displayLabel,
        onActiveIndexChange: (idx) => this._activeIndex.set(idx),
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect((onCleanup) => {
            if (!this.isPanelOpen()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            void this.filteredOptions().length;
            void this.loading();

            const updatePosition = (): void => {
                const inputEl = this.inputElRef()?.nativeElement;
                const match = this.activeMatch();
                const anchorRect =
                    this._isBrowser && inputEl && match
                        ? getCaretViewportRect(inputEl, match.endIndex, this._document)
                        : null;

                const pos = anchorRect
                    ? this._overlay.computePositionFromRect(anchorRect, panel, 'bottom-start', 4)
                    : this._overlay.computePosition(trigger, panel, 'bottom-start', 4);

                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    minWidth: Math.min(Math.max(220, trigger.offsetWidth), 320),
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                restoreFocus: false,
                onReposition: updatePosition,
                onDismiss: () => this._setActiveMatch(null),
            });
            onCleanup(unbind);
        });
    }

    writeValue(value: string | null): void {
        this.value.set(value ?? '');
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
        if (isDisabled) {
            this._setActiveMatch(null);
        }
    }

    protected onFocus(): void {
        this.focused.set(true);
    }

    protected onBlur(): void {
        this.focused.set(false);
        this._onTouched();
        this.touch.emit();
    }

    protected onInput(event: Event): void {
        if (this.isDisabled() || this.readonly()) return;
        const el = event.target as HTMLTextAreaElement | HTMLInputElement;
        const nextVal = el.value;
        this.value.set(nextVal);
        this._onChange(nextVal);

        const caret = el.selectionStart ?? nextVal.length;
        const match = detectMentionTrigger(nextVal, caret, this._prefixList());
        this._setActiveMatch(match);
        if (match) {
            this.keyManager.moveFirst();
            this.searchChange.emit({ prefix: match.prefix, query: match.query });
        } else {
            this.keyManager.reset();
        }
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (!this.isPanelOpen()) return;

        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp':
            case 'Home':
            case 'End':
                this.keyManager.onKeyDown(event);
                return;

            case 'Enter':
            case 'Tab': {
                if (this.loading()) return;
                const list = this.filteredOptions();
                const idx = this._activeIndex();
                const active =
                    idx >= 0 && idx < list.length && !list[idx].disabled
                        ? list[idx]
                        : list.find((opt) => !opt.disabled);
                if (active) {
                    event.preventDefault();
                    this.selectOption(active);
                }
                return;
            }

            case 'Escape':
                event.preventDefault();
                event.stopPropagation();
                this._setActiveMatch(null);
                this.keyManager.reset();
                return;
        }
    }

    protected onOptionPointerDown(event: PointerEvent): void {
        event.preventDefault();
    }

    protected selectOption(option: IPiMentionOption): void {
        if (this.isDisabled() || this.readonly() || option.disabled) return;
        const match = this.activeMatch();
        if (!match) return;

        const current = this.value();
        const inserted = `${match.prefix}${option.value}${this.split()}`;
        const nextVal =
            current.slice(0, match.startIndex) + inserted + current.slice(match.endIndex);
        const nextCaret = match.startIndex + inserted.length;

        this.value.set(nextVal);
        this._onChange(nextVal);
        this._setActiveMatch(null);
        this.keyManager.reset();
        this.mentionSelect.emit({ prefix: match.prefix, option });

        if (this._isBrowser) {
            queueMicrotask(() => {
                const el = this.inputElRef()?.nativeElement;
                if (el) {
                    el.focus();
                    el.setSelectionRange(nextCaret, nextCaret);
                }
            });
        }
    }

    private _setActiveMatch(match: IActiveMentionMatch | null): void {
        this.activeMatch.set(match);
        const nextOpen = !this.isDisabled() && !this.readonly() && match !== null;
        if (nextOpen !== this._lastEmittedOpen) {
            this._lastEmittedOpen = nextOpen;
            this.openChange.emit(nextOpen);
        }
    }
}
