import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiStatistic } from '@ng-pi/data-display/statistic';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-statistic-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiStatistic, ButtonComponent],
    templateUrl: './statistic-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatisticDemoPageComponent {
    protected readonly loading = signal(false);

    protected readonly basicCode = `import { Component } from '@angular/core';
import { PiStatistic } from '@ng-pi/data-display/statistic';

@Component({
    selector: 'app-statistic-demo',
    imports: [PiStatistic],
    template: \`
        <pi-statistic title="Active Users" [value]="112893" />
        <pi-statistic title="Monthly Revenue" [value]="48920.5" prefix="$" [precision]="2" />
        <pi-statistic title="Uptime" [value]="99.98" suffix="%" [precision]="2" />
    \`,
})
export class StatisticDemoComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Metric label displayed above the value.' },
        { name: 'value', kind: 'input', type: 'string | number | null', defaultValue: 'null', description: 'Numeric or string KPI value formatted with tabular numerals.' },
        { name: 'prefix', kind: 'input', type: 'string', defaultValue: "''", description: 'Prefix string (e.g. currency symbol).' },
        { name: 'suffix', kind: 'input', type: 'string', defaultValue: "''", description: 'Suffix string (e.g. %, ms, req/s).' },
        { name: 'precision', kind: 'input', type: 'number', defaultValue: 'undefined', description: 'Fixed decimal places for numeric values.' },
        { name: 'groupSeparator', kind: 'input', type: 'string', defaultValue: "','", description: 'Thousands grouping separator.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders a skeleton placeholder while loading.' },
    ];

    protected toggleLoading(): void {
        this.loading.update((v) => !v);
    }
}
