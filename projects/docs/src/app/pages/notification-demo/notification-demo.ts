import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    PiNotificationContainer,
    PiNotificationService,
    PiToastPlacement,
} from '@ng-pi/feedback/notification';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-notification-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiNotificationContainer, ButtonComponent, TranslatePipe],
    templateUrl: './notification-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDemoPageComponent {
    private readonly _notification = inject(PiNotificationService);

    protected readonly lastCallback = signal('None yet');

    protected readonly code = `import { Component, inject } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiNotificationContainer, PiNotificationService } from '@ng-pi/feedback/notification';

@Component({
    selector: 'app-notification-example',
    standalone: true,
    imports: [PiNotificationContainer, ButtonComponent],
    template: \`
        <pi-notification-container />
        <button pi-button variant="primary" (click)="show()">Show Notification</button>
    \`,
})
export class NotificationExampleComponent {
    private readonly _notification = inject(PiNotificationService);

    protected async show(): Promise<void> {
        await this._notification.success('Saved', 'Workspace synced.', {
            placement: 'bottom-right',
            duration: 3000,
        });
        console.log('Notification closed!');
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'method', type: '(options: IPiNotificationOptions, args?: IPiNotificationArgs) => Promise<PiToastCloseReason>', defaultValue: '—', description: 'FEEDBACK.NOTIFICATION.API_OPEN' },
        { name: 'info / success / warning / error', kind: 'method', type: '(title: string, description?: string, args?: number | IPiNotificationArgs) => Promise<PiToastCloseReason>', defaultValue: '4500ms', description: 'FEEDBACK.NOTIFICATION.API_SHORTCUTS' },
        { name: 'IPiNotificationArgs.placement', kind: 'input', type: 'PiToastPlacement', defaultValue: "'top-right'", description: 'FEEDBACK.NOTIFICATION.API_PLACEMENT' },
        { name: 'IPiNotificationArgs.closable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'FEEDBACK.NOTIFICATION.API_CLOSABLE' },
    ];

    protected async show(type: 'info' | 'success' | 'warning' | 'error'): Promise<void> {
        const reason = await this._notification.open({
            type,
            title: `${type.toUpperCase()} Notification`,
            description: 'Production build #412 completed with all SSR checks passing.',
            actionText: type === 'success' ? 'View Logs' : undefined,
        });
        this.lastCallback.set(`${type} closed (${reason})`);
    }

    protected async showPlaced(placement: PiToastPlacement): Promise<void> {
        const reason = await this._notification.info(
            `Placed at ${placement}`,
            'Dismiss manually or wait for auto-close to resolve the Promise.',
            { placement, duration: 3000, closable: true }
        );
        this.lastCallback.set(`${placement} closed (${reason})`);
    }
}
