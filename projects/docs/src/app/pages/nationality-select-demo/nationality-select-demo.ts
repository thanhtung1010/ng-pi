import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { PiNationalitySelect } from '@ng-pi/geo/nationality-select';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import { LanguageService } from '../../services/language.service';

@Component({
    selector: 'docs-nationality-select-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiNationalitySelect, PiSwitch],
    templateUrl: './nationality-select-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NationalitySelectDemoPageComponent {
    private readonly _lang = inject(LanguageService);

    protected readonly locale = this._lang.lang;
    protected readonly nationalityCode = signal<string | null>('VN');
    protected readonly showFlag = signal(true);
    protected readonly preferredCountries = ['VN', 'SG', 'US'] as const;

    protected readonly code = `import { Component, signal } from '@angular/core';
import { PiNationalitySelect } from '@ng-pi/geo/nationality-select';

@Component({
    selector: 'app-nationality-select-example',
    standalone: true,
    imports: [PiNationalitySelect],
    template: \`
        <pi-nationality-select
            [(value)]="nationalityCode"
            [locale]="locale()"
            [preferredCountries]="['VN', 'SG', 'US']"
            [showFlag]="showFlag()"
            clearable
        />
    \`,
})
export class NationalitySelectExampleComponent {
    protected readonly nationalityCode = signal<string | null>('VN');
    protected readonly locale = signal<'en' | 'vi'>('en');
    protected readonly showFlag = signal(true);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'ISO 3166-1 alpha-2 or alpha-3 code mapped to nationality with CVA support.' },
        { name: 'codeField', kind: 'input', type: "'code' | 'alpha3'", defaultValue: "'code'", description: 'Selects whether value uses ISO alpha-2 or alpha-3 codes.' },
        { name: 'locale', kind: 'input', type: "'en' | 'vi'", defaultValue: "'en'", description: 'Switches between English and Vietnamese nationality labels.' },
        { name: 'showFlag', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Displays country flag emoji.' },
        { name: 'preferredCountries', kind: 'input', type: 'readonly string[]', defaultValue: "['VN', 'SG']", description: 'Pinned entries shown first in the dropdown.' },
        { name: 'nationalities', kind: 'input', type: 'readonly PiCountry[] | undefined', defaultValue: 'PiGeoDataService', description: 'Optional custom nationality list overriding PiGeoDataService.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays an inline loading spinner inside the select input (merged with internal dataset loading).' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables the control.' },
    ];
}
