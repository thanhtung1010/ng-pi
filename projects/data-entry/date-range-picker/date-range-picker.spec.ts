import { TestBed } from '@angular/core/testing';
import { PiDateRangePicker } from './date-range-picker';

describe('PiDateRangePicker', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render start and end dates after writeValue', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-10' });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('2026-05-01');
        expect(fixture.nativeElement.textContent).toContain('2026-05-10');
    });
});
