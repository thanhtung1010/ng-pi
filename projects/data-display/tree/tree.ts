import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    Directive,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { ResultComponent } from '@ng-pi/base/result';
import { PiVirtualForDirective, PiVirtualScrollComponent } from '@ng-pi/base/virtual-scroll';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import {
    IPiTreeCheckEvent,
    IPiTreeExpandEvent,
    IPiTreeNode,
    IPiTreeNodeEvent,
    IPiTreeNodeTemplateContext,
    IPiTreeSelectEvent,
    IPiTreeTitlePart,
    PI_TREE_DEFAULT_ITEM_HEIGHT,
    PI_TREE_INDENT_STEP_PX,
} from './tree.types';

export interface IPiRenderedTreeNode {
    readonly node: IPiTreeNode;
    readonly key: string;
    readonly title: string;
    readonly titleParts: readonly IPiTreeTitlePart[];
    readonly iconName: string;
    readonly disabled: boolean;
    readonly checkboxDisabled: boolean;
    readonly depth: number;
    readonly parentKey: string | null;
    readonly hasChildren: boolean;
    readonly isExpandable: boolean;
    readonly isExpanded: boolean;
    readonly isLoading: boolean;
    readonly isChecked: boolean;
    readonly isIndeterminate: boolean;
    readonly isSelected: boolean;
    readonly isActive: boolean;
    readonly indentPx: number;
    readonly chevronClasses: string;
    readonly templateContext: IPiTreeNodeTemplateContext;
    readonly children: readonly IPiRenderedTreeNode[];
}

@Directive({
    selector: 'ng-template[piTreeNode]',
})
export class PiTreeNodeDirective {
    readonly templateRef = inject(TemplateRef<IPiTreeNodeTemplateContext>);
}

function splitTitleParts(title: string, query: string): readonly IPiTreeTitlePart[] {
    if (!query) return [{ text: title, match: false }];
    const lowerTitle = title.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const parts: IPiTreeTitlePart[] = [];
    let cursor = 0;

    while (cursor < title.length) {
        const matchIdx = lowerTitle.indexOf(lowerQuery, cursor);
        if (matchIdx === -1) {
            parts.push({ text: title.slice(cursor), match: false });
            break;
        }
        if (matchIdx > cursor) {
            parts.push({ text: title.slice(cursor, matchIdx), match: false });
        }
        parts.push({ text: title.slice(matchIdx, matchIdx + lowerQuery.length), match: true });
        cursor = matchIdx + lowerQuery.length;
    }

    return parts.length > 0 ? parts : [{ text: title, match: false }];
}

function mergeLoadedChildren(
    nodes: readonly IPiTreeNode[],
    loadedMap: ReadonlyMap<string, readonly IPiTreeNode[]>
): readonly IPiTreeNode[] {
    if (loadedMap.size === 0) return nodes;
    return nodes.map((node) => {
        const loaded = loadedMap.get(node.key);
        const sourceChildren = loaded ?? node.children;
        if (!sourceChildren?.length) return node;
        return {
            ...node,
            children: mergeLoadedChildren(sourceChildren, loadedMap),
        };
    });
}

function collectAllExpandableKeys(
    nodes: readonly IPiTreeNode[],
    hasLoadData: boolean,
    loadedMap: ReadonlyMap<string, readonly IPiTreeNode[]>
): string[] {
    const keys: string[] = [];
    for (const node of nodes) {
        const hasChildren = Boolean(node.children?.length);
        const isExpandable = hasChildren || (hasLoadData && !node.isLeaf && !loadedMap.has(node.key));
        if (isExpandable) {
            keys.push(node.key);
            if (node.children?.length) {
                keys.push(...collectAllExpandableKeys(node.children, hasLoadData, loadedMap));
            }
        }
    }
    return keys;
}

function collectCheckableDescendantKeys(node: IPiTreeNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled && !child.disableCheckbox) {
            keys.push(child.key);
        }
        keys.push(...collectCheckableDescendantKeys(child));
    }
    return keys;
}

function filterTreeByQuery(
    nodes: readonly IPiTreeNode[],
    lowerQuery: string
): readonly IPiTreeNode[] {
    if (!lowerQuery) return nodes;
    const matched: IPiTreeNode[] = [];
    for (const node of nodes) {
        const filteredChildren = node.children ? filterTreeByQuery(node.children, lowerQuery) : [];
        const matchesSelf = node.title.toLowerCase().includes(lowerQuery);
        if (matchesSelf || filteredChildren.length > 0) {
            matched.push({
                ...node,
                children: filteredChildren.length > 0 ? filteredChildren : node.children,
            });
        }
    }
    return matched;
}

function computeAncestorKeys(
    nodes: readonly IPiTreeNode[],
    lowerQuery: string,
    target: Set<string> = new Set()
): Set<string> {
    if (!lowerQuery) return target;
    for (const node of nodes) {
        if (node.children?.length) {
            const before = target.size;
            const childMatches = hasQueryMatch(node.children, lowerQuery);
            if (childMatches) {
                target.add(node.key);
                computeAncestorKeys(node.children, lowerQuery, target);
            } else if (before !== target.size) {
                target.add(node.key);
            }
        }
    }
    return target;
}

function hasQueryMatch(nodes: readonly IPiTreeNode[], lowerQuery: string): boolean {
    for (const node of nodes) {
        if (node.title.toLowerCase().includes(lowerQuery)) return true;
        if (node.children?.length && hasQueryMatch(node.children, lowerQuery)) return true;
    }
    return false;
}

function computeNodeCheckState(
    node: IPiTreeNode,
    checkedSet: ReadonlySet<string>,
    checkStrictly: boolean
): { readonly checked: boolean; readonly indeterminate: boolean } {
    const hasChildren = Boolean(node.children?.length);
    if (checkStrictly || !hasChildren) {
        return { checked: checkedSet.has(node.key), indeterminate: false };
    }

    const descendants = collectCheckableDescendantKeys(node);
    if (descendants.length === 0) {
        return { checked: checkedSet.has(node.key), indeterminate: false };
    }

    let checkedCount = 0;
    for (const key of descendants) {
        if (checkedSet.has(key)) checkedCount++;
    }

    if (checkedCount === descendants.length) {
        return { checked: true, indeterminate: false };
    }
    if (checkedCount > 0) {
        return { checked: false, indeterminate: true };
    }
    return { checked: checkedSet.has(node.key), indeterminate: false };
}

@Component({
    selector: 'pi-tree',
    imports: [
        IconComponent,
        PiCheckbox,
        NgTemplateOutlet,
        ResultComponent,
        PiVirtualScrollComponent,
        PiVirtualForDirective,
    ],
    templateUrl: './tree.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-tree-host',
    },
})
export class PiTree {
    private readonly _destroyRef = inject(DestroyRef);

    readonly nodes = input<readonly IPiTreeNode[]>([]);
    readonly expandedKeys = model<readonly string[]>([]);
    readonly defaultExpandAll = input(false, { transform: booleanAttribute });
    readonly selectedKeys = model<readonly string[]>([]);
    readonly selectedKey = model<string>('');
    readonly selectable = input(true, { transform: booleanAttribute });
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly checkedKeys = model<readonly string[]>([]);
    readonly checkStrictly = input(false, { transform: booleanAttribute });
    readonly searchValue = input<string>('');
    readonly searchQuery = model<string>('');
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly searchPlaceholder = input<string>('Search tree...');
    readonly emptyText = input<string>('No matching nodes');
    readonly showLine = input(false, { transform: booleanAttribute });
    readonly showIcon = input(false, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly virtualItemSize = input(PI_TREE_DEFAULT_ITEM_HEIGHT, { transform: numberAttribute });
    readonly virtualHeight = input<number | null>(null);
    readonly virtualOverscan = input(5, { transform: numberAttribute });
    readonly loadData = input<((node: IPiTreeNode) => Promise<readonly IPiTreeNode[]>) | undefined>(
        undefined
    );
    readonly expandAriaLabel = input<string>('Toggle expand');
    readonly checkAriaLabel = input<string>('Toggle check');

    readonly nodeClick = output<IPiTreeNodeEvent>();
    readonly expandChange = output<IPiTreeExpandEvent>();
    readonly checkChange = output<IPiTreeCheckEvent>();
    readonly selectChange = output<IPiTreeSelectEvent>();

    protected readonly customNodeTemplate = contentChild(PiTreeNodeDirective);
    protected readonly virtualScrollRef = viewChild<PiVirtualScrollComponent>('virtualScrollRef');

    private readonly _activeFlatIndex = signal(-1);
    private readonly _loadingKeys = signal<ReadonlySet<string>>(new Set());
    private readonly _loadedChildrenMap = signal<ReadonlyMap<string, readonly IPiTreeNode[]>>(
        new Map()
    );
    private readonly _defaultExpandInitialized = signal(false);
    private readonly _defaultCollapsedKeys = signal<ReadonlySet<string>>(new Set());

    protected readonly effectiveQuery = computed(() =>
        (this.searchValue() || this.searchQuery()).trim()
    );

    protected readonly isVirtualMode = computed(() => {
        const vh = this.virtualHeight();
        return this.virtualScroll() || (vh !== null && vh > 0);
    });

    protected readonly resolvedVirtualHeight = computed(() => {
        const vh = this.virtualHeight();
        return vh !== null && vh > 0 ? vh : 320;
    });

    protected readonly mergedNodes = computed(() =>
        mergeLoadedChildren(this.nodes(), this._loadedChildrenMap())
    );

    protected readonly filteredNodes = computed(() =>
        filterTreeByQuery(this.mergedNodes(), this.effectiveQuery().toLowerCase())
    );

    private readonly _searchAncestorKeys = computed(() =>
        computeAncestorKeys(this.mergedNodes(), this.effectiveQuery().toLowerCase())
    );

    protected readonly effectiveSelectedKeys = computed<readonly string[]>(() => {
        const keys = this.selectedKeys();
        if (keys.length > 0) return keys;
        const single = this.selectedKey();
        return single ? [single] : [];
    });

    protected readonly activeRowKey = computed<string | null>(() => {
        const idx = this._activeFlatIndex();
        if (idx < 0) return null;
        return this.flattenedRows()[idx]?.key ?? null;
    });

    protected readonly treeClasses = computed(() => {
        const classes = ['pi-tree'];
        if (this.showLine()) classes.push('pi-tree--line');
        if (this.isVirtualMode()) classes.push('pi-tree--virtual');
        return classes.join(' ');
    });

    protected readonly subtreeGridClasses = computed(() =>
        this.animated()
            ? 'pi-tree-subtree pi-tree-subtree--animated'
            : 'pi-tree-subtree'
    );

    protected readonly effectiveExpandedKeysSet = computed<ReadonlySet<string>>(() => {
        const explicitExpanded = this.expandedKeys();
        const searchAncestors = this._searchAncestorKeys();
        const useDefaultAll =
            this.defaultExpandAll() &&
            !this._defaultExpandInitialized() &&
            explicitExpanded.length === 0;

        const result = new Set<string>(searchAncestors);
        if (useDefaultAll) {
            const collapsed = this._defaultCollapsedKeys();
            const allKeys = collectAllExpandableKeys(
                this.mergedNodes(),
                Boolean(this.loadData()),
                this._loadedChildrenMap()
            );
            for (const key of allKeys) {
                if (!collapsed.has(key)) result.add(key);
            }
        } else {
            for (const key of explicitExpanded) {
                result.add(key);
            }
        }
        return result;
    });

    protected readonly renderedTree = computed<readonly IPiRenderedTreeNode[]>(() => {
        const query = this.effectiveQuery();
        const expandedSet = this.effectiveExpandedKeysSet();
        const checkedSet = new Set(this.checkedKeys());
        const selectedSet = new Set(this.effectiveSelectedKeys());
        const loadingSet = this._loadingKeys();
        const loadedMap = this._loadedChildrenMap();
        const hasLoadData = Boolean(this.loadData());
        const isSelectable = this.selectable();
        const isAnimated = this.animated();
        const isCheckStrictly = this.checkStrictly();

        const mapNodes = (
            list: readonly IPiTreeNode[],
            depth: number,
            parentKey: string | null
        ): readonly IPiRenderedTreeNode[] =>
            list.map((node) => {
                const hasChildren = Boolean(node.children?.length);
                const isExpandable =
                    hasChildren || (hasLoadData && !node.isLeaf && !loadedMap.has(node.key));
                const isExpanded = isExpandable && expandedSet.has(node.key);
                const isLoading = loadingSet.has(node.key);
                const { checked: isChecked, indeterminate: isIndeterminate } = computeNodeCheckState(
                    node,
                    checkedSet,
                    isCheckStrictly
                );
                const isSelected = isSelectable && selectedSet.has(node.key);
                const disabled = Boolean(node.disabled);
                const checkboxDisabled = disabled || Boolean(node.disableCheckbox);

                return {
                    node,
                    key: node.key,
                    title: node.title,
                    titleParts: splitTitleParts(node.title, query),
                    iconName: node.icon || (isExpandable ? 'folder' : 'file-text'),
                    disabled,
                    checkboxDisabled,
                    depth,
                    parentKey,
                    hasChildren,
                    isExpandable,
                    isExpanded,
                    isLoading,
                    isChecked,
                    isIndeterminate,
                    isSelected,
                    isActive: false,
                    indentPx: depth * PI_TREE_INDENT_STEP_PX,
                    chevronClasses: [
                        'pi-tree-chevron',
                        isAnimated ? 'pi-tree-chevron--animated' : '',
                        isExpanded ? 'pi-tree-chevron--expanded' : '',
                    ]
                        .filter(Boolean)
                        .join(' '),
                    templateContext: {
                        $implicit: node,
                        expanded: isExpanded,
                        selected: isSelected,
                        checked: isChecked,
                        indeterminate: isIndeterminate,
                        loading: isLoading,
                        depth,
                    },
                    children:
                        hasChildren && node.children
                            ? mapNodes(node.children, depth + 1, node.key)
                            : [],
                };
            });

        return mapNodes(this.filteredNodes(), 0, null);
    });

    protected readonly flattenedRows = computed<readonly IPiRenderedTreeNode[]>(() => {
        const activeIdx = this._activeFlatIndex();
        const rows: IPiRenderedTreeNode[] = [];
        const walk = (list: readonly IPiRenderedTreeNode[]): void => {
            for (const item of list) {
                const idx = rows.length;
                rows.push({
                    ...item,
                    isActive: idx === activeIdx,
                });
                if (item.hasChildren && item.isExpanded) {
                    walk(item.children);
                }
            }
        };
        walk(this.renderedTree());
        return rows;
    });

    protected readonly trackFlatRow = (_index: number, row: IPiRenderedTreeNode): string => row.key;

    protected readonly keyManager = createRovingKeyManager<IPiRenderedTreeNode>({
        items: this.flattenedRows,
        orientation: 'vertical',
        wrap: true,
        typeahead: true,
        isDisabled: (row) => row.disabled,
        getLabel: (row) => row.title,
        onActiveIndexChange: (idx) => {
            this._activeFlatIndex.set(idx);
            if (idx >= 0 && this.isVirtualMode()) {
                this.virtualScrollRef()?.ensureIndexVisible(idx);
            }
        },
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());
    }

    protected onSearchInput(event: Event): void {
        this.searchQuery.set((event.target as HTMLInputElement).value);
        this.keyManager.reset();
    }

    protected onTreeKeyDown(event: KeyboardEvent): void {
        const rows = this.flattenedRows();
        if (rows.length === 0) return;

        if (event.key === 'ArrowRight') {
            const active = this.keyManager.activeItem();
            if (!active) {
                event.preventDefault();
                this.keyManager.setActiveIndex(0);
                return;
            }
            if (active.isExpandable && !active.isExpanded) {
                event.preventDefault();
                this.toggleExpand(active);
            } else if (active.isExpanded && active.hasChildren) {
                const currentIdx = rows.findIndex((r) => r.key === active.key);
                if (currentIdx >= 0 && currentIdx + 1 < rows.length) {
                    const nextRow = rows[currentIdx + 1];
                    if (nextRow.parentKey === active.key) {
                        event.preventDefault();
                        this.keyManager.setActiveIndex(currentIdx + 1);
                    }
                }
            }
            return;
        }

        if (event.key === 'ArrowLeft') {
            const active = this.keyManager.activeItem();
            if (!active) return;
            if (active.isExpandable && active.isExpanded) {
                event.preventDefault();
                this.toggleExpand(active);
            } else if (active.parentKey) {
                const parentIdx = rows.findIndex((r) => r.key === active.parentKey);
                if (parentIdx >= 0) {
                    event.preventDefault();
                    this.keyManager.setActiveIndex(parentIdx);
                }
            }
            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            const active = this.keyManager.activeItem();
            if (active && !active.disabled) {
                event.preventDefault();
                if (this.checkable() && event.key === ' ' && !active.checkboxDisabled) {
                    this.toggleCheck(active.node, active.isChecked);
                } else {
                    this.selectNode(active.node, event);
                }
            }
            return;
        }

        this.keyManager.onKeyDown(event);
    }

    protected async toggleExpand(row: IPiRenderedTreeNode): Promise<void> {
        const key = row.key;
        const currentlyExpanded = row.isExpanded;
        const nextExpanded = !currentlyExpanded;

        if (nextExpanded && this.loadData() && !row.hasChildren && !row.node.isLeaf) {
            const loader = this.loadData()!;
            if (!this._loadedChildrenMap().has(key) && !this._loadingKeys().has(key)) {
                this._loadingKeys.update((prev) => new Set([...prev, key]));
                try {
                    const children = await loader(row.node);
                    this._loadedChildrenMap.update((prev) => {
                        const next = new Map(prev);
                        next.set(key, children);
                        return next;
                    });
                } finally {
                    this._loadingKeys.update((prev) => {
                        const next = new Set(prev);
                        next.delete(key);
                        return next;
                    });
                }
            }
        }

        const currentKeys = Array.from(this.effectiveExpandedKeysSet());
        const nextKeys = nextExpanded
            ? Array.from(new Set([...currentKeys, key]))
            : currentKeys.filter((k) => k !== key);

        if (this.defaultExpandAll() && !this._defaultExpandInitialized()) {
            this._defaultExpandInitialized.set(true);
            this._defaultCollapsedKeys.set(new Set());
        }

        this.expandedKeys.set(nextKeys);
        this.expandChange.emit({
            expandedKeys: nextKeys,
            node: row.node,
            expanded: nextExpanded,
        });
    }

    protected toggleCheck(node: IPiTreeNode, currentlyChecked: boolean): void {
        if (node.disabled || node.disableCheckbox) return;
        const set = new Set(this.checkedKeys());
        const nextChecked = !currentlyChecked;

        if (this.checkStrictly()) {
            if (nextChecked) set.add(node.key);
            else set.delete(node.key);
        } else {
            const targets = [node.key, ...collectCheckableDescendantKeys(node)];
            for (const k of targets) {
                if (nextChecked) set.add(k);
                else set.delete(k);
            }
            this._reconcileAncestors(this.mergedNodes(), set);
        }

        const nextKeys = Array.from(set);
        this.checkedKeys.set(nextKeys);
        this.checkChange.emit({
            checkedKeys: nextKeys,
            node,
            checked: nextChecked,
        });
    }

    protected selectNode(node: IPiTreeNode, event?: Event): void {
        if (node.disabled) return;
        this.nodeClick.emit({ node, event });
        if (!this.selectable()) return;

        const current = this.effectiveSelectedKeys();
        let nextKeys: readonly string[];
        let selected: boolean;

        if (this.multiple()) {
            if (current.includes(node.key)) {
                nextKeys = current.filter((k) => k !== node.key);
                selected = false;
            } else {
                nextKeys = [...current, node.key];
                selected = true;
            }
        } else {
            nextKeys = [node.key];
            selected = true;
        }

        this.selectedKeys.set(nextKeys);
        this.selectedKey.set(nextKeys[0] ?? '');
        this.selectChange.emit({
            selectedKeys: nextKeys,
            node,
            selected,
        });
    }

    private _reconcileAncestors(nodes: readonly IPiTreeNode[], checkedSet: Set<string>): void {
        for (const node of nodes) {
            if (!node.children?.length) continue;
            this._reconcileAncestors(node.children, checkedSet);
            if (node.disabled || node.disableCheckbox) continue;
            const descendants = collectCheckableDescendantKeys(node);
            if (descendants.length === 0) continue;
            const allChecked = descendants.every((k) => checkedSet.has(k));
            if (allChecked) {
                checkedSet.add(node.key);
            } else {
                checkedSet.delete(node.key);
            }
        }
    }
}
