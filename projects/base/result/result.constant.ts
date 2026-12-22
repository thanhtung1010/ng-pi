export type ICON_RESULT_STATUS = 'empty' | 'success' | 'info' | 'warning' | 'error';

export const STATUS_DEFAULT_ICONS: Record<ICON_RESULT_STATUS, string> = {
    empty: 'inbox',
    success: 'check',
    info: 'info',
    warning: 'circle-alert',
    error: 'x',
};
