import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IPiTransferItem, IPiTransferMoveEvent, PiTransfer } from '@ng-pi/data-entry/transfer';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-transfer-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTransfer],
    templateUrl: './transfer-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class TransferDemoPageComponent {
    protected readonly permissions: readonly IPiTransferItem[] = [
        { key: 'users:read', title: 'Read Users', description: 'List and inspect user profiles' },
        { key: 'users:write', title: 'Write Users', description: 'Create and update user records' },
        { key: 'billing:read', title: 'View Billing', description: 'Read invoices and subscriptions' },
        { key: 'billing:manage', title: 'Manage Billing', description: 'Update payment methods', disabled: true },
        { key: 'audit:export', title: 'Export Audit Logs', description: 'Download CSV and JSON logs' },
        { key: 'roles:assign', title: 'Assign Roles', description: 'Manage RBAC policy bindings' },
    ];

    protected readonly assignedKeys = signal<readonly string[]>(['users:read', 'billing:read']);
    protected readonly assignedKeysLabel = computed(() => this.assignedKeys().join(', ') || '—');
    protected readonly oneWayKeys = signal<readonly string[]>(['users:read']);
    protected readonly lastMove = signal<string>('—');

    protected onMoved(event: IPiTransferMoveEvent): void {
        this.lastMove.set(`${event.direction}: [${event.moveKeys.join(', ')}]`);
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiTransferItem, IPiTransferMoveEvent, PiTransfer } from '@ng-pi/data-entry/transfer';

@Component({
    selector: 'app-transfer-basic',
    imports: [PiTransfer],
    template: \`
        <pi-transfer
            [dataSource]="permissions"
            [(value)]="assignedKeys"
            [titles]="['Available Permissions', 'Assigned Permissions']"
            showSearch
            (moved)="onMoved($event)"
        />
    \`,
})
export class TransferBasicComponent {
    readonly assignedKeys = signal<readonly string[]>(['users:read', 'billing:read']);
    readonly lastMove = signal('—');
    readonly permissions: readonly IPiTransferItem[] = [
        { key: 'users:read', title: 'Read Users', description: 'List and inspect user profiles' },
        { key: 'users:write', title: 'Write Users', description: 'Create and update user records' },
        { key: 'billing:read', title: 'View Billing', description: 'Read invoices and subscriptions' },
    ];

    onMoved(event: IPiTransferMoveEvent): void {
        this.lastMove.set(\`\${event.direction}: [\${event.moveKeys.join(', ')}]\`);
    }
}`;

    protected readonly oneWayCode = `import { Component, signal } from '@angular/core';
import { IPiTransferItem, PiTransfer } from '@ng-pi/data-entry/transfer';

@Component({
    selector: 'app-transfer-one-way',
    imports: [PiTransfer],
    template: \`
        <pi-transfer
            [dataSource]="permissions"
            [(value)]="oneWayKeys"
            [titles]="['Catalog', 'Selected']"
            oneWay
            listHeight="220px"
        />
    \`,
})
export class TransferOneWayComponent {
    readonly oneWayKeys = signal<readonly string[]>(['users:read']);
    readonly permissions: readonly IPiTransferItem[] = [
        { key: 'users:read', title: 'Read Users' },
        { key: 'audit:export', title: 'Export Audit Logs' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'Keys assigned to the target panel (FormValueControl + CVA).' },
        { name: 'dataSource', kind: 'input', type: 'readonly IPiTransferItem[]', defaultValue: '[]', description: 'Complete list of items with key, title, optional description, and disabled flag.' },
        { name: 'titles', kind: 'input', type: 'readonly [string, string]', defaultValue: "['Source', 'Target']", description: 'Header titles for the source and target panels.' },
        { name: 'operations', kind: 'input', type: 'readonly [string, string]', defaultValue: "['', '']", description: 'Optional button text labels beside the move-right and move-left icons.' },
        { name: 'showSearch', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables per-panel search inputs filtering by title and description.' },
        { name: 'showSelectAll', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows select-all indeterminate checkboxes in panel headers.' },
        { name: 'oneWay', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Replaces target checkboxes with one-click item remove buttons.' },
        { name: 'listHeight', kind: 'input', type: 'string', defaultValue: "'280px'", description: 'Scrollable list body height.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation border status.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables all selection, search, and shuttle actions.' },
        { name: 'moved', kind: 'output', type: 'IPiTransferMoveEvent', defaultValue: '—', description: 'Emitted when items are transferred between panels.' },
        { name: 'selectionChange', kind: 'output', type: 'IPiTransferSelectionEvent', defaultValue: '—', description: 'Emitted whenever checked source or target keys change.' },
        { name: 'searchChange', kind: 'output', type: 'IPiTransferSearchEvent', defaultValue: '—', description: 'Emitted when either panel search query changes.' },
    ];
}
