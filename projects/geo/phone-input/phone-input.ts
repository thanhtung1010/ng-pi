import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import {
    PI_PHONE_RULES,
    PiCountry,
    PiGeoDataService,
    PiGeoLocale,
    PiGeoStatus,
    PiPhoneValue,
    findCountryByCode,
    sortCountriesWithPreferred,
} from '@ng-pi/geo';
import type { CountryCode } from 'libphonenumber-js/min';

type PhoneLibModule = typeof import('libphonenumber-js/min');

interface IPiPhoneCountrySelectOption extends IPiSelectOption {
    readonly data: PiCountry;
}

@Component({
    selector: 'pi-phone-input',
    imports: [PiSelect],
    templateUrl: './phone-input.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiPhoneInput),
            multi: true,
        },
    ],
    host: {
        class: 'pi-phone-input-host',
    },
})
export class PiPhoneInput implements ControlValueAccessor, FormValueControl<string> {
    private readonly _geoData = inject(PiGeoDataService);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private _phoneLibPromise: Promise<PhoneLibModule> | null = null;
    private readonly _phoneLib = signal<PhoneLibModule | null>(null);

    readonly value = model<string>('');
    readonly defaultCountry = input<string>('VN');
    readonly locale = input<PiGeoLocale>('en');
    readonly preferredCountries = input<readonly string[]>(['VN', 'SG']);
    readonly countries = input<readonly PiCountry[] | undefined>(undefined);
    readonly showFlag = input(true, { transform: booleanAttribute });
    readonly size = input<'sm' | 'md' | 'lg'>('md');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly status = input<PiGeoStatus>('default');
    readonly placeholder = input<string>('Enter phone number');
    readonly searchPlaceholder = input<string>('Search country or dial code...');
    readonly emptyText = input<string>('No country found');
    readonly countryButtonAriaLabel = input<string>('Select country code');

    readonly phoneMetaChange = output<PiPhoneValue>();
    readonly countryChange = output<string>();
    readonly touch = output<void>();

    protected readonly displayValue = signal('');
    protected readonly selectedCountryCode = signal<string | null>(null);
    private readonly _cvaDisabled = signal(false);

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        afterNextRender(() => {
            if (this._isBrowser && this.countries() === undefined) {
                void this._geoData.getCountries();
            }
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isLoading = computed(
        () => this.loading() || (this.countries() === undefined && this._geoData.countriesLoading()),
    );
    protected readonly isCountrySelectDisabled = computed(() => this.isDisabled() || this.readonly());

    protected readonly resolvedCountries = computed<readonly PiCountry[]>(
        () => this.countries() ?? this._geoData.countries(),
    );

    protected readonly activeCountryCode = computed(
        () => (this.selectedCountryCode() ?? this.defaultCountry() ?? 'VN').toUpperCase(),
    );

    protected readonly activeCountry = computed<PiCountry>(() => {
        const list = this.resolvedCountries();
        const code = this.activeCountryCode();
        const found = findCountryByCode(list, code) ?? findCountryByCode(list, 'VN') ?? list[0];
        if (found) return found;
        const rule = PI_PHONE_RULES[code];
        const lib = this._phoneLib();
        const dialNum =
            lib && lib.isSupportedCountry(code) ? lib.getCountryCallingCode(code) : '';
        return {
            code,
            name: code,
            nameVi: code,
            nationality: code,
            nationalityVi: code,
            dialCode: dialNum ? `+${dialNum}` : (rule?.dialCode ?? '+84'),
            flag: '🇻🇳',
        };
    });

    protected readonly orderedCountries = computed(() =>
        sortCountriesWithPreferred(this.resolvedCountries(), this.preferredCountries()),
    );

    protected readonly countryOptions = computed<readonly IPiPhoneCountrySelectOption[]>(() => {
        const isVi = this.locale() === 'vi';
        const list = this.orderedCountries();
        const source = list.length > 0 ? list : [this.activeCountry()];
        return source.map((country) => {
            const label = isVi ? country.nameVi : country.name;
            return {
                value: country.code,
                label,
                searchText: [
                    country.name,
                    country.nameVi,
                    country.code,
                    country.alpha3 ?? '',
                    country.dialCode,
                ].join(' '),
                data: country,
            };
        });
    });

    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly wrapperClasses = computed(() => {
        const classes = ['pi-phone-input', `pi-phone-input--${this.size()}`];
        if (this.isInvalid()) classes.push('pi-phone-input--error');
        else if (this.status() === 'warning') classes.push('pi-phone-input--warning');
        if (this.isDisabled()) classes.push('pi-phone-input--disabled');
        if (this.readonly()) classes.push('pi-phone-input--readonly');
        return classes.join(' ');
    });

    writeValue(val: string | null): void {
        const raw = (val ?? '').trim();
        if (!raw) {
            this.displayValue.set('');
            return;
        }

        this.value.set(raw);
        this.displayValue.set(raw);
        if (!this._isBrowser) return;
        const region = this.activeCountry().code as CountryCode;
        void this._loadPhoneLib().then((lib) => {
            try {
                const parsed = lib.parsePhoneNumberFromString(raw, region);
                if (!parsed) return;
                if (parsed.country && findCountryByCode(this.resolvedCountries(), parsed.country)) {
                    this.selectedCountryCode.set(parsed.country.toUpperCase());
                }
                this.displayValue.set(parsed.formatNational());
            } catch {
                // Keep raw value when unparseable.
            }
        });
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onSelectCountryChange(next: string | readonly string[] | null): void {
        if (this.isDisabled() || this.readonly()) return;
        const code = typeof next === 'string' && next.length > 0 ? next : null;
        if (!code) return;
        const country = findCountryByCode(this.resolvedCountries(), code);
        if (country) {
            this.selectCountry(country);
        }
    }

    protected selectCountry(country: PiCountry): void {
        if (this.isDisabled() || this.readonly()) return;
        this.selectedCountryCode.set(country.code);
        this.countryChange.emit(country.code);
        this._processRawInput(this.displayValue());
    }

    protected onNumberFocus(): void {
        void this._loadPhoneLib();
    }

    protected onNumberInput(event: Event): void {
        if (this.isDisabled() || this.readonly()) return;
        const target = event.target as HTMLInputElement | null;
        const raw = target?.value ?? '';
        this._processRawInput(raw);
    }

    protected onNumberBlur(): void {
        this._onTouched();
        this.touch.emit();
    }

    private _loadPhoneLib(): Promise<PhoneLibModule> {
        if (!this._phoneLibPromise) {
            this._phoneLibPromise = import('libphonenumber-js/min').then((mod) => {
                this._phoneLib.set(mod);
                return mod;
            });
        }
        return this._phoneLibPromise;
    }

    private _processRawInput(raw: string): void {
        const country = this.activeCountry();
        const region = country.code;
        const trimmed = raw.trim();

        if (!trimmed) {
            this.displayValue.set('');
            this._onChange('');
            this.phoneMetaChange.emit({
                e164: '',
                nationalNumber: '',
                internationalNumber: '',
                country: region,
                dialCode: country.dialCode,
                isValid: false,
                isPossible: false,
            });
            return;
        }

        const loaded = this._phoneLib();
        if (loaded) {
            this._applyPhoneLib(loaded, trimmed, country);
            return;
        }

        this.displayValue.set(trimmed);
        void this._loadPhoneLib().then((lib) => {
            this._applyPhoneLib(lib, trimmed, country);
        });
    }

    private _applyPhoneLib(lib: PhoneLibModule, trimmed: string, country: PiCountry): void {
        const region = country.code as CountryCode;
        const formattedDisplay = this._formatAsYouType(lib, trimmed, region);
        this.displayValue.set(formattedDisplay);

        let e164 = trimmed;
        let nationalNumber = formattedDisplay;
        let internationalNumber = formattedDisplay;
        let isValid = false;
        let isPossible = false;

        try {
            const parsed = lib.parsePhoneNumberFromString(trimmed, region);
            if (parsed) {
                isPossible = parsed.isPossible();
                isValid = parsed.isValid();
                nationalNumber = parsed.formatNational();
                internationalNumber = parsed.formatInternational();
                if (isValid && parsed.number) {
                    e164 = parsed.number;
                }
            }
        } catch {
            isValid = false;
            isPossible = false;
        }

        this.value.set(e164);
        this._onChange(e164);
        this.phoneMetaChange.emit({
            e164,
            nationalNumber,
            internationalNumber,
            country: country.code,
            dialCode: country.dialCode,
            isValid,
            isPossible,
        });
    }

    private _formatAsYouType(lib: PhoneLibModule, raw: string, regionCode: CountryCode): string {
        const cleaned = raw.replace(/[^\d+]/g, '');
        if (!cleaned) return '';

        try {
            const formatter = new lib.AsYouType(regionCode);
            return formatter.input(cleaned) || cleaned;
        } catch {
            return raw;
        }
    }
}
