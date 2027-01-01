import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiAddressValue } from '@ng-pi/geo';
import { PiAddress } from '@ng-pi/geo/address';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import { LanguageService } from '../../services/language.service';

@Component({
    selector: 'docs-address-demo-page',
    imports: [
        FormsModule,
        JsonPipe,
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        PiAddress,
    ],
    templateUrl: './address-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressDemoPageComponent {
    private readonly _lang = inject(LanguageService);

    protected readonly locale = this._lang.lang;
    protected readonly formattedAddress = signal<string>('');
    protected readonly addressValue = signal<PiAddressValue | null>({
        countryCode: 'VN',
        provinceCode: '79',
        provinceName: 'Thành phố Hồ Chí Minh',
        wardCode: '25750',
        wardName: 'Phường Phú Lợi',
        addressLine1: '210 Nguyễn Thị Minh Khai',
    });

    protected readonly code = `import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PiAddressValue } from '@ng-pi/geo';
import { PiAddress } from '@ng-pi/geo/address';

@Component({
    selector: 'app-address-example',
    standalone: true,
    imports: [FormsModule, PiAddress],
    template: \`
        <pi-address
            [locale]="locale()"
            [ngModel]="addressValue()"
            (ngModelChange)="addressValue.set(\$event)"
            (formattedAddressChange)="formattedAddress.set(\$event)"
        />
    \`,
})
export class AddressExampleComponent {
    protected readonly locale = signal<'en' | 'vi'>('en');
    protected readonly formattedAddress = signal('');
    protected readonly addressValue = signal<PiAddressValue | null>({
        countryCode: 'VN',
        provinceCode: '79',
        wardCode: '25750',
        addressLine1: '210 Nguyễn Thị Minh Khai',
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'defaultCountry', kind: 'input', type: 'string', defaultValue: "'VN'", description: 'Initial country code; VN uses 2-tier Province -> Ward mode.' },
        { name: 'locale', kind: 'input', type: "'en' | 'vi'", defaultValue: "'en'", description: 'Display language for country and administrative names.' },
        { name: 'showCountry', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows country selector.' },
        { name: 'showAddressLine2', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows optional apartment/building line.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays inline loading spinners inside country, province, and ward selects (merged with internal dataset loading).' },
        { name: 'countryChange', kind: 'output', type: 'string', defaultValue: '-', description: 'Emits ISO country code when country changes.' },
        { name: 'formattedAddressChange', kind: 'output', type: 'string', defaultValue: '-', description: 'Emits single-line formatted address string.' },
    ];

    protected switchPreset(countryCode: 'VN' | 'SG' | 'US'): void {
        if (countryCode === 'VN') {
            this.addressValue.set({
                countryCode: 'VN',
                provinceCode: '79',
                wardCode: '25750',
        addressLine1: '210 Nguyễn Thị Minh Khai',
            });
        } else if (countryCode === 'SG') {
            this.addressValue.set({
                countryCode: 'SG',
                addressLine1: '10 Marina Boulevard',
                addressLine2: '#39-01 MBFC Tower 2',
                city: 'Singapore',
                postalCode: '018983',
            });
        } else {
            this.addressValue.set({
                countryCode: 'US',
                addressLine1: '1600 Amphitheatre Pkwy',
                city: 'Mountain View',
                stateOrRegion: 'CA',
                postalCode: '94043',
            });
        }
    }
}
