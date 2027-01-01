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
    viewChild,
    viewChildren,
} from '@angular/core';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@ng-pi/base/overlay';
import { IPiDropdownItem } from './dropdown.types';

@Component({
    selector: 'pi-dropdown',
    imports: [IconComponent],
    templateUrl: './dropdown.html',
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
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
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

    private _focusFirstOnOpen = false;

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect((onCleanup) => {
            if (!this.open()) return;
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

            if (this._focusFirstOnOpen) {
                this._focusFirstOnOpen = false;
                const firstEnabled = this.renderedItems().findIndex((item) => !item.disabled);
                if (firstEnabled >= 0) {
                    this.keyManager.setActiveIndex(firstEnabled);
                    this.itemButtons()[firstEnabled]?.nativeElement.focus();
                }
            }

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected onTriggerClick(): void {
        this._focusFirstOnOpen = false;
        this.open.update((v) => !v);
    }

    protected onTriggerKeyDown(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown' && !this.open()) {
            event.preventDefault();
            this._focusFirstOnOpen = true;
            this.open.set(true);
            return;
        }
        if (event.key === 'Escape' && this.open()) {
            event.preventDefault();
            this.open.set(false);
        }
    }

    protected onItemClick(item: IPiDropdownItem): void {
        if (item.disabled) return;
        this.itemSelect.emit(item);
        this.open.set(false);
    }

    protected onPanelKeyDown(event: KeyboardEvent): void {
        if (event.defaultPrevented) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            this.open.set(false);
            this._focusTrigger();
            return;
        }
        const result = this.keyManager.onKeyDown(event);
        if (result.handled && result.index >= 0) {
            this.itemButtons()[result.index]?.nativeElement.focus();
        }
    }

    private _focusTrigger(): void {
        const trigger = this.triggerRef()?.nativeElement;
        if (!trigger) return;
        const focusable = trigger.querySelector<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        (focusable ?? trigger).focus();
    }
}
