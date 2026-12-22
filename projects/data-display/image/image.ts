import { isPlatformBrowser } from '@angular/common';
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
    output,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PiImageLightbox } from './image-lightbox';
import {
    IPiImagePreviewItem,
    PI_IMAGE_FIT,
    PI_IMAGE_LOADING,
    PI_IMAGE_PREVIEW_GROUP,
    PI_IMAGE_RADIUS,
    PI_IMAGE_STATUS,
} from './image.types';

let nextImageId = 0;

function formatDimension(value: string | number | null): string | null {
    if (value === null || value === '') return null;
    return typeof value === 'number' ? `${value}px` : value;
}

function sanitizeImageUrl(raw: string): string {
    const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned) return '';
    const lower = cleaned.toLowerCase();
    if (
        lower.startsWith('javascript:') ||
        lower.startsWith('vbscript:') ||
        lower.startsWith('data:text/html')
    ) {
        return '';
    }
    return cleaned;
}

@Component({
    selector: 'pi-image',
    imports: [IconComponent, PiImageLightbox],
    templateUrl: './image.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-image-host',
    },
})
export class PiImage {
    private readonly _group = inject(PI_IMAGE_PREVIEW_GROUP, { optional: true });
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _id = `pi-image-${++nextImageId}`;

    readonly src = input<string>('');
    readonly alt = input<string>('');
    readonly previewSrc = input<string>('');
    readonly fallback = input<string>('');
    readonly width = input<string | number | null>(null);
    readonly height = input<string | number | null>(null);
    readonly fit = input<PI_IMAGE_FIT>('cover');
    readonly radius = input<PI_IMAGE_RADIUS>('md');
    readonly loading = input<PI_IMAGE_LOADING>('lazy');
    readonly preview = input(true, { transform: booleanAttribute });
    readonly placeholder = input(true, { transform: booleanAttribute });
    readonly previewText = input<string>('Preview');

    readonly loaded = output<Event>();
    readonly errored = output<Event>();
    readonly previewOpenChange = output<boolean>();

    protected readonly imgRef = viewChild<ElementRef<HTMLImageElement>>('imgRef');

    private readonly _usedFallback = signal(false);
    protected readonly status = signal<PI_IMAGE_STATUS>('loading');
    protected readonly standaloneOpen = signal(false);

    protected readonly activeSrc = computed(() => {
        if (this._usedFallback()) {
            return sanitizeImageUrl(this.fallback());
        }
        return sanitizeImageUrl(this.src());
    });

    protected readonly resolvedPreviewSrc = computed(
        () => sanitizeImageUrl(this.previewSrc()) || this.activeSrc()
    );

    protected readonly resolvedWidth = computed(() => formatDimension(this.width()));
    protected readonly resolvedHeight = computed(() => formatDimension(this.height()));

    protected readonly canPreview = computed(
        () => this.preview() && this.status() === 'loaded' && Boolean(this.resolvedPreviewSrc())
    );

    protected readonly previewAriaLabel = computed(() => {
        if (!this.canPreview()) return null;
        const altText = this.alt();
        return altText ? `${this.previewText()}: ${altText}` : this.previewText();
    });

    protected readonly showPlaceholder = computed(
        () => this.placeholder() && this.status() === 'loading' && Boolean(this.activeSrc())
    );

    protected readonly showFallbackError = computed(
        () => this.status() === 'error' || !this.activeSrc()
    );

    protected readonly isStandalone = computed(() => !this._group);

    protected readonly standaloneItems = computed<readonly IPiImagePreviewItem[]>(() => {
        const src = this.resolvedPreviewSrc();
        if (!src) return [];
        return [{ id: this._id, src, alt: this.alt() }];
    });

    protected readonly containerClasses = computed(() => {
        const classes = ['pi-image', `pi-image--radius-${this.radius()}`];
        if (this.canPreview()) {
            classes.push('pi-image--previewable');
        }
        if (this.status() === 'loaded') {
            classes.push('pi-image--loaded');
        }
        return classes.join(' ');
    });

    protected readonly imgClasses = computed(() => `pi-image-img pi-image-img--fit-${this.fit()}`);

    constructor() {
        // Reset state when src changes
        effect(() => {
            const currentSrc = this.src();
            this._usedFallback.set(false);
            if (!currentSrc) {
                this.status.set('error');
            } else {
                this.status.set('loading');
            }
        });

        // Handle already-complete cached/data-URI images on the client
        effect(() => {
            if (!this._isBrowser) return;
            const img = this.imgRef()?.nativeElement;
            const active = this.activeSrc();
            if (!img || !active) return;
            if (img.complete && img.naturalWidth > 0) {
                this.status.set('loaded');
            }
        });

        // Register & sync with optional parent PiImagePreviewGroup
        if (this._group) {
            this._group.register({
                id: this._id,
                src: this.resolvedPreviewSrc(),
                alt: this.alt(),
            });

            effect(() => {
                this._group?.update({
                    id: this._id,
                    src: this.resolvedPreviewSrc(),
                    alt: this.alt(),
                });
            });

            this._destroyRef.onDestroy(() => {
                this._group?.unregister(this._id);
            });
        }
    }

    openPreview(): void {
        if (!this.canPreview()) return;
        if (this._group) {
            this._group.openById(this._id);
            return;
        }
        this.standaloneOpen.set(true);
        this.previewOpenChange.emit(true);
    }

    protected onImgLoad(event: Event): void {
        this.status.set('loaded');
        this.loaded.emit(event);
    }

    protected onImgError(event: Event): void {
        const fb = this.fallback();
        if (!this._usedFallback() && fb && fb !== this.src()) {
            this._usedFallback.set(true);
            this.status.set('loading');
            return;
        }
        this.status.set('error');
        this.errored.emit(event);
    }

    protected onContainerKeyDown(event: KeyboardEvent): void {
        if (!this.canPreview()) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.openPreview();
        }
    }

    protected onStandaloneOpenChange(isOpen: boolean): void {
        this.standaloneOpen.set(isOpen);
        this.previewOpenChange.emit(isOpen);
    }
}
