import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
    IPiDateRangePreset,
    IPiDateRangeValue,
    PiDateRangePicker,
} from '@ng-pi/data-entry/date-range-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-date-range-picker-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiDateRangePicker],
    templateUrl: './date-range-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class DateRangePickerDemoPageComponent {
    protected readonly range = signal<IPiDateRangeValue | null>({
        start: '2026-12-10T00:00:00+07:00',
        end: '2026-12-20T00:00:00+07:00',
    });
    protected readonly readonlyRange = signal<IPiDateRangeValue | null>({
        start: '2026-12-14T00:00:00+07:00',
        end: '2026-12-20T00:00:00+07:00',
    });

    protected readonly formattedRange = computed(() => {
        const r = this.range();
        return r?.start && r?.end ? `${r.start} → ${r.end}` : '—';
    });

    protected readonly formattedReadonlyRange = computed(() => {
        const r = this.readonlyRange();
        return r?.start && r?.end ? `${r.start} → ${r.end}` : '—';
    });

    protected readonly presets: readonly IPiDateRangePreset[] = [
        { label: 'Last 7 days', value: { start: '2026-12-14', end: '2026-12-20' } },
        { label: 'This month', value: { start: '2026-12-01', end: '2026-12-31' } },
        { label: 'Q4 2026', value: { start: '2026-10-01', end: '2026-12-31' } },
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import {
    IPiDateRangePreset,
    IPiDateRangeValue,
    PiDateRangePicker,
} from '@ng-pi/data-entry/date-range-picker';

@Component({
    selector: 'app-date-range-picker-basic',
    imports: [PiDateRangePicker],
    template: \`
        <pi-date-range-picker
            [(value)]="range"
            [presets]="presets"
            minDate="2026-01-01"
            maxDate="2027-12-31"
        />
        <!-- Opt in to calendar date-only (YYYY-MM-DD) emission: -->
        <!-- <pi-date-range-picker valueFormat="date" [(value)]="range" /> -->
    \`,
})
export class DateRangePickerBasicComponent {
    readonly range = signal<IPiDateRangeValue | null>({
        start: '2026-12-10T00:00:00+07:00',
        end: '2026-12-20T00:00:00+07:00',
    });

    readonly presets: readonly IPiDateRangePreset[] = [
        { label: 'Last 7 days', value: { start: '2026-12-14', end: '2026-12-20' } },
        { label: 'This month', value: { start: '2026-12-01', end: '2026-12-31' } },
        { label: 'Q4 2026', value: { start: '2026-10-01', end: '2026-12-31' } },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'IPiDateRangeValue | null', defaultValue: 'null', description: 'Selected { start, end } range emitting full ISO 8601 Date-Time strings with local timezone offset (YYYY-MM-DDTHH:mm:ss±HH:mm) by default; accepts both full ISO 8601 and YYYY-MM-DD (FormValueControl + CVA).' },
        { name: 'valueFormat', kind: 'input', type: "'iso' | 'date'", defaultValue: "'iso'", description: "Emitted value format: 'iso' emits full ISO 8601 Date-Time with local timezone offset (YYYY-MM-DDTHH:mm:ss±HH:mm); 'date' emits calendar YYYY-MM-DD." },
        { name: 'presets', kind: 'input', type: 'readonly IPiDateRangePreset[]', defaultValue: '[]', description: 'Quick preset range shortcuts rendered beside the dual calendars.' },
        { name: 'minDate', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Minimum selectable date (accepts full ISO 8601 or YYYY-MM-DD).' },
        { name: 'maxDate', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Maximum selectable date (accepts full ISO 8601 or YYYY-MM-DD).' },
        { name: 'disabledDate', kind: 'input', type: '((iso: string) => boolean) | null', defaultValue: 'null', description: 'Custom predicate to disable specific dates.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height size token.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status styling.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Show clear button when a range is selected.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disable user interaction.' },
        { name: 'editable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'When true, allows typing YYYY-MM-DD or full ISO 8601 strings; when false, inputs are readonly so clicking opens the calendar without mobile keyboard popup.' },
        { name: 'separatorIcon', kind: 'input', type: 'string', defaultValue: "'arrow-right'", description: '<pi-icon> name rendered between start and end inputs when custom separator text is not set.' },
        { name: 'separator', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Optional backward-compatible custom text separator overriding separatorIcon.' },
        { name: 'startPlaceholder', kind: 'input', type: 'string', defaultValue: "'YYYY-MM-DD'", description: 'Placeholder text when no start date is selected.' },
        { name: 'endPlaceholder', kind: 'input', type: 'string', defaultValue: "'YYYY-MM-DD'", description: 'Placeholder text when no end date is selected.' },
        { name: 'rangeChange', kind: 'output', type: 'IPiDateRangeValue | null', defaultValue: '—', description: 'Emitted when a complete range is selected or cleared.' },
    ];
}
