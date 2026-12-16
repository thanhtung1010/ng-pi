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

interface PiCountryOptionView {
    readonly country: PiCountry;
    readonly displayName: string;
    readonly selected: boolean;
}

@Component({
    selector: 'pi-country-select',
    imports: [IconComponent, ResultComponent, Combobox, ComboboxPopup, ComboboxWidget, Listbox, Option],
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
    private readonly _overlay = inject(PiOverlayService);
    private readonly _geoData = inject(PiGeoDataService);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly value = model<string | null>(null);
    readonly locale = input<PiGeoLocale>('en');
    readonly showFlag = input(true, { transform: booleanAttribute });
    readonly showDialCode = input(false, { transform: booleanAttribute });
    readonly preferredCountries = input<readonly string[]>(['VN', 'SG']);
    readonly countries = input<readonly PiCountry[] | undefined>(undefined);
    readonly size = input<'sm' | 'md' | 'lg'>('md');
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
            if (this._isBrowser && this.countries() === undefined) {
                void this._geoData.getCountries();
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

    protected readonly resolvedCountries = computed<readonly PiCountry[]>(
        () => this.countries() ?? this._geoData.countries(),
    );

    protected readonly orderedCountries = computed(() =>
        sortCountriesWithPreferred(this.resolvedCountries(), this.preferredCountries()),
    );

    protected readonly selectedCountry = computed(() =>
        findCountryByCode(this.resolvedCountries(), this.value()),
    );

    protected readonly ariaSelectedValues = computed<string[]>(() => {
        const code = this.selectedCountry()?.code;
        return code ? [code] : [];
    });

    protected readonly selectedDisplayName = computed(() => {
        const selected = this.selectedCountry();
        if (!selected) return '';
        return this.locale() === 'vi' ? selected.nameVi : selected.name;
    });

    protected readonly filteredOptions = computed<readonly PiCountryOptionView[]>(() => {
        const q = this.query().trim().toLowerCase();
        const current = this.value()?.toUpperCase() ?? '';
        const isVi = this.locale() === 'vi';

        return this.orderedCountries()
            .filter((country) => {
                if (!q) return true;
                return (
                    country.name.toLowerCase().includes(q) ||
                    country.nameVi.toLowerCase().includes(q) ||
                    country.code.toLowerCase().includes(q) ||
                    (country.alpha3?.toLowerCase().includes(q) ?? false) ||
                    country.dialCode.toLowerCase().includes(q)
                );
            })
            .map((country) => ({
                country,
                displayName: isVi ? country.nameVi : country.name,
                selected: country.code.toUpperCase() === current,
            }));
    });

    protected readonly isInvalid = computed(() => this.invalid() || this.status() === 'error');

    protected readonly triggerClasses = computed(() => {
        const classes = ['pi-country-select-trigger', `pi-country-select-trigger--${this.size()}`];
        if (this.open()) classes.push('pi-country-select-trigger--open');
        if (this.isInvalid()) classes.push('pi-country-select-trigger--error');
        else if (this.status() === 'warning') classes.push('pi-country-select-trigger--warning');
        if (this.isDisabled()) classes.push('pi-country-select-trigger--disabled');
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
