import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDropdown } from './dropdown';
import { IPiDropdownItem } from './dropdown.types';

@Component({
    imports: [PiDropdown],
    template: `
        <pi-dropdown
            [items]="items"
            [(open)]="open"
            (itemSelect)="selected.set($event.key)"
        >
            <button type="button">Menu</button>
        </pi-dropdown>
    `,
})
class TestHostComponent {
    readonly items: readonly IPiDropdownItem[] = [
        { key: 'edit', label: 'Edit' },
        { key: 'delete', label: 'Delete', danger: true },
    ];
    readonly open = signal(false);
    readonly selected = signal<string | null>(null);
}

describe('PiDropdown', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Menu');
    });

    it('should open panel on trigger click, select item, and close cleanly', () => {
        const trigger = fixture.nativeElement.querySelector('.pi-dropdown-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.open()).toBe(true);
        const items = fixture.nativeElement.querySelectorAll('.pi-dropdown-item') as NodeListOf<HTMLButtonElement>;
        expect(items.length).toBe(2);

        items[0].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.selected()).toBe('edit');
        expect(fixture.componentInstance.open()).toBe(false);
    });
});
