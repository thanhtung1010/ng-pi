import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiVnConvertResult } from '@ng-pi/geo';
import { PiVnAddressConverter } from '@ng-pi/geo/vn-address-converter';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-vn-address-converter-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiVnAddressConverter,
    ],
    templateUrl: './vn-address-converter-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VnAddressConverterDemoPageComponent {
    protected readonly lastResult = signal<PiVnConvertResult | null>(null);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { PiVnConvertResult } from '@ng-pi/geo';
import { PiVnAddressConverter } from '@ng-pi/geo/vn-address-converter';

// In app.config.ts:
// providePiGeo({
//     vnNewUrl: '/geo/vn-new.json',
//     vnOldUrl: '/geo/vn-old.json',
//     vnMappingUrl: '/geo/vn-mapping.json',
// })

@Component({
    selector: 'app-vn-converter-example',
    imports: [PiVnAddressConverter],
    template: \`
        <pi-vn-address-converter
            [showDefaultResult]="false"
            (converted)="lastResult.set($event)"
        />
    \`,
})
export class VnConverterExampleComponent {
    protected readonly lastResult = signal<PiVnConvertResult | null>(null);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'oldProvinceCode', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'Selected legacy 3-tier province code.' },
        { name: 'oldDistrictCode', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'Selected legacy 3-tier district code.' },
        { name: 'oldWardCode', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'Selected legacy 3-tier ward/commune code.' },
        { name: 'street', kind: 'model', type: 'string', defaultValue: "''", description: 'Street / house number carried over to the Post-2025 result.' },
        { name: 'showDefaultResult', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'When true, automatically converts and displays pre-populated legacy selections on initial load; when false, waits for Convert.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows a loading spinner inside the legacy select inputs (merged with internal dataset loading state).' },
        { name: 'showStreet', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows optional street / house number field on both columns.' },
        { name: 'showApplyButton', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows Convert button in the left column action bar (enabled when Province and District are selected).' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables converter inputs and actions.' },
        { name: 'converted', kind: 'output', type: 'PiVnConvertResult', defaultValue: '-', description: 'Emits conversion result after clicking Convert (or initial default conversion).' },
        { name: 'applied', kind: 'output', type: 'PiAddressValue', defaultValue: '-', description: 'Emits mapped 2-tier PiAddressValue when Convert completes with a match.' },
    ];
}
