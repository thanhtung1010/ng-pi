import { ComponentFixture, TestBed } from '@angular/core/testing';
import { formatIsoWithOffset } from '@ng-pi/base/utils';
import { PiTimePicker } from './time-picker';

const ISO_OFFSET_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

describe('PiTimePicker', () => {
    let fixture: ComponentFixture<PiTimePicker>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTimePicker],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTimePicker);
        fixture.detectChanges();
    });

    it('should create and default to current full ISO 8601 timestamp with timezone offset after render', () => {
        expect(fixture.componentInstance).toBeTruthy();
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl).toBeTruthy();
        expect(fixture.componentInstance.value()).toMatch(ISO_OFFSET_REGEX);
    });

    it('should auto-insert colons, clamp 24h time on blur, and emit full ISO 8601 string with offset', () => {
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '295965';
        inputEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('29:59:65');

        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('23:59:59');
        expect(fixture.componentInstance.value()).toMatch(
            /^\d{4}-\d{2}-\d{2}T23:59:59[+-]\d{2}:\d{2}$/
        );
    });

    it('should accept full ISO 8601 (+offset and Z) and YYYY-MM-DD inputs while keeping readable display', () => {
        fixture.componentInstance.writeValue('2027-01-02T00:25:00+07:00');
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        const parsed = new Date('2027-01-02T00:25:00+07:00');
        const hh = String(parsed.getHours()).padStart(2, '0');
        const mm = String(parsed.getMinutes()).padStart(2, '0');
        const ss = String(parsed.getSeconds()).padStart(2, '0');
        expect(inputEl.value).toBe(`${hh}:${mm}:${ss}`);

        // Manual input of UTC ISO string
        inputEl.value = '2027-01-01T17:25:00.000Z';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe(
            formatIsoWithOffset(new Date('2027-01-01T17:25:00.000Z'))
        );

        // Calendar date-only YYYY-MM-DD parses as local midnight 00:00:00
        fixture.componentInstance.writeValue('2027-01-02');
        fixture.detectChanges();
        expect(inputEl.value).toBe('00:00:00');
    });

    it('should emit calendar YYYY-MM-DD when valueFormat is date', () => {
        fixture.componentRef.setInput('valueFormat', 'date');
        fixture.componentInstance.writeValue('2027-01-02T14:30:00+07:00');
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '154500';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
});
