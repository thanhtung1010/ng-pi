export type PI_TREE_SELECT_SIZE = 'sm' | 'md' | 'lg';
export type PI_TREE_SELECT_STATUS = 'default' | 'error' | 'warning';

export interface IPiTreeSelectNode {
    readonly key: string;
    readonly title: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly children?: readonly IPiTreeSelectNode[];
}

export interface IPiFlatTreeSelectRow {
    readonly node: IPiTreeSelectNode;
    readonly key: string;
    readonly title: string;
    readonly icon: string;
    readonly depth: number;
    readonly indentPx: number;
    readonly hasChildren: boolean;
    readonly expanded: boolean;
    readonly disabled: boolean;
    readonly selected: boolean;
    readonly indeterminate: boolean;
    readonly active: boolean;
    readonly classes: string;
}
