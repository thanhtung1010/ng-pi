import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { createFocusTrap } from './focus-trap';
import { getFocusableElements } from './focus-trap.util';
import {
    DEFAULT_VIEWPORT_PADDING,
    SCROLLABLE_OVERFLOW_RE,
} from './overlay.constant';
import {
    IOverlayDismissOptions,
    IOverlayPosition,
    IOverlayPositionOptions,
    IOverlayTrackingOptions,
    IOverlayVirtualRect,
    IPiFocusTrap,
    IPiFocusTrapOptions,
    PI_OVERLAY_PLACEMENT,
    PiOverlayRef,
} from './overlay.types';

interface IOverlayStackEntry extends PiOverlayRef {
    readonly closeOnOutsideClick: boolean;
    readonly closeOnEscape: boolean;
    readonly trapFocus: boolean;
    readonly onDismiss: () => void;
}

@Injectable({ providedIn: 'root' })
export class PiOverlayService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private _scrollLockCount = 0;
    private _previousOverflow = '';
    private _stack: IOverlayStackEntry[] = [];
    private _trackingCount = 0;
    private _zIndexCounter = 1000;
    private _nextId = 0;
    private _lastClick: { x: number; y: number } | null = null;
    private _lastClickTimer: ReturnType<typeof setTimeout> | null = null;

    private readonly _onDocumentClick = (event: MouseEvent): void => {
        if (event.clientX === 0 && event.clientY === 0 && event.detail === 0) {
            this._lastClick = null;
            return;
        }
        this._lastClick = { x: event.clientX, y: event.clientY };
        if (this._lastClickTimer !== null) {
            clearTimeout(this._lastClickTimer);
        }
        this._lastClickTimer = setTimeout(() => {
            this._lastClick = null;
            this._lastClickTimer = null;
        }, 150);
    };

    private readonly _onDocumentPointerDown = (event: PointerEvent): void => {
        const target = event.target as Node | null;
        if (!target || this._stack.length === 0) return;

        let hitIndex = -1;
        for (let i = this._stack.length - 1; i >= 0; i--) {
            const entry = this._stack[i];
            if (
                entry.panelEl.contains(target) ||
                (entry.triggerEl && entry.triggerEl.contains(target))
            ) {
                hitIndex = i;
                break;
            }
        }

        // LIFO dismissal of every overlay strictly above the hit layer
        const toDismiss: IOverlayStackEntry[] = [];
        for (let j = this._stack.length - 1; j > hitIndex; j--) {
            const entry = this._stack[j];
            if (entry.closeOnOutsideClick) {
                toDismiss.push(entry);
            } else {
                // Non-dismissible modal/drawer blocks outside-click dismissal of layers below it
                break;
            }
        }
        for (const entry of toDismiss) {
            entry.onDismiss();
        }
    };

    private readonly _onDocumentKeyDown = (event: KeyboardEvent): void => {
        if (this._stack.length === 0) return;
        const top = this._stack[this._stack.length - 1];

        if (event.key === 'Escape') {
            if (top.closeOnEscape) {
                event.preventDefault();
                event.stopPropagation();
                top.onDismiss();
            }
            return;
        }
    };

    constructor() {
        if (this.isBrowser) {
            this._document.addEventListener('click', this._onDocumentClick, {
                capture: true,
                passive: true,
            });
            this._destroyRef.onDestroy(() => {
                if (this._lastClickTimer !== null) {
                    clearTimeout(this._lastClickTimer);
                    this._lastClickTimer = null;
                }
                this._document.removeEventListener('click', this._onDocumentClick, true);
                this._document.removeEventListener('pointerdown', this._onDocumentPointerDown, true);
                this._document.removeEventListener('keydown', this._onDocumentKeyDown, true);
                this._stack = [];
                this._trackingCount = 0;
                this._zIndexCounter = 1000;
                if (this._scrollLockCount > 0) {
                    this._scrollLockCount = 0;
                    this._document.body.style.overflow = this._previousOverflow;
                }
            });
        }
    }

    get isBrowser(): boolean {
        return isPlatformBrowser(this._platformId);
    }

    get stackDepth(): number {
        return this._stack.length;
    }

    isTopOverlay(ref: PiOverlayRef): boolean {
        return this._stack.length > 0 && this._stack[this._stack.length - 1].id === ref.id;
    }

    createFocusTrap(
        container: HTMLElement | null | undefined,
        restoreFocusElOrOptions?: HTMLElement | null | IPiFocusTrapOptions
    ): IPiFocusTrap {
        if (!this.isBrowser || !container) {
            return {
                activate: () => undefined,
                deactivate: () => undefined,
                focusFirst: () => false,
                isActive: () => false,
            };
        }

        const baseOpts: IPiFocusTrapOptions =
            restoreFocusElOrOptions &&
            typeof restoreFocusElOrOptions === 'object' &&
            !('nodeType' in restoreFocusElOrOptions)
                ? restoreFocusElOrOptions
                : { restoreFocusEl: (restoreFocusElOrOptions as HTMLElement | null | undefined) ?? null };

        return createFocusTrap(container, {
            ...baseOpts,
            document: baseOpts.document ?? this._document,
        });
    }

    computePosition(
        triggerEl: HTMLElement,
        panelEl: HTMLElement,
        preferredOrOptions: PI_OVERLAY_PLACEMENT | IOverlayPositionOptions = 'bottom-start',
        offsetArg = 8
    ): IOverlayPosition {
        if (!this.isBrowser) {
            const preferred: PI_OVERLAY_PLACEMENT =
                typeof preferredOrOptions === 'string'
                    ? preferredOrOptions
                    : (preferredOrOptions.placement ?? 'bottom-start');
            return {
                top: 0,
                left: 0,
                placement: preferred,
                flipped: false,
                shifted: false,
                ...this._getPlacementMeta(preferred),
            };
        }

        return this.computePositionFromRect(
            triggerEl.getBoundingClientRect(),
            panelEl,
            preferredOrOptions,
            offsetArg
        );
    }

    computePositionAtPoint(
        x: number,
        y: number,
        panelEl: HTMLElement,
        preferredOrOptions: PI_OVERLAY_PLACEMENT | IOverlayPositionOptions = 'bottom-start',
        offsetArg = 0
    ): IOverlayPosition {
        const rect: IOverlayVirtualRect = {
            top: y,
            left: x,
            right: x,
            bottom: y,
            width: 0,
            height: 0,
        };
        return this.computePositionFromRect(rect, panelEl, preferredOrOptions, offsetArg);
    }

    computePositionFromRect(
        triggerRect: IOverlayVirtualRect,
        panelEl: HTMLElement,
        preferredOrOptions: PI_OVERLAY_PLACEMENT | IOverlayPositionOptions = 'bottom-start',
        offsetArg = 8
    ): IOverlayPosition {
        const opts: IOverlayPositionOptions =
            typeof preferredOrOptions === 'string'
                ? { placement: preferredOrOptions, offset: offsetArg }
                : preferredOrOptions;

        const preferred: PI_OVERLAY_PLACEMENT = opts.placement ?? 'bottom-start';
        const offset = opts.offset ?? offsetArg;
        const padding = Math.max(0, opts.viewportPadding ?? DEFAULT_VIEWPORT_PADDING);
        const allowFlip = opts.flip !== false;
        const allowShift = opts.shift !== false;

        if (!this.isBrowser) {
            return {
                top: 0,
                left: 0,
                placement: preferred,
                flipped: false,
                shifted: false,
                ...this._getPlacementMeta(preferred),
            };
        }

        const panelRect = panelEl.getBoundingClientRect();
        const win = this._document.defaultView;
        const vw = this._document.documentElement.clientWidth || win?.innerWidth || 0;
        const vh = this._document.documentElement.clientHeight || win?.innerHeight || 0;

        let finalPlacement = preferred;
        let { top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset);
        let flipped = false;

        // 1. Primary-axis flip on viewport collision
        if (allowFlip) {
            const isTriggerVerticallyVisible = triggerRect.bottom > 0 && triggerRect.top < vh;
            const isTriggerHorizontallyVisible = triggerRect.right > 0 && triggerRect.left < vw;

            if (isTriggerVerticallyVisible && finalPlacement.startsWith('bottom')) {
                const spaceBelow = vh - triggerRect.bottom - offset - padding;
                const spaceAbove = triggerRect.top - offset - padding;
                if (panelRect.height > spaceBelow && spaceAbove > spaceBelow) {
                    finalPlacement = finalPlacement.replace('bottom', 'top') as PI_OVERLAY_PLACEMENT;
                    ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
                    flipped = true;
                }
            } else if (isTriggerVerticallyVisible && finalPlacement.startsWith('top')) {
                const spaceAbove = triggerRect.top - offset - padding;
                const spaceBelow = vh - triggerRect.bottom - offset - padding;
                if (panelRect.height > spaceAbove && spaceBelow > spaceAbove) {
                    finalPlacement = finalPlacement.replace('top', 'bottom') as PI_OVERLAY_PLACEMENT;
                    ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
                    flipped = true;
                }
            } else if (isTriggerHorizontallyVisible && finalPlacement.startsWith('right')) {
                const spaceRight = vw - triggerRect.right - offset - padding;
                const spaceLeft = triggerRect.left - offset - padding;
                if (panelRect.width > spaceRight && spaceLeft > spaceRight) {
                    finalPlacement = finalPlacement.replace('right', 'left') as PI_OVERLAY_PLACEMENT;
                    ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
                    flipped = true;
                }
            } else if (isTriggerHorizontallyVisible && finalPlacement.startsWith('left')) {
                const spaceLeft = triggerRect.left - offset - padding;
                const spaceRight = vw - triggerRect.right - offset - padding;
                if (panelRect.width > spaceLeft && spaceRight > spaceLeft) {
                    finalPlacement = finalPlacement.replace('left', 'right') as PI_OVERLAY_PLACEMENT;
                    ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
                    flipped = true;
                }
            }
        }

        // 2. Cross-axis and viewport-edge shifting (clamping)
        let shifted = false;
        if (allowShift) {
            const origTop = top;
            const origLeft = left;

            if (vw > 0 && triggerRect.right > 0 && triggerRect.left < vw) {
                const maxLeft = Math.max(padding, vw - panelRect.width - padding);
                left = Math.max(padding, Math.min(left, maxLeft));
            }

            if (vh > 0 && triggerRect.bottom > 0 && triggerRect.top < vh) {
                const maxTop = Math.max(padding, vh - panelRect.height - padding);
                top = Math.max(padding, Math.min(top, maxTop));
            }

            shifted = Math.round(origTop) !== Math.round(top) || Math.round(origLeft) !== Math.round(left);
        }

        return {
            top: Math.round(top),
            left: Math.round(left),
            placement: finalPlacement,
            flipped,
            shifted,
            ...this._getPlacementMeta(finalPlacement),
        };
    }

    getClickOriginForElement(panelEl: HTMLElement): string {
        if (!this.isBrowser || !this._lastClick) {
            return 'center';
        }
        const parentRect = panelEl.offsetParent?.getBoundingClientRect();
        const unscaledLeft = parentRect
            ? parentRect.left + panelEl.offsetLeft
            : panelEl.getBoundingClientRect().left;
        const unscaledTop = parentRect
            ? parentRect.top + panelEl.offsetTop
            : panelEl.getBoundingClientRect().top;
        const originX = Math.round(this._lastClick.x - unscaledLeft);
        const originY = Math.round(this._lastClick.y - unscaledTop);
        return `${originX}px ${originY}px`;
    }

    registerOverlay(options: IOverlayDismissOptions): PiOverlayRef {
        if (!this.isBrowser) {
            return {
                id: ++this._nextId,
                panelEl: options.panelEl,
                backdropEl: options.backdropEl ?? null,
                triggerEl: options.triggerEl ?? null,
                backdropZIndex: 1000,
                panelZIndex: 1001,
                dispose: () => undefined,
            };
        }

        const id = ++this._nextId;
        const backdropZIndex = this._zIndexCounter;
        const panelZIndex = this._zIndexCounter + 1;
        this._zIndexCounter += 2;

        if (options.backdropEl) {
            options.backdropEl.style.zIndex = String(backdropZIndex);
        }
        options.panelEl.style.zIndex = String(panelZIndex);

        const previousActive =
            options.restoreFocus !== false
                ? (options.restoreFocusEl ??
                  (this._document.activeElement instanceof HTMLElement
                      ? this._document.activeElement
                      : null))
                : null;

        const layerEl = options.backdropEl ?? options.panelEl;
        const mountedInPortal = Boolean(
            options.portal && this._document.body && layerEl.parentNode !== this._document.body
        );
        if (mountedInPortal) {
            this._document.body.appendChild(layerEl);
            layerEl.dataset['piPortal'] = 'true';
        }
        const usedTopLayer =
            !options.portal && options.topLayer !== false && this._promoteToTopLayer(layerEl);

        const unlockScroll = options.lockScroll ? this.lockBodyScroll() : null;
        const unbindTracking =
            options.trackScroll !== false && options.onReposition
                ? this._attachScrollResizeTracking(
                      options.panelEl,
                      options.triggerEl ?? null,
                      options.onReposition
                  )
                : null;

        let disposed = false;
        const trapFocus = options.trapFocus ?? false;

        const ref: IOverlayStackEntry = {
            id,
            panelEl: options.panelEl,
            backdropEl: options.backdropEl ?? null,
            triggerEl: options.triggerEl ?? null,
            backdropZIndex,
            panelZIndex,
            closeOnOutsideClick: options.closeOnOutsideClick ?? true,
            closeOnEscape: options.closeOnEscape ?? true,
            trapFocus,
            onDismiss: options.onDismiss,
            dispose: () => {
                if (disposed) return;
                disposed = true;
                this._stack = this._stack.filter((item) => item.id !== id);
                focusTrap?.deactivate();
                unbindTracking?.();
                unlockScroll?.();
                if (usedTopLayer) {
                    this._demoteFromTopLayer(layerEl);
                }
                if (this._stack.length === 0) {
                    this._document.removeEventListener('pointerdown', this._onDocumentPointerDown, true);
                    this._document.removeEventListener('keydown', this._onDocumentKeyDown, true);
                    if (this._trackingCount === 0) {
                        this._zIndexCounter = 1000;
                    }
                }
                if (!focusTrap && previousActive && previousActive.isConnected) {
                    previousActive.focus({ preventScroll: true });
                }
            },
        };

        const focusTrap: IPiFocusTrap | null = trapFocus
            ? this.createFocusTrap(options.panelEl, {
                  restoreFocus: options.restoreFocus !== false,
                  restoreFocusEl: previousActive,
                  autoFocus: true,
                  allowFocusWithin: (target) => this.isInsideTopOrDescendantOverlay(ref, target),
                  shouldTrap: () => this._isTopFocusTrap(ref),
              })
            : null;

        if (this._stack.length === 0) {
            this._document.addEventListener('pointerdown', this._onDocumentPointerDown, true);
            this._document.addEventListener('keydown', this._onDocumentKeyDown, true);
        }
        this._stack.push(ref);
        focusTrap?.activate();

        return ref;
    }

    isInsideTopOrDescendantOverlay(overlayRef: PiOverlayRef, target: EventTarget | null): boolean {
        if (!this.isBrowser || !(target instanceof Node)) {
            return false;
        }
        const idx = this._stack.findIndex((entry) => entry.id === overlayRef.id);
        if (idx === -1) {
            return false;
        }
        for (let i = idx; i < this._stack.length; i++) {
            if (this._stack[i].panelEl.contains(target)) {
                return true;
            }
        }
        return false;
    }

    bindDismiss(options: IOverlayDismissOptions): () => void {
        const ref = this.registerOverlay(options);
        return () => ref.dispose();
    }

    bindPositionTracking(options: IOverlayTrackingOptions): () => void {
        if (!this.isBrowser) {
            return () => undefined;
        }
        if (options.closeOnEscape || options.onDismiss) {
            const ref = this.registerOverlay({
                panelEl: options.panelEl,
                triggerEl: options.triggerEl ?? null,
                closeOnOutsideClick: false,
                closeOnEscape: options.closeOnEscape ?? false,
                restoreFocus: false,
                trackScroll: true,
                onReposition: options.onReposition,
                onDismiss: options.onDismiss ?? (() => undefined),
            });
            return () => ref.dispose();
        }

        const panelZIndex = this._zIndexCounter + 1;
        this._zIndexCounter += 2;
        this._trackingCount += 1;
        options.panelEl.style.zIndex = String(panelZIndex);
        const usedTopLayer = this._promoteToTopLayer(options.panelEl);
        const unbindTracking = options.onReposition
            ? this._attachScrollResizeTracking(
                  options.panelEl,
                  options.triggerEl ?? null,
                  options.onReposition
              )
            : null;

        let disposed = false;
        return () => {
            if (disposed) return;
            disposed = true;
            unbindTracking?.();
            if (usedTopLayer) {
                this._demoteFromTopLayer(options.panelEl);
            }
            this._trackingCount = Math.max(0, this._trackingCount - 1);
            if (this._stack.length === 0 && this._trackingCount === 0) {
                this._zIndexCounter = 1000;
            }
        };
    }

    private _isTopFocusTrap(overlayRef: PiOverlayRef): boolean {
        for (let i = this._stack.length - 1; i >= 0; i--) {
            if (this._stack[i].trapFocus) {
                return this._stack[i].id === overlayRef.id;
            }
        }
        return false;
    }

    getFocusableElements(container: HTMLElement): HTMLElement[] {
        if (!this.isBrowser) return [];
        return getFocusableElements(container, this._document);
    }

    lockBodyScroll(): () => void {
        if (!this.isBrowser) {
            return () => undefined;
        }

        const body = this._document.body;
        if (this._scrollLockCount === 0) {
            this._previousOverflow = body.style.overflow;
            body.style.overflow = 'hidden';
        }
        this._scrollLockCount += 1;

        let released = false;
        return () => {
            if (released) return;
            released = true;
            this.unlockBodyScroll();
        };
    }

    unlockBodyScroll(): void {
        if (!this.isBrowser) return;
        this._scrollLockCount = Math.max(0, this._scrollLockCount - 1);
        if (this._scrollLockCount === 0) {
            this._document.body.style.overflow = this._previousOverflow;
        }
    }

    lockScroll(): () => void {
        return this.lockBodyScroll();
    }

    private _getScrollParents(el: HTMLElement | null): HTMLElement[] {
        if (!el || !this.isBrowser) return [];
        const win = this._document.defaultView;
        if (!win) return [];

        const parents: HTMLElement[] = [];
        let current = el.parentElement;
        while (current && current !== this._document.body && current !== this._document.documentElement) {
            const style = win.getComputedStyle(current);
            const overflow = `${style.overflow}${style.overflowY}${style.overflowX}`;
            if (SCROLLABLE_OVERFLOW_RE.test(overflow)) {
                parents.push(current);
            }
            current = current.parentElement;
        }
        return parents;
    }

    private _attachScrollResizeTracking(
        panelEl: HTMLElement,
        triggerEl: HTMLElement | null,
        onReposition: () => void
    ): () => void {
        const win = this._document.defaultView;
        let rafId: number | null = null;
        let disposed = false;

        const runUpdate = (): void => {
            rafId = null;
            if (disposed) return;
            onReposition();
        };

        const scheduleUpdate = (event?: Event): void => {
            if (disposed) return;
            if (
                event?.type === 'scroll' &&
                event.target instanceof Node &&
                panelEl.contains(event.target)
            ) {
                return;
            }
            if (rafId !== null) {
                return;
            }
            if (win && typeof win.requestAnimationFrame === 'function') {
                rafId = win.requestAnimationFrame(runUpdate);
            } else {
                runUpdate();
            }
        };

        const onScroll = (event: Event): void => scheduleUpdate(event);
        const onResize = (): void => scheduleUpdate();

        const scrollParents = this._getScrollParents(triggerEl);
        for (const parent of scrollParents) {
            parent.addEventListener('scroll', onScroll, { passive: true });
        }

        this._document.addEventListener('scroll', onScroll, { capture: true, passive: true });
        win?.addEventListener('scroll', onScroll, { passive: true });
        win?.addEventListener('resize', onResize, { passive: true });
        win?.visualViewport?.addEventListener('resize', onResize);
        win?.visualViewport?.addEventListener('scroll', onResize);

        let resizeObserver: ResizeObserver | null = null;
        if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(() => scheduleUpdate());
            resizeObserver.observe(panelEl);
            if (triggerEl) {
                resizeObserver.observe(triggerEl);
            }
        }

        return () => {
            disposed = true;
            if (rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
                win.cancelAnimationFrame(rafId);
                rafId = null;
            }
            for (const parent of scrollParents) {
                parent.removeEventListener('scroll', onScroll);
            }
            this._document.removeEventListener('scroll', onScroll, { capture: true });
            win?.removeEventListener('scroll', onScroll);
            win?.removeEventListener('resize', onResize);
            win?.visualViewport?.removeEventListener('resize', onResize);
            win?.visualViewport?.removeEventListener('scroll', onResize);
            resizeObserver?.disconnect();
        };
    }

    private _promoteToTopLayer(el: HTMLElement): boolean {
        const popoverEl = el as HTMLElement & {
            showPopover?: () => void;
            hidePopover?: () => void;
        };
        if (typeof popoverEl.showPopover !== 'function') {
            return false;
        }
        try {
            if (!el.hasAttribute('popover')) {
                el.setAttribute('popover', 'manual');
                el.dataset['piTopLayerManaged'] = 'true';
            }
            el.classList.add('pi-top-layer');
            popoverEl.showPopover();
            return true;
        } catch {
            return false;
        }
    }

    private _demoteFromTopLayer(el: HTMLElement): void {
        const popoverEl = el as HTMLElement & { hidePopover?: () => void };
        try {
            popoverEl.hidePopover?.();
        } catch {
            // Ignore if already hidden or detached.
        }
        el.classList.remove('pi-top-layer');
        if (el.dataset['piTopLayerManaged'] === 'true') {
            el.removeAttribute('popover');
            delete el.dataset['piTopLayerManaged'];
        }
    }

    private _getPlacementMeta(placement: PI_OVERLAY_PLACEMENT): {
        transformOrigin: string;
        axis: 'x' | 'y';
    } {
        switch (placement) {
            case 'bottom':
                return { transformOrigin: 'top center', axis: 'y' };
            case 'bottom-start':
                return { transformOrigin: 'top left', axis: 'y' };
            case 'bottom-end':
                return { transformOrigin: 'top right', axis: 'y' };
            case 'top':
                return { transformOrigin: 'bottom center', axis: 'y' };
            case 'top-start':
                return { transformOrigin: 'bottom left', axis: 'y' };
            case 'top-end':
                return { transformOrigin: 'bottom right', axis: 'y' };
            case 'left':
                return { transformOrigin: 'right center', axis: 'x' };
            case 'left-start':
                return { transformOrigin: 'right top', axis: 'x' };
            case 'left-end':
                return { transformOrigin: 'right bottom', axis: 'x' };
            case 'right':
                return { transformOrigin: 'left center', axis: 'x' };
            case 'right-start':
                return { transformOrigin: 'left top', axis: 'x' };
            case 'right-end':
                return { transformOrigin: 'left bottom', axis: 'x' };
        }
    }

    private _calcCoords(
        trigger: IOverlayVirtualRect,
        panel: DOMRect,
        placement: PI_OVERLAY_PLACEMENT,
        offset: number
    ): { top: number; left: number } {
        switch (placement) {
            case 'top':
                return {
                    top: trigger.top - panel.height - offset,
                    left: trigger.left + (trigger.width - panel.width) / 2,
                };
            case 'top-start':
                return { top: trigger.top - panel.height - offset, left: trigger.left };
            case 'top-end':
                return { top: trigger.top - panel.height - offset, left: trigger.right - panel.width };
            case 'bottom':
                return {
                    top: trigger.bottom + offset,
                    left: trigger.left + (trigger.width - panel.width) / 2,
                };
            case 'bottom-start':
                return { top: trigger.bottom + offset, left: trigger.left };
            case 'bottom-end':
                return { top: trigger.bottom + offset, left: trigger.right - panel.width };
            case 'left':
                return {
                    top: trigger.top + (trigger.height - panel.height) / 2,
                    left: trigger.left - panel.width - offset,
                };
            case 'left-start':
                return { top: trigger.top, left: trigger.left - panel.width - offset };
            case 'left-end':
                return { top: trigger.bottom - panel.height, left: trigger.left - panel.width - offset };
            case 'right':
                return {
                    top: trigger.top + (trigger.height - panel.height) / 2,
                    left: trigger.right + offset,
                };
            case 'right-start':
                return { top: trigger.top, left: trigger.right + offset };
            case 'right-end':
                return { top: trigger.bottom - panel.height, left: trigger.right + offset };
        }
    }
}
