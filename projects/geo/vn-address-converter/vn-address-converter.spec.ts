import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
    PiVnAddressMapping,
    PiVnOldProvince,
    PiVnProvince,
    providePiGeo,
} from '@ng-pi/geo';
import { PiVnAddressConverter } from './vn-address-converter';

const MOCK_OLD_PROVINCES: readonly PiVnOldProvince[] = [
    {
        code: '79',
        name: 'TP. Hồ Chí Minh',
        districts: [
            {
                code: '760',
                name: 'Quận 1',
                wards: [
                    { code: '26734', name: 'Phường Bến Nghé' },
                    { code: '26737', name: 'Phường Bến Thành' },
                ],
            },
        ],
    },
];

const MOCK_NEW_PROVINCES: readonly PiVnProvince[] = [
    {
        code: '79',
        name: 'TP. Hồ Chí Minh',
        wards: [
            { code: '26734', name: 'Phường Sài Gòn', provinceCode: '79' },
            { code: '26737', name: 'Phường Bến Thành', provinceCode: '79' },
        ],
    },
];

const MOCK_MAPPINGS: readonly PiVnAddressMapping[] = [
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26734',
        newProvinceCode: '79',
        newWardCode: '26734',
        note: 'Merged into Phường Sài Gòn',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26737',
        newProvinceCode: '79',
        newWardCode: '26737',
    },
];

function getApplyButton(fixture: ComponentFixture<PiVnAddressConverter>): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
        '.pi-vn-converter-source-actions button'
    ) as HTMLButtonElement;
}

function getResultInputs(fixture: ComponentFixture<PiVnAddressConverter>): HTMLInputElement[] {
    return Array.from(
        fixture.nativeElement.querySelectorAll('.pi-vn-converter-section--result input')
    ) as HTMLInputElement[];
}

describe('PiVnAddressConverter', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiVnAddressConverter],
            providers: [
                providePiGeo({
                    loadVnOld: () => Promise.resolve(MOCK_OLD_PROVINCES),
                    loadVnNew: () => Promise.resolve(MOCK_NEW_PROVINCES),
                    loadVnMappings: () => Promise.resolve(MOCK_MAPPINGS),
                }),
            ],
        }).compileComponents();
    });

    it('should create with Convert button disabled until both legacy province and district are selected', () => {
        const fixture = TestBed.createComponent(PiVnAddressConverter);
        fixture.detectChanges();

        const component = fixture.componentInstance;
        expect(component).toBeTruthy();
        const convertBtn = getApplyButton(fixture);
        expect(convertBtn.textContent?.trim()).toBe('Convert');
        expect(convertBtn.disabled).toBe(true);

        // Selecting only province keeps Convert disabled
        component.oldProvinceCode.set('79');
        fixture.detectChanges();
        expect(convertBtn.disabled).toBe(true);

        // Selecting district as well enables Convert
        component.oldDistrictCode.set('760');
        fixture.detectChanges();
        expect(convertBtn.disabled).toBe(false);
    });

    it('should propagate loading input to all three legacy pi-select triggers', () => {
        const fixture = TestBed.createComponent(PiVnAddressConverter);
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();

        const spinners = fixture.nativeElement.querySelectorAll('.pi-select-spinner');
        expect(spinners.length).toBe(3);
    });

    it('should keep right readonly section empty until Apply when showDefaultResult is false', async () => {
        const fixture = TestBed.createComponent(PiVnAddressConverter);
        const component = fixture.componentInstance;
        const convertedSpy = vi.fn();
        const appliedSpy = vi.fn();
        component.converted.subscribe(convertedSpy);
        component.applied.subscribe(appliedSpy);

        component.oldProvinceCode.set('79');
        component.oldDistrictCode.set('760');
        component.oldWardCode.set('26734');
        component.street.set('123 Lê Lợi');
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        // showDefaultResult defaults to false -> right readonly fields remain empty
        const initialInputs = getResultInputs(fixture);
        expect(initialInputs.length).toBe(3);
        expect(initialInputs.every((el) => el.readOnly)).toBe(true);
        expect(initialInputs.map((el) => el.value)).toEqual(['', '', '']);
        expect(convertedSpy).not.toHaveBeenCalled();

        // Clicking Apply converts with smooth transition and updates readonly fields
        getApplyButton(fixture).click();
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve, 280));
        fixture.detectChanges();

        const updatedInputs = getResultInputs(fixture);
        expect(updatedInputs.map((el) => el.value)).toEqual([
            'TP. Hồ Chí Minh',
            'Phường Sài Gòn',
            '123 Lê Lợi',
        ]);
        expect(fixture.nativeElement.textContent).toContain(
            '123 Lê Lợi, Phường Sài Gòn, TP. Hồ Chí Minh'
        );
        expect(convertedSpy).toHaveBeenCalledTimes(1);
        expect(appliedSpy).toHaveBeenCalledWith({
            countryCode: 'VN',
            provinceCode: '79',
            provinceName: 'TP. Hồ Chí Minh',
            wardCode: '26734',
            wardName: 'Phường Sài Gòn',
            addressLine1: '123 Lê Lợi',
        });
    });

    it('should automatically render converted readonly result on initial load when showDefaultResult is true', async () => {
        const fixture = TestBed.createComponent(PiVnAddressConverter);
        const component = fixture.componentInstance;

        fixture.componentRef.setInput('showDefaultResult', true);
        component.oldProvinceCode.set('79');
        component.oldDistrictCode.set('760');
        component.oldWardCode.set('26737');
        component.street.set('45 Nguyễn Huệ');
        fixture.detectChanges();

        await new Promise((resolve) => setTimeout(resolve, 30));
        fixture.detectChanges();

        const inputs = getResultInputs(fixture);
        expect(inputs.map((el) => el.value)).toEqual([
            'TP. Hồ Chí Minh',
            'Phường Bến Thành',
            '45 Nguyễn Huệ',
        ]);
    });

    it('should support applying with only legacy province and district selected (no ward)', async () => {
        const fixture = TestBed.createComponent(PiVnAddressConverter);
        const component = fixture.componentInstance;

        component.oldProvinceCode.set('79');
        component.oldDistrictCode.set('760');
        fixture.detectChanges();

        expect(getApplyButton(fixture).disabled).toBe(false);
        getApplyButton(fixture).click();
        fixture.detectChanges();

        await new Promise((resolve) => setTimeout(resolve, 280));
        fixture.detectChanges();

        const inputs = getResultInputs(fixture);
        expect(inputs[0].value).toBe('TP. Hồ Chí Minh');
        expect(inputs[1].value).toBe('Phường Sài Gòn');
    });
});
