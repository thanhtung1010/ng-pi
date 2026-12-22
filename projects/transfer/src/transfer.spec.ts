import { TestBed } from '@angular/core/testing';
import { IPiTransferItem, IPiTransferMoveEvent } from './transfer.types';
import { PiTransfer } from './transfer';

const SAMPLE_ITEMS: readonly IPiTransferItem[] = [
    { key: '1', title: 'Read Users', description: 'View user profiles' },
    { key: '2', title: 'Write Users', description: 'Create and edit users' },
    { key: '3', title: 'Delete Users', disabled: true },
    { key: '4', title: 'Manage Roles', description: 'Assign RBAC roles' },
];

describe('PiTransfer', () => {
    it('should split dataSource into source and target panels based on value', () => {
        const fixture = TestBed.createComponent(PiTransfer);
        fixture.componentRef.setInput('dataSource', SAMPLE_ITEMS);
        fixture.componentInstance.writeValue(['4']);
        fixture.detectChanges();

        const panels: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-transfer-panel');
        expect(panels.length).toBe(2);
        expect(panels[0].querySelectorAll('.pi-transfer-item').length).toBe(3);
        expect(panels[1].querySelectorAll('.pi-transfer-item').length).toBe(1);
    });

    it('should move selected source items to target and emit moved + CVA change', () => {
        const fixture = TestBed.createComponent(PiTransfer);
        fixture.componentRef.setInput('dataSource', SAMPLE_ITEMS);
        const movedEvents: IPiTransferMoveEvent[] = [];
        const cvaValues: (readonly string[])[] = [];
        fixture.componentInstance.moved.subscribe((e) => movedEvents.push(e));
        fixture.componentInstance.registerOnChange((v) => cvaValues.push(v));
        fixture.detectChanges();

        const sourceRows: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll(
            '.pi-transfer-panel:first-child .pi-transfer-item'
        );
        sourceRows[0].click();
        sourceRows[1].click();
        fixture.detectChanges();

        const moveRightBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            '.pi-transfer-operations button:first-child'
        );
        expect(moveRightBtn.disabled).toBe(false);
        moveRightBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['1', '2']);
        expect(cvaValues).toEqual([['1', '2']]);
        expect(movedEvents.length).toBe(1);
        expect(movedEvents[0].direction).toBe('right');
        expect(movedEvents[0].moveKeys).toEqual(['1', '2']);
    });

    it('should filter items when showSearch is enabled', () => {
        const fixture = TestBed.createComponent(PiTransfer);
        fixture.componentRef.setInput('dataSource', SAMPLE_ITEMS);
        fixture.componentRef.setInput('showSearch', true);
        fixture.detectChanges();

        const searchInput: HTMLInputElement = fixture.nativeElement.querySelector(
            '.pi-transfer-panel:first-child .pi-transfer-search-input'
        );
        searchInput.value = 'rbac';
        searchInput.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        const visibleRows = fixture.nativeElement.querySelectorAll(
            '.pi-transfer-panel:first-child .pi-transfer-item'
        );
        expect(visibleRows.length).toBe(1);
        expect(visibleRows[0].textContent).toContain('Manage Roles');
    });

    it('should support oneWay item removal', () => {
        const fixture = TestBed.createComponent(PiTransfer);
        fixture.componentRef.setInput('dataSource', SAMPLE_ITEMS);
        fixture.componentRef.setInput('oneWay', true);
        fixture.componentInstance.writeValue(['1', '4']);
        fixture.detectChanges();

        const removeBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            '.pi-transfer-item-remove'
        );
        removeBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['4']);
    });
});
