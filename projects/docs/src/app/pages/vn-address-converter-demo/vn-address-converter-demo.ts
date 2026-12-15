import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiAddressValue, PiVnConvertResult } from '@ng-pi/geo';
import { PiAddress } from '@ng-pi/geo/address';
import { PiVnAddressConverter } from '@ng-pi/geo/vn-address-converter';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import { LanguageService } from '../../services/language.service';

@Component({
    selector: 'docs-vn-address-converter-demo-page',
    imports: [
        FormsModule,
        JsonPipe,
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiVnAddressConverter,
        PiAddress,
    ],
    templateUrl: './vn-address-converter-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VnAddressConverterDemoPageComponent {
    private readonly _lang = inject(LanguageService);

    protected readonly locale = this._lang.lang;
    protected readonly lastResult = signal<PiVnConvertResult | null>(null);
    protected readonly appliedAddress = signal<PiAddressValue | null>(null);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PiAddressValue, PiVnConvertResult } from '@ng-pi/geo';
import { PiAddress } from '@ng-pi/geo/address';
import { PiVnAddressConverter } from '@ng-pi/geo/vn-address-converter';

// In app.config.ts:
// providePiGeo({
//     vnNewUrl: '/geo/vn-new.json',
//     vnOldUrl: '/geo/vn-old.json',
//     vnMappingUrl: '/geo/vn-mapping.json',
// })

@Component({
    selector: 'app-vn-converter-example',
    standalone: true,
    imports: [FormsModule, PiVnAddressConverter, PiAddress],
    template: \`
        <pi-vn-address-converter
            (converted)="lastResult.set(\$event)"
            (applied)="appliedAddress.set(\$event)"
        />

        <pi-address
            [locale]="locale()"
            [ngModel]="appliedAddress()"
            (ngModelChange)="appliedAddress.set(\$event)"
        />
    \`,
})
export class VnConverterExampleComponent {
    protected readonly locale = signal<'en' | 'vi'>('en');
    protected readonly lastResult = signal<PiVnConvertResult | null>(null);
    protected readonly appliedAddress = signal<PiAddressValue | null>(null);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'showStreet', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows optional street / house number field.' },
        { name: 'showApplyButton', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows Apply button emitting PiAddressValue.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables converter inputs and actions.' },
        { name: 'converted', kind: 'output', type: 'PiVnConvertResult', defaultValue: '-', description: 'Emits conversion result whenever an old ward is selected.' },
        { name: 'applied', kind: 'output', type: 'PiAddressValue', defaultValue: '-', description: 'Emits mapped 2-tier PiAddressValue for <pi-address>.' },
    ];

    protected onApplied(address: PiAddressValue): void {
        this.appliedAddress.set(address);
    }
}
