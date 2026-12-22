import { PI_NOTIFICATION_TYPE, PiToastPlacement } from './notification.types';

export const TYPE_ICON: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
};

export const PLACEMENT_ORDER: readonly PiToastPlacement[] = [
    'top',
    'top-left',
    'top-right',
    'bottom',
    'bottom-left',
    'bottom-right',
];
