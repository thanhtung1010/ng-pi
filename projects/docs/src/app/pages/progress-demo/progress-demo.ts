import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@pi/base/button';
import { ProgressComponent } from '@pi/feedback/progress';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-progress-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ProgressComponent, ButtonComponent, TranslatePipe],
    templateUrl: './progress-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDemoPageComponent {
    protected readonly dynamicPercent = signal(65);

    protected readonly linearHtml = `<pi-progress [percent]="65" />
<pi-progress [percent]="100" status="success" />
<pi-progress [percent]="75" status="warning" />
<pi-progress [percent]="40" status="error" />`;

    protected readonly sizesHtml = `<pi-progress [percent]="58" size="sm" />
<pi-progress [percent]="72" size="md" />
<pi-progress [percent]="68" labelPosition="inside" />`;

    protected readonly circleHtml = `<pi-progress type="circle" size="sm" [percent]="65" />
<pi-progress type="circle" size="sm" [percent]="100" status="success" />
<pi-progress type="circle" size="sm" [percent]="40" status="error" />
<pi-progress type="circle" size="md" [percent]="dynamicPercent()" />
<pi-progress type="circle" size="md" [percent]="100" status="success" />
<pi-progress type="circle" size="md" [percent]="40" status="error" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'line' | 'circle'",
            defaultValue: "'line'",
            description: 'FEEDBACK.PROGRESS.API_TYPE',
        },
        {
            name: 'percent',
            kind: 'input',
            type: 'number',
            defaultValue: '0',
            description: 'FEEDBACK.PROGRESS.API_PERCENT',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'success' | 'warning' | 'error'",
            defaultValue: "'default'",
            description: 'FEEDBACK.PROGRESS.API_STATUS',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'FEEDBACK.PROGRESS.API_SIZE',
        },
        {
            name: 'showInfo',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'FEEDBACK.PROGRESS.API_SHOW_INFO',
        },
        {
            name: 'labelPosition',
            kind: 'input',
            type: "'outside' | 'inside'",
            defaultValue: "'outside'",
            description: 'FEEDBACK.PROGRESS.API_LABEL_POSITION',
        },
    ];

    protected adjustPercent(delta: number): void {
        this.dynamicPercent.update((v) => Math.min(100, Math.max(0, v + delta)));
    }
}
