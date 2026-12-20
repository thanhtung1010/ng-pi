import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    computed,
    contentChild,
    effect,
    inject,
    input,
    numberAttribute,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { PiVirtualForDirective, PiVirtualItemDirective } from './virtual-for.directive';
import { IPiVirtualScrollContext, IPiVirtualScrollRange } from './virtual-scroll.types';
import { createVirtualScrollWindow } from './virtual-scroll.util';

interface IVirtualRowView<T> {
    readonly key: unknown;
    readonly index: number;
    readonly context: IPiVirtualScrollContext<T>;
}

@Component({
    selector: 'pi-virtual-scroll',
    imports: [NgTemplateOutlet],
    templateUrl: './virtual-scroll.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-virtual-scroll-host',
    },
})
export class PiVirtualScrollComponent<T = unknown> {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly items = input<readonly T[]>([]);
    readonly itemSize = input(40, { transform: numberAttribute });
    readonly overscan = input(4, { transform: numberAttribute });
    readonly viewportHeight = input<number | string>('320px');
    readonly trackBy = input<((index: number, item: T) => unknown) | null>(null);
    readonly role = input<string | null>(null);
    readonly ariaLabel = input<string | null>(null);

    readonly rangeChange = output<IPiVirtualScrollRange>();

    private readonly _viewportRef = viewChild<ElementRef<HTMLElement>>('viewportRef');
    private readonly _virtualForDir = contentChild<PiVirtualForDirective<T>>(PiVirtualForDirective);
    private readonly _virtualItemDir = contentChild<PiVirtualItemDirective<T>>(PiVirtualItemDirective);

    private readonly _measuredHeight = signal(0);

    protected readonly safeItemSize = computed(() => {
        const size = this.itemSize();
        return Number.isFinite(size) && size > 0 ? size : 1;
    });

    protected readonly resolvedItems = computed<readonly T[]>(() => {
        const fromDir = this._virtualForDir()?.piVirtualForOf();
        return fromDir !== undefined && fromDir !== null ? fromDir : this.items();
    });

    protected readonly itemTemplate = computed<TemplateRef<IPiVirtualScrollContext<T>> | null>(
        () => this._virtualForDir()?.templateRef ?? this._virtualItemDir()?.templateRef ?? null
    );

    protected readonly resolvedViewportStyle = computed(() => {
        const h = this.viewportHeight();
        return typeof h === 'number' ? `${h}px` : h;
    });

    private readonly _fallbackHeight = computed(() => {
        const h = this.viewportHeight();
        if (typeof h === 'number' && Number.isFinite(h) && h > 0) return h;
        const str = String(h).trim();
        if (/^\d+(?:\.\d+)?(?:px)?$/i.test(str)) {
            const parsed = Number.parseFloat(str);
            if (Number.isFinite(parsed) && parsed > 0) return parsed;
        }
        return 320;
    });

    private readonly _effectiveViewportHeight = computed(() => {
        const measured = this._measuredHeight();
        return measured > 0 ? measured : this._fallbackHeight();
    });

    private readonly _window = createVirtualScrollWindow<T>({
        items: this.resolvedItems,
        itemSize: this.safeItemSize,
        overscan: this.overscan,
        viewportHeight: this._effectiveViewportHeight,
    });

    readonly visibleRange = this._window.range;
    readonly totalHeight = this._window.totalHeight;
    readonly offsetTop = this._window.offsetTop;

    protected readonly contentTransform = computed(
        () => `translate3d(0, ${this.offsetTop()}px, 0)`
    );

    protected readonly renderedRows = computed<readonly IVirtualRowView<T>[]>(() => {
        const visible = this._window.visibleItems();
        const total = this._window.totalCount();
        const trackFn = this._virtualForDir()?.piVirtualForTrackBy() ?? this.trackBy();

        return visible.map(({ item, index }) => ({
            key: trackFn ? trackFn(index, item) : index,
            index,
            context: {
                $implicit: item,
                index,
                count: total,
                first: index === 0,
                last: index === total - 1,
                even: index % 2 === 0,
                odd: index % 2 === 1,
            },
        }));
    });

    constructor() {
        effect((onCleanup) => {
            if (!this._isBrowser) return;
            const el = this._viewportRef()?.nativeElement;
            if (!el) return;

            const measure = (entries?: ResizeObserverEntry[]): void => {
                const entryHeight = entries?.[0]?.contentRect?.height ?? 0;
                const h = el.clientHeight > 0 ? el.clientHeight : entryHeight;
                if (h > 0) {
                    this._measuredHeight.set(h);
                }
            };

            measure();

            let observer: ResizeObserver | null = null;
            if (typeof ResizeObserver !== 'undefined') {
                observer = new ResizeObserver((entries) => measure(entries));
                observer.observe(el);
            }

            onCleanup(() => {
                observer?.disconnect();
            });
        });

        effect(() => {
            this.rangeChange.emit(this.visibleRange());
        });
    }

    scrollToIndex(index: number, behavior: ScrollBehavior = 'auto'): void {
        if (!this._isBrowser) return;
        const el = this._viewportRef()?.nativeElement;
        if (!el) return;
        const count = this._window.totalCount();
        if (count === 0) {
            this._scrollElementTo(el, 0, behavior);
            this._window.scrollTop.set(0);
            return;
        }
        const clamped = Math.max(0, Math.min(index, count - 1));
        const top = clamped * this.safeItemSize();
        this._scrollElementTo(el, top, behavior);
        this._window.scrollTop.set(top);
    }

    scrollToOffset(offset: number, behavior: ScrollBehavior = 'auto'): void {
        if (!this._isBrowser) return;
        const el = this._viewportRef()?.nativeElement;
        if (!el) return;
        const clamped = Number.isFinite(offset) ? Math.max(0, offset) : 0;
        this._scrollElementTo(el, clamped, behavior);
        this._window.scrollTop.set(clamped);
    }

    ensureIndexVisible(index: number): void {
        if (!this._isBrowser) return;
        const el = this._viewportRef()?.nativeElement;
        if (!el) return;
        const count = this._window.totalCount();
        if (count === 0) return;
        const clampedIndex = Math.max(0, Math.min(index, count - 1));
        const size = this.safeItemSize();
        const itemTop = clampedIndex * size;
        const itemBottom = itemTop + size;
        const viewTop = el.scrollTop;
        const viewHeight = el.clientHeight > 0 ? el.clientHeight : this._effectiveViewportHeight();
        const viewBottom = viewTop + viewHeight;

        if (itemTop < viewTop) {
            el.scrollTop = itemTop;
            this._window.scrollTop.set(itemTop);
        } else if (itemBottom > viewBottom) {
            const nextTop = Math.max(0, itemBottom - viewHeight);
            el.scrollTop = nextTop;
            this._window.scrollTop.set(nextTop);
        }
    }

    protected onScroll(event: Event): void {
        const target = event.target as HTMLElement | null;
        if (!target) return;
        this._window.scrollTop.set(target.scrollTop);
    }

    private _scrollElementTo(el: HTMLElement, top: number, behavior: ScrollBehavior): void {
        if (behavior !== 'auto' && typeof el.scrollTo === 'function') {
            el.scrollTo({ top, behavior });
        } else {
            el.scrollTop = top;
        }
    }
}

export { PiVirtualScrollComponent as PiVirtualScroll };
