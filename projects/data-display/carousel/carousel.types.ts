export type PI_CAROUSEL_EFFECT = 'slide' | 'fade';
export type PI_CAROUSEL_DOT_POSITION = 'bottom' | 'top';

export interface IPiCarouselChangeEvent {
    readonly from: number;
    readonly to: number;
}

export interface IPiCarouselDotView {
    readonly index: number;
    readonly active: boolean;
    readonly classes: string;
    readonly ariaLabel: string;
}
