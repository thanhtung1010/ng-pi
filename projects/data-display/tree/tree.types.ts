export const PI_TREE_DEFAULT_ITEM_HEIGHT = 36;
export const PI_TREE_INDENT_STEP_PX = 20;

export interface IPiTreeNode<T = unknown> {
    readonly key: string;
    readonly title: string;
    readonly children?: readonly IPiTreeNode<T>[];
    readonly disabled?: boolean;
    readonly disableCheckbox?: boolean;
    readonly isLeaf?: boolean;
    readonly icon?: string;
    readonly data?: T;
}

export interface IPiTreeTitlePart {
    readonly text: string;
    readonly match: boolean;
}

export interface IPiTreeNodeEvent<T = unknown> {
    readonly node: IPiTreeNode<T>;
    readonly event?: Event;
}

export interface IPiTreeExpandEvent<T = unknown> {
    readonly expandedKeys: readonly string[];
    readonly node: IPiTreeNode<T>;
    readonly expanded: boolean;
}

export interface IPiTreeCheckEvent<T = unknown> {
    readonly checkedKeys: readonly string[];
    readonly node: IPiTreeNode<T>;
    readonly checked: boolean;
}

export interface IPiTreeSelectEvent<T = unknown> {
    readonly selectedKeys: readonly string[];
    readonly node: IPiTreeNode<T>;
    readonly selected: boolean;
}

export interface IPiTreeNodeTemplateContext<T = unknown> {
    readonly $implicit: IPiTreeNode<T>;
    readonly expanded: boolean;
    readonly selected: boolean;
    readonly checked: boolean;
    readonly indeterminate: boolean;
    readonly loading: boolean;
    readonly depth: number;
}
