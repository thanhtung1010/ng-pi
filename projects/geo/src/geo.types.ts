export type PiGeoLocale = 'en' | 'vi';

export type PiGeoStatus = 'default' | 'error' | 'warning';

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
