import { PI_OVERLAY_PLACEMENT } from '@ng-pi/base/overlay';

export type PI_TOUR_TARGET = string | HTMLElement | (() => HTMLElement | null) | null;

export interface IPiTourStep {
    readonly title: string;
    readonly description: string;
    readonly target?: PI_TOUR_TARGET;
    readonly placement?: PI_OVERLAY_PLACEMENT;
    readonly cover?: string;
    readonly prevText?: string;
    readonly nextText?: string;
}

export interface IPiTourSpotlightRect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly active: boolean;
}
