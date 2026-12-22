import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDatePicker } from './date-picker';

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
        expect(inputEl.placeholder).toBe('Select date');
    });

    it('should emit ISO 8601 string when a date is entered', () => {
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '2026-12-11';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should format display text with custom format while keeping ISO 8601 value', () => {
        fixture.componentRef.setInput('format', 'DD/MM/YYYY');
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '31/12/2026';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('31/12/2026');
        expect(fixture.componentInstance.value()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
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
