import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCountry } from '@ng-pi/geo';
import { PiPhoneInput } from './phone-input';

const SAMPLE_COUNTRIES: readonly PiCountry[] = [
    {
        code: 'VN',
        alpha3: 'VNM',
        name: 'Vietnam',
        nameVi: 'Việt Nam',
        nationality: 'Vietnamese',
        nationalityVi: 'Việt Nam',
        dialCode: '+84',
        flag: '🇻🇳',
    },
    {
        code: 'US',
        alpha3: 'USA',
        name: 'United States',
        nameVi: 'Hoa Kỳ',
        nationality: 'American',
        nationalityVi: 'Mỹ',
        dialCode: '+1',
        flag: '🇺🇸',
    },
];

describe('PiPhoneInput', () => {
    let fixture: ComponentFixture<PiPhoneInput>;
    let component: PiPhoneInput;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiPhoneInput],
        }).compileComponents();

        fixture = TestBed.createComponent(PiPhoneInput);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('countries', SAMPLE_COUNTRIES);
        fixture.detectChanges();
    });

    it('should create and reuse pi-select for country dial selector', () => {
        expect(component).toBeTruthy();
        expect(fixture.nativeElement.querySelector('pi-select')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('+84');
    });

    it('should propagate loading input to internal country pi-select spinner', () => {
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeNull();
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeTruthy();
    });
});
