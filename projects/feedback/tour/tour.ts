import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { IPiTourSpotlightRect, IPiTourStep, PI_TOUR_TARGET } from './tour.types';

let nextTourId = 0;

@Component({
    selector: 'pi-tour',
    imports: [ButtonComponent, IconComponent],
    templateUrl: './tour.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-tour-host',
    },
})
export class PiTour {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    private _previousFocusEl: HTMLElement | null = null;
    private _wasOpen = false;

    protected readonly maskId = `pi-tour-mask-${++nextTourId}`;
    protected readonly maskUrl = `url(#${this.maskId})`;

    readonly open = model<boolean>(false);
    readonly current = model<number>(0);
    readonly steps = input<readonly IPiTourStep[]>([]);
    readonly mask = input(true, { transform: booleanAttribute });
    readonly closable = input(true, { transform: booleanAttribute });
    readonly maskClosable = input(false, { transform: booleanAttribute });
    readonly keyboard = input(true, { transform: booleanAttribute });
    readonly spotlightPadding = input(8, { transform: numberAttribute });
    readonly prevText = input<string>('Previous');
    readonly nextText = input<string>('Next');
    readonly finishText = input<string>('Finish');
    readonly closeAriaLabel = input<string>('Close tour');
    readonly stepsAriaLabel = input<string>('Tour steps');

    readonly stepChange = output<number>();
    readonly finished = output<void>();
    readonly closed = output<void>();

    protected readonly layerRef = viewChild<ElementRef<HTMLElement>>('layerRef');
    protected readonly cardRef = viewChild<ElementRef<HTMLElement>>('cardRef');

    protected readonly spotlight = signal<IPiTourSpotlightRect>({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        active: false,
    });
    protected readonly cardCoords = signal({
        top: 120,
        left: 120,
        centered: true,
        transformOrigin: 'center',
    });

    protected readonly totalSteps = computed(() => this.steps().length);
    protected readonly clampedIndex = computed(() => {
        const total = this.totalSteps();
        if (total === 0) return 0;
        return Math.max(0, Math.min(this.current(), total - 1));
    });
    protected readonly activeStep = computed<IPiTourStep | null>(
        () => this.steps()[this.clampedIndex()] ?? null
    );
    protected readonly isFirst = computed(() => this.clampedIndex() === 0);
    protected readonly isLast = computed(() => this.clampedIndex() >= this.totalSteps() - 1);
    protected readonly resolvedPrevText = computed(
        () => this.activeStep()?.prevText ?? this.prevText()
    );
    protected readonly resolvedNextText = computed(() => {
        const step = this.activeStep();
        if (this.isLast()) return step?.nextText ?? this.finishText();
        return step?.nextText ?? this.nextText();
    });
    protected readonly stepIndicators = computed(() => {
        const current = this.clampedIndex();
        return this.steps().map((step, index) => ({
            index,
            title: step.title,
            active: index === current,
            completed: index < current,
        }));
    });
    protected readonly stepCounterText = computed(
        () => `${this.clampedIndex() + 1} / ${this.totalSteps()}`
    );
    protected readonly layerClasses = computed(() =>
        this.mask() ? 'pi-tour-layer' : 'pi-tour-layer pi-tour-layer--no-mask'
    );

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._wasOpen) {
                this._wasOpen = false;
                this._restorePreviousFocus();
            }
        });

        effect((onCleanup) => {
            if (!this.open() || this.totalSteps() === 0) return;
            const step = this.activeStep();
            const cardEl = this.cardRef()?.nativeElement;
            const layerEl = this.layerRef()?.nativeElement ?? null;
            if (!step || !cardEl) return;

            if (!this._wasOpen) {
                this._wasOpen = true;
                if (this._isBrowser) {
                    const active = this._document.activeElement;
                    this._previousFocusEl = active instanceof HTMLElement ? active : null;
                }
            }

            const win = this._document.defaultView;
            const targetEl = this._resolveTarget(step.target);
            if (targetEl && this._isBrowser && typeof targetEl.scrollIntoView === 'function') {
                const prefersReducedMotion =
                    win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
                try {
                    targetEl.scrollIntoView({
                        behavior: prefersReducedMotion ? 'auto' : 'smooth',
                        block: 'center',
                        inline: 'nearest',
                    });
                } catch {
                    targetEl.scrollIntoView();
                }
            }

            const updatePosition = (): void => {
                if (!this._isBrowser) return;
                const resolvedTarget = this._resolveTarget(step.target);
                if (resolvedTarget) {
                    const rect = resolvedTarget.getBoundingClientRect();
                    const pad = Math.max(0, this.spotlightPadding());
                    const x = Math.max(0, Math.round(rect.left - pad));
                    const y = Math.max(0, Math.round(rect.top - pad));
                    const width = Math.max(0, Math.round(rect.right + pad) - x);
                    const height = Math.max(0, Math.round(rect.bottom + pad) - y);
                    this.spotlight.set({
                        x,
                        y,
                        width,
                        height,
                        active: true,
                    });
                    const pos = this._overlay.computePosition(
                        resolvedTarget,
                        cardEl,
                        step.placement ?? 'bottom',
                        pad + 10
                    );
                    this.cardCoords.set({
                        top: pos.top,
                        left: pos.left,
                        centered: false,
                        transformOrigin: pos.transformOrigin,
                    });
                } else {
                    this.spotlight.set({ x: 0, y: 0, width: 0, height: 0, active: false });
                    const vw = this._document.documentElement.clientWidth || win?.innerWidth || 0;
                    const vh = this._document.documentElement.clientHeight || win?.innerHeight || 0;
                    const cardRect = cardEl.getBoundingClientRect();
                    this.cardCoords.set({
                        top: Math.max(16, Math.round((vh - cardRect.height) / 2)),
                        left: Math.max(16, Math.round((vw - cardRect.width) / 2)),
                        centered: true,
                        transformOrigin: 'center',
                    });
                }
            };

            updatePosition();
            let rafId: number | null = null;
            if (this._isBrowser && win) {
                rafId = win.requestAnimationFrame(updatePosition);
            }

            const overlayRef = this._overlay.registerOverlay({
                panelEl: cardEl,
                backdropEl: layerEl,
                triggerEl: targetEl,
                closeOnOutsideClick: this.maskClosable(),
                closeOnEscape: this.closable(),
                trapFocus: true,
                restoreFocus: false,
                trackScroll: true,
                onReposition: updatePosition,
                onDismiss: () => this.close(),
            });

            const onKeyDown = (event: KeyboardEvent): void => {
                if (!this.keyboard() || !this._overlay.isTopOverlay(overlayRef)) return;
                if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    this.next();
                } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    this.prev();
                }
            };

            if (this._isBrowser) {
                this._document.addEventListener('keydown', onKeyDown);
            }

            onCleanup(() => {
                if (rafId !== null && this._isBrowser && win) {
                    win.cancelAnimationFrame(rafId);
                }
                if (this._isBrowser) {
                    this._document.removeEventListener('keydown', onKeyDown);
                }
                overlayRef.dispose();
                if (this._wasOpen && (!untracked(() => this.open()) || untracked(() => this.totalSteps()) === 0)) {
                    this._wasOpen = false;
                    this._restorePreviousFocus();
                }
            });
        });
    }

    prev(): void {
        if (this.totalSteps() === 0 || this.isFirst()) return;
        const nextIdx = this.clampedIndex() - 1;
        this.current.set(nextIdx);
        this.stepChange.emit(nextIdx);
    }

    next(): void {
        if (this.totalSteps() === 0) return;
        if (this.isLast()) {
            this.open.set(false);
            this.finished.emit();
            return;
        }
        const nextIdx = this.clampedIndex() + 1;
        this.current.set(nextIdx);
        this.stepChange.emit(nextIdx);
    }

    goTo(index: number): void {
        const total = this.totalSteps();
        if (total === 0) return;
        const clamped = Math.max(0, Math.min(index, total - 1));
        if (clamped === this.clampedIndex()) {
            this.current.set(clamped);
            return;
        }
        this.current.set(clamped);
        this.stepChange.emit(clamped);
    }

    close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.closed.emit();
    }

    protected onMaskClick(event: MouseEvent): void {
        if (!this.maskClosable()) return;
        const cardEl = this.cardRef()?.nativeElement;
        if (cardEl && event.target instanceof Node && cardEl.contains(event.target)) {
            return;
        }
        this.close();
    }

    private _restorePreviousFocus(): void {
        if (!this._isBrowser) return;
        const target = this._previousFocusEl;
        this._previousFocusEl = null;
        if (target && target.isConnected) {
            target.focus({ preventScroll: true });
        }
    }

    private _resolveTarget(target: PI_TOUR_TARGET | undefined): HTMLElement | null {
        if (!this._isBrowser || !target) return null;
        if (typeof target === 'string') {
            try {
                return this._document.querySelector<HTMLElement>(target);
            } catch {
                return null;
            }
        }
        const resolved = typeof target === 'function' ? target() : target;
        if (!resolved) return null;
        const el = 'nativeElement' in resolved ? resolved.nativeElement : resolved;
        return el instanceof HTMLElement && el.isConnected ? el : null;
    }
}
