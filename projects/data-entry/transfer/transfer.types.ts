export type PI_TRANSFER_DIRECTION = 'left' | 'right';
export type PI_TRANSFER_STATUS = 'default' | 'error' | 'warning';

export interface IPiTransferItem {
    readonly key: string;
    readonly title: string;
    readonly description?: string;
    readonly disabled?: boolean;
    readonly [extra: string]: unknown;
}

export interface IPiTransferMoveEvent {
    readonly direction: PI_TRANSFER_DIRECTION;
    readonly moveKeys: readonly string[];
    readonly targetKeys: readonly string[];
}

export interface IPiTransferSelectionEvent {
    readonly sourceSelectedKeys: readonly string[];
    readonly targetSelectedKeys: readonly string[];
}

export interface IPiTransferSearchEvent {
    readonly direction: PI_TRANSFER_DIRECTION;
    readonly value: string;
}

export interface IPiTransferItemContext {
    readonly $implicit: IPiTransferItem;
    readonly direction: PI_TRANSFER_DIRECTION;
    readonly selected: boolean;
}
