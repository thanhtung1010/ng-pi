import { isPlatformBrowser } from '@angular/common';
import {
    EnvironmentProviders,
    Injectable,
    InjectionToken,
    PLATFORM_ID,
    inject,
    makeEnvironmentProviders,
    signal,
} from '@angular/core';
import {
    PiCountry,
    PiGeoConfig,
    PiVnAddressMapping,
    PiVnConvertResult,
    PiVnOldProvince,
    PiVnProvince,
} from './geo.types';
import {
    PI_VN_MAPPING_SAMPLE,
    PI_VN_NEW_SAMPLE,
    PI_VN_OLD_SAMPLE,
} from './vn-sample.data';

export const PI_GEO_CONFIG = new InjectionToken<PiGeoConfig>('PI_GEO_CONFIG');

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

    readonly countries = signal<readonly PiCountry[]>([]);
    readonly nationalities = signal<readonly PiCountry[]>([]);
    readonly countriesLoading = signal(false);
    readonly nationalitiesLoading = signal(false);
    readonly newProvincesLoading = signal(false);
    readonly oldProvincesLoading = signal(false);
    readonly mappingsLoading = signal(false);

    getCountries(): Promise<readonly PiCountry[]> {
        if (!isPlatformBrowser(this._platformId)) {
            return Promise.resolve([]);
        }
        if (!this._countriesPromise) {
            this._countriesPromise = this._loadDataset(
                this.countriesLoading,
                this._config.loadCountries,
                this._config.countriesUrl,
                [],
            ).then((data) => {
                this.countries.set(data);
                return data;
            });
        }
        return this._countriesPromise;
    }

    getNationalities(): Promise<readonly PiCountry[]> {
        if (!isPlatformBrowser(this._platformId)) {
            return Promise.resolve([]);
        }
        if (!this._nationalitiesPromise) {
            if (this._config.loadNationalities || this._config.nationalitiesUrl) {
                this._nationalitiesPromise = this._loadDataset(
                    this.nationalitiesLoading,
                    this._config.loadNationalities,
                    this._config.nationalitiesUrl,
                    [],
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
        if (!isPlatformBrowser(this._platformId)) {
            return Promise.resolve(PI_VN_NEW_SAMPLE);
        }
        if (!this._newProvincesPromise) {
            this._newProvincesPromise = this._loadDataset(
                this.newProvincesLoading,
                this._config.loadVnNew,
                this._config.vnNewUrl,
                PI_VN_NEW_SAMPLE,
            );
        }
        return this._newProvincesPromise;
    }

    getVnOldProvinces(): Promise<readonly PiVnOldProvince[]> {
        if (!isPlatformBrowser(this._platformId)) {
            return Promise.resolve(PI_VN_OLD_SAMPLE);
        }
        if (!this._oldProvincesPromise) {
            this._oldProvincesPromise = this._loadDataset(
                this.oldProvincesLoading,
                this._config.loadVnOld,
                this._config.vnOldUrl,
                PI_VN_OLD_SAMPLE,
            );
        }
        return this._oldProvincesPromise;
    }

    getVnMappings(): Promise<readonly PiVnAddressMapping[]> {
        if (!isPlatformBrowser(this._platformId)) {
            return Promise.resolve(PI_VN_MAPPING_SAMPLE);
        }
        if (!this._mappingsPromise) {
            this._mappingsPromise = this._loadDataset(
                this.mappingsLoading,
                this._config.loadVnMappings,
                this._config.vnMappingUrl,
                PI_VN_MAPPING_SAMPLE,
            );
        }
        return this._mappingsPromise;
    }

    async convertOldToNew(
        oldProvinceCode: string,
        oldDistrictCode: string,
        oldWardCode: string,
        street?: string,
    ): Promise<PiVnConvertResult | null> {
        if (!oldProvinceCode || !oldDistrictCode || !oldWardCode) {
            return null;
        }

        const [oldProvinces, newProvinces, mappings] = await Promise.all([
            this.getVnOldProvinces(),
            this.getVnNewProvinces(),
            this.getVnMappings(),
        ]);

        const oldProv = oldProvinces.find((p) => p.code === oldProvinceCode);
        const oldDist = oldProv?.districts.find((d) => d.code === oldDistrictCode);
        const oldWard = oldDist?.wards.find((w) => w.code === oldWardCode);

        const oldAddress = {
            provinceCode: oldProvinceCode,
            provinceName: oldProv?.name ?? oldProvinceCode,
            districtCode: oldDistrictCode,
            districtName: oldDist?.name ?? oldDistrictCode,
            wardCode: oldWardCode,
            wardName: oldWard?.name ?? oldWardCode,
            street: street?.trim() || undefined,
        };

        const mapping = mappings.find(
            (m) =>
                m.oldProvinceCode === oldProvinceCode &&
                m.oldDistrictCode === oldDistrictCode &&
                m.oldWardCode === oldWardCode,
        );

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
            note: mapping.note,
        };
    }

    private async _loadDataset<T>(
        loadingSignal: ReturnType<typeof signal<boolean>>,
        customLoader: (() => Promise<readonly T[]>) | undefined,
        url: string | undefined,
        fallback: readonly T[],
    ): Promise<readonly T[]> {
        loadingSignal.set(true);
        try {
            if (customLoader) {
                return await customLoader();
            }
            if (url && isPlatformBrowser(this._platformId)) {
                if (!this._isSafeUrl(url)) {
                    return fallback;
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
            return fallback;
        } catch {
            return fallback;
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
