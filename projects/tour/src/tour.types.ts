import { ElementRef } from '@angular/core';
import { PI_OVERLAY_PLACEMENT } from '@ng-pi/base/overlay';

export type PI_TOUR_TARGET_NODE = HTMLElement | ElementRef<HTMLElement> | null;
export type PI_TOUR_TARGET = string | PI_TOUR_TARGET_NODE | (() => PI_TOUR_TARGET_NODE);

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
