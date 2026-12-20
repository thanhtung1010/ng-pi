export interface IPiVirtualScrollRange {
    readonly start: number;
    readonly end: number;
}

export interface IPiVirtualScrollItem<T = unknown> {
    readonly item: T;
    readonly index: number;
    readonly offsetTop: number;
}

export interface IPiVirtualScrollContext<T = unknown> {
    readonly $implicit: T;
    readonly index: number;
    readonly count: number;
    readonly first: boolean;
    readonly last: boolean;
    readonly even: boolean;
    readonly odd: boolean;
}
