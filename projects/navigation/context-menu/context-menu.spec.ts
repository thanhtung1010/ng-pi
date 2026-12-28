import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiContextMenuDirective } from './context-menu.directive';
import { PiContextMenuService } from './context-menu.service';
import { IPiContextMenuItem, IPiContextMenuSelectEvent } from './context-menu.types';

const SAMPLE_ITEMS: readonly IPiContextMenuItem<{ rowId: number }>[] = [
    { key: 'copy', label: 'Copy', icon: 'copy', shortcut: 'Ctrl+C' },
    { key: 'disabled-item', label: 'Disabled', disabled: true },
    { key: 'div-1', divider: true },
    {
        key: 'share',
        label: 'Share',
        icon: 'share-2',
        children: [
            { key: 'share-link', label: 'Copy link' },
            { key: 'share-email', label: 'Send email' },
        ],
    },
    { key: 'delete', label: 'Delete', icon: 'trash-2', danger: true },
];

@Component({
    imports: [PiContextMenuDirective],
    template: `
        <div
            class="target-area"
            tabindex="0"
            [piContextMenu]="items()"
            [piContextMenuDisabled]="disabled()"
            [piContextMenuData]="payload()"
            (itemSelect)="onSelect($event)"
            (openChange)="onOpenChange($event)"
        >
            Right click here
        </div>
    `,
})
class TestHostComponent {
    readonly items = signal<readonly IPiContextMenuItem[]>(SAMPLE_ITEMS);
    readonly disabled = signal(false);
    readonly payload = signal<{ rowId: number }>({ rowId: 42 });
    readonly selected = signal<IPiContextMenuSelectEvent | null>(null);
    readonly openStates: boolean[] = [];

    onSelect(event: IPiContextMenuSelectEvent): void {
        this.selected.set(event);
    }

    onOpenChange(open: boolean): void {
        this.openStates.push(open);
    }
}

describe('PiContextMenu', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let host: TestHostComponent;
    let service: PiContextMenuService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        host = fixture.componentInstance;
        service = TestBed.inject(PiContextMenuService);
        fixture.detectChanges();
    });

    afterEach(() => {
        service.close();
    });

    it('should create host directive', () => {
        expect(host).toBeTruthy();
    });

    it('should open menu on right-click at cursor coordinates and emit openChange', () => {
        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new MouseEvent('contextmenu', {
                bubbles: true,
                cancelable: true,
                clientX: 120,
                clientY: 80,
            })
        );
        fixture.detectChanges();

        const panel = document.querySelector('.pi-context-menu') as HTMLElement | null;
        expect(panel).toBeTruthy();
        expect(panel?.getAttribute('role')).toBe('menu');
        expect(host.openStates).toEqual([true]);

        const top = parseInt(panel!.style.top, 10);
        const left = parseInt(panel!.style.left, 10);
        expect(Number.isFinite(top)).toBe(true);
        expect(Number.isFinite(left)).toBe(true);
    });

    it('should not open when piContextMenuDisabled is true', () => {
        host.disabled.set(true);
        fixture.detectChanges();

        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 })
        );
        fixture.detectChanges();

        expect(document.querySelector('.pi-context-menu')).toBeNull();
    });

    it('should open menu on Shift+F10 keyboard shortcut', () => {
        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true })
        );
        fixture.detectChanges();

        expect(document.querySelector('.pi-context-menu')).toBeTruthy();
        expect(service.isOpen()).toBe(true);
    });

    it('should navigate with ArrowDown/ArrowUp/Home/End skipping disabled and divider items', () => {
        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
        );
        fixture.detectChanges();

        const panel = document.querySelector('.pi-context-menu') as HTMLElement;
        const press = (key: string) =>
            panel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

        press('ArrowDown');
        fixture.detectChanges();
        expect((document.activeElement as HTMLElement)?.dataset['key']).toBe('copy');

        // Skips disabled-item and divider -> jumps to share
        press('ArrowDown');
        fixture.detectChanges();
        expect((document.activeElement as HTMLElement)?.dataset['key']).toBe('share');

        press('End');
        fixture.detectChanges();
        expect((document.activeElement as HTMLElement)?.dataset['key']).toBe('delete');

        press('Home');
        fixture.detectChanges();
        expect((document.activeElement as HTMLElement)?.dataset['key']).toBe('copy');

        press('Enter');
        fixture.detectChanges();
        expect(host.selected()?.item.key).toBe('copy');
        expect(host.selected()?.data).toEqual({ rowId: 42 });
        expect(document.querySelector('.pi-context-menu')).toBeNull();
    });

    it('should open nested submenu with ArrowRight, close with ArrowLeft, and select child item', () => {
        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
        );
        fixture.detectChanges();

        const rootPanel = document.querySelector('.pi-context-menu') as HTMLElement;
        const press = (el: HTMLElement, key: string) =>
            el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

        // Move to 'copy', then 'share'
        press(rootPanel, 'ArrowDown');
        press(rootPanel, 'ArrowDown');
        fixture.detectChanges();

        // Open submenu
        press(rootPanel, 'ArrowRight');
        fixture.detectChanges();

        const submenus = document.querySelectorAll('.pi-context-menu');
        expect(submenus.length).toBe(2);

        const subPanel = submenus[1] as HTMLElement;
        press(subPanel, 'ArrowLeft');
        fixture.detectChanges();
        expect(document.querySelectorAll('.pi-context-menu').length).toBe(1);

        // Re-open submenu and simulate real pointerdown + click on child item
        press(rootPanel, 'ArrowRight');
        fixture.detectChanges();
        const childBtn = document.querySelector('[data-key="share-email"]') as HTMLButtonElement;
        expect(childBtn).toBeTruthy();
        childBtn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(document.querySelectorAll('.pi-context-menu').length).toBe(2);
        childBtn.click();
        fixture.detectChanges();

        expect(host.selected()?.item.key).toBe('share-email');
        expect(document.querySelector('.pi-context-menu')).toBeNull();
    });

    it('should dismiss on Escape and outside pointerdown', () => {
        const target = fixture.nativeElement.querySelector('.target-area') as HTMLElement;
        target.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
        );
        fixture.detectChanges();
        expect(service.isOpen()).toBe(true);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        fixture.detectChanges();
        expect(service.isOpen()).toBe(false);
        expect(host.openStates).toEqual([true, false]);

        target.dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
        );
        fixture.detectChanges();
        expect(service.isOpen()).toBe(true);

        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(service.isOpen()).toBe(false);
    });

    it('should support programmatic PiContextMenuService.openAt()', () => {
        let pickedKey: string | null = null;
        service.openAt(200, 150, SAMPLE_ITEMS, {
            data: { rowId: 99 },
            onSelect: (evt) => {
                pickedKey = evt.item.key;
            },
        });
        fixture.detectChanges();

        expect(service.isOpen()).toBe(true);
        const deleteBtn = document.querySelector('[data-key="delete"]') as HTMLButtonElement;
        expect(deleteBtn.classList.contains('pi-context-menu-item--danger')).toBe(true);
        deleteBtn.click();
        fixture.detectChanges();

        expect(pickedKey).toBe('delete');
        expect(service.isOpen()).toBe(false);
    });
});
