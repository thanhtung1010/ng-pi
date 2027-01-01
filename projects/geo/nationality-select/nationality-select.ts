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

interface IPiNationalitySelectOption extends IPiSelectOption {
    readonly data: PiCountry;
}

@Component({
    selector: 'pi-nationality-select',
    imports: [PiSelect],
    templateUrl: './nationality-select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiNationalitySelect),
            multi: true,
        },
    ],
    host: {
        class: 'pi-nationality-select-host',
    },
})
export class PiNationalitySelect
    implements ControlValueAccessor, FormValueControl<string | null>
{
    private readonly _geoData = inject(PiGeoDataService);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly value = model<string | null>(null);
    readonly locale = input<PiGeoLocale>('en');
    readonly codeField = input<'code' | 'alpha3'>('code');
    readonly showFlag = input(true, { transform: booleanAttribute });
    readonly preferredCountries = input<readonly string[]>(['VN', 'SG']);
    readonly countries = input<readonly PiCountry[] | undefined>(undefined);
    readonly nationalities = input<readonly PiCountry[] | undefined>(undefined);
    readonly size = input<'sm' | 'md' | 'lg'>('md');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly status = input<PiGeoStatus>('default');
    readonly placeholder = input<string>('Select nationality');
    readonly searchPlaceholder = input<string>('Search nationality or country...');
    readonly emptyText = input<string>('No nationality found');
    readonly clearAriaLabel = input<string>('Clear nationality');

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private _onChange: (value: string | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        afterNextRender(() => {
            if (
                this._isBrowser &&
                this.nationalities() === undefined &&
                this.countries() === undefined
            ) {
                void this._geoData.getNationalities();
            }
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isLoading = computed(
        () =>
            this.loading() ||
            (this.nationalities() === undefined &&
                this.countries() === undefined &&
                (this._geoData.nationalitiesLoading() || this._geoData.countriesLoading())),
    );
    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly resolvedNationalities = computed<readonly PiCountry[]>(() => {
        const list = this.nationalities() ?? this.countries() ?? this._geoData.nationalities();
        return list.filter((c) => c.isNationality !== false);
    });

    protected readonly orderedCountries = computed(() =>
        sortCountriesWithPreferred(this.resolvedNationalities(), this.preferredCountries()),
    );

    protected readonly selectedCountry = computed(() =>
        findCountryByCode(this.resolvedNationalities(), this.value(), this.codeField()),
    );

    protected readonly normalizedValue = computed<string | null>(() => {
        const selected = this.selectedCountry();
        if (!selected) return this.value();
        return this.codeField() === 'alpha3' ? (selected.alpha3 ?? selected.code) : selected.code;
    });

    protected readonly selectOptions = computed<readonly IPiNationalitySelectOption[]>(() => {
        const isVi = this.locale() === 'vi';
        const useAlpha3 = this.codeField() === 'alpha3';
        return this.orderedCountries().map((country) => {
            const optionValue = useAlpha3 ? (country.alpha3 ?? country.code) : country.code;
            const label = isVi ? country.nationalityVi : country.nationality;
            return {
                value: optionValue,
                label,
                searchText: [
                    country.nationality,
                    country.nationalityVi,
                    country.name,
                    country.nameVi,
                    country.code,
                    country.alpha3 ?? '',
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
