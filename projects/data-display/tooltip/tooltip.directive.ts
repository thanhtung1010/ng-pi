import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    Directive,
    ElementRef,
    OnDestroy,
    PLATFORM_ID,
    effect,
    inject,
    input,
    signal,
} from '@angular/core';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@ng-pi/base/internal/overlay';

let nextTooltipId = 0;

/**
 * Attribute directive that attaches an accessible, hoverable tooltip (`role="tooltip"`)
 * with `aria-describedby` and `Escape` dismissal (WCAG 1.4.13).
 */
@Directive({
    selector: '[piTooltip]',
    host: {
        '[attr.aria-describedby]': 'visible() && piTooltip() ? tooltipId : null',
        '(mouseenter)': 'show()',
        '(mouseleave)': 'scheduleHide()',
        '(focusin)': 'show()',
        '(focusout)': 'hide()',
    },
})
export class PiTooltipDirective implements OnDestroy {
    private readonly _hostRef = inject(ElementRef<HTMLElement>);
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly piTooltip = input<string>('');
    readonly piTooltipPlacement = input<PI_OVERLAY_PLACEMENT>('top');

    protected readonly tooltipId = `pi-tooltip-${++nextTooltipId}`;
    protected readonly visible = signal(false);

    private _panelEl: HTMLDivElement | null = null;
    private _hideTimer: ReturnType<typeof setTimeout> | null = null;
    private _unbindTracking: (() => void) | null = null;
    private _unbindEscape: (() => void) | null = null;

    constructor() {
        effect((onCleanup) => {
            const text = this.piTooltip();
            const isOpen = this.visible() && Boolean(text);

            if (!this._isBrowser || !isOpen) {
                this._destroyPanel();
                return;
            }

            this._mountPanel(text);
            onCleanup(() => this._destroyPanel());
        });
    }

    ngOnDestroy(): void {
        this._clearHideTimer();
        this._destroyPanel();
    }

    protected show(): void {
        this._clearHideTimer();
        if (!this.piTooltip()) return;
        this.visible.set(true);
    }

    protected scheduleHide(): void {
        this._clearHideTimer();
        this._hideTimer = setTimeout(() => {
            this.visible.set(false);
        }, 80);
    }

    protected hide(): void {
        this._clearHideTimer();
        this.visible.set(false);
    }

    private _clearHideTimer(): void {
        if (this._hideTimer !== null) {
            clearTimeout(this._hideTimer);
            this._hideTimer = null;
        }
    }

    private _mountPanel(text: string): void {
        const body = this._document.body;
        if (!body) return;

        if (!this._panelEl) {
            const panel = this._document.createElement('div');
            panel.id = this.tooltipId;
            panel.setAttribute('role', 'tooltip');
            panel.className = 'pi-tooltip';
            panel.addEventListener('mouseenter', () => this._clearHideTimer());
            panel.addEventListener('mouseleave', () => this.scheduleHide());
            body.appendChild(panel);
            this._panelEl = panel;
        }

        const panel = this._panelEl;
        panel.textContent = text;

        const updatePosition = (): void => {
            const pos = this._overlay.computePosition(
                this._hostRef.nativeElement,
                panel,
                this.piTooltipPlacement(),
                8
            );
            panel.style.top = `${pos.top}px`;
            panel.style.left = `${pos.left}px`;
            panel.style.transformOrigin = pos.transformOrigin;
        };

        updatePosition();

        this._unbindTracking?.();
        this._unbindTracking = this._overlay.bindPositionTracking({
            panelEl: panel,
            onReposition: updatePosition,
        });

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                this.hide();
            }
        };
        this._document.addEventListener('keydown', onKeyDown, true);
        this._unbindEscape = () => this._document.removeEventListener('keydown', onKeyDown, true);
    }

    private _destroyPanel(): void {
        this._unbindTracking?.();
        this._unbindTracking = null;
        this._unbindEscape?.();
        this._unbindEscape = null;
        if (this._panelEl) {
            this._panelEl.remove();
            this._panelEl = null;
        }
    }
}
