import { Tree, TreeItem, TreeItemGroup } from '@angular/aria/tree';
import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    numberAttribute,
    signal,
    viewChild,
} from '@angular/core';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { ResultComponent } from '@ng-pi/base/result';
import { PiVirtualForDirective, PiVirtualScrollComponent } from '@ng-pi/base/virtual-scroll';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import { IPiTreeNode } from './tree.types';

export interface IPiRenderedTreeNode {
    readonly node: IPiTreeNode;
    readonly key: string;
    readonly title: string;
    readonly iconName: string;
    readonly disabled: boolean;
    readonly depth: number;
    readonly hasChildren: boolean;
    readonly isExpanded: boolean;
    readonly isChecked: boolean;
    readonly isIndeterminate: boolean;
    readonly isSelected: boolean;
    readonly isActive: boolean;
    readonly indentPx: number;
    readonly chevronClasses: string;
    readonly children: readonly IPiRenderedTreeNode[];
}

function collectDescendantKeys(node: IPiTreeNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled) keys.push(child.key);
        keys.push(...collectDescendantKeys(child));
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

@Component({
    selector: 'pi-tree',
    imports: [
        IconComponent,
        PiCheckbox,
        NgTemplateOutlet,
        Tree,
        TreeItem,
        TreeItemGroup,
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
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly selectable = input(true, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly searchPlaceholder = input<string>('Search tree...');
    readonly emptyText = input<string>('No matching nodes');
    readonly searchQuery = model<string>('');
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly virtualItemSize = input(36, { transform: numberAttribute });
    readonly virtualHeight = input(320, { transform: numberAttribute });
    readonly virtualOverscan = input(5, { transform: numberAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly checkedKeys = model<readonly string[]>([]);
    readonly selectedKey = model<string>('');
    readonly expandAriaLabel = input<string>('Toggle expand');
    readonly checkAriaLabel = input<string>('Toggle check');

    protected readonly virtualScrollRef = viewChild<PiVirtualScrollComponent>('virtualScrollRef');
    private readonly _activeFlatIndex = signal(-1);

    protected readonly subtreeGridClasses = computed(() =>
        this.animated()
            ? 'pi-tree-subtree pi-tree-subtree--animated'
            : 'pi-tree-subtree'
    );

    protected readonly filteredNodes = computed(() =>
        filterTreeByQuery(this.nodes(), this.searchQuery().trim().toLowerCase())
    );

    protected readonly renderedTree = computed<readonly IPiRenderedTreeNode[]>(() => {
        const query = this.searchQuery().trim();
        const expanded = new Set(this.expandedKeys());
        const checked = new Set(this.checkedKeys());
        const selected = this.selectedKey();
        const isSelectable = this.selectable();
        const isAnimated = this.animated();

        const mapNodes = (
            list: readonly IPiTreeNode[],
            depth: number
        ): readonly IPiRenderedTreeNode[] =>
            list.map((node) => {
                const hasChildren = Boolean(node.children?.length);
                const isExpanded = query.length > 0 || expanded.has(node.key);
                const descendants = collectDescendantKeys(node);
                const checkedDescCount = descendants.filter((k) => checked.has(k)).length;
                const isChecked =
                    checked.has(node.key) ||
                    (hasChildren && descendants.length > 0 && checkedDescCount === descendants.length);
                const isIndeterminate =
                    !isChecked &&
                    hasChildren &&
                    checkedDescCount > 0 &&
                    checkedDescCount < descendants.length;

                return {
                    node,
                    key: node.key,
                    title: node.title,
                    iconName: node.icon || (hasChildren ? 'folder' : 'file-text'),
                    disabled: node.disabled ?? false,
                    depth,
                    hasChildren,
                    isExpanded,
                    isChecked,
                    isIndeterminate,
                    isSelected: isSelectable && node.key === selected,
                    isActive: false,
                    indentPx: depth * 20,
                    chevronClasses: [
                        'pi-tree-chevron',
                        isAnimated ? 'pi-tree-chevron--animated' : '',
                        isExpanded ? 'pi-tree-chevron--expanded' : '',
                    ]
                        .filter(Boolean)
                        .join(' '),
                    children: hasChildren && node.children ? mapNodes(node.children, depth + 1) : [],
                };
            });

        return mapNodes(this.filteredNodes(), 0);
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
            if (idx >= 0 && this.virtualScroll()) {
                this.virtualScrollRef()?.ensureIndexVisible(idx);
            }
        },
    });

    protected readonly selectedValueArray = computed<string[]>(() => {
        const key = this.selectedKey();
        return key ? [key] : [];
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());
    }

    protected onSearchInput(event: Event): void {
        this.searchQuery.set((event.target as HTMLInputElement).value);
        this.keyManager.reset();
    }

    protected onVirtualKeyDown(event: KeyboardEvent): void {
        if (event.key === 'ArrowRight') {
            const active = this.keyManager.activeItem();
            if (active && active.hasChildren && !active.isExpanded) {
                event.preventDefault();
                this.toggleExpand(active.key);
            }
            return;
        }
        if (event.key === 'ArrowLeft') {
            const active = this.keyManager.activeItem();
            if (active && active.hasChildren && active.isExpanded) {
                event.preventDefault();
                this.toggleExpand(active.key);
            }
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            const active = this.keyManager.activeItem();
            if (active && !active.disabled) {
                event.preventDefault();
                if (this.checkable() && event.key === ' ') {
                    this.toggleCheck(active.node, active.isChecked);
                } else {
                    this.selectNode(active.node);
                }
            }
            return;
        }
        this.keyManager.onKeyDown(event);
    }

    protected toggleExpand(key: string): void {
        const cur = this.expandedKeys();
        this.expandedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }

    protected onAriaExpandedChange(key: string, expanded: boolean): void {
        const cur = this.expandedKeys();
        const isCurrentlyExpanded = cur.includes(key);
        if (expanded === isCurrentlyExpanded) return;
        this.expandedKeys.set(expanded ? [...cur, key] : cur.filter((k) => k !== key));
    }

    protected onAriaValueChange(values: string[]): void {
        if (!this.selectable()) return;
        const next = values[0] ?? '';
        if (next !== this.selectedKey()) {
            this.selectedKey.set(next);
        }
    }

    protected toggleCheck(node: IPiTreeNode, currentlyChecked: boolean): void {
        if (node.disabled) return;
        const set = new Set(this.checkedKeys());
        const targets = [node.key, ...collectDescendantKeys(node)];
        for (const k of targets) {
            if (currentlyChecked) set.delete(k);
            else set.add(k);
        }
        this.checkedKeys.set(Array.from(set));
    }

    protected selectNode(node: IPiTreeNode): void {
        if (!this.selectable() || node.disabled) return;
        this.selectedKey.set(node.key);
    }
}
