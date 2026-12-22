export type PI_RATE_SIZE = 'sm' | 'md' | 'lg';
export type PI_RATE_STATUS = 'default' | 'error' | 'warning';
export type PI_RATE_STEP = 1 | 0.5 | 0.25;

export interface IPiRateItemView {
    readonly index: number;
    readonly value: number;
    readonly fill: number;
    readonly state: 'full' | 'partial' | 'empty';
    readonly tooltip: string;
    readonly classes: string;
}
