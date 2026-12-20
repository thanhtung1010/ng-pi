export type PI_SLIDER_VALUE = number | readonly [number, number];

export type PI_SLIDER_THUMB_ICON = string | readonly [string, string];

export interface IPiSliderMark {
    readonly value: number;
    readonly label: string;
}

export interface IPiSliderThumbContext {
    readonly $implicit: number;
    readonly index: 0 | 1;
    readonly thumb: 'start' | 'end';
}
