import { PiCountry } from './geo.types';

/**
 * Empty default fallback; provide full country metadata via `providePiGeo({ countriesUrl })`.
 */
export const PI_COUNTRIES: readonly PiCountry[] = [];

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
