import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { IPiImagePreviewItem, IPiImageTransform } from './image.types';

const MIN_SCALE = 0.5;
const MAX_SCALE = 5;
const SCALE_STEP = 0.25;

const INITIAL_TRANSFORM: IPiImageTransform = {
    scale: 1,
    rotate: 0,
    flipX: false,
    flipY: false,
    translateX: 0,
    translateY: 0,
};

@Component({
    selector: 'pi-image-lightbox',
    imports: [IconComponent],
    templateUrl: './image-lightbox.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-image-lightbox-host',
    },
})
export class PiImageLightbox {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly open = model<boolean>(false);
    readonly items = input<readonly IPiImagePreviewItem[]>([]);
    readonly currentIndex = model<number>(0);
    readonly infinite = input(true, { transform: booleanAttribute });

    readonly indexChange = output<number>();
    readonly closed = output<void>();

    protected readonly backdropRef = viewChild<ElementRef<HTMLElement>>('backdropRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly transform = signal<IPiImageTransform>(INITIAL_TRANSFORM);
    protected readonly isDragging = signal(false);

    private _dragStartX = 0;
    private _dragStartY = 0;
    private _dragOriginX = 0;
    private _dragOriginY = 0;

    protected readonly safeIndex = computed(() => {
        const list = this.items();
        if (list.length === 0) return 0;
        return Math.max(0, Math.min(list.length - 1, this.currentIndex()));
    });

    protected readonly currentItem = computed<IPiImagePreviewItem | null>(
        () => this.items()[this.safeIndex()] ?? null
    );

    protected readonly hasGallery = computed(() => this.items().length > 1);
    protected readonly counterLabel = computed(() => `${this.safeIndex() + 1} / ${this.items().length}`);

    protected readonly canPrev = computed(() => {
        if (!this.hasGallery()) return false;
        return this.infinite() || this.safeIndex() > 0;
    });

    protected readonly canNext = computed(() => {
        if (!this.hasGallery()) return false;
        return this.infinite() || this.safeIndex() < this.items().length - 1;
    });

    protected readonly canZoomOut = computed(() => this.transform().scale > MIN_SCALE);
    protected readonly canZoomIn = computed(() => this.transform().scale < MAX_SCALE);
    protected readonly scalePercent = computed(() => `${Math.round(this.transform().scale * 100)}%`);

    protected readonly isTransformed = computed(() => {
        const t = this.transform();
        return (
            t.scale !== 1 ||
            t.rotate !== 0 ||
            t.flipX ||
            t.flipY ||
            t.translateX !== 0 ||
            t.translateY !== 0
        );
    });

    protected readonly imageTransformStyle = computed(() => {
        const t = this.transform();
        const sx = t.scale * (t.flipX ? -1 : 1);
        const sy = t.scale * (t.flipY ? -1 : 1);
        return `translate3d(${t.translateX}px, ${t.translateY}px, 0) scale(${sx}, ${sy}) rotate(${t.rotate}deg)`;
    });

    protected readonly imageClasses = computed(() => {
        const classes = ['pi-image-lightbox-img'];
        if (this.transform().scale > 1) {
            classes.push('pi-image-lightbox-img--pannable');
        }
        if (this.isDragging()) {
            classes.push('pi-image-lightbox-img--dragging');
        }
        return classes.join(' ');
    });

    constructor() {
        // Reset transforms whenever the modal opens or active slide changes
        effect(() => {
            this.open();
            this.safeIndex();
            this.transform.set(INITIAL_TRANSFORM);
            this.isDragging.set(false);
        });

        // Register with PiOverlayService for LIFO Escape, focus trap, scroll lock & top-layer
        effect((onCleanup) => {
            if (!this.open()) return;
            const panelEl = this.panelRef()?.nativeElement;
            const backdropEl = this.backdropRef()?.nativeElement ?? null;
            if (!panelEl) return;

            const overlayRef = this._overlay.registerOverlay({
                panelEl,
                backdropEl,
                closeOnOutsideClick: false,
                closeOnEscape: true,
                lockScroll: true,
                trapFocus: true,
                restoreFocus: true,
                onDismiss: () => this.close(),
            });

            const onKeyDown = (event: KeyboardEvent): void => {
                if (!this._overlay.isTopOverlay(overlayRef)) return;
                switch (event.key) {
                    case 'ArrowLeft':
                        if (this.canPrev()) {
                            event.preventDefault();
                            this.prev();
                        }
                        break;
                    case 'ArrowRight':
                        if (this.canNext()) {
                            event.preventDefault();
                            this.next();
                        }
                        break;
                    case '+':
                    case '=':
                        event.preventDefault();
                        this.zoomIn();
                        break;
                    case '-':
                    case '_':
                        event.preventDefault();
                        this.zoomOut();
                        break;
                    case '0':
                        event.preventDefault();
                        this.resetTransform();
                        break;
                    case 'r':
                    case 'R':
                        event.preventDefault();
                        this.rotateRight();
                        break;
                }
            };

            if (this._isBrowser) {
                this._document.addEventListener('keydown', onKeyDown);
            }

            onCleanup(() => {
                if (this._isBrowser) {
                    this._document.removeEventListener('keydown', onKeyDown);
                }
                overlayRef.dispose();
            });
        });
    }

    close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.closed.emit();
    }

    prev(): void {
        if (!this.canPrev()) return;
        const len = this.items().length;
        const nextIdx = this.safeIndex() === 0 ? len - 1 : this.safeIndex() - 1;
        this.currentIndex.set(nextIdx);
        this.indexChange.emit(nextIdx);
    }

    next(): void {
        if (!this.canNext()) return;
        const len = this.items().length;
        const nextIdx = this.safeIndex() === len - 1 ? 0 : this.safeIndex() + 1;
        this.currentIndex.set(nextIdx);
        this.indexChange.emit(nextIdx);
    }

    zoomIn(): void {
        this.transform.update((t) => ({
            ...t,
            scale: Math.min(MAX_SCALE, Math.round((t.scale + SCALE_STEP) * 100) / 100),
        }));
    }

    zoomOut(): void {
        this.transform.update((t) => {
            const nextScale = Math.max(MIN_SCALE, Math.round((t.scale - SCALE_STEP) * 100) / 100);
            return {
                ...t,
                scale: nextScale,
                translateX: nextScale <= 1 ? 0 : t.translateX,
                translateY: nextScale <= 1 ? 0 : t.translateY,
            };
        });
    }

    rotateLeft(): void {
        this.transform.update((t) => ({ ...t, rotate: t.rotate - 90 }));
    }

    rotateRight(): void {
        this.transform.update((t) => ({ ...t, rotate: t.rotate + 90 }));
    }

    flipHorizontal(): void {
        this.transform.update((t) => ({ ...t, flipX: !t.flipX }));
    }

    flipVertical(): void {
        this.transform.update((t) => ({ ...t, flipY: !t.flipY }));
    }

    resetTransform(): void {
        this.transform.set(INITIAL_TRANSFORM);
    }

    protected onStageClick(event: MouseEvent): void {
        if (event.target === event.currentTarget) {
            this.close();
        }
    }

    protected onWheel(event: WheelEvent): void {
        event.preventDefault();
        if (event.deltaY < 0) {
            this.zoomIn();
        } else if (event.deltaY > 0) {
            this.zoomOut();
        }
    }

    protected onImageDoubleClick(): void {
        const currentScale = this.transform().scale;
        if (currentScale > 1) {
            this.transform.update((t) => ({ ...t, scale: 1, translateX: 0, translateY: 0 }));
        } else {
            this.transform.update((t) => ({ ...t, scale: 2 }));
        }
    }

    protected onPointerDown(event: PointerEvent): void {
        if (this.transform().scale <= 1 || event.button !== 0) return;
        const target = event.currentTarget as HTMLElement;
        target.setPointerCapture?.(event.pointerId);
        this.isDragging.set(true);
        this._dragStartX = event.clientX;
        this._dragStartY = event.clientY;
        this._dragOriginX = this.transform().translateX;
        this._dragOriginY = this.transform().translateY;
    }

    protected onPointerMove(event: PointerEvent): void {
        if (!this.isDragging()) return;
        const dx = event.clientX - this._dragStartX;
        const dy = event.clientY - this._dragStartY;
        this.transform.update((t) => ({
            ...t,
            translateX: this._dragOriginX + dx,
            translateY: this._dragOriginY + dy,
        }));
    }

    protected onPointerUp(event: PointerEvent): void {
        if (!this.isDragging()) return;
        const target = event.currentTarget as HTMLElement;
        if (target.hasPointerCapture?.(event.pointerId)) {
            target.releasePointerCapture(event.pointerId);
        }
        this.isDragging.set(false);
    }
}
