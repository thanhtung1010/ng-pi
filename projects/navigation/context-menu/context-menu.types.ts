export interface IPiContextMenuItem<T = unknown> {
    readonly key: string;
    readonly label?: string;
    readonly icon?: string;
    readonly shortcut?: string;
    readonly disabled?: boolean;
    readonly danger?: boolean;
    readonly divider?: boolean;
    readonly children?: readonly IPiContextMenuItem<T>[];
    readonly data?: T;
}

export interface IPiContextMenuSelectEvent<T = unknown> {
    readonly item: IPiContextMenuItem<T>;
    readonly data?: T;
}

export interface IPiContextMenuOpenOptions<T = unknown> {
    readonly data?: T;
    readonly onSelect?: (event: IPiContextMenuSelectEvent<T>) => void;
    readonly onOpenChange?: (open: boolean) => void;
}
