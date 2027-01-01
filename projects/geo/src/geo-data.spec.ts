import { TestBed } from '@angular/core/testing';
import {
    getCountryCallingCode,
    isSupportedCountry,
    parsePhoneNumberFromString,
} from 'libphonenumber-js/min';
import {
    COUNTRIES,
    PHONE_RULES,
    PI_COUNTRIES,
    PI_PHONE_RULES,
    PI_VN_ADDRESS_MAPPINGS,
    PI_VN_OLD_PROVINCES,
    PI_VN_PROVINCES,
    VN_ADDRESS_MAPPINGS,
    VN_OLD_PROVINCES,
    VN_PROVINCES,
} from './data';
import { PiGeoDataService } from './geo-data.service';

describe('@ng-pi/geo real dataset invariants', () => {
    it('exports complete ISO-3166-1 countries dataset with en/vi names, nationalities, dial codes, and flags', () => {
        expect(COUNTRIES.length).toBeGreaterThanOrEqual(240);
        expect(COUNTRIES.length).toBe(249);
        expect(PI_COUNTRIES).toBe(COUNTRIES);

        const seenCodes = new Set<string>();
        for (const country of COUNTRIES) {
            expect(country.code).toMatch(/^[A-Z]{2}$/);
            expect(seenCodes.has(country.code)).toBe(false);
            seenCodes.add(country.code);
            expect(country.name.trim().length).toBeGreaterThan(0);
            expect(country.nameVi.trim().length).toBeGreaterThan(0);
            expect(country.nationality.trim().length).toBeGreaterThan(0);
            expect(country.nationalityVi.trim().length).toBeGreaterThan(0);
            expect(country.dialCode).toMatch(/^\+\d+/);
            expect(country.flag.trim().length).toBeGreaterThan(0);
        }

        const vn = COUNTRIES.find((c) => c.code === 'VN');
        expect(vn).toBeDefined();
        expect(vn?.nameVi).toBe('Việt Nam');
        expect(vn?.dialCode).toBe('+84');
    });

    it('aligns phone rules metadata with libphonenumber-js calling codes and validation', () => {
        expect(PI_PHONE_RULES).toBe(PHONE_RULES);
        expect(Object.keys(PI_PHONE_RULES).length).toBe(COUNTRIES.length);

        for (const country of COUNTRIES) {
            const rule = PI_PHONE_RULES[country.code];
            expect(rule).toBeDefined();
            const supported = isSupportedCountry(country.code);
            expect(rule.supported).toBe(supported);
            if (supported) {
                const expectedDial = `+${getCountryCallingCode(country.code)}`;
                expect(rule.dialCode).toBe(expectedDial);
                expect(country.dialCode).toBe(expectedDial);
                expect(rule.possibleLengths.length).toBeGreaterThan(0);
            }
        }

        const parsedVn = parsePhoneNumberFromString('0912345678', 'VN');
        expect(parsedVn?.isValid()).toBe(true);
        expect(parsedVn?.number).toBe('+84912345678');
    });

    it('exports all 34 post-2025 Vietnam provinces/cities with non-empty bilingual wards', () => {
        expect(VN_PROVINCES.length).toBe(34);
        expect(PI_VN_PROVINCES).toBe(VN_PROVINCES);

        const seenProvinceCodes = new Set<string>();
        let totalWards = 0;

        for (const province of VN_PROVINCES) {
            expect(province.code.trim().length).toBeGreaterThan(0);
            expect(seenProvinceCodes.has(province.code)).toBe(false);
            seenProvinceCodes.add(province.code);
            expect(province.name.trim().length).toBeGreaterThan(0);
            expect((province.nameEn ?? '').trim().length).toBeGreaterThan(0);
            expect(province.wards.length).toBeGreaterThan(0);

            const seenWardCodes = new Set<string>();
            for (const ward of province.wards) {
                expect(ward.code.trim().length).toBeGreaterThan(0);
                expect(seenWardCodes.has(ward.code)).toBe(false);
                seenWardCodes.add(ward.code);
                expect(ward.provinceCode).toBe(province.code);
                expect(ward.name.trim().length).toBeGreaterThan(0);
                expect((ward.nameEn ?? '').trim().length).toBeGreaterThan(0);
                totalWards++;
            }
        }

        expect(totalWards).toBeGreaterThan(3000);
    });

    it('exports complete legacy 63-province 3-tier hierarchy and valid post-2025 merger mappings', () => {
        expect(VN_OLD_PROVINCES.length).toBe(63);
        expect(PI_VN_OLD_PROVINCES).toBe(VN_OLD_PROVINCES);
        expect(PI_VN_ADDRESS_MAPPINGS).toBe(VN_ADDRESS_MAPPINGS);
        expect(VN_ADDRESS_MAPPINGS.length).toBeGreaterThan(9000);

        const newProvinceWards = new Map<string, Set<string>>(
            VN_PROVINCES.map((p) => [p.code, new Set(p.wards.map((w) => w.code))]),
        );

        const oldWardKeys = new Set<string>();
        for (const oldProvince of VN_OLD_PROVINCES) {
            expect(oldProvince.districts.length).toBeGreaterThan(0);
            for (const district of oldProvince.districts) {
                for (const ward of district.wards) {
                    oldWardKeys.add(`${oldProvince.code}|${district.code}|${ward.code}`);
                }
            }
        }

        const mappedOldKeys = new Set<string>();
        for (const mapping of VN_ADDRESS_MAPPINGS) {
            const targetWards = newProvinceWards.get(mapping.newProvinceCode);
            expect(targetWards).toBeDefined();
            expect(targetWards?.has(mapping.newWardCode)).toBe(true);
            mappedOldKeys.add(
                `${mapping.oldProvinceCode}|${mapping.oldDistrictCode}|${mapping.oldWardCode}`,
            );
        }

        for (const key of oldWardKeys) {
            expect(mappedOldKeys.has(key)).toBe(true);
        }
    });

    it('loads full real datasets via PiGeoDataService without external URL config and converts legacy addresses', async () => {
        TestBed.configureTestingModule({});
        const service = TestBed.inject(PiGeoDataService);

        const [countries, nationalities, newProvinces, oldProvinces, mappings] = await Promise.all([
            service.getCountries(),
            service.getNationalities(),
            service.getVnNewProvinces(),
            service.getVnOldProvinces(),
            service.getVnMappings(),
        ]);

        expect(countries.length).toBe(249);
        expect(nationalities.length).toBeGreaterThanOrEqual(240);
        expect(newProvinces.length).toBe(34);
        expect(oldProvinces.length).toBe(63);
        expect(mappings.length).toBe(VN_ADDRESS_MAPPINGS.length);

        const sample = mappings[0];
        const converted = await service.convertOldToNew(
            sample.oldProvinceCode,
            sample.oldDistrictCode,
            sample.oldWardCode,
            '123 Le Loi',
        );

        expect(converted).not.toBeNull();
        expect(converted?.matched).toBe(true);
        expect(converted?.newAddress?.provinceCode).toBe(sample.newProvinceCode);
        expect(converted?.newAddress?.wardCode).toBe(sample.newWardCode);
        expect(converted?.newAddress?.street).toBe('123 Le Loi');
    });
});
