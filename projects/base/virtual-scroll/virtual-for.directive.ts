import { Directive, TemplateRef, inject, input } from '@angular/core';
import { IPiVirtualScrollContext } from './virtual-scroll.types';

/**
 * Structural directive for declaring the virtualized item template inside `<pi-virtual-scroll>`:
 *
 * ```html
 * <pi-virtual-scroll [itemSize]="40" [viewportHeight]="320">
 *   <div *piVirtualFor="let row of rows(); let i = index">{{ i }}: {{ row.name }}</div>
 * </pi-virtual-scroll>
 * ```
 */
@Directive({
    selector: '[piVirtualFor]',
})
export class PiVirtualForDirective<T = unknown> {
    readonly templateRef = inject<TemplateRef<IPiVirtualScrollContext<T>>>(TemplateRef);
    readonly piVirtualForOf = input<readonly T[] | null | undefined>(undefined);
    readonly piVirtualForTrackBy = input<((index: number, item: T) => unknown) | null>(null);

    static ngTemplateContextGuard<T>(
        _dir: PiVirtualForDirective<T>,
        _ctx: unknown
    ): _ctx is IPiVirtualScrollContext<T> {
        return true;
    }
}

/**
 * Explicit template directive for `<ng-template piVirtualItem let-item let-index="index">`
 * inside `<pi-virtual-scroll [items]="...">`.
 */
@Directive({
    selector: 'ng-template[piVirtualItem]',
})
export class PiVirtualItemDirective<T = unknown> {
    readonly templateRef = inject<TemplateRef<IPiVirtualScrollContext<T>>>(TemplateRef);
    readonly piVirtualItem = input<readonly T[] | '' | null | undefined>('');

    static ngTemplateContextGuard<T>(
        _dir: PiVirtualItemDirective<T>,
        _ctx: unknown
    ): _ctx is IPiVirtualScrollContext<T> {
        return true;
    }
}
