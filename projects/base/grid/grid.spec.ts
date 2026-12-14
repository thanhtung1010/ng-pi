import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColComponent } from './col';
import { RowComponent } from './row';

@Component({
    imports: [RowComponent, ColComponent],
    template: `
        <pi-row [gutter]="[16, 24]" align="middle" justify="between">
            <pi-col [span]="8">First</pi-col>
            <pi-col [span]="8" [offset]="8">Second</pi-col>
            <pi-col [xs]="24" [sm]="12" [md]="{ span: 8, offset: 4 }" [lg]="6" [xl]="4">
                Responsive
            </pi-col>
        </pi-row>
    `,
})
class GridTestHostComponent {}

describe('RowComponent & ColComponent', () => {
    let rowFixture: ComponentFixture<RowComponent>;
    let colFixture: ComponentFixture<ColComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RowComponent, ColComponent, GridTestHostComponent],
        }).compileComponents();

        rowFixture = TestBed.createComponent(RowComponent);
        colFixture = TestBed.createComponent(ColComponent);
    });

    it('should create', () => {
        rowFixture.detectChanges();
        colFixture.detectChanges();

        expect(rowFixture.componentInstance).toBeTruthy();
        expect(colFixture.componentInstance).toBeTruthy();
        expect(colFixture.nativeElement.className).toContain('pi-col');
        expect(colFixture.nativeElement.className).toContain('pi-col--block');
        expect(colFixture.nativeElement.style.getPropertyValue('--pi-col-span')).toBe('24');
    });

    it('should apply 24-track CSS grid, tuple gutter gaps, offsets, and responsive breakpoint classes', () => {
        const hostFixture = TestBed.createComponent(GridTestHostComponent);
        hostFixture.detectChanges();

        const rowEl = hostFixture.nativeElement.querySelector('pi-row') as HTMLElement;
        expect(rowEl.className).toContain('pi-row');
        expect(rowEl.className).toContain('pi-row--align-middle');
        expect(rowEl.className).toContain('pi-row--justify-between');
        expect(rowEl.style.columnGap).toBe('16px');
        expect(rowEl.style.rowGap).toBe('24px');

        const cols = hostFixture.nativeElement.querySelectorAll('pi-col') as NodeListOf<HTMLElement>;
        expect(cols.length).toBe(3);

        expect(cols[0].className).toContain('pi-col');
        expect(cols[0].className).toContain('pi-col--block');
        expect(cols[0].style.getPropertyValue('--pi-col-span')).toBe('8');
        expect(cols[0].textContent).toContain('First');

        expect(cols[1].className).toContain('pi-col');
        expect(cols[1].className).toContain('pi-col--subgrid');
        expect(cols[1].style.getPropertyValue('--pi-col-span')).toBe('16');
        expect(cols[1].textContent).toContain('Second');
        const offsetInner = cols[1].querySelector('div') as HTMLElement;
        expect(offsetInner).toBeTruthy();
        expect(offsetInner.className).toContain('pi-col-inner--offset');

        expect(cols[2].textContent).toContain('Responsive');

        expect(cols[2].style.getPropertyValue('--pi-col-span')).toBe('24');
        expect(cols[2].className).toContain('pi-col--has-sm');
        expect(cols[2].className).toContain('pi-col--has-md');
        expect(cols[2].className).toContain('pi-col--has-lg');
        expect(cols[2].className).toContain('pi-col--has-xl');
    });
});
