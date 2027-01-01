import { Menu, MenuContent, MenuItem, MenuTrigger } from '@angular/aria/menu';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    untracked,
    viewChild,
    viewChildren,
} from '@angular/core';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@ng-pi/base/overlay';
import { IconComponent } from '@ng-pi/base/icon';
import { IPiDropdownItem } from './dropdown.types';

@Component({
    selector: 'pi-dropdown',
    imports: [IconComponent, MenuTrigger, Menu, MenuContent, MenuItem],
    template: `
        <span #triggerRef ngMenuTrigger [menu]="ariaMenu" class="pi-dropdown-trigger">
            <ng-content />
        </span>

        <div
            #panelRef
            #ariaMenu="ngMenu"
            ngMenu
            [class]="panelClasses()"
            [hidden]="!ariaMenu.visible()"
            [style.top.px]="coords().top"
            [style.left.px]="coords().left"
            [style.transform-origin]="coords().transformOrigin"
            (keydown)="onPanelKeyDown($event)"
            (itemSelected)="onAriaItemSelected($event)"
        >
            <ng-template ngMenuContent>
                @for (item of renderedItems(); track item.key) {
                    @if (item.dividerBefore) {
                        <div class="pi-dropdown-divider" role="separator"></div>
                    }
                    <button
                        #dropdownItemBtn
                        type="button"
                        ngMenuItem
                        [value]="item.key"
                        [disabled]="item.disabled ?? false"
                        [class]="item.classes"
                    >
                        <span class="pi-dropdown-item-main">
                            @if (item.icon) {
                                <pi-icon [name]="item.icon" [size]="14" class="pi-dropdown-item-icon" />
                            }
                            <span class="pi-dropdown-item-label">{{ item.label }}</span>
                        </span>
                        @if (item.shortcut) {
                            <span class="pi-dropdown-item-shortcut">{{ item.shortcut }}</span>
                        }
                    </button>
                }
            </ng-template>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-dropdown',
    },
})
export class PiDropdown {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _destroyRef = inject(DestroyRef);

    readonly items = input<readonly IPiDropdownItem[]>([]);
    readonly placement = input<PI_OVERLAY_PLACEMENT>('bottom-start');
    readonly open = model<boolean>(false);

    readonly itemSelect = output<IPiDropdownItem>();

    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
        axis: 'x' | 'y' | null;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
        axis: null,
    });
    private readonly _axis = computed<'x' | 'y'>(() => {
        const resolved = this.coords().axis;
        if (resolved) return resolved;
        const p = this.placement();
        return p === 'left' || p === 'right' ? 'x' : 'y';
    });
    protected readonly enterClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-enter' : 'pi-unroll-down-enter'
    );
    protected readonly leaveClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-leave' : 'pi-unroll-down-leave'
    );
    protected readonly panelClasses = computed(() =>
        this.ariaMenu()?.visible() ? `pi-dropdown-panel ${this.enterClass()}` : 'pi-dropdown-panel'
    );
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly menuTrigger = viewChild(MenuTrigger);
    protected readonly ariaMenu = viewChild<Menu<string>>('ariaMenu');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>('dropdownItemBtn');

    protected readonly renderedItems = computed(() =>
        this.items().map((item) => {
            const classes = ['pi-dropdown-item'];
            if (item.disabled) {
                classes.push('pi-dropdown-item--disabled');
            } else if (item.danger) {
                classes.push('pi-dropdown-item--danger');
            }
            return { ...item, classes: classes.join(' ') };
        })
    );

    protected readonly keyManager = createRovingKeyManager({
        items: this.renderedItems,
        orientation: 'vertical',
        wrap: true,
        typeahead: true,
        isDisabled: (item) => Boolean(item.disabled),
        getLabel: (item) => item.label,
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());
        effect(() => {
            const visible = this.ariaMenu()?.visible() ?? false;
            if (untracked(() => this.open()) !== visible) {
                this.open.set(visible);
            }
        });

        effect(() => {
            const desiredOpen = this.open();
            const menu = this.ariaMenu();
            const trigger = this.menuTrigger();
            if (!menu || !trigger) return;
            const visible = untracked(() => menu.visible());
            if (desiredOpen && !visible) {
                trigger.open();
            } else if (!desiredOpen && visible) {
                trigger.close();
            }
        });

        effect((onCleanup) => {
            const visible = this.ariaMenu()?.visible() ?? false;
            if (!visible) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, this.placement(), 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    transformOrigin: pos.transformOrigin,
                    axis: pos.axis,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.menuTrigger()?.close(),
            });
            onCleanup(unbind);
        });
    }

    protected onAriaItemSelected(key: string | undefined): void {
        if (!key) return;
        const item = this.items().find((i) => i.key === key);
        if (!item || item.disabled) return;
        this.itemSelect.emit(item);
    }

    protected onPanelKeyDown(event: KeyboardEvent): void {
        if (event.defaultPrevented) return;
        const result = this.keyManager.onKeyDown(event);
        if (result.handled && result.index >= 0) {
            this.itemButtons()[result.index]?.nativeElement.focus();
        }
    }
}
