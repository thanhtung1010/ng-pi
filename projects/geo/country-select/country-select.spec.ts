import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCountry } from '@ng-pi/geo';
import { PiCountrySelect } from './country-select';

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
        code: 'JP',
        alpha3: 'JPN',
        name: 'Japan',
        nameVi: 'Nhật Bản',
        nationality: 'Japanese',
        nationalityVi: 'Nhật Bản',
        dialCode: '+81',
        flag: '🇯🇵',
    },
];

describe('PiCountrySelect', () => {
    let fixture: ComponentFixture<PiCountrySelect>;
    let component: PiCountrySelect;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiCountrySelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiCountrySelect);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('countries', SAMPLE_COUNTRIES);
        fixture.detectChanges();
    });

    it('should create and reuse pi-select', () => {
        expect(component).toBeTruthy();
        expect(fixture.nativeElement.querySelector('pi-select')).toBeTruthy();
    });

    it('should display selected country label via writeValue', () => {
        component.writeValue('JP');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Japan');
    });

    it('should propagate loading input to internal pi-select spinner', () => {
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeNull();
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeTruthy();
    });
});
