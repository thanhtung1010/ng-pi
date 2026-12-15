import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { ResultComponent } from '@ng-pi/base/result';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-result-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, ResultComponent, ButtonComponent],
    templateUrl: './result-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultDemoPageComponent {
    protected readonly statusesCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { ResultComponent } from '@ng-pi/base/result';

@Component({
    selector: 'app-result-status',
    standalone: true,
    imports: [ResultComponent, ButtonComponent],
    template: \`
        <pi-result
            status="success"
            title="Payment Successful"
            subTitle="Order #48291 has been confirmed. A receipt was sent to your email."
        >
            <button piResultExtra pi-button variant="primary" type="button">View Order</button>
            <button piResultExtra pi-button type="button">Back to Home</button>
        </pi-result>
    \`,
})
export class ResultStatusComponent {}`;

    protected readonly httpCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { ResultComponent } from '@ng-pi/base/result';

@Component({
    selector: 'app-result-http',
    standalone: true,
    imports: [ResultComponent, ButtonComponent],
    template: \`
        <pi-result
            status="404"
            title="Page Not Found"
            subTitle="The requested page could not be found or was moved."
        >
            <button piResultExtra pi-button variant="primary" size="lg" type="button">Go Home</button>
            <button piResultExtra pi-button size="lg" type="button">Report Issue</button>
        </pi-result>
    \`,
})
export class ResultHttpComponent {}`;

    protected readonly emptyCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { ResultComponent } from '@ng-pi/base/result';

@Component({
    selector: 'app-result-empty',
    standalone: true,
    imports: [ResultComponent, ButtonComponent],
    template: \`
        <pi-result
            status="empty"
            title="No Deployments Yet"
            subTitle="Create your first project deployment to inspect runtime logs."
        >
            <button piResultExtra pi-button variant="primary" type="button">New Deployment</button>
        </pi-result>

        <pi-result status="empty" size="sm" subTitle="No matching items found" />
    \`,
})
export class ResultEmptyComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'status',
            kind: 'input',
            type: "'empty' | 'success' | 'info' | 'warning' | 'error' | '403' | '404' | '500'",
            defaultValue: "'info'",
            description: 'BASE.RESULT.API.STATUS',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'BASE.RESULT.API.SIZE',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'BASE.RESULT.API.TITLE',
        },
        {
            name: 'subTitle',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'BASE.RESULT.API.SUBTITLE',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'BASE.RESULT.API.ICON',
        },
        {
            name: '[piResultExtra]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'BASE.RESULT.API.EXTRA',
        },
    ];
}
