import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiTimePicker } from '@ng-pi/data-entry/time-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-time-picker-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiTimePicker],
    templateUrl: './time-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerDemoPageComponent {
    protected readonly time24 = signal<string | null>(null);
    protected readonly time12 = signal<string | null>(null);
    protected readonly selectOnlyTime = signal<string | null>(null);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { PiTimePicker } from '@ng-pi/data-entry/time-picker';

@Component({
    selector: 'app-time-picker-example',
    imports: [PiTimePicker],
    template: \`
        <pi-time-picker [(value)]="time24" />
        <pi-time-picker use12Hours [(value)]="time12" />
        <pi-time-picker [allowInput]="false" [(value)]="selectOnlyTime" />
        <!-- Opt in to calendar date-only (YYYY-MM-DD) emission: -->
        <!-- <pi-time-picker valueFormat="date" [(value)]="time24" /> -->
    \`,
})
export class TimePickerExampleComponent {
    protected readonly time24 = signal<string | null>(null);
    protected readonly time12 = signal<string | null>(null);
    protected readonly selectOnlyTime = signal<string | null>(null);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | null', defaultValue: 'YYYY-MM-DDTHH:mm:ss±HH:mm', description: 'DATA_ENTRY.TIME_PICKER.API.VALUE' },
        { name: 'valueFormat', kind: 'input', type: "'iso' | 'date'", defaultValue: "'iso'", description: 'DATA_ENTRY.TIME_PICKER.API.VALUE_FORMAT' },
        { name: 'use12Hours', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TIME_PICKER.API.USE_12_HOURS' },
        { name: 'allowInput', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_ENTRY.TIME_PICKER.API.ALLOW_INPUT' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'DATA_ENTRY.TIME_PICKER.API.SIZE' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TIME_PICKER.API.DISABLED' },
    ];
}
