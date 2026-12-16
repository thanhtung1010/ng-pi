import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/internal/overlay';
import { ResultComponent } from '@ng-pi/base/result';
import {
    PiCountry,
    PiGeoDataService,
    PiGeoLocale,
    PiGeoStatus,
    findCountryByCode,
    sortCountriesWithPreferred,
} from '@ng-pi/geo';

interface PiNationalityOptionView {
    readonly country: PiCountry;
    readonly optionValue: string;
    readonly displayNationality: string;
    readonly selected: boolean;
}

@Component({
    selector: 'pi-nationality-select',
    imports: [IconComponent, ResultComponent, Combobox, ComboboxPopup, ComboboxWidget, Listbox, Option],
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
    private readonly _overlay = inject(PiOverlayService);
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

    protected readonly open = signal(false);
    protected readonly query = signal('');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        width: 260,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        afterNextRender(() => {
            if (this._isBrowser && this.nationalities() === undefined && this.countries() === undefined) {
                void this._geoData.getNationalities();
            }
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
                this.coords.set({
                    top: pos.top,
                    left: pos.left,
                    width: Math.max(trigger.offsetWidth, 240),
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                triggerEl: trigger,
                panelEl: panel,
                onReposition: updatePosition,
                onDismiss: () => this.close(),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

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

    protected readonly ariaSelectedValues = computed<string[]>(() => {
        const selected = this.selectedCountry();
        if (!selected) return [];
        const val = this.codeField() === 'alpha3' ? (selected.alpha3 ?? selected.code) : selected.code;
        return val ? [val] : [];
    });

    protected readonly selectedDisplayNationality = computed(() => {
        const selected = this.selectedCountry();
        if (!selected) return '';
        return this.locale() === 'vi' ? selected.nationalityVi : selected.nationality;
    });

    protected readonly filteredOptions = computed<readonly PiNationalityOptionView[]>(() => {
        const q = this.query().trim().toLowerCase();
        const current = this.value()?.toUpperCase() ?? '';
        const isVi = this.locale() === 'vi';
        const useAlpha3 = this.codeField() === 'alpha3';

        return this.orderedCountries()
            .filter((country) => {
                if (!q) return true;
                return (
                    country.nationality.toLowerCase().includes(q) ||
                    country.nationalityVi.toLowerCase().includes(q) ||
                    country.name.toLowerCase().includes(q) ||
                    country.nameVi.toLowerCase().includes(q) ||
                    country.code.toLowerCase().includes(q) ||
                    (country.alpha3?.toLowerCase().includes(q) ?? false)
                );
            })
            .map((country) => {
                const optionValue = useAlpha3 ? (country.alpha3 ?? country.code) : country.code;
                return {
                    country,
                    optionValue,
                    displayNationality: isVi ? country.nationalityVi : country.nationality,
                    selected: optionValue.toUpperCase() === current,
                };
            });
    });

    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-nationality-select-trigger', `pi-nationality-select-trigger--${this.size()}`];
        if (this.open()) classes.push('pi-nationality-select-trigger--open');
        if (this.isInvalid()) classes.push('pi-nationality-select-trigger--error');
        else if (this.status() === 'warning') classes.push('pi-nationality-select-trigger--warning');
        if (this.isDisabled()) classes.push('pi-nationality-select-trigger--disabled');
        return classes.join(' ');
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

    protected onExpandedChange(next: boolean): void {
        if (this.isDisabled()) return;
        this.open.set(next);
        if (next) {
            this.query.set('');
        } else {
            this.query.set('');
            this._onTouched();
        this.touch.emit();
        }
    }

    protected close(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.query.set('');
        this._onTouched();
        this.touch.emit();
    }

    protected onAriaValueChange(values: string[]): void {
        if (this.isDisabled()) return;
        const code = values[0];
        if (!code) {
            this.close();
            return;
        }
        this.value.set(code);
        this._onChange(code);
        this.close();
    }

    protected clear(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this.value.set(null);
        this._onChange(null);
        this._onTouched();
        this.touch.emit();
    }

    protected onSearchInput(event: Event): void {
        const target = event.target as HTMLInputElement | null;
        this.query.set(target?.value ?? '');
    }
}
