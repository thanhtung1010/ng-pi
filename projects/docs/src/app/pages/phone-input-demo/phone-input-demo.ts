import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiPhoneValue } from '@ng-pi/geo';
import { PiPhoneInput } from '@ng-pi/geo/phone-input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import { LanguageService } from '../../services/language.service';

@Component({
    selector: 'docs-phone-input-demo-page',
    imports: [FormsModule, JsonPipe, TranslatePipe, DemoCardComponent, ApiTableComponent, PiPhoneInput],
    templateUrl: './phone-input-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhoneInputDemoPageComponent {
    private readonly _lang = inject(LanguageService);

    protected readonly locale = this._lang.lang;
    protected readonly phone = signal<string>('+84901234567');
    protected readonly phoneMeta = signal<PiPhoneValue | null>(null);
    protected readonly preferredCountries = ['VN', 'SG', 'US'] as const;

    protected readonly code = `import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PiPhoneValue } from '@ng-pi/geo';
import { PiPhoneInput } from '@ng-pi/geo/phone-input';

@Component({
    selector: 'app-phone-input-example',
    standalone: true,
    imports: [FormsModule, PiPhoneInput],
    template: \`
        <pi-phone-input
            defaultCountry="VN"
            [locale]="locale()"
            [preferredCountries]="['VN', 'SG', 'US']"
            [ngModel]="phone()"
            (ngModelChange)="phone.set(\$event)"
            (phoneMetaChange)="phoneMeta.set(\$event)"
        />
    \`,
})
export class PhoneInputExampleComponent {
    protected readonly locale = signal<'en' | 'vi'>('en');
    protected readonly phone = signal<string>('+84901234567');
    protected readonly phoneMeta = signal<PiPhoneValue | null>(null);
}`;

    protected readonly statesCode = `import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PiPhoneInput } from '@ng-pi/geo/phone-input';

@Component({
    selector: 'app-phone-input-states',
    imports: [FormsModule, PiPhoneInput],
    template: \`
        <pi-phone-input defaultCountry="SG" status="error" placeholder="Phone number" />
        <pi-phone-input defaultCountry="US" status="warning" placeholder="Phone number" />
        <pi-phone-input defaultCountry="VN" ngModel="+84901234567" disabled />
    \`,
})
export class PhoneInputStatesComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'defaultCountry', kind: 'input', type: 'string', defaultValue: "'VN'", description: 'Initial ISO country code for dial-code prefix and formatting.' },
        { name: 'locale', kind: 'input', type: "'en' | 'vi'", defaultValue: "'en'", description: 'Display language for country dropdown.' },
        { name: 'preferredCountries', kind: 'input', type: 'readonly string[]', defaultValue: "['VN', 'SG']", description: 'Pinned countries in the dial-code selector.' },
        { name: 'showFlag', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows flag emoji in country trigger and list.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Visual validation status.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays an inline loading spinner inside the country dial-code selector (merged with internal dataset loading).' },
        { name: 'disabled / readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables or locks editing.' },
        { name: 'phoneMetaChange', kind: 'output', type: 'PiPhoneValue', defaultValue: '-', description: 'Emits parsed E.164, national/international format, and validity flags.' },
    ];
}
