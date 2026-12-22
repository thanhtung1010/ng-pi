import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ApplicationRef,
    ComponentRef,
    DestroyRef,
    EnvironmentInjector,
    Injectable,
    PLATFORM_ID,
    createComponent,
    inject,
    signal,
} from '@angular/core';
import { PiContextMenu } from './context-menu';
import {
    IPiContextMenuItem,
    IPiContextMenuOpenOptions,
    IPiContextMenuSelectEvent,
} from './context-menu.types';

@Injectable({ providedIn: 'root' })
export class PiContextMenuService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _appRef = inject(ApplicationRef);
    private readonly _envInjector = inject(EnvironmentInjector);
    private readonly _destroyRef = inject(DestroyRef);

    private readonly _open = signal(false);
    readonly isOpen = this._open.asReadonly();

    private _componentRef: ComponentRef<PiContextMenu> | null = null;
    private _activeOnOpenChange: ((open: boolean) => void) | null = null;
    private _subscriptions: Array<{ unsubscribe: () => void }> = [];

    constructor() {
        this._destroyRef.onDestroy(() => this.close());
    }

    openAt<T = unknown>(
        x: number,
        y: number,
        items: readonly IPiContextMenuItem<T>[],
        options?: IPiContextMenuOpenOptions<T>
    ): void {
        this.close();
        if (!isPlatformBrowser(this._platformId) || items.length === 0) {
            return;
        }

        const hostEl = this._document.createElement('div');
        this._document.body.appendChild(hostEl);

        const ref = createComponent(PiContextMenu, {
            environmentInjector: this._envInjector,
            hostElement: hostEl,
        });

        ref.setInput('items', items);
        ref.setInput('x', x);
        ref.setInput('y', y);
        ref.setInput('data', options?.data);
        ref.setInput('isSubmenu', false);

        const selectSub = ref.instance.itemSelect.subscribe((event: IPiContextMenuSelectEvent) => {
            options?.onSelect?.(event as IPiContextMenuSelectEvent<T>);
        });
        const closeSub = ref.instance.menuClose.subscribe(() => {
            this.close();
        });

        this._subscriptions = [selectSub, closeSub];
        this._componentRef = ref;
        this._activeOnOpenChange = options?.onOpenChange ?? null;

        this._appRef.attachView(ref.hostView);
        ref.changeDetectorRef.detectChanges();

        this._open.set(true);
        this._activeOnOpenChange?.(true);
    }

    close(): void {
        const ref = this._componentRef;
        const onOpenChange = this._activeOnOpenChange;
        const wasOpen = this._open();

        this._componentRef = null;
        this._activeOnOpenChange = null;

        for (const sub of this._subscriptions) {
            sub.unsubscribe();
        }
        this._subscriptions = [];

        if (ref) {
            const hostEl = ref.location.nativeElement as HTMLElement;
            this._appRef.detachView(ref.hostView);
            ref.destroy();
            hostEl.remove();
        }

        if (wasOpen) {
            this._open.set(false);
            onOpenChange?.(false);
        }
    }
}
