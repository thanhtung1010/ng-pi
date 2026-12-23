import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    computed,
    effect,
    inject,
    input,
    signal,
    viewChild,
} from '@angular/core';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@ng-pi/base/internal/overlay';

let nextCompTooltipId = 0;

@Component({
    selector: 'pi-tooltip',
    template: `
        <span
            #triggerRef
            class="pi-tooltip-trigger"
            [attr.aria-describedby]="visible() && text() ? tooltipId : null"
            (mouseenter)="show()"
            (mouseleave)="scheduleHide()"
            (focusin)="show()"
            (focusout)="hide()"
        >
            <ng-content />
        </span>

        @if (visible() && text()) {
            <div
                #panelRef
                [id]="tooltipId"
                role="tooltip"
                class="pi-tooltip"
                [animate.enter]="enterClass()"
                [animate.leave]="leaveClass()"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
                [style.transform-origin]="coords().transformOrigin"
                (mouseenter)="show()"
                (mouseleave)="scheduleHide()"
            >
                {{ text() }}
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-tooltip-host',
    },
})
export class PiTooltip {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly text = input<string>('');
    readonly placement = input<PI_OVERLAY_PLACEMENT>('top');

    protected readonly tooltipId = `pi-tooltip-comp-${++nextCompTooltipId}`;
    protected readonly visible = signal(false);
    private _hideTimer: ReturnType<typeof setTimeout> | null = null;
    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
        axis: 'x' | 'y' | null;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'bottom center',
        axis: null,
    });
    private readonly _axis = computed<'x' | 'y'>(() => {
        const resolved = this.coords().axis;
        if (resolved) return resolved;
        const p = this.placement();
        return p === 'left' || p === 'right' ? 'x' : 'y';
    });
    protected readonly enterClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-enter' : 'pi-unroll-down-enter'
    );
    protected readonly leaveClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-leave' : 'pi-unroll-down-leave'
    );

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._hideTimer !== null) {
                clearTimeout(this._hideTimer);
                this._hideTimer = null;
            }
        });

        effect((onCleanup) => {
            if (!this.visible()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, this.placement(), 8);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    transformOrigin: pos.transformOrigin,
                    axis: pos.axis,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindPositionTracking({
                panelEl: panel,
                onReposition: updatePosition,
            });
            const onKeyDown = (event: KeyboardEvent): void => {
                if (event.key === 'Escape') {
                    this.hide();
                }
            };
            if (this._isBrowser) {
                this._document.addEventListener('keydown', onKeyDown, true);
            }
            onCleanup(() => {
                unbind();
                if (this._isBrowser) {
                    this._document.removeEventListener('keydown', onKeyDown, true);
                }
            });
        });
    }

    protected show(): void {
        if (this._hideTimer !== null) {
            clearTimeout(this._hideTimer);
            this._hideTimer = null;
        }
        this.visible.set(true);
    }

    protected scheduleHide(): void {
        if (this._hideTimer !== null) {
            clearTimeout(this._hideTimer);
        }
        this._hideTimer = setTimeout(() => {
            this.visible.set(false);
        }, 80);
    }

    protected hide(): void {
        if (this._hideTimer !== null) {
            clearTimeout(this._hideTimer);
            this._hideTimer = null;
        }
        this.visible.set(false);
    }
}
