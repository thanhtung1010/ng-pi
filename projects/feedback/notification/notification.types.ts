export type PI_NOTIFICATION_TYPE = 'info' | 'success' | 'warning' | 'error';

export type PiToastPlacement =
    | 'top'
    | 'top-left'
    | 'top-right'
    | 'bottom'
    | 'bottom-left'
    | 'bottom-right';

export const PI_TOAST_CLOSE_REASON = {
    TIMEOUT: 'timeout',
    MANUAL: 'manual',
} as const;
export type PiToastCloseReason = (typeof PI_TOAST_CLOSE_REASON)[keyof typeof PI_TOAST_CLOSE_REASON];

export interface IPiNotificationArgs {
    readonly placement?: PiToastPlacement;
    readonly duration?: number;
    readonly closable?: boolean;
}

export interface IPiNotificationOptions {
    readonly type?: PI_NOTIFICATION_TYPE;
    readonly title: string;
    readonly description?: string;
    readonly durationMs?: number;
    readonly duration?: number;
    readonly placement?: PiToastPlacement;
    readonly closable?: boolean;
    readonly actionText?: string;
    readonly onAction?: () => void;
}

export interface IPiNotificationItem extends IPiNotificationOptions {
    readonly id: number;
    readonly type: PI_NOTIFICATION_TYPE;
    readonly placement: PiToastPlacement;
    readonly closable: boolean;
}
