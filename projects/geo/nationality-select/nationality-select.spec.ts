import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCountry } from '@ng-pi/geo';
import { PiNationalitySelect } from './nationality-select';

const SAMPLE_NATIONALITIES: readonly PiCountry[] = [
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
        code: 'SG',
        alpha3: 'SGP',
        name: 'Singapore',
        nameVi: 'Singapore',
        nationality: 'Singaporean',
        nationalityVi: 'Singapore',
        dialCode: '+65',
        flag: '🇸🇬',
    },
];

describe('PiNationalitySelect', () => {
    let fixture: ComponentFixture<PiNationalitySelect>;
    let component: PiNationalitySelect;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiNationalitySelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiNationalitySelect);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('nationalities', SAMPLE_NATIONALITIES);
        fixture.detectChanges();
    });

    it('should create and reuse pi-select', () => {
        expect(component).toBeTruthy();
        expect(fixture.nativeElement.querySelector('pi-select')).toBeTruthy();
    });

    it('should display nationality label via writeValue and codeField alpha3', () => {
        fixture.componentRef.setInput('codeField', 'alpha3');
        component.writeValue('SGP');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Singaporean');
    });

    it('should propagate loading input to internal pi-select spinner', () => {
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeNull();
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-select-spinner')).toBeTruthy();
    });
});
