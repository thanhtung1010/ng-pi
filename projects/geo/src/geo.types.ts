export const PI_GEO_LOCALE = {
    EN: 'en',
    VI: 'vi',
} as const;
export type PiGeoLocale = (typeof PI_GEO_LOCALE)[keyof typeof PI_GEO_LOCALE];
export const PI_GEO_LOCALES: ReadonlySet<string> = new Set(Object.values(PI_GEO_LOCALE));
export function isPiGeoLocale(value: unknown): value is PiGeoLocale {
    return typeof value === 'string' && PI_GEO_LOCALES.has(value);
}

export const PI_GEO_STATUS = {
    DEFAULT: 'default',
    ERROR: 'error',
    WARNING: 'warning',
} as const;
export type PiGeoStatus = (typeof PI_GEO_STATUS)[keyof typeof PI_GEO_STATUS];
export const PI_GEO_STATUSES: ReadonlySet<string> = new Set(Object.values(PI_GEO_STATUS));
export function isPiGeoStatus(value: unknown): value is PiGeoStatus {
    return typeof value === 'string' && PI_GEO_STATUSES.has(value);
}

export interface PiCountry {
    readonly code: string;
    readonly alpha3?: string;
    readonly name: string;
    readonly nameVi: string;
    readonly nationality: string;
    readonly nationalityVi: string;
    readonly dialCode: string;
    readonly flag: string;
    readonly isNationality?: boolean;
}

export interface PiPhoneValue {
    readonly e164: string;
    readonly nationalNumber: string;
    readonly internationalNumber: string;
    readonly country: string;
    readonly dialCode: string;
    readonly isValid: boolean;
    readonly isPossible: boolean;
}

export interface PiPhoneCountryRule {
    readonly code: string;
    readonly dialCode: string;
    readonly supported: boolean;
    readonly nationalPrefix?: string;
    readonly possibleLengths: readonly number[];
}

export type PiCountryTuple = readonly [
    code: string,
    alpha3: string,
    name: string,
    nameVi: string,
    nationality: string,
    nationalityVi: string,
    dialCode: string,
    flag: string,
    isNationality?: 0 | 1,
];

export type PiVnWardTuple = readonly [code: string, name: string, nameEn: string];

export type PiVnProvinceTuple = readonly [
    code: string,
    name: string,
    nameEn: string,
    wards: readonly PiVnWardTuple[],
];

export type PiVnOldWardTuple = readonly [code: string, name: string];

export type PiVnOldDistrictTuple = readonly [
    code: string,
    name: string,
    wards: readonly PiVnOldWardTuple[],
];

export type PiVnOldProvinceTuple = readonly [
    code: string,
    name: string,
    districts: readonly PiVnOldDistrictTuple[],
];

export type PiVnMappingTuple = readonly [
    oldProvinceCode: string,
    oldDistrictCode: string,
    oldWardCode: string,
    newProvinceCode: string,
    newWardCode: string,
    noteCode?: 0 | 1 | 2,
];

export interface PiVnWard {
    readonly code: string;
    readonly name: string;
    readonly nameEn?: string;
    readonly provinceCode: string;
}

export interface PiVnProvince {
    readonly code: string;
    readonly name: string;
    readonly nameEn?: string;
    readonly wards: readonly PiVnWard[];
}

export interface PiVnOldWard {
    readonly code: string;
    readonly name: string;
}

export interface PiVnOldDistrict {
    readonly code: string;
    readonly name: string;
    readonly wards: readonly PiVnOldWard[];
}

export interface PiVnOldProvince {
    readonly code: string;
    readonly name: string;
    readonly districts: readonly PiVnOldDistrict[];
}

export interface PiVnAddressMapping {
    readonly oldProvinceCode: string;
    readonly oldDistrictCode: string;
    readonly oldWardCode: string;
    readonly newProvinceCode: string;
    readonly newWardCode: string;
    readonly note?: string;
}

export interface PiVnConvertResult {
    readonly oldAddress: {
        readonly provinceCode: string;
        readonly provinceName: string;
        readonly districtCode: string;
        readonly districtName: string;
        readonly wardCode: string;
        readonly wardName: string;
        readonly street?: string;
    };
    readonly newAddress: {
        readonly provinceCode: string;
        readonly provinceName: string;
        readonly wardCode: string;
        readonly wardName: string;
        readonly street?: string;
    } | null;
    readonly matched: boolean;
    readonly note?: string;
}

export interface PiAddressValue {
    readonly countryCode: string;
    readonly provinceCode?: string;
    readonly provinceName?: string;
    readonly wardCode?: string;
    readonly wardName?: string;
    readonly stateOrRegion?: string;
    readonly city?: string;
    readonly postalCode?: string;
    readonly addressLine1: string;
    readonly addressLine2?: string;
}

export interface PiGeoConfig {
    readonly countriesUrl?: string;
    readonly nationalitiesUrl?: string;
    readonly loadCountries?: () => Promise<readonly PiCountry[]>;
    readonly loadNationalities?: () => Promise<readonly PiCountry[]>;
    readonly vnNewUrl?: string;
    readonly vnOldUrl?: string;
    readonly vnMappingUrl?: string;
    readonly loadVnNew?: () => Promise<readonly PiVnProvince[]>;
    readonly loadVnOld?: () => Promise<readonly PiVnOldProvince[]>;
    readonly loadVnMappings?: () => Promise<readonly PiVnAddressMapping[]>;
}
