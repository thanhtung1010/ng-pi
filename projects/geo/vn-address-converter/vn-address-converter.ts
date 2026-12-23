import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
    signal,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { InputComponent } from '@ng-pi/data-entry/input';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import {
    PiAddressValue,
    PiGeoDataService,
    PiVnConvertResult,
    PiVnOldProvince,
} from '@ng-pi/geo';

@Component({
    selector: 'pi-vn-address-converter',
    imports: [ButtonComponent, IconComponent, InputComponent, PiSelect],
    templateUrl: './vn-address-converter.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-vn-address-converter-host',
    },
})
export class PiVnAddressConverter {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _geoData = inject(PiGeoDataService);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;
    private _destroyed = false;

    readonly disabled = input(false, { transform: booleanAttribute });
    readonly showStreet = input(true, { transform: booleanAttribute });
    readonly showApplyButton = input(true, { transform: booleanAttribute });

    // Overridable labels, placeholders, and messages
    readonly sourceTitle = input<string>('Legacy 3-Tier Address');
    readonly resultTitle = input<string>('New 2-Tier Administrative Unit');
    readonly oldProvinceLabel = input<string>('Province / City (Old)');
    readonly oldProvincePlaceholder = input<string>('Select old province');
    readonly oldDistrictLabel = input<string>('District (Old)');
    readonly oldDistrictPlaceholder = input<string>('Select old district');
    readonly oldWardLabel = input<string>('Ward / Commune (Old)');
    readonly oldWardPlaceholder = input<string>('Select old ward');
    readonly streetLabel = input<string>('Street / House number');
    readonly streetPlaceholder = input<string>('Enter street name and house number');
    readonly searchPlaceholder = input<string>('Search...');
    readonly emptyText = input<string>('No options found');
    readonly loadingText = input<string>('Loading Vietnam administrative data...');
    readonly placeholderResultText = input<string>('Select an old province, district, and ward to preview the 2-tier equivalent.');
    readonly unmatchedText = input<string>('No matching 2-tier administrative unit was found for this selection in the active dataset.');
    readonly copyButtonText = input<string>('Copy');
    readonly copiedButtonText = input<string>('Copied');
    readonly applyButtonText = input<string>('Apply to Address');

    readonly converted = output<PiVnConvertResult>();
    readonly applied = output<PiAddressValue>();

    protected readonly oldProvinces = signal<readonly PiVnOldProvince[]>([]);
    protected readonly oldProvinceCode = signal<string | null>(null);
    protected readonly oldDistrictCode = signal<string | null>(null);
    protected readonly oldWardCode = signal<string | null>(null);
    protected readonly street = signal<string>('');
    protected readonly result = signal<PiVnConvertResult | null>(null);
    protected readonly copied = signal(false);

    protected readonly isLoading = computed(
        () =>
            this._geoData.oldProvincesLoading() ||
            this._geoData.newProvincesLoading() ||
            this._geoData.mappingsLoading(),
    );

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });

        afterNextRender(() => {
            void this._loadOldProvinces();
        });
    }

    protected readonly oldProvinceOptions = computed<readonly IPiSelectOption[]>(() =>
        this.oldProvinces().map((p) => ({
            value: p.code,
            label: p.name,
        })),
    );

    protected readonly selectedOldProvince = computed(() => {
        const code = this.oldProvinceCode();
        if (!code) return undefined;
        return this.oldProvinces().find((p) => p.code === code);
    });

    protected readonly oldDistrictOptions = computed<readonly IPiSelectOption[]>(() => {
        const prov = this.selectedOldProvince();
        if (!prov) return [];
        return prov.districts.map((d) => ({
            value: d.code,
            label: d.name,
        }));
    });

    protected readonly selectedOldDistrict = computed(() => {
        const prov = this.selectedOldProvince();
        const code = this.oldDistrictCode();
        if (!prov || !code) return undefined;
        return prov.districts.find((d) => d.code === code);
    });

    protected readonly oldWardOptions = computed<readonly IPiSelectOption[]>(() => {
        const dist = this.selectedOldDistrict();
        if (!dist) return [];
        return dist.wards.map((w) => ({
            value: w.code,
            label: w.name,
        }));
    });

    protected readonly formattedNewAddress = computed(() => {
        const res = this.result();
        if (!res?.matched || !res.newAddress) return '';
        const parts = [
            res.newAddress.street,
            res.newAddress.wardName,
            res.newAddress.provinceName,
        ].filter((part): part is string => Boolean(part && part.trim()));
        return parts.join(', ');
    });

    protected readonly rootClasses = computed(() =>
        this.disabled() ? 'pi-vn-address-converter pi-vn-address-converter--disabled' : 'pi-vn-address-converter',
    );

    protected onOldProvinceChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' ? code : null;
        this.oldProvinceCode.set(next);
        this.oldDistrictCode.set(null);
        this.oldWardCode.set(null);
        this.result.set(null);
    }

    protected onOldDistrictChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' ? code : null;
        this.oldDistrictCode.set(next);
        this.oldWardCode.set(null);
        this.result.set(null);
    }

    protected onOldWardChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' ? code : null;
        this.oldWardCode.set(next);
        void this._runConversion();
    }

    protected onStreetChange(val: string): void {
        this.street.set(val);
        if (this.oldProvinceCode() && this.oldDistrictCode() && this.oldWardCode()) {
            void this._runConversion();
        }
    }

    protected async copyNewAddress(): Promise<void> {
        const text = this.formattedNewAddress();
        if (!text || !isPlatformBrowser(this._platformId)) return;

        try {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
                return;
            }
            await navigator.clipboard.writeText(text);
            if (this._destroyed) return;
            this.copied.set(true);
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
            }
            this._copyTimer = setTimeout(() => {
                this._copyTimer = null;
                this.copied.set(false);
            }, 1800);
        } catch {
            // Clipboard API may be unavailable in restricted contexts
        }
    }

    protected applyToAddress(): void {
        const res = this.result();
        if (!res?.matched || !res.newAddress) return;

        this.applied.emit({
            countryCode: 'VN',
            provinceCode: res.newAddress.provinceCode,
            provinceName: res.newAddress.provinceName,
            wardCode: res.newAddress.wardCode,
            wardName: res.newAddress.wardName,
            addressLine1: res.newAddress.street ?? '',
        });
    }

    private async _loadOldProvinces(): Promise<void> {
        const data = await this._geoData.getVnOldProvinces();
        this.oldProvinces.set(data);
    }

    private async _runConversion(): Promise<void> {
        const p = this.oldProvinceCode();
        const d = this.oldDistrictCode();
        const w = this.oldWardCode();
        if (!p || !d || !w) {
            this.result.set(null);
            return;
        }

        const res = await this._geoData.convertOldToNew(p, d, w, this.street());
        this.result.set(res);
        if (res) {
            this.converted.emit(res);
        }
    }
}
