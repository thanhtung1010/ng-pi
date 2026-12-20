export type PI_CASCADER_EXPAND_TRIGGER = 'click' | 'hover';
export type PI_CASCADER_SIZE = 'sm' | 'md' | 'lg';
export type PI_CASCADER_STATUS = 'default' | 'error' | 'warning';

export interface IPiCascaderOption {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
    readonly isLeaf?: boolean;
    readonly children?: readonly IPiCascaderOption[];
}

export interface IPiCascaderSearchResult {
    readonly path: readonly IPiCascaderOption[];
    readonly values: readonly string[];
    readonly displayLabel: string;
    readonly disabled: boolean;
}
