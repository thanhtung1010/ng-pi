export type PI_TREE_SELECT_SIZE = 'sm' | 'md' | 'lg';
export type PI_TREE_SELECT_STATUS = 'default' | 'error' | 'warning';

export const PI_TREE_SELECT_DEFAULT_ITEM_HEIGHT = 34;

export interface IPiTreeSelectNode<T = unknown> {
    readonly key: string;
    readonly title: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly disableCheckbox?: boolean;
    readonly isLeaf?: boolean;
    readonly data?: T;
    readonly children?: readonly IPiTreeSelectNode<T>[];
}

export interface IPiFlatTreeSelectRow {
    readonly node: IPiTreeSelectNode;
    readonly key: string;
    readonly title: string;
    readonly icon: string;
    readonly depth: number;
    readonly parentKey: string | null;
    readonly indentPx: number;
    readonly hasChildren: boolean;
    readonly expanded: boolean;
    readonly disabled: boolean;
    readonly checkboxDisabled: boolean;
    readonly selected: boolean;
    readonly indeterminate: boolean;
    readonly active: boolean;
    readonly classes: string;
}
