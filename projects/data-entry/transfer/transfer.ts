import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiTransferItem,
    IPiTransferItemContext,
    IPiTransferMoveEvent,
    IPiTransferSearchEvent,
    IPiTransferSelectionEvent,
    PI_TRANSFER_DIRECTION,
    PI_TRANSFER_STATUS,
} from './transfer.types';

interface IPiTransferRowView {
    readonly item: IPiTransferItem;
    readonly selected: boolean;
    readonly disabled: boolean;
    readonly classes: string;
    readonly context: IPiTransferItemContext;
}

@Directive({ selector: 'ng-template[piTransferItem]' })
export class PiTransferItemDirective {
    readonly templateRef = inject(TemplateRef<IPiTransferItemContext>);
}

@Component({
    selector: 'pi-transfer',
    imports: [ButtonComponent, IconComponent, NgTemplateOutlet, PiCheckbox],
    templateUrl: './transfer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiTransfer),
            multi: true,
        },
        providePiFormControlBridge(() => PiTransfer),
    ],
    host: {
        class: 'pi-transfer-host',
    },
})
export class PiTransfer implements ControlValueAccessor, FormValueControl<readonly string[]> {
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly value = model<readonly string[]>([]);
    readonly dataSource = input<readonly IPiTransferItem[]>([]);
    readonly titles = input<readonly [string, string]>(['Source', 'Target']);
    readonly operations = input<readonly [string, string]>(['', '']);
    readonly showSearch = input(false, { transform: booleanAttribute });
    readonly showSelectAll = input(true, { transform: booleanAttribute });
    readonly oneWay = input(false, { transform: booleanAttribute });
    readonly searchPlaceholder = input<string>('Search items...');
    readonly emptyText = input<string>('No items');
    readonly listHeight = input<string>('280px');
    readonly status = input<PI_TRANSFER_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly moveRightAriaLabel = input<string>('Move selected to target');
    readonly moveLeftAriaLabel = input<string>('Move selected to source');
    readonly removeItemAriaLabel = input<string>('Remove item');

    readonly moved = output<IPiTransferMoveEvent>();
    readonly selectionChange = output<IPiTransferSelectionEvent>();
    readonly searchChange = output<IPiTransferSearchEvent>();
    readonly touch = output<void>();

    protected readonly customItemTemplate = contentChild(PiTransferItemDirective);

    private readonly _cvaDisabled = signal(false);
    private readonly _sourceSelected = signal<ReadonlySet<string>>(new Set());
    private readonly _targetSelected = signal<ReadonlySet<string>>(new Set());
    protected readonly sourceQuery = signal('');
    protected readonly targetQuery = signal('');

    private _onChange: (value: readonly string[]) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );

    protected readonly containerClasses = computed(() => {
        const classes = ['pi-transfer'];
        if (this.isDisabled()) {
            classes.push('pi-transfer--disabled');
        }
        if (this.isInvalid()) {
            classes.push('pi-transfer--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-transfer--warning');
        }
        return classes.join(' ');
    });

    protected readonly sourceTitle = computed(() => this.titles()[0] ?? 'Source');
    protected readonly targetTitle = computed(() => this.titles()[1] ?? 'Target');
    protected readonly moveRightLabel = computed(() => this.operations()[0] ?? '');
    protected readonly moveLeftLabel = computed(() => this.operations()[1] ?? '');

    private readonly _targetKeySet = computed(() => new Set(this.value()));

    private readonly _allSourceItems = computed(() => {
        const targetSet = this._targetKeySet();
        return this.dataSource().filter((item) => !targetSet.has(item.key));
    });

    private readonly _allTargetItems = computed(() => {
        const targetSet = this._targetKeySet();
        return this.dataSource().filter((item) => targetSet.has(item.key));
    });

    protected readonly sourceRows = computed<readonly IPiTransferRowView[]>(() => {
        const query = this.sourceQuery().trim().toLowerCase();
        const selectedSet = this._sourceSelected();
        const allDisabled = this.isDisabled();
        const filtered = query
            ? this._allSourceItems().filter((item) => this._matchesQuery(item, query))
            : this._allSourceItems();

        return filtered.map((item) => {
            const disabled = allDisabled || Boolean(item.disabled);
            const selected = !disabled && selectedSet.has(item.key);
            const classes = ['pi-transfer-item'];
            if (selected) classes.push('pi-transfer-item--selected');
            if (disabled) classes.push('pi-transfer-item--disabled');
            return {
                item,
                selected,
                disabled,
                classes: classes.join(' '),
                context: { $implicit: item, direction: 'left', selected },
            };
        });
    });

    protected readonly targetRows = computed<readonly IPiTransferRowView[]>(() => {
        const query = this.targetQuery().trim().toLowerCase();
        const selectedSet = this._targetSelected();
        const allDisabled = this.isDisabled();
        const isOneWay = this.oneWay();
        const filtered = query
            ? this._allTargetItems().filter((item) => this._matchesQuery(item, query))
            : this._allTargetItems();

        return filtered.map((item) => {
            const disabled = allDisabled || Boolean(item.disabled);
            const selected = !isOneWay && !disabled && selectedSet.has(item.key);
            const classes = ['pi-transfer-item'];
            if (selected) classes.push('pi-transfer-item--selected');
            if (disabled) classes.push('pi-transfer-item--disabled');
            return {
                item,
                selected,
                disabled,
                classes: classes.join(' '),
                context: { $implicit: item, direction: 'right', selected },
            };
        });
    });

    private readonly _enabledSourceRows = computed(() =>
        this.sourceRows().filter((row) => !row.disabled)
    );
    private readonly _enabledTargetRows = computed(() =>
        this.targetRows().filter((row) => !row.disabled)
    );

    private readonly _checkedSourceKeys = computed(() =>
        this._enabledSourceRows()
            .filter((row) => row.selected)
            .map((row) => row.item.key)
    );
    private readonly _checkedTargetKeys = computed(() =>
        this._enabledTargetRows()
            .filter((row) => row.selected)
            .map((row) => row.item.key)
    );

    protected readonly sourceSelectAllDisabled = computed(
        () => this.isDisabled() || this._enabledSourceRows().length === 0
    );
    protected readonly sourceAllChecked = computed(() => {
        const enabled = this._enabledSourceRows();
        return enabled.length > 0 && this._checkedSourceKeys().length === enabled.length;
    });
    protected readonly sourceIndeterminate = computed(() => {
        const checked = this._checkedSourceKeys().length;
        const total = this._enabledSourceRows().length;
        return checked > 0 && checked < total;
    });

    protected readonly targetSelectAllDisabled = computed(
        () => this.isDisabled() || this._enabledTargetRows().length === 0
    );
    protected readonly targetAllChecked = computed(() => {
        const enabled = this._enabledTargetRows();
        return enabled.length > 0 && this._checkedTargetKeys().length === enabled.length;
    });
    protected readonly targetIndeterminate = computed(() => {
        const checked = this._checkedTargetKeys().length;
        const total = this._enabledTargetRows().length;
        return checked > 0 && checked < total;
    });

    protected readonly sourceCountLabel = computed(() => {
        const total = this.sourceRows().length;
        const checked = this._checkedSourceKeys().length;
        return checked > 0 ? `${checked}/${total}` : `${total}`;
    });

    protected readonly targetCountLabel = computed(() => {
        const total = this.targetRows().length;
        const checked = this._checkedTargetKeys().length;
        return checked > 0 ? `${checked}/${total}` : `${total}`;
    });

    protected readonly canMoveRight = computed(
        () => !this.isDisabled() && this._checkedSourceKeys().length > 0
    );
    protected readonly canMoveLeft = computed(
        () => !this.isDisabled() && !this.oneWay() && this._checkedTargetKeys().length > 0
    );

    writeValue(value: readonly string[] | null): void {
        this.value.set(Array.isArray(value) ? [...value] : []);
        this._sourceSelected.set(new Set());
        this._targetSelected.set(new Set());
    }

    registerOnChange(fn: (value: readonly string[]) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onRowClick(direction: PI_TRANSFER_DIRECTION, item: IPiTransferItem): void {
        if (this.isDisabled() || item.disabled) return;
        if (direction === 'right' && this.oneWay()) return;
        const currentSet = direction === 'left' ? this._sourceSelected() : this._targetSelected();
        this.onToggleItem(direction, item, !currentSet.has(item.key));
    }

    protected onToggleItem(
        direction: PI_TRANSFER_DIRECTION,
        item: IPiTransferItem,
        checked: boolean
    ): void {
        if (this.isDisabled() || item.disabled) return;
        const sig = direction === 'left' ? this._sourceSelected : this._targetSelected;
        const next = new Set(sig());
        if (checked) {
            next.add(item.key);
        } else {
            next.delete(item.key);
        }
        sig.set(next);
        this._emitSelection();
    }

    protected onToggleAll(direction: PI_TRANSFER_DIRECTION, checked: boolean): void {
        if (this.isDisabled()) return;
        const rows = direction === 'left' ? this._enabledSourceRows() : this._enabledTargetRows();
        const sig = direction === 'left' ? this._sourceSelected : this._targetSelected;
        const next = new Set(sig());
        for (const row of rows) {
            if (checked) {
                next.add(row.item.key);
            } else {
                next.delete(row.item.key);
            }
        }
        sig.set(next);
        this._emitSelection();
    }

    protected onSearchInput(direction: PI_TRANSFER_DIRECTION, event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        if (direction === 'left') {
            this.sourceQuery.set(value);
        } else {
            this.targetQuery.set(value);
        }
        this.searchChange.emit({ direction, value });
    }

    protected onClearSearch(direction: PI_TRANSFER_DIRECTION): void {
        if (direction === 'left') {
            this.sourceQuery.set('');
        } else {
            this.targetQuery.set('');
        }
        this.searchChange.emit({ direction, value: '' });
    }

    protected moveToTarget(): void {
        const moveKeys = this._checkedSourceKeys();
        if (this.isDisabled() || moveKeys.length === 0) return;

        const existing = new Set(this.value());
        for (const key of moveKeys) {
            existing.add(key);
        }
        const nextTargetKeys = Array.from(existing);

        const remainingSource = new Set(this._sourceSelected());
        for (const key of moveKeys) {
            remainingSource.delete(key);
        }
        this._sourceSelected.set(remainingSource);

        this._commitMove('right', moveKeys, nextTargetKeys);
    }

    protected moveToSource(): void {
        const moveKeys = this._checkedTargetKeys();
        if (this.isDisabled() || this.oneWay() || moveKeys.length === 0) return;

        const moveSet = new Set(moveKeys);
        const nextTargetKeys = this.value().filter((key) => !moveSet.has(key));

        const remainingTarget = new Set(this._targetSelected());
        for (const key of moveKeys) {
            remainingTarget.delete(key);
        }
        this._targetSelected.set(remainingTarget);

        this._commitMove('left', moveKeys, nextTargetKeys);
    }

    protected onRemoveTargetItem(item: IPiTransferItem): void {
        if (this.isDisabled() || item.disabled) return;
        const nextTargetKeys = this.value().filter((key) => key !== item.key);
        this._commitMove('left', [item.key], nextTargetKeys);
    }

    private _commitMove(
        direction: PI_TRANSFER_DIRECTION,
        moveKeys: readonly string[],
        nextTargetKeys: readonly string[]
    ): void {
        this.value.set(nextTargetKeys);
        this._onChange(nextTargetKeys);
        this._onTouched();
        this.touch.emit();
        this.moved.emit({
            direction,
            moveKeys,
            targetKeys: nextTargetKeys,
        });
        this._emitSelection();
    }

    private _emitSelection(): void {
        this.selectionChange.emit({
            sourceSelectedKeys: Array.from(this._sourceSelected()),
            targetSelectedKeys: Array.from(this._targetSelected()),
        });
    }

    private _matchesQuery(item: IPiTransferItem, query: string): boolean {
        if (item.title.toLowerCase().includes(query)) return true;
        if (item.description && item.description.toLowerCase().includes(query)) return true;
        return false;
    }
}
