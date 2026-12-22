import { isPlatformBrowser } from '@angular/common';
import {
    DestroyRef,
    Directive,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    inject,
    input,
    output,
} from '@angular/core';
import { PiContextMenuService } from './context-menu.service';
import { IPiContextMenuItem, IPiContextMenuSelectEvent } from './context-menu.types';

@Directive({
    selector: '[piContextMenu]',
    host: {
        '(contextmenu)': 'onContextMenu($event)',
        '(keydown)': 'onKeyDown($event)',
    },
})
export class PiContextMenuDirective {
    private readonly _service = inject(PiContextMenuService);
    private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly piContextMenu = input.required<readonly IPiContextMenuItem[]>();
    readonly piContextMenuDisabled = input(false, { transform: booleanAttribute });
    readonly piContextMenuData = input<unknown>(undefined);

    readonly itemSelect = output<IPiContextMenuSelectEvent>();
    readonly openChange = output<boolean>();

    private _isOpen = false;

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._isOpen) {
                this._service.close();
            }
        });
    }

    protected onContextMenu(event: MouseEvent): void {
        if (this.piContextMenuDisabled() || this.piContextMenu().length === 0) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        this._openAt(event.clientX, event.clientY);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (this.piContextMenuDisabled() || this.piContextMenu().length === 0) {
            return;
        }
        const isShiftF10 = event.shiftKey && event.key === 'F10';
        const isContextMenuKey = event.key === 'ContextMenu';
        if (!isShiftF10 && !isContextMenuKey) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();

        if (!this._isBrowser) return;
        const rect = this._elementRef.nativeElement.getBoundingClientRect();
        const x = Math.round(rect.left + Math.min(24, rect.width / 2));
        const y = Math.round(rect.bottom);
        this._openAt(x, y);
    }

    private _openAt(x: number, y: number): void {
        this._service.openAt(x, y, this.piContextMenu(), {
            data: this.piContextMenuData(),
            onSelect: (evt) => this.itemSelect.emit(evt),
            onOpenChange: (open) => {
                this._isOpen = open;
                this.openChange.emit(open);
            },
        });
    }
}
