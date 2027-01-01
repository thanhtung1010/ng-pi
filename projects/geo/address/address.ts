import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { InputComponent } from '@ng-pi/data-entry/input';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import {
    PiAddressValue,
    PiCountry,
    PiGeoDataService,
    PiGeoLocale,
    PiGeoStatus,
    PiVnProvince,
    findCountryByCode,
} from '@ng-pi/geo';
import { PiCountrySelect } from '@ng-pi/geo/country-select';

@Component({
    selector: 'pi-address',
    imports: [InputComponent, PiSelect, PiCountrySelect],
    templateUrl: './address.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiAddress),
            multi: true,
        },
    ],
    host: {
        class: 'pi-address-host',
        '[attr.aria-invalid]': 'isInvalid() ? "true" : null',
    },
})
export class PiAddress implements ControlValueAccessor, FormValueControl<PiAddressValue | null> {
    private readonly _geoData = inject(PiGeoDataService);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly value = model<PiAddressValue | null>(null);
    readonly defaultCountry = input<string>('VN');
    readonly locale = input<PiGeoLocale>('en');
    readonly showCountry = input(true, { transform: booleanAttribute });
    readonly showAddressLine2 = input(true, { transform: booleanAttribute });
    readonly preferredCountries = input<readonly string[]>(['VN', 'SG']);
    readonly countries = input<readonly PiCountry[] | undefined>(undefined);
    readonly size = input<'sm' | 'md' | 'lg'>('md');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly status = input<PiGeoStatus>('default');

    // Overridable labels & placeholders
    readonly countryLabel = input<string>('Country / Region');
    readonly countryPlaceholder = input<string>('Select country');
    readonly provinceLabel = input<string>('Province / City');
    readonly provincePlaceholder = input<string>('Select province or city');
    readonly wardLabel = input<string>('Ward / Commune');
    readonly wardPlaceholder = input<string>('Select ward or commune');
    readonly streetLabel = input<string>('Street / House number');
    readonly streetPlaceholder = input<string>('Enter street name and house number');
    readonly addressLine1Label = input<string>('Address Line 1');
    readonly addressLine1Placeholder = input<string>('Street address, P.O. box');
    readonly addressLine2Label = input<string>('Building / Unit (Optional)');
    readonly addressLine2Placeholder = input<string>('Apartment, suite, floor, building');
    readonly cityLabel = input<string>('City');
    readonly cityPlaceholder = input<string>('Enter city');
    readonly stateLabel = input<string>('State / Region');
    readonly statePlaceholder = input<string>('Enter state or region');
    readonly postalCodeLabel = input<string>('Postal Code');
    readonly postalCodePlaceholder = input<string>('Enter postal code');
    readonly searchPlaceholder = input<string>('Search...');
    readonly emptyText = input<string>('No options found');
    readonly loadingText = input<string>('Loading administrative data...');

    readonly countryChange = output<string>();
    readonly formattedAddressChange = output<string>();
    readonly touch = output<void>();

    protected readonly countryCode = signal<string>('VN');
    protected readonly provinceCode = signal<string | null>(null);
    protected readonly wardCode = signal<string | null>(null);
    protected readonly stateOrRegion = signal<string>('');
    protected readonly city = signal<string>('');
    protected readonly postalCode = signal<string>('');
    protected readonly addressLine1 = signal<string>('');
    protected readonly addressLine2 = signal<string>('');
    protected readonly vnProvinces = signal<readonly PiVnProvince[]>([]);
    protected readonly vnLoading = this._geoData.newProvincesLoading;

    private readonly _cvaDisabled = signal(false);
    private _initializedCountry = false;
    private _vnProvincesLoaded = false;
    private _onChange: (value: PiAddressValue | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        afterNextRender(() => {
            if (this._isBrowser && this.countries() === undefined) {
                void this._geoData.getCountries();
            }
        });

        effect(() => {
            const def = this.defaultCountry().toUpperCase() || 'VN';
            if (!this._initializedCountry) {
                this._initializedCountry = true;
                this.countryCode.set(def);
            }
        });

        effect(() => {
            if (this._isBrowser && this.isVnMode() && !this._vnProvincesLoaded) {
                this._vnProvincesLoaded = true;
                void this._ensureVnProvinces();
            }
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isControlDisabled = computed(() => this.isDisabled() || this.readonly());
    protected readonly isCountryLoading = computed(
        () => this.loading() || (this.countries() === undefined && this._geoData.countriesLoading()),
    );
    protected readonly isVnLoading = computed(() => this.loading() || this.vnLoading());
    protected readonly isVnMode = computed(() => this.countryCode().toUpperCase() === 'VN');
    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');
    protected readonly inputStatus = computed<'' | 'error' | 'warning'>(() => {
        const s = this.status();
        return s === 'default' ? '' : s;
    });

    protected readonly provinceOptions = computed<readonly IPiSelectOption[]>(() => {
        const isVi = this.locale() === 'vi';
        return this.vnProvinces().map((p) => ({
            value: p.code,
            label: isVi ? p.name : (p.nameEn ?? p.name),
        }));
    });

    protected readonly selectedProvince = computed(() => {
        const code = this.provinceCode();
        if (!code) return undefined;
        return this.vnProvinces().find((p) => p.code === code);
    });

    protected readonly wardOptions = computed<readonly IPiSelectOption[]>(() => {
        const prov = this.selectedProvince();
        if (!prov) return [];
        const isVi = this.locale() === 'vi';
        return prov.wards.map((w) => ({
            value: w.code,
            label: isVi ? w.name : (w.nameEn ?? w.name),
        }));
    });

    protected readonly rootClasses = computed(() => {
        const classes = ['pi-address', `pi-address--${this.size()}`];
        if (this.isDisabled()) classes.push('pi-address--disabled');
        if (this.isInvalid()) classes.push('pi-address--error');
        else if (this.status() === 'warning') classes.push('pi-address--warning');
        return classes.join(' ');
    });

    writeValue(val: PiAddressValue | null): void {
        if (!val) {
            const def = this.defaultCountry().toUpperCase() || 'VN';
            this.countryCode.set(def);
            this.provinceCode.set(null);
            this.wardCode.set(null);
            this.stateOrRegion.set('');
            this.city.set('');
            this.postalCode.set('');
            this.addressLine1.set('');
            this.addressLine2.set('');
            return;
        }

        this._initializedCountry = true;
        this.countryCode.set((val.countryCode || this.defaultCountry() || 'VN').toUpperCase());
        this.provinceCode.set(val.provinceCode ?? null);
        this.wardCode.set(val.wardCode ?? null);
        this.stateOrRegion.set(val.stateOrRegion ?? '');
        this.city.set(val.city ?? '');
        this.postalCode.set(val.postalCode ?? '');
        this.addressLine1.set(val.addressLine1 ?? '');
        this.addressLine2.set(val.addressLine2 ?? '');
    }

    registerOnChange(fn: (value: PiAddressValue | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onCountryChange(code: string | null): void {
        const next = (code || this.defaultCountry() || 'VN').toUpperCase();
        if (next === this.countryCode()) return;

        this.countryCode.set(next);
        this.provinceCode.set(null);
        this.wardCode.set(null);
        this.stateOrRegion.set('');
        this.city.set('');
        this.postalCode.set('');
        this.countryChange.emit(next);
        this._emitValue();
    }

    protected onProvinceChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' ? code : null;
        this.provinceCode.set(next);
        this.wardCode.set(null);
        this._emitValue();
    }

    protected onWardChange(code: string | readonly string[] | null): void {
        const next = typeof code === 'string' ? code : null;
        this.wardCode.set(next);
        this._emitValue();
    }

    protected onAddressLine1Change(val: string): void {
        this.addressLine1.set(val);
        this._emitValue();
    }

    protected onAddressLine2Change(val: string): void {
        this.addressLine2.set(val);
        this._emitValue();
    }

    protected onCityChange(val: string): void {
        this.city.set(val);
        this._emitValue();
    }

    protected onStateChange(val: string): void {
        this.stateOrRegion.set(val);
        this._emitValue();
    }

    protected onPostalCodeChange(val: string): void {
        this.postalCode.set(val);
        this._emitValue();
    }

    private async _ensureVnProvinces(): Promise<void> {
        const data = await this._geoData.getVnNewProvinces();
        this.vnProvinces.set(data);
    }

    private _emitValue(): void {
        const cc = this.countryCode();
        const isVi = this.locale() === 'vi';
        const line1 = this.addressLine1();
        const line2 = this.addressLine2().trim() || undefined;

        let value: PiAddressValue;
        const parts: string[] = [];

        if (cc === 'VN') {
            const prov = this.selectedProvince();
            const ward = prov?.wards.find((w) => w.code === this.wardCode());
            const provinceName = prov ? (isVi ? prov.name : (prov.nameEn ?? prov.name)) : undefined;
            const wardName = ward ? (isVi ? ward.name : (ward.nameEn ?? ward.name)) : undefined;

            value = {
                countryCode: cc,
                provinceCode: prov?.code ?? this.provinceCode() ?? undefined,
                provinceName,
                wardCode: ward?.code ?? this.wardCode() ?? undefined,
                wardName,
                addressLine1: line1,
                addressLine2: line2,
            };

            if (line1.trim()) parts.push(line1.trim());
            if (line2) parts.push(line2);
            if (wardName) parts.push(wardName);
            if (provinceName) parts.push(provinceName);
        } else {
            const cityVal = this.city().trim() || undefined;
            const stateVal = this.stateOrRegion().trim() || undefined;
            const postalVal = this.postalCode().trim() || undefined;

            value = {
                countryCode: cc,
                city: cityVal,
                stateOrRegion: stateVal,
                postalCode: postalVal,
                addressLine1: line1,
                addressLine2: line2,
            };

            if (line1.trim()) parts.push(line1.trim());
            if (line2) parts.push(line2);
            if (cityVal) parts.push(cityVal);
            if (stateVal) parts.push(stateVal);
            if (postalVal) parts.push(postalVal);
        }

        const countryList = this.countries() ?? this._geoData.countries();
        const country = findCountryByCode(countryList, cc);
        if (country) {
            parts.push(isVi ? country.nameVi : country.name);
        }

        this.value.set(value);
        this._onChange(value);
        this._onTouched();
        this.touch.emit();
        this.formattedAddressChange.emit(parts.join(', '));
    }
}
