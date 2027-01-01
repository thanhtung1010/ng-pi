import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PiMenu } from './menu';
import { IPiMenuItem } from './menu.types';

describe('PiMenu', () => {
    let fixture: ComponentFixture<PiMenu>;

    const items: readonly IPiMenuItem[] = [
        { key: 'home', label: 'Overview', icon: 'home' },
        {
            key: 'components',
            label: 'Components',
            icon: 'layers',
            children: [
                { key: 'buttons', label: 'Buttons' },
                { key: 'disabled-child', label: 'Disabled Child', disabled: true },
            ],
        },
        { key: 'disabled-link', label: 'Disabled Link', href: '/blocked', disabled: true },
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiMenu],
            providers: [provideRouter([])],
        }).compileComponents();

        fixture = TestBed.createComponent(PiMenu);
        fixture.componentRef.setInput('items', items);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Overview');
    });

    it('should expand parent group and select child item on full-row click', () => {
        const selected: string[] = [];
        fixture.componentInstance.itemSelect.subscribe((item) => selected.push(item.key));

        const parentBtn = fixture.nativeElement.querySelector(
            '[data-pi-menu-key="components"]'
        ) as HTMLButtonElement;
        expect(parentBtn).toBeTruthy();
        parentBtn.click();
        fixture.detectChanges();

        expect(parentBtn.getAttribute('aria-expanded')).toBe('true');

        const childBtn = fixture.nativeElement.querySelector(
            '[data-pi-menu-key="buttons"]'
        ) as HTMLButtonElement;
        expect(childBtn).toBeTruthy();
        childBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.selectedKey()).toBe('buttons');
        expect(selected).toEqual(['buttons']);
    });

    it('should auto-expand parent group when selectedKey targets a child item', () => {
        fixture.componentRef.setInput('selectedKey', 'buttons');
        fixture.detectChanges();

        const parentBtn = fixture.nativeElement.querySelector(
            '[data-pi-menu-key="components"]'
        ) as HTMLButtonElement;
        expect(parentBtn.getAttribute('aria-expanded')).toBe('true');
    });

    it('should prevent navigation and selection on disabled anchor items', () => {
        const selected: string[] = [];
        fixture.componentInstance.itemSelect.subscribe((item) => selected.push(item.key));

        const disabledLink = fixture.nativeElement.querySelector(
            '[data-pi-menu-key="disabled-link"]'
        ) as HTMLAnchorElement;
        expect(disabledLink.getAttribute('href')).toBeNull();
        expect(disabledLink.getAttribute('aria-disabled')).toBe('true');

        const event = new MouseEvent('click', { bubbles: true, cancelable: true });
        disabledLink.dispatchEvent(event);
        fixture.detectChanges();

        expect(event.defaultPrevented).toBe(true);
        expect(selected).toEqual([]);
    });

    it('should render sliding active highlight indicator element', () => {
        fixture.componentRef.setInput('selectedKey', 'home');
        fixture.detectChanges();

        const indicator = fixture.nativeElement.querySelector('.pi-menu-indicator') as HTMLElement;
        expect(indicator).toBeTruthy();
    });
});
