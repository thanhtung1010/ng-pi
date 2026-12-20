export type PI_DATE_RANGE_PICKER_SIZE = 'sm' | 'md' | 'lg';
export type PI_DATE_RANGE_PICKER_STATUS = 'default' | 'error' | 'warning';

export interface IPiDateRangeValue {
    readonly start: string | null;
    readonly end: string | null;
}

export interface IPiDateRangePreset {
    readonly label: string;
    readonly value: IPiDateRangeValue;
}

export interface IPiDateRangeCell {
    readonly iso: string;
    readonly day: number;
    readonly inMonth: boolean;
    readonly isToday: boolean;
    readonly isStart: boolean;
    readonly isEnd: boolean;
    readonly inRange: boolean;
    readonly inPreview: boolean;
    readonly disabled: boolean;
    readonly classes: string;
}
