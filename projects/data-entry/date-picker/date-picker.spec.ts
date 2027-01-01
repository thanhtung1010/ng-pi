import { ComponentFixture, TestBed } from '@angular/core/testing';
import { formatIsoWithOffset } from '@ng-pi/base/utils';
import { PiDatePicker } from './date-picker';

const ISO_OFFSET_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

function isoMidnight(year: number, month: number, day: number): string {
    return formatIsoWithOffset(new Date(year, month - 1, day, 0, 0, 0, 0));
}

describe('PiDatePicker', () => {
    let fixture: ComponentFixture<PiDatePicker>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiDatePicker],
        }).compileComponents();

        fixture = TestBed.createComponent(PiDatePicker);
        fixture.detectChanges();
    });

    it('should create with null default value and placeholder on input', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.componentInstance.value()).toBeNull();
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl).toBeTruthy();
        expect(inputEl.placeholder).toBe('YYYY-MM-DD');
    });

    it('should emit full ISO 8601 Date-Time with local timezone offset by default', () => {
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '2026-12-11';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('2026-12-11');
        expect(fixture.componentInstance.value()).toMatch(ISO_OFFSET_REGEX);
        expect(fixture.componentInstance.value()).toBe(isoMidnight(2026, 12, 11));
    });

    it('should emit calendar YYYY-MM-DD when valueFormat is date', () => {
        fixture.componentRef.setInput('valueFormat', 'date');
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '2026-12-11';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('2026-12-11');
    });

    it('should accept full ISO 8601 with offset, UTC Z, and YYYY-MM-DD across value, manual input, and min/max', () => {
        fixture.componentRef.setInput('minDate', '2027-01-01T00:00:00+07:00');
        fixture.componentRef.setInput('maxDate', '2027-01-31T23:59:59+07:00');
        fixture.componentInstance.writeValue('2027-01-02T00:25:00+07:00');
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        const parsedOffset = new Date('2027-01-02T00:25:00+07:00');
        const expectedDisplay = `${parsedOffset.getFullYear()}-${String(parsedOffset.getMonth() + 1).padStart(2, '0')}-${String(parsedOffset.getDate()).padStart(2, '0')}`;
        expect(inputEl.value).toBe(expectedDisplay);

        // Manual input of UTC ISO 8601 timestamp
        inputEl.value = '2027-01-15T17:25:00.000Z';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe(
            formatIsoWithOffset(new Date('2027-01-15T17:25:00.000Z'))
        );
    });

    it('should format display text with custom format while keeping full ISO 8601 offset value', () => {
        fixture.componentRef.setInput('format', 'DD/MM/YYYY');
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '31/12/2026';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('31/12/2026');
        expect(fixture.componentInstance.value()).toMatch(ISO_OFFSET_REGEX);
        expect(fixture.componentInstance.value()).toBe(isoMidnight(2026, 12, 31));
    });

    it('should open calendar panel when clicking outer trigger wrapper or toggle icon button', () => {
        const triggerEl = fixture.nativeElement.querySelector('.pi-date-picker-trigger') as HTMLElement;
        triggerEl.click();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-date-picker-panel')).toBeTruthy();

        const toggleBtn = fixture.nativeElement.querySelector('.pi-date-picker-toggle') as HTMLButtonElement;
        toggleBtn.click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-date-picker-panel')).toBeNull();

        toggleBtn.click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-date-picker-panel')).toBeTruthy();
    });
});
