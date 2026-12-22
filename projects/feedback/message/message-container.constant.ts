import { PI_MESSAGE_TYPE, PiToastPlacement } from './message.types';

export const TYPE_ICON: Record<PI_MESSAGE_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
    loading: 'loader-circle',
};

export const PLACEMENT_ORDER: readonly PiToastPlacement[] = [
    'top',
    'top-left',
    'top-right',
    'bottom',
    'bottom-left',
    'bottom-right',
];
