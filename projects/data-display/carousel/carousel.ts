import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PiCarouselSlide } from './carousel-slide';
import {
    DEFAULT_CAROUSEL_EASING,
    DEFAULT_CAROUSEL_TRANSITION_DURATION,
    MIN_AUTOPLAY_MS,
    SWIPE_THRESHOLD_PX,
} from './carousel.constant';
import {
    IPiCarouselChangeEvent,
    IPiCarouselDotView,
    PI_CAROUSEL_DOT_POSITION,
    PI_CAROUSEL_EASING,
    PI_CAROUSEL_EFFECT,
} from './carousel.types';

@Component({
    selector: 'pi-carousel',
    imports: [IconComponent],
    templateUrl: './carousel.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-carousel-host',
    },
})
export class PiCarousel {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly activeIndex = model<number>(0);
    readonly effect = input<PI_CAROUSEL_EFFECT>('slide');
    readonly autoplay = input(false, { transform: booleanAttribute });
    readonly autoplaySpeed = input(4000, { transform: numberAttribute });
    readonly pauseOnHover = input(true, { transform: booleanAttribute });
    readonly arrows = input(true, { transform: booleanAttribute });
    readonly dots = input(true, { transform: booleanAttribute });
    readonly dotPosition = input<PI_CAROUSEL_DOT_POSITION>('bottom');
    readonly loop = input(true, { transform: booleanAttribute });
    readonly swipeable = input(true, { transform: booleanAttribute });
    readonly transitionDuration = input<number | string>(DEFAULT_CAROUSEL_TRANSITION_DURATION);
    readonly easing = input<PI_CAROUSEL_EASING>(DEFAULT_CAROUSEL_EASING);
    readonly ariaLabel = input<string>('Carousel');

    readonly slideChange = output<IPiCarouselChangeEvent>();

    protected readonly slides = contentChildren(PiCarouselSlide);
    private readonly _hovered = signal(false);
    private readonly _focused = signal(false);

    private _pointerStartX: number | null = null;

    protected readonly slideCount = computed(() => this.slides().length);

    protected readonly safeIndex = computed(() => {
        const count = this.slideCount();
        if (count === 0) return 0;
        const idx = Math.trunc(this.activeIndex());
        return Math.max(0, Math.min(count - 1, idx));
    });

    protected readonly containerClasses = computed(() => {
        const classes = [
            'pi-carousel',
            `pi-carousel--${this.effect()}`,
            `pi-carousel--dots-${this.dotPosition()}`,
        ];
        return classes.join(' ');
    });

    protected readonly trackTransform = computed(() => {
        if (this.effect() === 'fade') return null;
        return `translate3d(-${this.safeIndex() * 100}%, 0, 0)`;
    });

    protected readonly resolvedTransitionDuration = computed(() => {
        const val = this.transitionDuration();
        if (typeof val === 'number') {
            return Number.isFinite(val) && val >= 0
                ? `${val}ms`
                : `${DEFAULT_CAROUSEL_TRANSITION_DURATION}ms`;
        }
        const trimmed = val.trim();
        if (!trimmed) return `${DEFAULT_CAROUSEL_TRANSITION_DURATION}ms`;
        return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}ms` : trimmed;
    });

    protected readonly resolvedEasing = computed(
        () => this.easing().trim() || DEFAULT_CAROUSEL_EASING
    );

    protected readonly showControls = computed(() => this.slideCount() > 1);
    protected readonly canPrev = computed(
        () => this.showControls() && (this.loop() || this.safeIndex() > 0)
    );
    protected readonly canNext = computed(
        () => this.showControls() && (this.loop() || this.safeIndex() < this.slideCount() - 1)
    );

    protected readonly dotViews = computed<readonly IPiCarouselDotView[]>(() => {
        const count = this.slideCount();
        const active = this.safeIndex();
        return Array.from({ length: count }, (_, index) => ({
            index,
            active: index === active,
            classes:
                index === active
                    ? 'pi-carousel-dot pi-carousel-dot--active'
                    : 'pi-carousel-dot',
            ariaLabel: `Go to slide ${index + 1}`,
        }));
    });

    constructor() {
        // Keep projected slides synchronized with safeIndex
        effect(() => {
            const list = this.slides();
            const active = this.safeIndex();
            const total = list.length;
            list.forEach((slide, index) => {
                slide._syncState(index === active, index, total);
            });
        });

        // SSR-safe autoplay interval with hover/focus pause
        effect((onCleanup) => {
            if (!this._isBrowser || !this.autoplay() || this.slideCount() <= 1) return;
            if (this.pauseOnHover() && (this._hovered() || this._focused())) return;

            const delay = Math.max(MIN_AUTOPLAY_MS, this.autoplaySpeed());
            const timer = setInterval(() => {
                this.next();
            }, delay);

            onCleanup(() => clearInterval(timer));
        });
    }

    goTo(targetIndex: number): void {
        const count = this.slideCount();
        if (count === 0) return;

        let nextIdx = targetIndex;
        if (this.loop()) {
            nextIdx = ((targetIndex % count) + count) % count;
        } else {
            nextIdx = Math.max(0, Math.min(count - 1, targetIndex));
        }

        const prevIdx = this.safeIndex();
        if (nextIdx === prevIdx) return;

        this.activeIndex.set(nextIdx);
        this.slideChange.emit({ from: prevIdx, to: nextIdx });
    }

    next(): void {
        if (!this.canNext()) return;
        this.goTo(this.safeIndex() + 1);
    }

    prev(): void {
        if (!this.canPrev()) return;
        this.goTo(this.safeIndex() - 1);
    }

    protected onMouseEnter(): void {
        this._hovered.set(true);
    }

    protected onMouseLeave(): void {
        this._hovered.set(false);
    }

    protected onFocusIn(): void {
        this._focused.set(true);
    }

    protected onFocusOut(): void {
        this._focused.set(false);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.prev();
                return;
            case 'ArrowRight':
                event.preventDefault();
                this.next();
                return;
            case 'Home':
                event.preventDefault();
                this.goTo(0);
                return;
            case 'End':
                event.preventDefault();
                this.goTo(this.slideCount() - 1);
                return;
        }
    }

    protected onPointerDown(event: PointerEvent): void {
        if (!this.swipeable() || this.slideCount() <= 1 || event.button !== 0) return;
        this._pointerStartX = event.clientX;
    }

    protected onPointerUp(event: PointerEvent): void {
        if (this._pointerStartX === null) return;
        const deltaX = event.clientX - this._pointerStartX;
        this._pointerStartX = null;
        if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
        if (deltaX < 0) {
            this.next();
        } else {
            this.prev();
        }
    }

    protected onPointerCancel(): void {
        this._pointerStartX = null;
    }
}
