import { MenuBar, MenuItem } from '@angular/aria/menu';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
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
    private readonly _destroyRef = inject(DestroyRef);

    readonly items = input<readonly IPiMenuItem[]>([]);
    readonly mode = input<PiMenuMode>(PI_MENU_MODES.VERTICAL);
    readonly collapsed = input(false, { transform: booleanAttribute });
    readonly selectedKey = model<string>('');
    readonly expandedKeys = model<readonly string[]>([]);
    readonly ariaLabel = input<string>('Menu');

    readonly itemSelect = output<IPiMenuItem>();

    protected readonly navRef = viewChild<ElementRef<HTMLElement>>('navRef');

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
        if (this.isHorizontal()) {
            return 'pi-menu pi-menu--horizontal';
        }
        const classes = ['pi-menu'];
        if (this.isInline()) {
            classes.push('pi-menu--inline');
        }
        if (this.collapsed()) {
            classes.push('pi-menu--collapsed');
        }
        return classes.join(' ');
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

        this._destroyRef.onDestroy(() => this.keyManager.destroy());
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
