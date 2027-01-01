import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiDateRange, PiDatePicker } from '@ng-pi/data-entry/date-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-date-picker-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiDatePicker],
    templateUrl: './date-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePickerDemoPageComponent {
    protected readonly singleDate = signal<string | null>(null);
    protected readonly formattedDate = signal<string | null>('2026-12-31T00:00:00+07:00');
    protected readonly selectOnlyDate = signal<string | null>(null);
    protected readonly rangeDate = signal<IPiDateRange>({ start: null, end: null });

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiDateRange, PiDatePicker } from '@ng-pi/data-entry/date-picker';

@Component({
    selector: 'app-date-picker-example',
    imports: [PiDatePicker],
    template: \`
        <pi-date-picker [(value)]="singleDate" />
        <pi-date-picker format="YYYY-MM-DD" [(value)]="formattedDate" />
        <pi-date-picker [allowInput]="false" [(value)]="selectOnlyDate" />
        <pi-date-picker mode="range" [(value)]="rangeDate" />
        <!-- Opt in to calendar date-only (YYYY-MM-DD) emission: -->
        <!-- <pi-date-picker valueFormat="date" [(value)]="singleDate" /> -->
    \`,
})
export class DatePickerExampleComponent {
    protected readonly singleDate = signal<string | null>(null);
    protected readonly formattedDate = signal<string | null>('2026-12-31T00:00:00+07:00');
    protected readonly selectOnlyDate = signal<string | null>(null);
    protected readonly rangeDate = signal<IPiDateRange>({ start: null, end: null });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'single' | 'range'", defaultValue: "'single'", description: 'DATA_ENTRY.DATE_PICKER.API.MODE' },
        { name: 'value', kind: 'model', type: 'string | IPiDateRange | null', defaultValue: 'null', description: 'DATA_ENTRY.DATE_PICKER.API.VALUE' },
        { name: 'valueFormat', kind: 'input', type: "'iso' | 'date'", defaultValue: "'iso'", description: 'DATA_ENTRY.DATE_PICKER.API.VALUE_FORMAT' },
        { name: 'format', kind: 'input', type: 'string', defaultValue: "'YYYY-MM-DD'", description: 'DATA_ENTRY.DATE_PICKER.API.FORMAT' },
        { name: 'allowInput', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_ENTRY.DATE_PICKER.API.ALLOW_INPUT' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'DATA_ENTRY.DATE_PICKER.API.SIZE' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.DATE_PICKER.API.DISABLED' },
    ];
}
