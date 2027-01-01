import { isPlatformBrowser } from '@angular/common';
import {
    EnvironmentProviders,
    Injectable,
    PLATFORM_ID,
    inject,
    makeEnvironmentProviders,
    signal,
} from '@angular/core';
import { PI_COUNTRIES } from './data/countries.data';
import { PI_GEO_CONFIG } from './geo.constant';
import {
    PiCountry,
    PiGeoConfig,
    PiVnAddressMapping,
    PiVnConvertResult,
    PiVnOldProvince,
    PiVnProvince,
} from './geo.types';

export function providePiGeo(config?: PiGeoConfig): EnvironmentProviders {
    return makeEnvironmentProviders([
        {
            provide: PI_GEO_CONFIG,
            useValue: config ?? {},
        },
    ]);
}

@Injectable({ providedIn: 'root' })
export class PiGeoDataService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _config = inject(PI_GEO_CONFIG, { optional: true }) ?? {};

    private _countriesPromise: Promise<readonly PiCountry[]> | null = null;
    private _nationalitiesPromise: Promise<readonly PiCountry[]> | null = null;
    private _newProvincesPromise: Promise<readonly PiVnProvince[]> | null = null;
    private _oldProvincesPromise: Promise<readonly PiVnOldProvince[]> | null = null;
    private _mappingsPromise: Promise<readonly PiVnAddressMapping[]> | null = null;

    readonly countries = signal<readonly PiCountry[]>(PI_COUNTRIES);
    readonly nationalities = signal<readonly PiCountry[]>(
        PI_COUNTRIES.filter((c) => c.isNationality !== false),
    );
    readonly countriesLoading = signal(false);
    readonly nationalitiesLoading = signal(false);
    readonly newProvincesLoading = signal(false);
    readonly oldProvincesLoading = signal(false);
    readonly mappingsLoading = signal(false);

    getCountries(): Promise<readonly PiCountry[]> {
        if (!this._countriesPromise) {
            this._countriesPromise = this._loadDataset(
                this.countriesLoading,
                this._config.loadCountries,
                this._config.countriesUrl,
                () => Promise.resolve(PI_COUNTRIES),
            ).then((data) => {
                this.countries.set(data);
                return data;
            });
        }
        return this._countriesPromise;
    }

    getNationalities(): Promise<readonly PiCountry[]> {
        if (!this._nationalitiesPromise) {
            if (this._config.loadNationalities || this._config.nationalitiesUrl) {
                this._nationalitiesPromise = this._loadDataset(
                    this.nationalitiesLoading,
                    this._config.loadNationalities,
                    this._config.nationalitiesUrl,
                    () => Promise.resolve(PI_COUNTRIES),
                ).then((data) => {
                    const filtered = data.filter((c) => c.isNationality !== false);
                    this.nationalities.set(filtered);
                    return filtered;
                });
            } else {
                this._nationalitiesPromise = this.getCountries().then((list) => {
                    const filtered = list.filter((c) => c.isNationality !== false);
                    this.nationalities.set(filtered);
                    return filtered;
                });
            }
        }
        return this._nationalitiesPromise;
    }

    getVnNewProvinces(): Promise<readonly PiVnProvince[]> {
        if (!this._newProvincesPromise) {
            this._newProvincesPromise = this._loadDataset(
                this.newProvincesLoading,
                this._config.loadVnNew,
                this._config.vnNewUrl,
                () => import('./data/vn-new.data').then((m) => m.PI_VN_PROVINCES),
            );
        }
        return this._newProvincesPromise;
    }

    getVnOldProvinces(): Promise<readonly PiVnOldProvince[]> {
        if (!this._oldProvincesPromise) {
            this._oldProvincesPromise = this._loadDataset(
                this.oldProvincesLoading,
                this._config.loadVnOld,
                this._config.vnOldUrl,
                () => import('./data/vn-old.data').then((m) => m.PI_VN_OLD_PROVINCES),
            );
        }
        return this._oldProvincesPromise;
    }

    getVnMappings(): Promise<readonly PiVnAddressMapping[]> {
        if (!this._mappingsPromise) {
            this._mappingsPromise = this._loadDataset(
                this.mappingsLoading,
                this._config.loadVnMappings,
                this._config.vnMappingUrl,
                () => import('./data/vn-mapping.data').then((m) => m.PI_VN_ADDRESS_MAPPINGS),
            );
        }
        return this._mappingsPromise;
    }

    async convertOldToNew(
        oldProvinceCode: string,
        oldDistrictCode: string,
        oldWardCode?: string | null,
        street?: string,
    ): Promise<PiVnConvertResult | null> {
        if (!oldProvinceCode || !oldDistrictCode) {
            return null;
        }

        const [oldProvinces, newProvinces, mappings] = await Promise.all([
            this.getVnOldProvinces(),
            this.getVnNewProvinces(),
            this.getVnMappings(),
        ]);

        const normalizedWardCode = oldWardCode?.trim() || '';
        const oldProv = oldProvinces.find((p) => p.code === oldProvinceCode);
        const oldDist = oldProv?.districts.find((d) => d.code === oldDistrictCode);
        const oldWard = normalizedWardCode
            ? oldDist?.wards.find((w) => w.code === normalizedWardCode)
            : undefined;

        const oldAddress = {
            provinceCode: oldProvinceCode,
            provinceName: oldProv?.name ?? oldProvinceCode,
            districtCode: oldDistrictCode,
            districtName: oldDist?.name ?? oldDistrictCode,
            wardCode: normalizedWardCode,
            wardName: oldWard?.name ?? normalizedWardCode,
            street: street?.trim() || undefined,
        };

        let mapping: PiVnAddressMapping | undefined;
        let districtFallbackNote: string | undefined;

        if (normalizedWardCode) {
            mapping = mappings.find(
                (m) =>
                    m.oldProvinceCode === oldProvinceCode &&
                    m.oldDistrictCode === oldDistrictCode &&
                    m.oldWardCode === normalizedWardCode,
            );
        } else {
            const districtMappings = mappings.filter(
                (m) =>
                    m.oldProvinceCode === oldProvinceCode &&
                    m.oldDistrictCode === oldDistrictCode,
            );
            mapping = districtMappings[0];
            if (districtMappings.length > 0) {
                const uniqueNewWards = new Set(districtMappings.map((m) => m.newWardCode));
                if (uniqueNewWards.size > 1) {
                    districtFallbackNote =
                        'District maps to multiple post-2025 wards; select a legacy ward for exact ward precision.';
                }
            }
        }

        if (!mapping) {
            return {
                oldAddress,
                newAddress: null,
                matched: false,
            };
        }

        const newProv = newProvinces.find((p) => p.code === mapping.newProvinceCode);
        const newWard = newProv?.wards.find((w) => w.code === mapping.newWardCode);

        return {
            oldAddress,
            newAddress: {
                provinceCode: mapping.newProvinceCode,
                provinceName: newProv?.name ?? mapping.newProvinceCode,
                wardCode: mapping.newWardCode,
                wardName: newWard?.name ?? mapping.newWardCode,
                street: street?.trim() || undefined,
            },
            matched: Boolean(newProv && newWard),
            note: districtFallbackNote ?? mapping.note,
        };
    }

    private async _loadDataset<T>(
        loadingSignal: ReturnType<typeof signal<boolean>>,
        customLoader: (() => Promise<readonly T[]>) | undefined,
        url: string | undefined,
        loadBuiltin: () => Promise<readonly T[]>,
    ): Promise<readonly T[]> {
        loadingSignal.set(true);
        try {
            if (customLoader) {
                return await customLoader();
            }
            if (url && isPlatformBrowser(this._platformId)) {
                if (!this._isSafeUrl(url)) {
                    return await loadBuiltin();
                }
                const res = await fetch(url);
                if (!res.ok) {
                    throw new Error(`Failed to fetch geo dataset from ${url}: ${res.status}`);
                }
                const parsed: unknown = await res.json();
                if (!Array.isArray(parsed)) {
                    throw new Error(`Invalid geo dataset payload from ${url}: expected array`);
                }
                return parsed as readonly T[];
            }
            return await loadBuiltin();
        } catch {
            return await loadBuiltin();
        } finally {
            loadingSignal.set(false);
        }
    }

    private _isSafeUrl(url: string): boolean {
        const trimmed = url.trim();
        if (!trimmed) return false;
        if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
            return true;
        }
        try {
            const parsed = new URL(trimmed);
            return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
            return false;
        }
    }
}
