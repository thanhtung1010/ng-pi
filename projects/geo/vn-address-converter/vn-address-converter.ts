import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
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
import {
    DEFAULT_VN_CONVERTER_COPY_FEEDBACK_MS,
    DEFAULT_VN_CONVERTER_TRANSITION_MS,
} from './vn-address-converter.constant';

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
    private _applyTimer: ReturnType<typeof setTimeout> | null = null;
    private _applySeq = 0;
    private _initialDefaultApplied = false;
    private _destroyed = false;

    readonly oldProvinceCode = model<string | null>(null);
    readonly oldDistrictCode = model<string | null>(null);
    readonly oldWardCode = model<string | null>(null);
    readonly street = model<string>('');

    readonly showDefaultResult = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly showStreet = input(true, { transform: booleanAttribute });
    readonly showApplyButton = input(true, { transform: booleanAttribute });

    // Overridable labels, placeholders, and messages
    readonly sourceTitle = input<string>('Legacy 3-Tier Address');
    readonly resultTitle = input<string>('Post-2025 2-Tier Address');
    readonly oldProvinceLabel = input<string>('Province / City (Old)');
    readonly oldProvincePlaceholder = input<string>('Select old province');
    readonly oldDistrictLabel = input<string>('District (Old)');
    readonly oldDistrictPlaceholder = input<string>('Select old district');
    readonly oldWardLabel = input<string>('Ward / Commune (Old)');
    readonly oldWardPlaceholder = input<string>('Select old ward');
    readonly newProvinceLabel = input<string>('Province / City (Post-2025)');
    readonly newProvincePlaceholder = input<string>('Post-2025 province / city');
    readonly newWardLabel = input<string>('Ward / Commune (Post-2025)');
    readonly newWardPlaceholder = input<string>('Post-2025 ward / commune');
    readonly streetLabel = input<string>('Street / House number');
    readonly streetPlaceholder = input<string>('Enter street name and house number');
    readonly newStreetPlaceholder = input<string>('Street / house number');
    readonly searchPlaceholder = input<string>('Search...');
    readonly emptyText = input<string>('No options found');
    readonly loadingText = input<string>('Loading Vietnam administrative data...');
    readonly placeholderResultText = input<string>(
        'Select at least a legacy province and district, then click Apply to convert.',
    );
    readonly unmatchedText = input<string>(
        'No matching 2-tier administrative unit was found for this selection in the active dataset.',
    );
    readonly copyButtonText = input<string>('Copy');
    readonly copiedButtonText = input<string>('Copied');
    readonly applyButtonText = input<string>('Apply');

    readonly converted = output<PiVnConvertResult>();
    readonly applied = output<PiAddressValue>();

    protected readonly oldProvinces = signal<readonly PiVnOldProvince[]>([]);
    protected readonly result = signal<PiVnConvertResult | null>(null);
    protected readonly applying = signal(false);
    protected readonly copied = signal(false);

    protected readonly isLoading = computed(
        () =>
            this._geoData.oldProvincesLoading() ||
            this._geoData.newProvincesLoading() ||
            this._geoData.mappingsLoading(),
    );

    protected readonly canApply = computed(
        () =>
            !this.disabled() &&
            !this.applying() &&
            Boolean(this.oldProvinceCode() && this.oldDistrictCode()),
    );

    protected readonly hasMatchedResult = computed(() =>
        Boolean(this.result()?.matched && this.result()?.newAddress),
    );

    protected readonly isUnmatchedResult = computed(() => {
        const res = this.result();
        return Boolean(res && !res.matched);
    });

    protected readonly resultProvinceName = computed(() => {
        const res = this.result();
        return res?.matched && res.newAddress ? res.newAddress.provinceName : '';
    });

    protected readonly resultWardName = computed(() => {
        const res = this.result();
        return res?.matched && res.newAddress ? res.newAddress.wardName : '';
    });

    protected readonly resultStreet = computed(() => {
        const res = this.result();
        return res?.matched && res.newAddress ? (res.newAddress.street ?? '') : '';
    });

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

    protected readonly rootClasses = computed(() => {
        const classes = ['pi-vn-address-converter'];
        if (this.disabled()) classes.push('pi-vn-address-converter--disabled');
        if (this.hasMatchedResult()) classes.push('pi-vn-address-converter--matched');
        return classes.join(' ');
    });

    protected readonly resultSectionClasses = computed(() =>
        this.applying()
            ? 'pi-vn-converter-section pi-vn-converter-section--result pi-vn-converter-section--loading'
            : 'pi-vn-converter-section pi-vn-converter-section--result',
    );

    protected readonly arrowGroupClasses = computed(() =>
        this.hasMatchedResult()
            ? 'pi-vn-converter-arrows pi-vn-converter-arrows--desktop pi-vn-converter-arrows--active'
            : 'pi-vn-converter-arrows pi-vn-converter-arrows--desktop',
    );

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
            if (this._applyTimer !== null) {
                clearTimeout(this._applyTimer);
                this._applyTimer = null;
            }
        });

        afterNextRender(() => {
            void this._loadOldProvinces();
        });

        effect(() => {
            const shouldShowDefault = this.showDefaultResult();
            const p = this.oldProvinceCode();
            const d = this.oldDistrictCode();
            if (!shouldShowDefault || this._initialDefaultApplied || !p || !d) return;
            this._initialDefaultApplied = true;
            void this._runConversion(false);
        });
    }

    protected onOldProvinceChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' && code.length > 0 ? code : null;
        this.oldProvinceCode.set(next);
        this.oldDistrictCode.set(null);
        this.oldWardCode.set(null);
        if (!next) {
            this.result.set(null);
        }
    }

    protected onOldDistrictChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' && code.length > 0 ? code : null;
        this.oldDistrictCode.set(next);
        this.oldWardCode.set(null);
    }

    protected onOldWardChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' && code.length > 0 ? code : null;
        this.oldWardCode.set(next);
    }

    protected onStreetChange(val: string): void {
        this.street.set(val);
    }

    protected onApply(): void {
        if (!this.canApply()) return;
        void this._runConversion(true);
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
            }, DEFAULT_VN_CONVERTER_COPY_FEEDBACK_MS);
        } catch {
            // Clipboard API may be unavailable in restricted contexts
        }
    }

    private async _loadOldProvinces(): Promise<void> {
        const data = await this._geoData.getVnOldProvinces();
        if (!this._destroyed) {
            this.oldProvinces.set(data);
        }
    }

    private async _runConversion(withTransition: boolean): Promise<void> {
        const p = this.oldProvinceCode();
        const d = this.oldDistrictCode();
        const w = this.oldWardCode();
        if (!p || !d) {
            this.result.set(null);
            return;
        }

        const seq = ++this._applySeq;

        if (withTransition) {
            this.applying.set(true);
            if (this._applyTimer !== null) {
                clearTimeout(this._applyTimer);
                this._applyTimer = null;
            }
        }

        const transitionDelay = withTransition
            ? new Promise<void>((resolve) => {
                  this._applyTimer = setTimeout(() => {
                      this._applyTimer = null;
                      resolve();
                  }, DEFAULT_VN_CONVERTER_TRANSITION_MS);
              })
            : Promise.resolve();

        const [res] = await Promise.all([
            this._geoData.convertOldToNew(p, d, w, this.street()),
            transitionDelay,
        ]);

        if (this._destroyed || seq !== this._applySeq) {
            return;
        }

        this.applying.set(false);
        this.result.set(res);

        if (res) {
            this.converted.emit(res);
            if (withTransition && res.matched && res.newAddress) {
                this.applied.emit({
                    countryCode: 'VN',
                    provinceCode: res.newAddress.provinceCode,
                    provinceName: res.newAddress.provinceName,
                    wardCode: res.newAddress.wardCode,
                    wardName: res.newAddress.wardName,
                    addressLine1: res.newAddress.street ?? '',
                });
            }
        }
    }
}
