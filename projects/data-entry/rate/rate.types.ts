export type PI_RATE_SIZE = 'sm' | 'md' | 'lg';
export type PI_RATE_STATUS = 'default' | 'error' | 'warning';

export interface IPiRateItemView {
    readonly index: number;
    readonly value: number;
    readonly halfValue: number;
    readonly state: 'full' | 'half' | 'empty';
    readonly tooltip: string;
    readonly classes: string;
}
