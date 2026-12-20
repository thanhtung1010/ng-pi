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
        start: '2026-12-10',
        end: '2026-12-20',
    });

    protected readonly formattedRange = computed(() => {
        const r = this.range();
        return r?.start && r?.end ? `${r.start} → ${r.end}` : '—';
    });

    protected readonly presets: readonly IPiDateRangePreset[] = [
        { label: 'Last 7 days', value: { start: '2026-12-14', end: '2026-12-20' } },
        { label: 'This month', value: { start: '2026-12-01', end: '2026-12-31' } },
        { label: 'Q4 2026', value: { start: '2026-10-01', end: '2026-12-31' } },
    ];

    protected readonly basicCode = `<pi-date-range-picker
    [(value)]="range"
    [presets]="presets"
    minDate="2026-01-01"
    maxDate="2027-12-31"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'IPiDateRangeValue | null', defaultValue: 'null', description: 'Selected { start, end } ISO date range (FormValueControl + CVA).' },
        { name: 'presets', kind: 'input', type: 'readonly IPiDateRangePreset[]', defaultValue: '[]', description: 'Quick preset range shortcuts rendered beside the dual calendars.' },
        { name: 'minDate', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Minimum selectable ISO date (YYYY-MM-DD).' },
        { name: 'maxDate', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Maximum selectable ISO date (YYYY-MM-DD).' },
        { name: 'disabledDate', kind: 'input', type: '(iso: string) => boolean', defaultValue: 'null', description: 'Custom predicate to disable specific dates.' },
        { name: 'rangeChange', kind: 'output', type: 'IPiDateRangeValue | null', defaultValue: '—', description: 'Emitted when a complete range is selected or cleared.' },
    ];
}
