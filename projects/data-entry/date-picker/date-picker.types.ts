export type PI_DATE_PICKER_MODE = 'single' | 'range';
export type PI_DATE_PICKER_SIZE = 'sm' | 'md' | 'lg';

export interface IPiDateRange {
    readonly start: string | null;
    readonly end: string | null;
}

export interface IPiDatePreset {
    readonly label: string;
    readonly value: string | IPiDateRange;
}
