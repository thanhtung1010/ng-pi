import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiModal } from '@ng-pi/feedback/modal';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-modal-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiModal, ButtonComponent, IconComponent, TranslatePipe],
    templateUrl: './modal-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDemoPageComponent {
    protected readonly standardOpen = signal(false);
    protected readonly dangerOpen = signal(false);
    protected readonly lockedOpen = signal(false);
    protected readonly customOpen = signal(false);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiModal } from '@ng-pi/feedback/modal';

@Component({
    selector: 'app-modal-example',
    standalone: true,
    imports: [PiModal, ButtonComponent],
    template: \`
        <button pi-button variant="primary" (click)="open.set(true)">Open Modal</button>
        <pi-modal [(open)]="open" title="Edit Project Settings" (confirmed)="open.set(false)">
            Changes take effect immediately for all contributors.
        </pi-modal>
    \`,
})
export class ModalExampleComponent {
    protected readonly open = signal(false);
}`;

    protected readonly customCode = `import { Component, signal } from '@angular/core';
import { PiModal } from '@ng-pi/feedback/modal';

@Component({
    selector: 'app-modal-custom',
    standalone: true,
    imports: [PiModal],
    template: \`
        <pi-modal
            [(open)]="customOpen"
            [headerTemplate]="customHeaderTpl"
            [contentTemplate]="customBodyTpl"
            [footerTemplate]="customFooterTpl"
        />
    \`,
})
export class ModalCustomComponent {
    protected readonly customOpen = signal(false);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'FEEDBACK.MODAL.API_OPEN' },
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'FEEDBACK.MODAL.API_TITLE' },
        { name: 'danger', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'FEEDBACK.MODAL.API_DANGER' },
        { name: 'centered', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'FEEDBACK.MODAL.API_CENTERED' },
        { name: 'maskClosable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Whether clicking the backdrop overlay closes the modal.' },
        { name: 'headerTemplate / contentTemplate / footerTemplate', kind: 'input', type: 'TemplateRef<unknown> | null', defaultValue: 'null', description: 'FEEDBACK.MODAL.API_TEMPLATES' },
        { name: 'confirmed', kind: 'output', type: 'void', defaultValue: '—', description: 'FEEDBACK.MODAL.API_CONFIRMED' },
    ];

    protected readonly imperativeCode = `import { Component, inject } from '@angular/core';
import { PiModalService } from '@ng-pi/feedback/modal';

@Component({ selector: 'app-modal-svc', template: '' })
export class ModalSvcComponent {
    private readonly _modal = inject(PiModalService);

    async deleteItem(): Promise<void> {
        const ref = this._modal.confirm({
            title: 'Delete project?',
            content: 'This action cannot be undone.',
            danger: true,
            okText: 'Delete',
            onOk: async () => {
                // await api.delete(...)
            },
        });
        const confirmed = await ref.afterClosed;
        console.log('Confirmed:', confirmed);
    }
}`;
}
