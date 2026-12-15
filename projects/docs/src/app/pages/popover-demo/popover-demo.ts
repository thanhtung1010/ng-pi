import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiPopover } from '@ng-pi/data-display/popover';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-popover-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiPopover, ButtonComponent],
    templateUrl: './popover-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverDemoPageComponent {
    protected readonly actionsOpen = signal(false);
    protected readonly lastAction = signal('None');
    protected readonly confirmStatus = signal('Pending');

    protected readonly code = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiPopover } from '@ng-pi/data-display/popover';

@Component({
    selector: 'app-popover-basic',
    standalone: true,
    imports: [PiPopover, ButtonComponent],
    template: \`
        <pi-popover title="Workspace Quota" content="You have used 82% of monthly build minutes." placement="bottom">
            <button pi-button type="button">Click me</button>
        </pi-popover>
    \`,
})
export class PopoverBasicComponent {}`;

    protected readonly actionsCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiPopover, PiPopoverActionsDirective } from '@ng-pi/data-display/popover';

@Component({
    selector: 'app-popover-actions',
    standalone: true,
    imports: [PiPopover, PiPopoverActionsDirective, ButtonComponent],
    template: \`
        <pi-popover title="Reset Cache?" content="Clearing the build cache may slow down the next deploy." [(open)]="actionsOpen">
            <button pi-button type="button">Popover with Actions</button>
            <div piPopoverActions class="flex items-center gap-2">
                <button pi-button size="sm" variant="text" (click)="onCancel()">Cancel</button>
                <button pi-button size="sm" variant="primary" (click)="onConfirm()">Confirm</button>
            </div>
        </pi-popover>
    \`,
})
export class PopoverActionsComponent {
    protected readonly actionsOpen = signal(false);

    protected onCancel(): void {
        this.actionsOpen.set(false);
    }

    protected onConfirm(): void {
        this.actionsOpen.set(false);
    }
}`;

    protected readonly confirmCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiPopover } from '@ng-pi/data-display/popover';

@Component({
    selector: 'app-popover-confirm',
    standalone: true,
    imports: [PiPopover, ButtonComponent],
    template: \`
        <pi-popover
            confirm
            danger
            title="Delete this record?"
            content="This permanently removes the record from workspace storage."
            okText="Delete"
            placement="top"
            (confirmed)="onPopconfirmOk()"
            (cancelled)="onPopconfirmCancel()"
        >
            <button pi-button variant="primary" danger type="button">Delete Record</button>
        </pi-popover>
    \`,
})
export class PopoverConfirmComponent {
    protected onPopconfirmOk(): void {}
    protected onPopconfirmCancel(): void {}
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.POPOVER.API.TITLE' },
        { name: 'content', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.POPOVER.API.CONTENT' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'bottom'", description: 'DATA_DISPLAY.POPOVER.API.PLACEMENT' },
        { name: 'actionsTemplate', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'DATA_DISPLAY.POPOVER.API.ACTIONS' },
        { name: 'confirm', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.POPOVER.API.CONFIRM' },
        { name: 'okText / cancelText', kind: 'input', type: 'string / string', defaultValue: "'Confirm' / 'Cancel'", description: 'DATA_DISPLAY.POPOVER.API.OK_CANCEL' },
        { name: 'danger', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.POPOVER.API.DANGER' },
        { name: 'confirmed / cancelled', kind: 'output', type: 'void', defaultValue: '—', description: 'DATA_DISPLAY.POPOVER.API.EVENTS' },
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.POPOVER.API.OPEN' },
    ];

    protected onCancel(): void {
        this.lastAction.set('Cancelled');
        this.actionsOpen.set(false);
    }

    protected onConfirm(): void {
        this.lastAction.set('Confirmed');
        this.actionsOpen.set(false);
    }

    protected onPopconfirmOk(label: string): void {
        this.confirmStatus.set(label);
    }

    protected onPopconfirmCancel(): void {
        this.confirmStatus.set('Cancelled');
    }
}
