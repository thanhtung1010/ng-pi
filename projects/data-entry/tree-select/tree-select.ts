import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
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
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { ResultComponent } from '@ng-pi/base/result';
import { PiVirtualForDirective, PiVirtualScrollComponent } from '@ng-pi/base/virtual-scroll';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiFlatTreeSelectRow,
    IPiTreeSelectNode,
    PI_TREE_SELECT_DEFAULT_ITEM_HEIGHT,
    PI_TREE_SELECT_SIZE,
    PI_TREE_SELECT_STATUS,
} from './tree-select.types';

function collectNodeMap(
    nodes: readonly IPiTreeSelectNode[],
    map = new Map<string, IPiTreeSelectNode>()
): Map<string, IPiTreeSelectNode> {
    for (const node of nodes) {
        map.set(node.key, node);
        if (node.children?.length) {
            collectNodeMap(node.children, map);
        }
    }
    return map;
}

function collectCheckableDescendantKeys(node: IPiTreeSelectNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled && !child.disableCheckbox) keys.push(child.key);
        keys.push(...collectCheckableDescendantKeys(child));
    }
    return keys;
}

function filterTreeNodes(
    nodes: readonly IPiTreeSelectNode[],
    lowerQuery: string
): readonly IPiTreeSelectNode[] {
    if (!lowerQuery) return nodes;
    const matched: IPiTreeSelectNode[] = [];
    for (const node of nodes) {
        const filteredChildren = node.children ? filterTreeNodes(node.children, lowerQuery) : [];
        const selfMatches = node.title.toLowerCase().includes(lowerQuery);
        if (selfMatches || filteredChildren.length > 0) {
            matched.push({
                ...node,
                children: filteredChildren.length > 0 ? filteredChildren : node.children,
            });
        }
    }
    return matched;
}

function reconcileAncestors(
    nodes: readonly IPiTreeSelectNode[],
    checkedSet: Set<string>
): void {
    for (const node of nodes) {
        if (!node.children?.length) continue;
        reconcileAncestors(node.children, checkedSet);
        if (node.disabled || node.disableCheckbox) continue;
        const descendants = collectCheckableDescendantKeys(node);
        if (descendants.length === 0) continue;
        if (descendants.every((k) => checkedSet.has(k))) {
            checkedSet.add(node.key);
        } else {
            checkedSet.delete(node.key);
        }
    }
}

@Component({
    selector: 'pi-tree-select',
    imports: [
        IconComponent,
        PiCheckbox,
        ResultComponent,
        PiVirtualScrollComponent,
        PiVirtualForDirective,
    ],
    templateUrl: './tree-select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiTreeSelect),
            multi: true,
        },
        providePiFormControlBridge(() => PiTreeSelect),
    ],
    host: {
        class: 'pi-tree-select-host',
    },
})
export class PiTreeSelect
    implements ControlValueAccessor, FormValueControl<string | readonly string[] | null>
{
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });

    readonly nodes = input<readonly IPiTreeSelectNode[]>([]);
    readonly value = model<string | readonly string[] | null>(null);
    readonly expandedKeys = model<readonly string[]>([]);
    readonly placeholder = input<string>('Select...');
    readonly searchPlaceholder = input<string>('Search tree...');
    readonly emptyText = input<string>('No matching nodes');
    readonly clearAriaLabel = input<string>('Clear selection');
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly checkStrictly = input(false, { transform: booleanAttribute });
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly clearable = input(true, { transform: booleanAttribute });
    readonly maxTagCount = input<number | undefined>(undefined);
    readonly defaultExpandAll = input(false, { transform: booleanAttribute });
    readonly virtualHeight = input<number | null>(null);
    readonly size = input<PI_TREE_SELECT_SIZE>('md');
    readonly status = input<PI_TREE_SELECT_STATUS>('default');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);

    readonly searchChange = output<string>();
    readonly openChange = output<boolean>();
    readonly cleared = output<void>();
    readonly touch = output<void>();

    protected readonly open = signal(false);
    protected readonly query = signal('');
    private readonly _activeRowIndex = signal(-1);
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

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInvalid = computed(
        () => this.invalid() || this.status() === 'error' || Boolean(this._formField?.isInvalid())
    );
    protected readonly isMultipleMode = computed(() => this.multiple() || this.checkable());

    protected readonly isVirtualMode = computed(() => {
        const vh = this.virtualHeight();
        return vh !== null && vh > 0;
    });

    protected readonly resolvedVirtualHeight = computed(() => {
        const vh = this.virtualHeight();
        return vh !== null && vh > 0 ? vh : 240;
    });

    protected readonly virtualItemSize = PI_TREE_SELECT_DEFAULT_ITEM_HEIGHT;

    protected readonly selectedKeys = computed<readonly string[]>(() => {
        const v = this.value();
        if (Array.isArray(v)) return v;
        return typeof v === 'string' && v.length > 0 ? [v] : [];
    });

    protected readonly hasValue = computed(() => this.selectedKeys().length > 0);

    private readonly _nodeMap = computed(() => collectNodeMap(this.nodes()));

    protected readonly selectedItems = computed(() => {
        const map = this._nodeMap();
        return this.selectedKeys().map((key) => ({
            key,
            title: map.get(key)?.title ?? key,
        }));
    });

    protected readonly visibleTags = computed(() => {
        const items = this.selectedItems();
        const max = this.maxTagCount();
        if (max === undefined || max < 0 || items.length <= max) {
            return items;
        }
        return items.slice(0, max);
    });

    protected readonly overflowTagCount = computed(() => {
        const total = this.selectedItems().length;
        const max = this.maxTagCount();
        if (max === undefined || max < 0 || total <= max) {
            return 0;
        }
        return total - max;
    });

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-tree-select-trigger', `pi-tree-select-trigger--${this.size()}`];
        if (this.isDisabled()) {
            classes.push('pi-tree-select-trigger--disabled');
        } else if (this.isInvalid()) {
            classes.push('pi-tree-select-trigger--error');
        } else if (this.status() === 'warning') {
            classes.push('pi-tree-select-trigger--warning');
        } else if (this.open()) {
            classes.push('pi-tree-select-trigger--open');
        }
        return classes.join(' ');
    });

    protected readonly trackFlatRow = (_index: number, row: IPiFlatTreeSelectRow): string =>
        row.key;

    protected readonly flatRows = computed<readonly IPiFlatTreeSelectRow[]>(() => {
        const q = this.query().trim().toLowerCase();
        const filtered = filterTreeNodes(this.nodes(), q);
        const expandedSet = new Set(this.expandedKeys());
        const selectedSet = new Set(this.selectedKeys());
        const expandAll = this.defaultExpandAll() || q.length > 0;
        const isCheckable = this.checkable();
        const isStrictly = this.checkStrictly();
        const activeIdx = this._activeRowIndex();

        const rows: IPiFlatTreeSelectRow[] = [];
        const walk = (list: readonly IPiTreeSelectNode[], depth: number, parentKey: string | null): void => {
            for (const node of list) {
                const hasChildren = Boolean(node.children?.length);
                const expanded = expandAll || expandedSet.has(node.key);
                const descendants =
                    isCheckable && !isStrictly ? collectCheckableDescendantKeys(node) : [];
                const checkedDesc =
                    isCheckable && !isStrictly
                        ? descendants.filter((k) => selectedSet.has(k)).length
                        : 0;
                const selected =
                    selectedSet.has(node.key) ||
                    (isCheckable &&
                        !isStrictly &&
                        hasChildren &&
                        descendants.length > 0 &&
                        checkedDesc === descendants.length);
                const indeterminate =
                    isCheckable &&
                    !isStrictly &&
                    !selected &&
                    hasChildren &&
                    checkedDesc > 0 &&
                    checkedDesc < descendants.length;
                const rowIdx = rows.length;
                const active = rowIdx === activeIdx;
                const classes = ['pi-tree-select-row'];
                if (node.disabled) classes.push('pi-tree-select-row--disabled');
                if (selected) classes.push('pi-tree-select-row--selected');
                if (active) classes.push('pi-tree-select-row--active');

                rows.push({
                    node,
                    key: node.key,
                    title: node.title,
                    icon: node.icon || (hasChildren ? 'folder' : 'file-text'),
                    depth,
                    parentKey,
                    indentPx: depth * 20,
                    hasChildren,
                    expanded,
                    disabled: Boolean(node.disabled),
                    checkboxDisabled: Boolean(node.disabled || node.disableCheckbox),
                    selected,
                    indeterminate,
                    active,
                    classes: classes.join(' '),
                });

                if (hasChildren && expanded && node.children) {
                    walk(node.children, depth + 1, node.key);
                }
            }
        };

        walk(filtered, 0, null);
        return rows;
    });

    protected readonly keyManager = createRovingKeyManager<IPiFlatTreeSelectRow>({
        items: this.flatRows,
        orientation: 'vertical',
        wrap: true,
        typeahead: false,
        isDisabled: (row) => row.disabled,
        getLabel: (row) => row.title,
        onActiveIndexChange: (idx) => {
            this._activeRowIndex.set(idx);
            if (idx >= 0 && this.isVirtualMode()) {
                this.virtualScrollRef()?.ensureIndexVisible(idx);
            }
        },
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            void this.flatRows().length;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    width: Math.max(240, trigger.offsetWidth),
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

    protected toggleOpen(): void {
        if (this.isDisabled()) return;
        if (this.open()) {
            this.close();
        } else {
            this.query.set('');
            this.keyManager.reset();
            this.open.set(true);
            this.openChange.emit(true);
        }
    }

    protected close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.query.set('');
        this.keyManager.reset();
        this.openChange.emit(false);
        this._onTouched();
        this.touch.emit();
    }

    protected onSearchInput(event: Event): void {
        const val = (event.target as HTMLInputElement).value;
        this.query.set(val);
        this.keyManager.reset();
        this.searchChange.emit(val);
    }

    protected toggleExpand(key: string, event?: Event): void {
        event?.stopPropagation();
        const cur = this.expandedKeys();
        this.expandedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }

    protected selectRow(row: IPiFlatTreeSelectRow): void {
        if (this.isDisabled() || row.disabled) return;
        if (this.checkable()) {
            if (!row.checkboxDisabled) {
                this.toggleCheck(row);
            }
            return;
        }
        if (this.multiple()) {
            const cur = this.selectedKeys();
            const next = cur.includes(row.key)
                ? cur.filter((k) => k !== row.key)
                : [...cur, row.key];
            this._commit(next);
            return;
        }
        this._commit(row.key);
        this.close();
    }

    protected toggleCheck(row: IPiFlatTreeSelectRow, event?: Event): void {
        event?.stopPropagation();
        if (this.isDisabled() || row.checkboxDisabled) return;
        const set = new Set(this.selectedKeys());
        if (this.checkStrictly()) {
            if (row.selected) set.delete(row.key);
            else set.add(row.key);
        } else {
            const targets = [row.key, ...collectCheckableDescendantKeys(row.node)];
            for (const k of targets) {
                if (row.selected) set.delete(k);
                else set.add(k);
            }
            reconcileAncestors(this.nodes(), set);
        }
        this._commit(Array.from(set));
    }

    protected removeTag(key: string, event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.selectedKeys().filter((k) => k !== key));
    }

    protected clearAll(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.isMultipleMode() ? [] : null);
        this.cleared.emit();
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

        const rows = this.flatRows();
        if (event.key === 'ArrowRight') {
            const active = this.keyManager.activeItem();
            if (!active) {
                if (rows.length > 0) {
                    event.preventDefault();
                    this.keyManager.setActiveIndex(0);
                }
                return;
            }
            if (active.hasChildren && !active.expanded) {
                event.preventDefault();
                this.toggleExpand(active.key);
            } else if (active.hasChildren && active.expanded) {
                const idx = rows.findIndex((r) => r.key === active.key);
                if (idx >= 0 && idx + 1 < rows.length && rows[idx + 1].parentKey === active.key) {
                    event.preventDefault();
                    this.keyManager.setActiveIndex(idx + 1);
                }
            }
            return;
        }

        if (event.key === 'ArrowLeft') {
            const active = this.keyManager.activeItem();
            if (!active) return;
            if (active.hasChildren && active.expanded) {
                event.preventDefault();
                this.toggleExpand(active.key);
            } else if (active.parentKey) {
                const parentIdx = rows.findIndex((r) => r.key === active.parentKey);
                if (parentIdx >= 0) {
                    event.preventDefault();
                    this.keyManager.setActiveIndex(parentIdx);
                }
            }
            return;
        }

        if (event.key === 'Enter') {
            const active = this.keyManager.activeItem();
            if (active && !active.disabled) {
                event.preventDefault();
                this.selectRow(active);
            }
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            this.close();
            return;
        }

        this.keyManager.onKeyDown(event);
    }

    private _commit(val: string | readonly string[] | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
        this.touch.emit();
    }
}
