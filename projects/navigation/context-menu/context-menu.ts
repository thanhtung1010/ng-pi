import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    output,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { CONTEXT_MENU_SUBMENU_OFFSET } from './context-menu.constant';
import { IPiContextMenuItem, IPiContextMenuSelectEvent } from './context-menu.types';

interface IRenderedMenuItem {
    readonly item: IPiContextMenuItem;
    readonly index: number;
    readonly hasChildren: boolean;
    readonly isActive: boolean;
    readonly isSubmenuOpen: boolean;
    readonly classes: string;
}

interface IActiveSubmenuState {
    readonly key: string;
    readonly index: number;
    readonly children: readonly IPiContextMenuItem[];
    readonly anchorEl: HTMLElement | null;
}

@Component({
    selector: 'pi-context-menu',
    imports: [IconComponent],
    templateUrl: './context-menu.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-context-menu-host',
    },
})
export class PiContextMenu {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly items = input.required<readonly IPiContextMenuItem[]>();
    readonly x = input<number>(0);
    readonly y = input<number>(0);
    readonly data = input<unknown>(undefined);
    readonly anchorEl = input<HTMLElement | null>(null);
    readonly isSubmenu = input(false, { transform: booleanAttribute });

    readonly itemSelect = output<IPiContextMenuSelectEvent>();
    readonly menuClose = output<void>();
    readonly submenuClose = output<void>();

    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>('itemBtn');
    protected readonly submenuRef = viewChild<PiContextMenu>('submenuRef');

    protected readonly activeIndex = signal<number>(-1);
    protected readonly activeSubmenu = signal<IActiveSubmenuState | null>(null);
    readonly closing = signal(false);
    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });

    protected readonly panelClasses = computed(() => {
        const classes = ['pi-context-menu'];
        if (this.isSubmenu()) {
            classes.push('pi-context-menu--submenu');
        }
        if (this.closing()) {
            classes.push('pi-motion-overlay-leave');
        }
        return classes.join(' ');
    });

    protected readonly renderedItems = computed<readonly IRenderedMenuItem[]>(() => {
        const list = this.items();
        const activeIdx = this.activeIndex();
        const submenuKey = this.activeSubmenu()?.key ?? null;

        return list.map((item, index) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isSubmenuOpen = submenuKey !== null && submenuKey === item.key;
            const classes = ['pi-context-menu-item'];
            if (item.disabled) {
                classes.push('pi-context-menu-item--disabled');
            }
            if (item.danger && !item.disabled) {
                classes.push('pi-context-menu-item--danger');
            }
            if (activeIdx === index && !item.disabled) {
                classes.push('pi-context-menu-item--active');
            }
            if (isSubmenuOpen) {
                classes.push('pi-context-menu-item--submenu-open');
            }
            return {
                item,
                index,
                hasChildren,
                isActive: activeIdx === index,
                isSubmenuOpen,
                classes: classes.join(' '),
            };
        });
    });

    private _focusSubmenuOnOpen = false;
    private _unregisterOverlay: (() => void) | null = null;

    constructor() {
        afterNextRender(() => {
            this.updatePosition();
            this.focusInitialItem();
        });

        effect((onCleanup) => {
            const panel = this.panelRef()?.nativeElement;
            const _x = this.x();
            const _y = this.y();
            const _anchor = this.anchorEl();
            const _count = this.items().length;
            void _x;
            void _y;
            void _anchor;
            void _count;

            if (!panel || !this._isBrowser) return;

            this.updatePosition();

            this._unregisterOverlay?.();
            const ref = this._overlay.registerOverlay({
                panelEl: panel,
                triggerEl: this.anchorEl(),
                closeOnOutsideClick: true,
                closeOnEscape: true,
                restoreFocus: false,
                trackScroll: false,
                topLayer: true,
                onDismiss: () => (this.isSubmenu() ? this.submenuClose.emit() : this.menuClose.emit()),
            });
            this._unregisterOverlay = () => ref.dispose();

            if (!this.isSubmenu()) {
                const onScroll = (event: Event): void => {
                    const target = event.target;
                    if (target instanceof Element && target.closest('.pi-context-menu')) {
                        return;
                    }
                    this.menuClose.emit();
                };

                const win = this._document.defaultView;
                this._document.addEventListener('scroll', onScroll, {
                    capture: true,
                    passive: true,
                });
                win?.addEventListener('resize', this._onResize, { passive: true });

                onCleanup(() => {
                    ref.dispose();
                    this._unregisterOverlay = null;
                    this._document.removeEventListener('scroll', onScroll, { capture: true });
                    win?.removeEventListener('resize', this._onResize);
                });
                return;
            }

            onCleanup(() => {
                ref.dispose();
                this._unregisterOverlay = null;
            });
        });

        effect(() => {
            const sub = this.submenuRef();
            if (sub && this._focusSubmenuOnOpen) {
                this._focusSubmenuOnOpen = false;
                queueMicrotask(() => sub.focusFirstEnabled());
            }
        });

        this._destroyRef.onDestroy(() => {
            this._unregisterOverlay?.();
            this._unregisterOverlay = null;
        });
    }

    startClosing(): HTMLElement | null {
        this.closing.set(true);
        this.activeSubmenu.set(null);
        this._unregisterOverlay?.();
        this._unregisterOverlay = null;
        return this.panelRef()?.nativeElement ?? null;
    }

    focusFirstEnabled(): void {
        const idx = this._findFirstEnabledIndex();
        if (idx >= 0) {
            this._setActiveAndFocus(idx);
        } else {
            this.panelRef()?.nativeElement.focus({ preventScroll: true });
        }
    }

    focusInitialItem(): void {
        if (this.isSubmenu()) {
            this.focusFirstEnabled();
            return;
        }
        const panel = this.panelRef()?.nativeElement;
        if (panel && this._isBrowser) {
            panel.focus({ preventScroll: true });
        }
    }

    updatePosition(): void {
        const panel = this.panelRef()?.nativeElement;
        if (!panel || !this._isBrowser) return;

        const anchor = this.anchorEl();
        const pos = anchor
            ? this._overlay.computePosition(anchor, panel, 'right-start', CONTEXT_MENU_SUBMENU_OFFSET)
            : this._overlay.computePositionAtPoint(this.x(), this.y(), panel, 'bottom-start', 0);

        this.coords.set({
            top: pos.top,
            left: pos.left,
            transformOrigin: pos.transformOrigin,
        });
    }

    protected onItemMouseEnter(index: number, item: IPiContextMenuItem): void {
        if (item.disabled || item.divider) return;
        this.activeIndex.set(index);

        if (item.children && item.children.length > 0) {
            this._openSubmenu(index, item, false);
        } else {
            this.activeSubmenu.set(null);
        }
    }

    protected onItemClick(event: MouseEvent, index: number, item: IPiContextMenuItem): void {
        event.stopPropagation();
        if (item.disabled || item.divider) return;
        this.activeIndex.set(index);

        if (item.children && item.children.length > 0) {
            this._openSubmenu(index, item, true);
            return;
        }

        this.itemSelect.emit({ item, data: this.data() });
        if (!this.isSubmenu()) {
            this.menuClose.emit();
        }
    }

    protected onPanelKeyDown(event: KeyboardEvent): void {
        const enabledIndices = this._getEnabledIndices();

        switch (event.key) {
            case 'ArrowDown': {
                event.preventDefault();
                event.stopPropagation();
                if (enabledIndices.length === 0) return;
                const pos = enabledIndices.indexOf(this.activeIndex());
                const nextPos = pos === -1 ? 0 : (pos + 1) % enabledIndices.length;
                this._setActiveAndFocus(enabledIndices[nextPos]);
                return;
            }

            case 'ArrowUp': {
                event.preventDefault();
                event.stopPropagation();
                if (enabledIndices.length === 0) return;
                const pos = enabledIndices.indexOf(this.activeIndex());
                const nextPos =
                    pos === -1
                        ? enabledIndices.length - 1
                        : (pos - 1 + enabledIndices.length) % enabledIndices.length;
                this._setActiveAndFocus(enabledIndices[nextPos]);
                return;
            }

            case 'Home': {
                event.preventDefault();
                event.stopPropagation();
                if (enabledIndices.length > 0) {
                    this._setActiveAndFocus(enabledIndices[0]);
                }
                return;
            }

            case 'End': {
                event.preventDefault();
                event.stopPropagation();
                if (enabledIndices.length > 0) {
                    this._setActiveAndFocus(enabledIndices[enabledIndices.length - 1]);
                }
                return;
            }

            case 'ArrowRight': {
                const currentIdx = this.activeIndex();
                if (currentIdx < 0) return;
                const item = this.items()[currentIdx];
                if (item && !item.disabled && !item.divider && item.children?.length) {
                    event.preventDefault();
                    event.stopPropagation();
                    this._openSubmenu(currentIdx, item, true);
                }
                return;
            }

            case 'ArrowLeft': {
                if (this.isSubmenu()) {
                    event.preventDefault();
                    event.stopPropagation();
                    this.submenuClose.emit();
                }
                return;
            }

            case 'Enter':
            case ' ': {
                const currentIdx = this.activeIndex();
                if (currentIdx < 0) return;
                const item = this.items()[currentIdx];
                if (!item || item.disabled || item.divider) return;
                event.preventDefault();
                event.stopPropagation();
                if (item.children?.length) {
                    this._openSubmenu(currentIdx, item, true);
                } else {
                    this.itemSelect.emit({ item, data: this.data() });
                    if (!this.isSubmenu()) {
                        this.menuClose.emit();
                    }
                }
                return;
            }

            case 'Escape': {
                if (this.isSubmenu()) {
                    event.preventDefault();
                    event.stopPropagation();
                    this.submenuClose.emit();
                } else {
                    event.preventDefault();
                    event.stopPropagation();
                    this.menuClose.emit();
                }
                return;
            }
        }
    }

    protected onSubmenuItemSelect(event: IPiContextMenuSelectEvent): void {
        this.itemSelect.emit(event);
        this.menuClose.emit();
    }

    protected onSubmenuClose(): void {
        const prevIdx = this.activeSubmenu()?.index ?? this.activeIndex();
        this.activeSubmenu.set(null);
        if (prevIdx >= 0) {
            this._setActiveAndFocus(prevIdx);
        }
    }

    private readonly _onResize = (): void => {
        this.menuClose.emit();
    };

    private _openSubmenu(index: number, item: IPiContextMenuItem, focusChild: boolean): void {
        if (!item.children || item.children.length === 0) return;
        const btn = this._findButtonByKey(item.key);
        this._focusSubmenuOnOpen = focusChild;
        this.activeSubmenu.set({
            key: item.key,
            index,
            children: item.children,
            anchorEl: btn,
        });
        if (focusChild) {
            const existing = this.submenuRef();
            if (existing) {
                this._focusSubmenuOnOpen = false;
                existing.focusFirstEnabled();
            }
        }
    }

    private _getEnabledIndices(): number[] {
        const result: number[] = [];
        const list = this.items();
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            if (!item.divider && !item.disabled) {
                result.push(i);
            }
        }
        return result;
    }

    private _findFirstEnabledIndex(): number {
        const list = this.items();
        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            if (!item.divider && !item.disabled) {
                return i;
            }
        }
        return -1;
    }

    private _findButtonByKey(key: string): HTMLElement | null {
        const buttons = this.itemButtons();
        for (const ref of buttons) {
            if (ref.nativeElement.dataset['key'] === key) {
                return ref.nativeElement;
            }
        }
        return null;
    }

    private _setActiveAndFocus(itemIndex: number): void {
        this.activeIndex.set(itemIndex);
        const item = this.items()[itemIndex];
        if (!item) return;
        const btn = this._findButtonByKey(item.key);
        btn?.focus({ preventScroll: true });
    }
}
