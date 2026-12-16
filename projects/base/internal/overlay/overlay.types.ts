export type PI_OVERLAY_PLACEMENT =
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-start'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-end';

export interface IOverlayPosition {
    readonly top: number;
    readonly left: number;
    readonly placement: PI_OVERLAY_PLACEMENT;
    readonly transformOrigin: string;
    readonly axis: 'x' | 'y';
}

export interface PiOverlayRef {
    readonly id: number;
    readonly panelEl: HTMLElement;
    readonly backdropEl?: HTMLElement | null;
    readonly triggerEl?: HTMLElement | null;
    readonly backdropZIndex: number;
    readonly panelZIndex: number;
    readonly dispose: () => void;
}

export interface IOverlayDismissOptions {
    readonly panelEl: HTMLElement;
    readonly backdropEl?: HTMLElement | null;
    readonly triggerEl?: HTMLElement | null;
    readonly closeOnOutsideClick?: boolean;
    readonly closeOnEscape?: boolean;
    readonly lockScroll?: boolean;
    readonly trackScroll?: boolean;
    readonly trapFocus?: boolean;
    readonly restoreFocus?: boolean;
    readonly topLayer?: boolean;
    readonly onReposition?: () => void;
    readonly onDismiss: () => void;
}

export interface IOverlayTrackingOptions {
    readonly panelEl: HTMLElement;
    readonly closeOnEscape?: boolean;
    readonly onReposition?: () => void;
    readonly onDismiss?: () => void;
}
