import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiOverlayService } from '@ng-pi/base/internal/overlay';

@Directive({ selector: '[piDrawerHeader]' })
export class PiDrawerHeaderDirective {}

@Directive({ selector: '[piDrawerFooter]' })
export class PiDrawerFooterDirective {}

@Component({
    selector: 'pi-drawer',
    imports: [ButtonComponent, NgTemplateOutlet],
    templateUrl: './drawer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-drawer-host',
    },
})
export class PiDrawer {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _document = inject(DOCUMENT);

    readonly open = model<boolean>(false);
    readonly title = input<string>('');
    readonly defaultAriaLabel = input<string>('Drawer');
    readonly closeAriaLabel = input<string>('Close drawer');
    readonly placement = input<'left' | 'right'>('right');
    readonly width = input<string>('400px');
    readonly closable = input(true, { transform: booleanAttribute });
    readonly maskClosable = input(true, { transform: booleanAttribute });
    readonly headerTemplate = input<TemplateRef<unknown> | null>(null);
    readonly contentTemplate = input<TemplateRef<unknown> | null>(null);
    readonly footerTemplate = input<TemplateRef<unknown> | null>(null);

    readonly closed = output<void>();

    protected readonly customHeader = contentChild(PiDrawerHeaderDirective);
    protected readonly footerSlot = contentChild(PiDrawerFooterDirective);
    protected readonly backdropRef = viewChild<ElementRef<HTMLElement>>('backdropRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly hasCustomHeader = computed(() => Boolean(this.customHeader()));
    protected readonly hasFooter = computed(() =>
        Boolean(this.footerTemplate() || this.footerSlot())
    );

    protected readonly backdropClasses = computed(() =>
        this.placement() === 'left'
            ? 'pi-drawer-backdrop pi-drawer-backdrop--left'
            : 'pi-drawer-backdrop pi-drawer-backdrop--right'
    );

    protected readonly panelClasses = computed(() =>
        this.placement() === 'left' ? 'pi-drawer pi-drawer--left' : 'pi-drawer pi-drawer--right'
    );

    protected readonly panelEnterClass = computed(() =>
        this.placement() === 'left' ? 'pi-drawer-left-enter' : 'pi-drawer-right-enter'
    );

    protected readonly panelLeaveClass = computed(() =>
        this.placement() === 'left' ? 'pi-drawer-left-leave' : 'pi-drawer-right-leave'
    );

    constructor() {

        effect((onCleanup) => {
            if (!this.open()) return;
            const panelEl = this.panelRef()?.nativeElement;
            const backdropEl = this.backdropRef()?.nativeElement ?? null;
            if (!panelEl) return;

            const overlayRef = this._overlay.registerOverlay({
                panelEl,
                backdropEl,
                closeOnOutsideClick: this.maskClosable(),
                closeOnEscape: true,
                lockScroll: true,
                onDismiss: () => this.close(),
            });

            const onFocusIn = (event: FocusEvent): void => {
                if (!this._overlay.isInsideTopOrDescendantOverlay(overlayRef, event.target)) {
                    panelEl.focus({ preventScroll: true });
                }
            };

            if (this._overlay.isBrowser) {
                this._document.addEventListener('focusin', onFocusIn, true);
            }

            onCleanup(() => {
                if (this._overlay.isBrowser) {
                    this._document.removeEventListener('focusin', onFocusIn, true);
                }
                overlayRef.dispose();
            });
        });
    }

    protected close(): void {
        this.open.set(false);
        this.closed.emit();
    }
}
