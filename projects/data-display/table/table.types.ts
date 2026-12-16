export type PI_TABLE_SORT_DIR = 'asc' | 'desc' | null;
export type PI_TABLE_SORT_DIRECTION = 'asc' | 'desc';
export type PI_TABLE_FIXED_POS = 'left' | 'right';

export interface IPiTableSort {
    readonly key: string;
    readonly direction: PI_TABLE_SORT_DIRECTION;
}

export interface IPiTablePageEvent {
    readonly page: number;
    readonly pageSize: number;
}

export type IPiTableFilterState = Readonly<Record<string, unknown>>;

export interface IPiTableColumn {
    readonly key: string;
    readonly title: string;
    readonly sortable?: boolean;
    readonly width?: string;
    readonly fixed?: PI_TABLE_FIXED_POS;
}

export interface IPiTableCellContext<T = Record<string, unknown>> {
    readonly $implicit: unknown;
    readonly row: T;
    readonly column: IPiTableColumn;
    readonly index: number;
}

export interface IPiTableHeaderContext {
    readonly $implicit: IPiTableColumn;
    readonly column: IPiTableColumn;
}

export interface IPiTableExpandContext<T = Record<string, unknown>> {
    readonly $implicit: T;
    readonly row: T;
    readonly index: number;
}
