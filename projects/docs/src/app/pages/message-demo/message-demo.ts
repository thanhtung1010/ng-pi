import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiMessageContainer, PiMessageService, PiToastPlacement } from '@ng-pi/feedback/message';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-message-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiMessageContainer, ButtonComponent, TranslatePipe],
    templateUrl: './message-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageDemoPageComponent {
    private readonly _message = inject(PiMessageService);

    protected readonly lastCallback = signal('None yet');

    protected readonly code = `import { Component, inject } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiMessageContainer, PiMessageService } from '@ng-pi/feedback/message';

@Component({
    selector: 'app-message-example',
    standalone: true,
    imports: [PiMessageContainer, ButtonComponent],
    template: \`
        <pi-message-container />
        <button pi-button variant="primary" (click)="show()">Show Message</button>
    \`,
})
export class MessageExampleComponent {
    private readonly _message = inject(PiMessageService);

    protected async show(): Promise<void> {
        await this._message.success('Saved!', {
            placement: 'bottom-right',
            duration: 2500,
            closable: true,
        });
        console.log('Message closed!');
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'info / success / warning / error', kind: 'method', type: '(content: string, args?: number | IPiMessageArgs) => Promise<PiToastCloseReason>', defaultValue: '3000ms', description: 'FEEDBACK.MESSAGE.API_TYPES' },
        { name: 'loading', kind: 'method', type: '(content: string, args?: number | IPiMessageArgs) => Promise<PiToastCloseReason>', defaultValue: '0ms', description: 'FEEDBACK.MESSAGE.API_LOADING' },
        { name: 'IPiMessageArgs.placement', kind: 'input', type: 'PiToastPlacement', defaultValue: "'top'", description: 'FEEDBACK.MESSAGE.API_PLACEMENT' },
        { name: 'IPiMessageArgs.closable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'FEEDBACK.MESSAGE.API_CLOSABLE' },
    ];

    protected async trigger(
        type: 'info' | 'success' | 'warning' | 'error' | 'loading'
    ): Promise<void> {
        if (type === 'loading') {
            const reason = await this._message.loading('Syncing design tokens…', 1800);
            this.lastCallback.set(`loading closed (${reason})`);
            return;
        }
        const reason = await this._message[type](`This is a ${type} message toast.`);
        this.lastCallback.set(`${type} closed (${reason})`);
    }

    protected async triggerPlaced(placement: PiToastPlacement): Promise<void> {
        const reason = await this._message.info(`Message at ${placement}`, {
            placement,
            duration: 2500,
            closable: true,
        });
        this.lastCallback.set(`${placement} closed (${reason})`);
    }
}
