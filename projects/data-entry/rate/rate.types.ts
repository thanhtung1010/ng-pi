export const PI_RATE_SIZE = {
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
} as const;
export type PI_RATE_SIZE = (typeof PI_RATE_SIZE)[keyof typeof PI_RATE_SIZE];

export const PI_RATE_STATUS = {
    DEFAULT: 'default',
    ERROR: 'error',
    WARNING: 'warning',
} as const;
export type PI_RATE_STATUS = (typeof PI_RATE_STATUS)[keyof typeof PI_RATE_STATUS];

export const PI_RATE_STEP = {
    FULL: 1,
    HALF: 0.5,
    QUARTER: 0.25,
} as const;
export type PI_RATE_STEP = (typeof PI_RATE_STEP)[keyof typeof PI_RATE_STEP];

export interface IPiRateItemView {
    readonly index: number;
    readonly value: number;
    readonly fill: number;
    readonly state: 'full' | 'partial' | 'empty';
    readonly tooltip: string;
    readonly classes: string;
}
