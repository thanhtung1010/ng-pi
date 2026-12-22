export interface IPiCommandItem {
    readonly id: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly shortcut?: string;
    readonly group?: string;
    readonly keywords?: readonly string[];
    readonly disabled?: boolean;
    readonly data?: unknown;
    readonly action?: () => void;
}

export interface IPiCommandGroup {
    readonly label: string;
    readonly items: readonly IPiCommandItem[];
}
