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
import { CONTEXT_MENU_CLOSE_FALLBACK_MS } from './context-menu.constant';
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
    private _pendingCleanup: (() => void) | null = null;

    constructor() {
        this._destroyRef.onDestroy(() => this._closeImmediate());
    }

    openAt<T = unknown>(
        x: number,
        y: number,
        items: readonly IPiContextMenuItem<T>[],
        options?: IPiContextMenuOpenOptions<T>
    ): void {
        this._closeImmediate();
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

        if (wasOpen) {
            this._open.set(false);
            onOpenChange?.(false);
        }

        if (!ref) {
            return;
        }

        const panelEl = ref.instance.startClosing();
        ref.changeDetectorRef.detectChanges();

        if (!panelEl || !this._hasExitAnimation(panelEl)) {
            this._destroyRefInstance(ref);
            return;
        }

        let cleaned = false;
        let timerId: ReturnType<typeof setTimeout> | null = null;

        const finish = (): void => {
            if (cleaned) return;
            cleaned = true;
            if (timerId !== null) {
                clearTimeout(timerId);
                timerId = null;
            }
            panelEl.removeEventListener('animationend', onAnimationEnd);
            panelEl.removeEventListener('animationcancel', onAnimationEnd);
            if (this._pendingCleanup === finish) {
                this._pendingCleanup = null;
            }
            this._destroyRefInstance(ref);
        };

        const onAnimationEnd = (event: AnimationEvent): void => {
            if (event.target === panelEl) {
                finish();
            }
        };

        panelEl.addEventListener('animationend', onAnimationEnd);
        panelEl.addEventListener('animationcancel', onAnimationEnd);
        timerId = setTimeout(finish, CONTEXT_MENU_CLOSE_FALLBACK_MS);
        this._pendingCleanup = finish;
    }

    private _closeImmediate(): void {
        if (this._pendingCleanup) {
            const cleanup = this._pendingCleanup;
            this._pendingCleanup = null;
            cleanup();
        }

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
            this._destroyRefInstance(ref);
        }

        if (wasOpen) {
            this._open.set(false);
            onOpenChange?.(false);
        }
    }

    private _destroyRefInstance(ref: ComponentRef<PiContextMenu>): void {
        const hostEl = ref.location.nativeElement as HTMLElement;
        this._appRef.detachView(ref.hostView);
        ref.destroy();
        hostEl.remove();
    }

    private _hasExitAnimation(el: HTMLElement): boolean {
        const win = this._document.defaultView;
        if (!win) return false;
        const style = win.getComputedStyle(el);
        const name = style.animationName;
        if (!name || name === 'none') return false;
        const duration = Number.parseFloat(style.animationDuration || '0');
        return Number.isFinite(duration) && duration > 0;
    }
}
