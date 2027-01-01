import { MenuBar, MenuItem } from '@angular/aria/menu';
import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    afterRenderEffect,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { PI_MENU_ITEM_TYPES, PI_MENU_MODES } from './menu.constant';
import { IPiMenuItem, PiMenuMode } from './menu.types';

interface IRenderedMenuChild extends IPiMenuItem {
    readonly isActive: boolean;
    readonly classes: string;
    readonly titleAttr: string | null;
}

interface IRenderedMenuItem extends IPiMenuItem {
    readonly isDivider: boolean;
    readonly isGroup: boolean;
    readonly hasChildren: boolean;
    readonly isExpanded: boolean;
    readonly isActive: boolean;
    readonly hasActiveChild: boolean;
    readonly submenuOpen: boolean;
    readonly submenuHidden: boolean;
    readonly titleAttr: string | null;
    readonly btnClasses: string;
    readonly chevron: string;
    readonly children: readonly IRenderedMenuChild[];
}

@Component({
    selector: 'pi-menu',
    imports: [IconComponent, RouterLink, MenuBar, MenuItem],
    templateUrl: './menu.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-menu-host',
    },
})
export class PiMenu {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _destroyRef = inject(DestroyRef);

    readonly items = input<readonly IPiMenuItem[]>([]);
    readonly mode = input<PiMenuMode>(PI_MENU_MODES.VERTICAL);
    readonly collapsed = input(false, { transform: booleanAttribute });
    readonly selectedKey = model<string>('');
    readonly expandedKeys = model<readonly string[]>([]);
    readonly ariaLabel = input<string>('Menu');

    readonly itemSelect = output<IPiMenuItem>();

    protected readonly navRef = viewChild<ElementRef<HTMLElement>>('navRef');

    protected readonly indicatorRect = signal<{
        left: number;
        top: number;
        width: number;
        height: number;
        isSubitem: boolean;
        ready: boolean;
    }>({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        isSubitem: false,
        ready: false,
    });
    private readonly _indicatorTransitionEnabled = signal(false);
    private _rafId: number | null = null;

    protected readonly isHorizontal = computed(() => this.mode() === PI_MENU_MODES.HORIZONTAL);
    protected readonly isInline = computed(() => this.mode() === PI_MENU_MODES.INLINE);
    private readonly _orientation = computed<'horizontal' | 'vertical'>(() =>
        this.isHorizontal() ? 'horizontal' : 'vertical'
    );

    protected readonly itemInnerClasses = computed(() =>
        this.isHorizontal() ? 'pi-menu-item-inner pi-menu-item-inner--horizontal' : 'pi-menu-item-inner'
    );

    protected readonly labelClasses = computed(() => {
        if (this.isHorizontal()) {
            return 'pi-menu-label pi-menu-label--horizontal';
        }
        return this.collapsed()
            ? 'pi-menu-label pi-menu-label--collapsed'
            : 'pi-menu-label';
    });

    protected readonly navClasses = computed(() => {
        const classes = ['pi-menu'];
        if (this.isHorizontal()) {
            classes.push('pi-menu--horizontal');
        } else {
            if (this.isInline()) {
                classes.push('pi-menu--inline');
            }
            if (this.collapsed()) {
                classes.push('pi-menu--collapsed');
            }
        }
        if (this.indicatorRect().ready) {
            classes.push('pi-menu--indicator-ready');
        }
        return classes.join(' ');
    });

    protected readonly indicatorClasses = computed(() => {
        const classes = ['pi-menu-indicator'];
        if (this._indicatorTransitionEnabled()) {
            classes.push('pi-menu-indicator--animated');
        }
        if (this.indicatorRect().isSubitem) {
            classes.push('pi-menu-indicator--subitem');
        }
        return classes.join(' ');
    });

    protected readonly indicatorTransform = computed(() => {
        const rect = this.indicatorRect();
        return `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    });

    protected readonly renderedItems = computed<readonly IRenderedMenuItem[]>(() => {
        const active = this.selectedKey();
        const expanded = this.expandedKeys();
        const isCollapsed = this.collapsed();

        return this.items().map((item) => {
            const isDivider = item.type === PI_MENU_ITEM_TYPES.DIVIDER;
            const isGroup = item.type === PI_MENU_ITEM_TYPES.GROUP;
            const hasChildren = !isDivider && !isGroup && Boolean(item.children?.length);
            const isExpanded = expanded.includes(item.key);
            const isActive = !isDivider && !isGroup && item.key === active;
            const hasActiveChild =
                hasChildren && Boolean(item.children?.some((child) => child.key === active));
            const submenuOpen = hasChildren && isExpanded && !isCollapsed;

            const btnClasses = ['pi-menu-item'];
            if (!item.icon) {
                btnClasses.push('pi-menu-item--no-icon');
            }
            if (hasChildren) {
                btnClasses.push('pi-menu-item--parent');
            }
            if (item.disabled) {
                btnClasses.push('pi-menu-item--disabled');
            } else if (isActive) {
                btnClasses.push('pi-menu-item--active');
            } else if (hasActiveChild) {
                btnClasses.push('pi-menu-item--has-active');
            }

            const children: IRenderedMenuChild[] = (item.children ?? []).map((child) => {
                const childActive = child.key === active;
                const baseClass = isGroup ? 'pi-menu-item' : 'pi-menu-subitem';
                const childClasses = [baseClass];
                if (isGroup && !child.icon) {
                    childClasses.push('pi-menu-item--no-icon');
                }
                if (child.disabled) {
                    childClasses.push(`${baseClass}--disabled`);
                } else if (childActive) {
                    childClasses.push(`${baseClass}--active`);
                }
                return {
                    ...child,
                    isActive: childActive,
                    classes: childClasses.join(' '),
                    titleAttr: isCollapsed ? child.label : null,
                };
            });

            return {
                ...item,
                isDivider,
                isGroup,
                hasChildren,
                isExpanded,
                isActive,
                hasActiveChild,
                submenuOpen,
                submenuHidden: !submenuOpen,
                titleAttr: isCollapsed ? item.label : null,
                btnClasses: btnClasses.join(' '),
                chevron: 'chevron-right',
                children,
            };
        });
    });

    private readonly _focusableItems = computed<readonly IPiMenuItem[]>(() => {
        const result: IPiMenuItem[] = [];
        const includeSubmenuChildren = !this.isHorizontal() && !this.collapsed();
        for (const item of this.renderedItems()) {
            if (item.isDivider) continue;
            if (item.isGroup) {
                for (const child of item.children) {
                    result.push(child);
                }
                continue;
            }
            result.push(item);
            if (includeSubmenuChildren && item.hasChildren && item.isExpanded) {
                for (const child of item.children) {
                    result.push(child);
                }
            }
        }
        return result;
    });

    protected readonly keyManager = createRovingKeyManager({
        items: this._focusableItems,
        orientation: this._orientation,
        wrap: true,
        typeahead: true,
        isDisabled: (item) => Boolean(item.disabled),
        getLabel: (item) => item.label,
    });

    constructor() {
        effect(() => {
            const active = this.selectedKey();
            if (!active) return;

            const parentsToExpand: string[] = [];
            for (const item of this.items()) {
                if (
                    item.type === PI_MENU_ITEM_TYPES.DIVIDER ||
                    item.type === PI_MENU_ITEM_TYPES.GROUP
                ) {
                    continue;
                }
                if (item.children?.some((child) => child.key === active)) {
                    parentsToExpand.push(item.key);
                }
            }

            if (parentsToExpand.length === 0) return;
            const current = untracked(() => this.expandedKeys());
            const missing = parentsToExpand.filter((key) => !current.includes(key));
            if (missing.length > 0) {
                this.expandedKeys.set([...current, ...missing]);
            }
        });

        afterRenderEffect(() => {
            this.selectedKey();
            this.expandedKeys();
            this.collapsed();
            this.mode();
            this.items();
            this._updateIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser) return;
            const navEl = this.navRef()?.nativeElement;
            if (!navEl) return;

            const onTransitionEnd = (): void => this._updateIndicator();
            navEl.addEventListener('transitionend', onTransitionEnd);

            let observer: ResizeObserver | null = null;
            if (typeof ResizeObserver !== 'undefined') {
                observer = new ResizeObserver(() => this._updateIndicator());
                observer.observe(navEl);
            }

            onCleanup(() => {
                navEl.removeEventListener('transitionend', onTransitionEnd);
                observer?.disconnect();
            });
        });

        this._destroyRef.onDestroy(() => {
            this.keyManager.destroy();
            if (this._rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
                cancelAnimationFrame(this._rafId);
                this._rafId = null;
            }
        });
    }

    protected onMenuKeyDown(event: KeyboardEvent): void {
        if (event.defaultPrevented) return;
        const result = this.keyManager.onKeyDown(event);
        if (result.handled && result.index >= 0) {
            const target = this._focusableItems()[result.index];
            if (target) {
                this._focusItemByKey(target.key);
            }
        }
    }

    protected onItemClick(
        item: IPiMenuItem & { hasChildren?: boolean },
        event?: MouseEvent
    ): void {
        if (item.disabled) {
            event?.preventDefault();
            event?.stopPropagation();
            return;
        }
        if (item.hasChildren && !this.isHorizontal()) {
            if (this.collapsed()) {
                this.itemSelect.emit(item);
                return;
            }
            const cur = this.expandedKeys();
            this.expandedKeys.set(
                cur.includes(item.key) ? cur.filter((k) => k !== item.key) : [...cur, item.key]
            );
            return;
        }
        this.selectedKey.set(item.key);
        this.itemSelect.emit(item);
    }

    protected onChildClick(child: IPiMenuItem, event?: MouseEvent): void {
        if (child.disabled) {
            event?.preventDefault();
            event?.stopPropagation();
            return;
        }
        this.selectedKey.set(child.key);
        this.itemSelect.emit(child);
    }

    protected onHorizontalItemClick(item: IPiMenuItem, event: MouseEvent): void {
        if (item.disabled) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        this.selectedKey.set(item.key);
        this.itemSelect.emit(item);
    }

    protected onAriaMenuBarSelect(key: string | undefined): void {
        if (!key) return;
        const item = this.items().find((i) => i.key === key);
        if (!item || item.disabled) return;
        if (this.selectedKey() !== item.key) {
            this.selectedKey.set(item.key);
            this.itemSelect.emit(item);
        }
    }

    private _updateIndicator(): void {
        if (!this._isBrowser) return;
        const nav = this.navRef()?.nativeElement;
        if (!nav) {
            this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            return;
        }

        const activeEl = this._findActiveElement(nav);
        if (!activeEl) {
            this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            return;
        }

        const navRect = nav.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();
        if (activeRect.width <= 0 || activeRect.height <= 0) {
            this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            return;
        }

        const wasReady = untracked(() => this.indicatorRect().ready);
        this.indicatorRect.set({
            left: activeRect.left - navRect.left + nav.scrollLeft - nav.clientLeft,
            top: activeRect.top - navRect.top + nav.scrollTop - nav.clientTop,
            width: activeRect.width,
            height: activeRect.height,
            isSubitem: activeEl.classList.contains('pi-menu-subitem'),
            ready: true,
        });

        if (!wasReady && typeof requestAnimationFrame !== 'undefined') {
            if (this._rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
                cancelAnimationFrame(this._rafId);
            }
            this._rafId = requestAnimationFrame(() => {
                this._rafId = null;
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }

    private _findActiveElement(nav: HTMLElement): HTMLElement | null {
        const directActive = nav.querySelector<HTMLElement>(
            '.pi-menu-item--active, .pi-menu-subitem--active'
        );
        if (directActive) {
            const hiddenSubmenu = directActive.closest('.pi-menu-submenu-wrap:not(.pi-menu-submenu-wrap--open)');
            if (!hiddenSubmenu) {
                return directActive;
            }
        }
        if (this.collapsed()) {
            return nav.querySelector<HTMLElement>('.pi-menu-item--has-active');
        }
        return null;
    }

    private _focusItemByKey(key: string): void {
        const nav = this.navRef()?.nativeElement;
        if (!nav) return;
        const elements = nav.querySelectorAll<HTMLElement>('[data-pi-menu-key]');
        for (const el of Array.from(elements)) {
            if (el.dataset['piMenuKey'] === key) {
                el.focus();
                return;
            }
        }
    }
}
