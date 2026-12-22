export type PI_OVERLAY_PLACEMENT =
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-start'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-end'
    | 'left-start'
    | 'left-end'
    | 'right-start'
    | 'right-end';

export interface IOverlayPositionOptions {
    readonly placement?: PI_OVERLAY_PLACEMENT;
    readonly offset?: number;
    readonly viewportPadding?: number;
    readonly flip?: boolean;
    readonly shift?: boolean;
}

export interface IOverlayVirtualRect {
    readonly top: number;
    readonly left: number;
    readonly right: number;
    readonly bottom: number;
    readonly width: number;
    readonly height: number;
}

export interface IOverlayPosition {
    readonly top: number;
    readonly left: number;
    readonly placement: PI_OVERLAY_PLACEMENT;
    readonly transformOrigin: string;
    readonly axis: 'x' | 'y';
    readonly flipped?: boolean;
    readonly shifted?: boolean;
}

export interface IPiFocusTrapOptions {
    readonly restoreFocus?: boolean;
    readonly restoreFocusEl?: HTMLElement | null;
    readonly initialFocusEl?: HTMLElement | null;
    readonly autoFocus?: boolean;
    readonly document?: Document;
    readonly allowFocusWithin?: (target: EventTarget | null) => boolean;
    readonly shouldTrap?: () => boolean;
}

export interface IPiFocusTrap {
    readonly activate: () => void;
    readonly deactivate: () => void;
    readonly focusFirst: () => boolean;
    readonly isActive: () => boolean;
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
    readonly restoreFocusEl?: HTMLElement | null;
    readonly topLayer?: boolean;
    readonly portal?: boolean;
    readonly onReposition?: () => void;
    readonly onDismiss: () => void;
}

export interface IOverlayTrackingOptions {
    readonly panelEl: HTMLElement;
    readonly triggerEl?: HTMLElement | null;
    readonly closeOnEscape?: boolean;
    readonly onReposition?: () => void;
    readonly onDismiss?: () => void;
}
