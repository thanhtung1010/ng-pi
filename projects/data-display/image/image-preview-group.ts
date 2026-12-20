import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { PiImageLightbox } from './image-lightbox';
import {
    IPiImagePreviewGroupContext,
    IPiImagePreviewItem,
    PI_IMAGE_PREVIEW_GROUP,
} from './image.types';

@Component({
    selector: 'pi-image-preview-group',
    imports: [PiImageLightbox],
    templateUrl: './image-preview-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_IMAGE_PREVIEW_GROUP,
            useExisting: forwardRef(() => PiImagePreviewGroup),
        },
    ],
    host: {
        class: 'pi-image-preview-group-host',
    },
})
export class PiImagePreviewGroup implements IPiImagePreviewGroupContext {
    readonly open = model<boolean>(false);
    readonly currentIndex = model<number>(0);
    readonly items = input<readonly IPiImagePreviewItem[]>([]);
    readonly infinite = input(true, { transform: booleanAttribute });

    readonly indexChange = output<number>();

    private readonly _registeredItems = signal<readonly IPiImagePreviewItem[]>([]);

    protected readonly resolvedItems = computed<readonly IPiImagePreviewItem[]>(() => {
        const explicit = this.items();
        return explicit.length > 0 ? explicit : this._registeredItems();
    });

    register(item: IPiImagePreviewItem): void {
        this._registeredItems.update((list) =>
            list.some((existing) => existing.id === item.id) ? list : [...list, item]
        );
    }

    update(item: IPiImagePreviewItem): void {
        this._registeredItems.update((list) =>
            list.map((existing) => (existing.id === item.id ? item : existing))
        );
    }

    unregister(id: string): void {
        this._registeredItems.update((list) => list.filter((existing) => existing.id !== id));
    }

    openById(id: string): void {
        const idx = this.resolvedItems().findIndex((item) => item.id === id);
        this.openAt(idx >= 0 ? idx : 0);
    }

    openAt(index: number): void {
        const len = this.resolvedItems().length;
        if (len === 0) return;
        const clamped = Math.max(0, Math.min(len - 1, index));
        this.currentIndex.set(clamped);
        this.indexChange.emit(clamped);
        this.open.set(true);
    }

    close(): void {
        this.open.set(false);
    }

    protected onIndexChange(nextIndex: number): void {
        this.indexChange.emit(nextIndex);
    }
}
