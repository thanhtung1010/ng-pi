import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { PiCountrySelect } from '@ng-pi/geo/country-select';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import { LanguageService } from '../../services/language.service';

@Component({
    selector: 'docs-country-select-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiCountrySelect, PiSwitch],
    templateUrl: './country-select-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountrySelectDemoPageComponent {
    private readonly _lang = inject(LanguageService);

    protected readonly locale = this._lang.lang;
    protected readonly countryCode = signal<string | null>('VN');
    protected readonly showFlag = signal(true);
    protected readonly showDialCode = signal(true);
    protected readonly isLoading = signal(false);
    protected readonly preferredCountries = ['VN', 'SG'] as const;

    protected readonly code = `import { Component, signal } from '@angular/core';
import { PiCountrySelect } from '@ng-pi/geo/country-select';

@Component({
    selector: 'app-country-select-example',
    standalone: true,
    imports: [PiCountrySelect],
    template: \`
        <pi-country-select
            [(value)]="countryCode"
            [locale]="locale()"
            [preferredCountries]="['VN', 'SG']"
            [showFlag]="showFlag()"
            [showDialCode]="showDialCode()"
            clearable
        />
    \`,
})
export class CountrySelectExampleComponent {
    protected readonly countryCode = signal<string | null>('VN');
    protected readonly locale = signal<'en' | 'vi'>('en');
    protected readonly showFlag = signal(true);
    protected readonly showDialCode = signal(true);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'ISO 3166-1 alpha-2 code (e.g. VN, SG) with CVA support.' },
        { name: 'locale', kind: 'input', type: "'en' | 'vi'", defaultValue: "'en'", description: 'Display language for country names.' },
        { name: 'showFlag', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Displays country flag emoji.' },
        { name: 'showDialCode', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays international dial code.' },
        { name: 'preferredCountries', kind: 'input', type: 'readonly string[]', defaultValue: "['VN', 'SG']", description: 'Pinned country codes shown at the top.' },
        { name: 'countries', kind: 'input', type: 'readonly PiCountry[] | undefined', defaultValue: 'PiGeoDataService', description: 'Optional custom country metadata list overriding PiGeoDataService.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays an inline loading spinner inside the select input (merged with internal dataset loading).' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables the control.' },
    ];
}
