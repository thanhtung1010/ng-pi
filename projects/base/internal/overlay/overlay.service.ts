import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
    IOverlayDismissOptions,
    IOverlayPosition,
    IOverlayTrackingOptions,
    PI_OVERLAY_PLACEMENT,
    PiOverlayRef,
} from './overlay.types';

interface IOverlayStackEntry extends PiOverlayRef {
    readonly closeOnOutsideClick: boolean;
    readonly closeOnEscape: boolean;
    readonly onDismiss: () => void;
}

@Injectable({ providedIn: 'root' })
export class PiOverlayService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private _scrollLockCount = 0;
    private _previousOverflow = '';
    private _stack: IOverlayStackEntry[] = [];
    private _zIndexCounter = 1000;
    private _nextId = 0;
    private _lastClick: { x: number; y: number } | null = null;
    private _lastClickTimer: ReturnType<typeof setTimeout> | null = null;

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

        const toDismiss: IOverlayStackEntry[] = [];
        for (let j = this._stack.length - 1; j > hitIndex; j--) {
            const entry = this._stack[j];
            if (entry.closeOnOutsideClick) {
                toDismiss.push(entry);
            }
        }
        for (const entry of toDismiss) {
            entry.onDismiss();
        }
    };

    private readonly _onDocumentKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== 'Escape' || this._stack.length === 0) return;
        const top = this._stack[this._stack.length - 1];
        if (top.closeOnEscape) {
            event.stopPropagation();
            top.onDismiss();
        }
    };

    constructor() {
        if (this.isBrowser) {
            this._document.addEventListener(
                'click',
                (event: MouseEvent) => {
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
                },
                { capture: true, passive: true }
            );
        }
    }

    get isBrowser(): boolean {
        return isPlatformBrowser(this._platformId);
    }

    computePosition(
        triggerEl: HTMLElement,
        panelEl: HTMLElement,
        preferred: PI_OVERLAY_PLACEMENT = 'bottom-start',
        offset = 8
    ): IOverlayPosition {
        if (!this.isBrowser) {
            return { top: 0, left: 0, placement: preferred, ...this._getPlacementMeta(preferred) };
        }

        const triggerRect = triggerEl.getBoundingClientRect();
        const panelRect = panelEl.getBoundingClientRect();
        const vw = this._document.documentElement.clientWidth;
        const vh = this._document.documentElement.clientHeight;

        const coords = this._calcCoords(triggerRect, panelRect, preferred, offset);
        let { top, left } = coords;
        let finalPlacement = preferred;

        // Flip vertically if clipped while trigger is within viewport
        if (triggerRect.bottom > 0 && triggerRect.top < vh) {
            if (preferred.startsWith('bottom') && top + panelRect.height > vh - 8 && triggerRect.top > panelRect.height + offset) {
                finalPlacement = preferred.replace('bottom', 'top') as PI_OVERLAY_PLACEMENT;
                ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
            } else if (preferred.startsWith('top') && top < 8 && vh - triggerRect.bottom > panelRect.height + offset) {
                finalPlacement = preferred.replace('top', 'bottom') as PI_OVERLAY_PLACEMENT;
                ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
            }
        }

        // Flip horizontally if clipped
        if (preferred === 'right' && left + panelRect.width > vw - 8 && triggerRect.left > panelRect.width + offset) {
            finalPlacement = 'left';
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        } else if (preferred === 'left' && left < 8 && vw - triggerRect.right > panelRect.width + offset) {
            finalPlacement = 'right';
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        }

        // Clamp horizontally only when trigger is horizontally visible; allow top to scroll off-screen with trigger
        if (triggerRect.right > 0 && triggerRect.left < vw) {
            left = Math.max(8, Math.min(left, vw - panelRect.width - 8));
        }

        return {
            top: Math.round(top),
            left: Math.round(left),
            placement: finalPlacement,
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
            case 'right':
                return { transformOrigin: 'left center', axis: 'x' };
        }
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

        const unlockScroll = options.lockScroll ? this.lockBodyScroll() : null;
        const unbindTracking =
            options.trackScroll !== false && options.onReposition
                ? this._attachScrollResizeTracking(options.panelEl, options.onReposition)
                : null;

        let disposed = false;
        const ref: IOverlayStackEntry = {
            id,
            panelEl: options.panelEl,
            backdropEl: options.backdropEl ?? null,
            triggerEl: options.triggerEl ?? null,
            backdropZIndex,
            panelZIndex,
            closeOnOutsideClick: options.closeOnOutsideClick ?? true,
            closeOnEscape: options.closeOnEscape ?? true,
            onDismiss: options.onDismiss,
            dispose: () => {
                if (disposed) return;
                disposed = true;
                this._stack = this._stack.filter((item) => item.id !== id);
                unbindTracking?.();
                unlockScroll?.();
                if (this._stack.length === 0) {
                    this._zIndexCounter = 1000;
                    this._document.removeEventListener('pointerdown', this._onDocumentPointerDown, true);
                    this._document.removeEventListener('keydown', this._onDocumentKeyDown, true);
                }
            },
        };

        if (this._stack.length === 0) {
            this._document.addEventListener('pointerdown', this._onDocumentPointerDown, true);
            this._document.addEventListener('keydown', this._onDocumentKeyDown, true);
        }
        this._stack.push(ref);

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
        const ref = this.registerOverlay({
            panelEl: options.panelEl,
            closeOnOutsideClick: false,
            closeOnEscape: options.closeOnEscape ?? false,
            trackScroll: true,
            onReposition: options.onReposition,
            onDismiss: options.onDismiss ?? (() => undefined),
        });
        return () => ref.dispose();
    }

    private _attachScrollResizeTracking(panelEl: HTMLElement, onReposition: () => void): () => void {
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
            if (rafId !== null && win) {
                win.cancelAnimationFrame(rafId);
            }
            if (win) {
                rafId = win.requestAnimationFrame(runUpdate);
            } else {
                runUpdate();
            }
        };

        const onScroll = (event: Event): void => scheduleUpdate(event);
        const onResize = (): void => scheduleUpdate();

        this._document.addEventListener('scroll', onScroll, { capture: true, passive: true });
        win?.addEventListener('resize', onResize, { passive: true });

        return () => {
            disposed = true;
            if (rafId !== null && win) {
                win.cancelAnimationFrame(rafId);
                rafId = null;
            }
            this._document.removeEventListener('scroll', onScroll, { capture: true });
            win?.removeEventListener('resize', onResize);
        };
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

    private _calcCoords(
        trigger: DOMRect,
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
            case 'right':
                return {
                    top: trigger.top + (trigger.height - panel.height) / 2,
                    left: trigger.right + offset,
                };
        }
    }
}
