import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { ButtonComponent } from '@ng-pi/base/button';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-alert-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, AlertComponent, ButtonComponent, TranslatePipe],
    templateUrl: './alert-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertDemoPageComponent {
    protected readonly showClosableIcon = signal(true);
    protected readonly showClosableText = signal(true);
    protected readonly closedCount = signal(0);

    protected readonly typesCode = `import { Component } from '@angular/core';
import { AlertComponent } from '@ng-pi/feedback/alert';

@Component({
    selector: 'app-alert-types',
    standalone: true,
    imports: [AlertComponent],
    template: \`
        <pi-alert type="success" showIcon title="Deployment succeeded" />
        <pi-alert type="info" showIcon title="New Angular 22 build available" />
        <pi-alert type="warning" showIcon title="Disk quota is at 85%" />
        <pi-alert type="error" showIcon title="Build failed with 2 errors" />
    \`,
})
export class AlertTypesComponent {}`;

    protected readonly descriptionActionCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { AlertComponent } from '@ng-pi/feedback/alert';

@Component({
    selector: 'app-alert-action',
    standalone: true,
    imports: [AlertComponent, ButtonComponent],
    template: \`
        <pi-alert
            type="info"
            showIcon
            title="SSR Hydration Active"
            description="All components render cleanly on the server and hydrate without layout shift."
        >
            <button piAlertAction pi-button size="sm" variant="primary" type="button">
                Inspect
            </button>
        </pi-alert>
    \`,
})
export class AlertActionComponent {}`;

    protected readonly closableBannerCode = `import { Component } from '@angular/core';
import { AlertComponent } from '@ng-pi/feedback/alert';

@Component({
    selector: 'app-alert-closable',
    standalone: true,
    imports: [AlertComponent],
    template: \`
        <pi-alert
            type="warning"
            showIcon
            closable
            title="Closable Warning"
            description="Click the close icon to dismiss this alert."
            (closed)="onAlertClosed()"
        />
        <pi-alert
            type="error"
            banner
            closable
            closeText="Dismiss"
            title="System maintenance scheduled at 02:00 UTC."
        />
    \`,
})
export class AlertClosableComponent {
    protected onAlertClosed(): void {
        console.log('Alert closed');
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'info' | 'success' | 'warning' | 'error'",
            defaultValue: "'info'",
            description: 'FEEDBACK.ALERT.API_TYPE',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'FEEDBACK.ALERT.API_TITLE',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'FEEDBACK.ALERT.API_DESCRIPTION',
        },
        {
            name: 'showIcon',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'FEEDBACK.ALERT.API_SHOW_ICON',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'FEEDBACK.ALERT.API_ICON',
        },
        {
            name: 'closable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'FEEDBACK.ALERT.API_CLOSABLE',
        },
        {
            name: 'closeText',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'FEEDBACK.ALERT.API_CLOSE_TEXT',
        },
        {
            name: 'banner',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'FEEDBACK.ALERT.API_BANNER',
        },
        {
            name: '[piAlertAction]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'FEEDBACK.ALERT.API_ACTION_SLOT',
        },
        {
            name: 'closed',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'FEEDBACK.ALERT.API_CLOSED',
        },
    ];

    protected onIconAlertClosed(): void {
        this.showClosableIcon.set(false);
        this.closedCount.update((n) => n + 1);
    }

    protected onTextAlertClosed(): void {
        this.showClosableText.set(false);
        this.closedCount.update((n) => n + 1);
    }

    protected onRestoreAlerts(): void {
        this.showClosableIcon.set(true);
        this.showClosableText.set(true);
    }
}
