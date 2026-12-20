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
    protected readonly activeUsers = signal(112893);
    protected readonly countdownTarget = signal(Date.now() + 1000 * 60 * 60 * 3 + 1000 * 42 * 60 + 18000);

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiStatistic } from '@ng-pi/data-display/statistic';

@Component({
    selector: 'app-statistic-demo',
    imports: [PiStatistic],
    template: \`
        <pi-statistic
            title="Active Users"
            [value]="activeUsers()"
            precision="0"
            animate
            [duration]="800"
            trend="up"
            trendValue="+12.4%"
        />
        <pi-statistic
            title="Monthly Revenue"
            [value]="48920.5"
            prefix="$"
            [precision]="2"
            animate
            trend="up"
            trendValue="+8.1%"
        />
        <pi-statistic
            title="Bounce Rate"
            [value]="24.6"
            suffix="%"
            [precision]="1"
            trend="down"
            trendValue="-2.3%"
        />
        <pi-statistic title="Flash Sale Ends" [value]="countdownTarget()" countdown />
    \`,
})
export class StatisticDemoComponent {
    readonly activeUsers = signal(112893);
    readonly countdownTarget = signal(Date.now() + 3 * 3600_000);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Metric label displayed above the value.' },
        { name: 'value', kind: 'input', type: 'string | number | Date | null', defaultValue: 'null', description: 'Numeric, string, or target timestamp/Date (when countdown is enabled).' },
        { name: 'prefix', kind: 'input', type: 'string', defaultValue: "''", description: 'Prefix string (e.g. currency symbol).' },
        { name: 'suffix', kind: 'input', type: 'string', defaultValue: "''", description: 'Suffix string (e.g. %, ms, req/s).' },
        { name: 'precision', kind: 'input', type: 'number', defaultValue: 'undefined', description: 'Fixed decimal places for numeric values.' },
        { name: 'groupSeparator', kind: 'input', type: 'string', defaultValue: "','", description: 'Thousands grouping separator.' },
        { name: 'animate', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables smooth requestAnimationFrame count-up animation for numeric values.' },
        { name: 'duration', kind: 'input', type: 'number', defaultValue: '800', description: 'Count-up animation duration in milliseconds.' },
        { name: 'trend', kind: 'input', type: "'up' | 'down' | 'neutral' | undefined", defaultValue: 'undefined', description: 'Semantic KPI trend direction badge.' },
        { name: 'trendValue', kind: 'input', type: 'string | undefined', defaultValue: 'undefined', description: 'Delta text displayed inside the trend badge.' },
        { name: 'countdown', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Ticks down to the target timestamp/Date in HH:mm:ss format.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders a skeleton placeholder while loading.' },
    ];

    protected toggleLoading(): void {
        this.loading.update((v) => !v);
    }

    protected bumpUsers(): void {
        this.activeUsers.update((v) => v + 1235);
    }
}
