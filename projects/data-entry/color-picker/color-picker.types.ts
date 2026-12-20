export type PI_COLOR_FORMAT = 'hex' | 'rgb' | 'hsv';
export type PI_COLOR_PICKER_SIZE = 'sm' | 'md' | 'lg';
export type PI_COLOR_PICKER_STATUS = 'default' | 'error' | 'warning';

export interface IPiRgbColor {
    readonly r: number;
    readonly g: number;
    readonly b: number;
}

export interface IPiHsvColor {
    readonly h: number;
    readonly s: number;
    readonly v: number;
}

export const DEFAULT_PI_COLOR_PRESETS: readonly string[] = [
    '#6622cc',
    '#4f46e5',
    '#2563eb',
    '#0d9488',
    '#059669',
    '#ea580c',
    '#dc2626',
    '#db2777',
    '#131a22',
    '#6b7280',
];
