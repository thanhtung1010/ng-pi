export type PI_SELECT_SIZE = 'sm' | 'md' | 'lg';

export interface IPiSelectOption {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
    readonly group?: string;
    readonly searchText?: string;
    readonly data?: unknown;
}

export interface IPiSelectOptionGroup {
    readonly label: string;
    readonly options: readonly IPiSelectOption[];
}
