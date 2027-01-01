import {
    PiCountry,
    PiCountryTuple,
    PiVnAddressMapping,
    PiVnMappingTuple,
    PiVnOldProvince,
    PiVnOldProvinceTuple,
    PiVnProvince,
    PiVnProvinceTuple,
} from './geo.types';

export function sortCountriesWithPreferred(
    countries: readonly PiCountry[],
    preferred: readonly string[],
): readonly PiCountry[] {
    if (!preferred.length) return countries;
    const upperPreferred = preferred.map((code) => code.toUpperCase());
    const preferredMap = new Map<string, number>();
    upperPreferred.forEach((code, idx) => preferredMap.set(code, idx));

    const top: PiCountry[] = [];
    const rest: PiCountry[] = [];
    for (const country of countries) {
        const codeKey = country.code.toUpperCase();
        const alpha3Key = country.alpha3?.toUpperCase();
        if (preferredMap.has(codeKey) || (alpha3Key && preferredMap.has(alpha3Key))) {
            top.push(country);
        } else {
            rest.push(country);
        }
    }
    top.sort((a, b) => {
        const idxA =
            preferredMap.get(a.code.toUpperCase()) ??
            (a.alpha3 ? preferredMap.get(a.alpha3.toUpperCase()) : undefined) ??
            0;
        const idxB =
            preferredMap.get(b.code.toUpperCase()) ??
            (b.alpha3 ? preferredMap.get(b.alpha3.toUpperCase()) : undefined) ??
            0;
        return idxA - idxB;
    });
    return [...top, ...rest];
}

export function findCountryByCode(
    countries: readonly PiCountry[],
    code: string | null | undefined,
    codeField: 'code' | 'alpha3' = 'code',
): PiCountry | undefined {
    if (!code) return undefined;
    const normalized = code.trim().toUpperCase();
    return countries.find((c) => {
        const candidate = codeField === 'alpha3' ? c.alpha3 : c.code;
        return candidate?.toUpperCase() === normalized;
    });
}

export function decodeCountries(tuples: readonly PiCountryTuple[]): readonly PiCountry[] {
    return tuples.map(
        ([code, alpha3, name, nameVi, nationality, nationalityVi, dialCode, flag, isNat]) => ({
            code,
            alpha3: alpha3 || undefined,
            name,
            nameVi,
            nationality,
            nationalityVi,
            dialCode,
            flag,
            isNationality: isNat === 0 ? false : true,
        }),
    );
}

export function decodeVnProvinces(tuples: readonly PiVnProvinceTuple[]): readonly PiVnProvince[] {
    return tuples.map(([code, name, nameEn, wards]) => ({
        code,
        name,
        nameEn,
        wards: wards.map(([wCode, wName, wNameEn]) => ({
            code: wCode,
            name: wName,
            nameEn: wNameEn,
            provinceCode: code,
        })),
    }));
}

export function decodeVnOldProvinces(
    tuples: readonly PiVnOldProvinceTuple[],
): readonly PiVnOldProvince[] {
    return tuples.map(([code, name, districts]) => ({
        code,
        name,
        districts: districts.map(([dCode, dName, wards]) => ({
            code: dCode,
            name: dName,
            wards: wards.map(([wCode, wName]) => ({
                code: wCode,
                name: wName,
            })),
        })),
    }));
}

export function decodeVnAddressMappings(
    tuples: readonly PiVnMappingTuple[],
    notes: readonly string[],
): readonly PiVnAddressMapping[] {
    return tuples.map(
        ([oldProvinceCode, oldDistrictCode, oldWardCode, newProvinceCode, newWardCode, noteIdx]) => {
            const note = noteIdx !== undefined ? notes[noteIdx] : undefined;
            return note
                ? {
                      oldProvinceCode,
                      oldDistrictCode,
                      oldWardCode,
                      newProvinceCode,
                      newWardCode,
                      note,
                  }
                : {
                      oldProvinceCode,
                      oldDistrictCode,
                      oldWardCode,
                      newProvinceCode,
                      newWardCode,
                  };
        },
    );
}
