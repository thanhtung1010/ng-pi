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
    PiCountry,
    PiGeoDataService,
    PiGeoLocale,
    PiGeoStatus,
    findCountryByCode,
    sortCountriesWithPreferred,
} from '@ng-pi/geo';

interface IPiCountrySelectOption extends IPiSelectOption {
    readonly data: PiCountry;
}

@Component({
    selector: 'pi-country-select',
    imports: [PiSelect],
    templateUrl: './country-select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiCountrySelect),
            multi: true,
        },
    ],
    host: {
        class: 'pi-country-select-host',
    },
})
export class PiCountrySelect implements ControlValueAccessor, FormValueControl<string | null> {
    private readonly _geoData = inject(PiGeoDataService);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly value = model<string | null>(null);
    readonly locale = input<PiGeoLocale>('en');
    readonly showFlag = input(true, { transform: booleanAttribute });
    readonly showDialCode = input(false, { transform: booleanAttribute });
    readonly preferredCountries = input<readonly string[]>(['VN', 'SG']);
    readonly countries = input<readonly PiCountry[] | undefined>(undefined);
    readonly size = input<'sm' | 'md' | 'lg'>('md');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly status = input<PiGeoStatus>('default');
    readonly placeholder = input<string>('Select country');
    readonly searchPlaceholder = input<string>('Search country, code, or dial code...');
    readonly emptyText = input<string>('No country found');
    readonly clearAriaLabel = input<string>('Clear country');

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private _onChange: (value: string | null) => void = () => undefined;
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
    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly resolvedCountries = computed<readonly PiCountry[]>(
        () => this.countries() ?? this._geoData.countries(),
    );

    protected readonly orderedCountries = computed(() =>
        sortCountriesWithPreferred(this.resolvedCountries(), this.preferredCountries()),
    );

    protected readonly selectedCountry = computed(() =>
        findCountryByCode(this.resolvedCountries(), this.value()),
    );

    protected readonly normalizedValue = computed<string | null>(
        () => this.selectedCountry()?.code ?? this.value(),
    );

    protected readonly selectOptions = computed<readonly IPiCountrySelectOption[]>(() => {
        const isVi = this.locale() === 'vi';
        return this.orderedCountries().map((country) => {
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

    writeValue(val: string | null): void {
        this.value.set(val ?? null);
    }

    registerOnChange(fn: (value: string | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onSelectValueChange(next: string | readonly string[] | null): void {
        const code = typeof next === 'string' && next.length > 0 ? next : null;
        this.value.set(code);
        this._onChange(code);
    }

    protected onSelectTouch(): void {
        this._onTouched();
        this.touch.emit();
    }
}
