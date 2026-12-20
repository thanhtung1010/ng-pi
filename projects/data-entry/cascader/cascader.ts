import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
import { PiOverlayService } from '@ng-pi/base/overlay';
import { ResultComponent } from '@ng-pi/base/result';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiCascaderOption,
    IPiCascaderSearchResult,
    PI_CASCADER_EXPAND_TRIGGER,
    PI_CASCADER_SIZE,
    PI_CASCADER_STATUS,
} from './cascader.types';

function resolvePathOptions(
    options: readonly IPiCascaderOption[],
    values: readonly string[],
    lazyChildrenMap: ReadonlyMap<string, readonly IPiCascaderOption[]>
): readonly IPiCascaderOption[] {
    const result: IPiCascaderOption[] = [];
    let currentList = options;
    for (const val of values) {
        const found = currentList.find((o) => o.value === val);
        if (!found) break;
        result.push(found);
        currentList = lazyChildrenMap.get(found.value) ?? found.children ?? [];
    }
    return result;
}

function flattenPaths(
    options: readonly IPiCascaderOption[],
    lazyChildrenMap: ReadonlyMap<string, readonly IPiCascaderOption[]>,
    separator: string,
    prefix: readonly IPiCascaderOption[] = []
): IPiCascaderSearchResult[] {
    const results: IPiCascaderSearchResult[] = [];
    for (const opt of options) {
        const nextPath = [...prefix, opt];
        const children = lazyChildrenMap.get(opt.value) ?? opt.children;
        if (children && children.length > 0) {
            results.push(...flattenPaths(children, lazyChildrenMap, separator, nextPath));
        } else {
            results.push({
                path: nextPath,
                values: nextPath.map((p) => p.value),
                displayLabel: nextPath.map((p) => p.label).join(separator),
                disabled: nextPath.some((p) => Boolean(p.disabled)),
            });
        }
    }
    return results;
}

@Component({
    selector: 'pi-cascader',
    imports: [IconComponent, ResultComponent],
    templateUrl: './cascader.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiCascader),
            multi: true,
        },
        providePiFormControlBridge(() => PiCascader),
    ],
    host: {
        class: 'pi-cascader-host',
    },
})
export class PiCascader
    implements ControlValueAccessor, FormValueControl<readonly string[] | null>
{
    private readonly _overlay = inject(PiOverlayService);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly options = input<readonly IPiCascaderOption[]>([]);
    readonly value = model<readonly string[] | null>(null);
    readonly placeholder = input<string>('Please select');
    readonly searchPlaceholder = input<string>('Search...');
    readonly emptyText = input<string>('No matching options');
    readonly separator = input<string>(' / ');
    readonly expandTrigger = input<PI_CASCADER_EXPAND_TRIGGER>('click');
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly changeOnSelect = input(false, { transform: booleanAttribute });
    readonly clearable = input(true, { transform: booleanAttribute });
    readonly size = input<PI_CASCADER_SIZE>('md');
    readonly status = input<PI_CASCADER_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly loadData = input<
        ((option: IPiCascaderOption) => Promise<readonly IPiCascaderOption[]>) | null
    >(null);
    readonly clearAriaLabel = input<string>('Clear selection');

    readonly selectionChange = output<readonly IPiCascaderOption[]>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly query = signal('');
    protected readonly activePath = signal<readonly string[]>([]);
    protected readonly focusedCol = signal(0);
    protected readonly focusedRow = signal(0);
    protected readonly loadingValues = signal<ReadonlySet<string>>(new Set());
    protected readonly lazyChildrenMap = signal<ReadonlyMap<string, readonly IPiCascaderOption[]>>(
        new Map()
    );
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        width: 220,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: readonly string[] | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly selectedOptions = computed(() => {
        const val = this.value();
        if (!val || val.length === 0) return [];
        return resolvePathOptions(this.options(), val, this.lazyChildrenMap());
    });

    protected readonly displayText = computed(() => {
        const opts = this.selectedOptions();
        if (opts.length === 0) return '';
        return opts.map((o) => o.label).join(this.separator());
    });

    protected readonly hasValue = computed(() => (this.value()?.length ?? 0) > 0);
    protected readonly isSearching = computed(
        () => this.searchable() && this.query().trim().length > 0
    );

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-cascader-trigger', `pi-cascader-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-cascader-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-cascader-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-cascader-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-cascader-trigger--open');
        }
        return classes.join(' ');
    });

    protected readonly columns = computed(() => {
        const active = this.activePath();
        const lazyMap = this.lazyChildrenMap();
        const loadingSet = this.loadingValues();
        const hasLoader = Boolean(this.loadData());
        const fCol = this.focusedCol();
        const fRow = this.focusedRow();

        const cols: Array<{
            readonly colIndex: number;
            readonly options: readonly {
                readonly option: IPiCascaderOption;
                readonly value: string;
                readonly label: string;
                readonly disabled: boolean;
                readonly active: boolean;
                readonly focused: boolean;
                readonly loading: boolean;
                readonly hasChildren: boolean;
                readonly classes: string;
            }[];
        }> = [];

        let currentList: readonly IPiCascaderOption[] = this.options();
        let depth = 0;

        while (currentList.length > 0) {
            const activeVal = active[depth] ?? null;
            const colIndex = depth;
            const mapped = currentList.map((opt, rowIndex) => {
                const resolvedChildren = lazyMap.get(opt.value) ?? opt.children;
                const hasChildren =
                    Boolean(resolvedChildren && resolvedChildren.length > 0) ||
                    (hasLoader && opt.isLeaf === false);
                const isActive = activeVal === opt.value;
                const isFocused = fCol === colIndex && fRow === rowIndex;
                const isLoading = loadingSet.has(opt.value);
                const classes = ['pi-cascader-option'];
                if (opt.disabled) classes.push('pi-cascader-option--disabled');
                if (isActive) classes.push('pi-cascader-option--active');
                if (isFocused) classes.push('pi-cascader-option--focused');
                return {
                    option: opt,
                    value: opt.value,
                    label: opt.label,
                    disabled: Boolean(opt.disabled),
                    active: isActive,
                    focused: isFocused,
                    loading: isLoading,
                    hasChildren,
                    classes: classes.join(' '),
                };
            });

            cols.push({ colIndex, options: mapped });

            if (!activeVal) break;
            const selectedInCol = currentList.find((o) => o.value === activeVal);
            if (!selectedInCol) break;
            const nextList = lazyMap.get(selectedInCol.value) ?? selectedInCol.children ?? [];
            currentList = nextList;
            depth += 1;
        }

        return cols;
    });

    protected readonly searchResults = computed(() => {
        if (!this.isSearching()) return [];
        const q = this.query().trim().toLowerCase();
        const selectedKey = (this.value() ?? []).join('\0');
        return flattenPaths(this.options(), this.lazyChildrenMap(), this.separator())
            .filter((item) => item.displayLabel.toLowerCase().includes(q))
            .map((item) => ({
                ...item,
                key: item.values.join('\0'),
                selected: item.values.join('\0') === selectedKey,
            }));
    });

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            void this.columns().length;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    width: Math.max(200, trigger.offsetWidth),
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

    writeValue(value: readonly string[] | null): void {
        this.value.set(Array.isArray(value) ? [...value] : null);
    }

    registerOnChange(fn: (value: readonly string[] | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected toggleOpen(): void {
        if (this.isDisabled()) return;
        if (this.open()) {
            this.close();
        } else {
            this.query.set('');
            this.activePath.set([...(this.value() ?? [])]);
            this.focusedCol.set(0);
            this.focusedRow.set(0);
            this.open.set(true);
        }
    }

    protected close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.query.set('');
        this._onTouched();
        this.touch.emit();
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.value.set(null);
        this.activePath.set([]);
        this._onChange(null);
        this.selectionChange.emit([]);
        this._onTouched();
        this.touch.emit();
    }

    protected onSearchInput(event: Event): void {
        this.query.set((event.target as HTMLInputElement).value);
    }

    protected onOptionHover(colIndex: number, option: IPiCascaderOption): void {
        if (this.expandTrigger() !== 'hover' || option.disabled) return;
        void this._activateOption(colIndex, option, false);
    }

    protected onOptionClick(colIndex: number, option: IPiCascaderOption): void {
        if (option.disabled) return;
        void this._activateOption(colIndex, option, true);
    }

    protected onSearchResultClick(result: IPiCascaderSearchResult): void {
        if (result.disabled) return;
        this._commit(result.values, result.path);
        this.close();
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled()) return;
        if (!this.open()) {
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.toggleOpen();
            }
            return;
        }

        if (this.isSearching()) return;
        const cols = this.columns();
        const colIdx = Math.min(this.focusedCol(), Math.max(0, cols.length - 1));
        const col = cols[colIdx];
        if (!col || col.options.length === 0) return;

        switch (event.key) {
            case 'ArrowDown': {
                event.preventDefault();
                const next = (this.focusedRow() + 1) % col.options.length;
                this.focusedRow.set(next);
                return;
            }
            case 'ArrowUp': {
                event.preventDefault();
                const next = (this.focusedRow() - 1 + col.options.length) % col.options.length;
                this.focusedRow.set(next);
                return;
            }
            case 'ArrowRight': {
                event.preventDefault();
                const row = col.options[this.focusedRow()];
                if (row && !row.disabled && row.hasChildren) {
                    void this._activateOption(colIdx, row.option, false).then(() => {
                        if (this.columns().length > colIdx + 1) {
                            this.focusedCol.set(colIdx + 1);
                            this.focusedRow.set(0);
                        }
                    });
                }
                return;
            }
            case 'ArrowLeft': {
                event.preventDefault();
                if (colIdx > 0) {
                    this.focusedCol.set(colIdx - 1);
                    this.focusedRow.set(0);
                }
                return;
            }
            case 'Enter': {
                event.preventDefault();
                const row = col.options[this.focusedRow()];
                if (row && !row.disabled) {
                    void this._activateOption(colIdx, row.option, true);
                }
                return;
            }
            case 'Escape':
                event.preventDefault();
                this.close();
                return;
        }
    }

    private async _activateOption(
        colIndex: number,
        option: IPiCascaderOption,
        commitIfAllowed: boolean
    ): Promise<void> {
        const nextPath = [...this.activePath().slice(0, colIndex), option.value];
        this.activePath.set(nextPath);
        this.focusedCol.set(colIndex);

        const existingChildren =
            this.lazyChildrenMap().get(option.value) ?? option.children;
        const loader = this.loadData();

        if (!existingChildren && loader && option.isLeaf === false) {
            if (!this.loadingValues().has(option.value)) {
                this.loadingValues.update((set) => {
                    const next = new Set(set);
                    next.add(option.value);
                    return next;
                });
                try {
                    const loaded = await loader(option);
                    this.lazyChildrenMap.update((map) => {
                        const next = new Map(map);
                        next.set(option.value, loaded);
                        return next;
                    });
                } finally {
                    this.loadingValues.update((set) => {
                        const next = new Set(set);
                        next.delete(option.value);
                        return next;
                    });
                }
            }
            if (commitIfAllowed && this.changeOnSelect()) {
                this._commit(
                    nextPath,
                    resolvePathOptions(this.options(), nextPath, this.lazyChildrenMap())
                );
            }
            return;
        }

        const hasChildren = Boolean(existingChildren && existingChildren.length > 0);
        if (!hasChildren) {
            if (commitIfAllowed) {
                this._commit(
                    nextPath,
                    resolvePathOptions(this.options(), nextPath, this.lazyChildrenMap())
                );
                this.close();
            }
        } else if (commitIfAllowed && this.changeOnSelect()) {
            this._commit(
                nextPath,
                resolvePathOptions(this.options(), nextPath, this.lazyChildrenMap())
            );
        }
    }

    private _commit(
        values: readonly string[],
        options: readonly IPiCascaderOption[]
    ): void {
        this.value.set(values);
        this._onChange(values);
        this.selectionChange.emit(options);
        this._onTouched();
        this.touch.emit();
    }
}
