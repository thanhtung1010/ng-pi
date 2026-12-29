import { IPiSegmentedOption } from '@ng-pi/data-display/segmented';
import { IPiTableColumn } from '@ng-pi/data-display/table';
import { IPiSelectOption } from '@ng-pi/data-entry/select';
import { DOCS_BLOCK_SECTION, IAdminAccountRow } from './docs-blocks.types';

export const BLOCK_FILTER_OPTIONS: readonly IPiSegmentedOption[] = [
    { value: DOCS_BLOCK_SECTION.ALL, label: 'All Blocks', icon: 'layout-grid' },
    { value: DOCS_BLOCK_SECTION.AUTH, label: 'Auth', icon: 'lock' },
    { value: DOCS_BLOCK_SECTION.ADMIN_CRUD, label: 'Admin CRUD', icon: 'table-2' },
    { value: DOCS_BLOCK_SECTION.SETTINGS, label: 'Settings', icon: 'settings' },
];

export const ADMIN_TABLE_COLUMNS: readonly IPiTableColumn[] = [
    { key: 'name', title: 'Member', sortable: true, width: '170px' },
    { key: 'role', title: 'Role', sortable: true, width: '150px' },
    { key: 'plan', title: 'Plan', sortable: true, width: '110px' },
    { key: 'status', title: 'Status', sortable: true, width: '120px' },
    { key: 'lastActive', title: 'Last Active', width: '130px' },
];

export const ADMIN_STATUS_OPTIONS: readonly IPiSelectOption[] = [
    { value: 'all', label: 'All statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Invited', label: 'Invited' },
    { value: 'Suspended', label: 'Suspended' },
];

export const SETTINGS_TIMEZONE_OPTIONS: readonly IPiSelectOption[] = [
    { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (UTC+7)' },
    { value: 'UTC', label: 'UTC (UTC+0)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-8)' },
    { value: 'Europe/London', label: 'Europe/London (UTC+0)' },
];

export const SETTINGS_PLAN_OPTIONS: readonly IPiSegmentedOption[] = [
    { value: 'starter', label: 'Starter' },
    { value: 'pro', label: 'Pro' },
    { value: 'enterprise', label: 'Enterprise' },
];

export const ADMIN_SEED_DATASET: readonly IAdminAccountRow[] = [
    { id: 'usr-101', name: 'Elena Vance', email: 'elena@acme.dev', role: 'Staff Engineer', plan: 'Enterprise', region: 'us-west-2', status: 'Active', lastActive: '2m ago', mfaEnabled: true },
    { id: 'usr-102', name: 'Marcus Chen', email: 'marcus@acme.dev', role: 'Design Lead', plan: 'Enterprise', region: 'ap-southeast-1', status: 'Active', lastActive: '14m ago', mfaEnabled: true },
    { id: 'usr-103', name: 'Priya Nair', email: 'priya@acme.dev', role: 'Release Ops', plan: 'Pro', region: 'eu-central-1', status: 'Invited', lastActive: '1h ago', mfaEnabled: false },
    { id: 'usr-104', name: 'Lucas Weber', email: 'lucas@acme.dev', role: 'Frontend Lead', plan: 'Enterprise', region: 'eu-west-1', status: 'Active', lastActive: '3h ago', mfaEnabled: true },
    { id: 'usr-105', name: 'Sofia Alvarez', email: 'sofia@acme.dev', role: 'QA Architect', plan: 'Pro', region: 'us-east-1', status: 'Active', lastActive: '18m ago', mfaEnabled: true },
    { id: 'usr-106', name: 'Kenji Sato', email: 'kenji@acme.dev', role: 'Security Lead', plan: 'Enterprise', region: 'ap-northeast-1', status: 'Active', lastActive: '29m ago', mfaEnabled: true },
    { id: 'usr-107', name: 'Hannah Brooks', email: 'hannah@acme.dev', role: 'Tech Writer', plan: 'Starter', region: 'us-west-1', status: 'Invited', lastActive: '2d ago', mfaEnabled: false },
    { id: 'usr-108', name: 'Noah Patel', email: 'noah@acme.dev', role: 'Runtime Eng', plan: 'Pro', region: 'eu-west-2', status: 'Suspended', lastActive: '5d ago', mfaEnabled: false },
    { id: 'usr-109', name: 'Minh Nguyen', email: 'minh@acme.dev', role: 'DX Engineer', plan: 'Enterprise', region: 'ap-southeast-1', status: 'Active', lastActive: '4m ago', mfaEnabled: true },
    { id: 'usr-110', name: 'Claire Moreau', email: 'claire@acme.dev', role: 'Product Mgr', plan: 'Pro', region: 'eu-west-1', status: 'Active', lastActive: '42m ago', mfaEnabled: true },
    { id: 'usr-111', name: 'David Kim', email: 'david@acme.dev', role: 'Platform Eng', plan: 'Enterprise', region: 'us-east-1', status: 'Active', lastActive: '9m ago', mfaEnabled: true },
    { id: 'usr-112', name: 'Amina Hassan', email: 'amina@acme.dev', role: 'Data Analyst', plan: 'Starter', region: 'eu-central-1', status: 'Invited', lastActive: '1d ago', mfaEnabled: false },
];

export const AUTH_BLOCK_CODE = `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { PiCard } from '@ng-pi/data-display/card';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import { InputComponent } from '@ng-pi/data-entry/input';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';

@Component({
    selector: 'app-auth-block',
    imports: [
        AlertComponent,
        ButtonComponent,
        DividerComponent,
        InputComponent,
        PiCard,
        PiCheckbox,
        PiTabPane,
        PiTabs,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: \`
        <pi-card class="mx-auto max-w-md" title="Welcome to Acme Workspace">
            <pi-tabs type="line" [activeKey]="mode()" (activeKeyChange)="mode.set($event)">
                <pi-tab-pane key="signin" label="Sign In" />
                <pi-tab-pane key="signup" label="Create Account" />
            </pi-tabs>

            <div class="mt-4 space-y-4">
                @if (submittedMessage()) {
                    <pi-alert type="success" [title]="submittedMessage()" showIcon />
                }
                <pi-input [(value)]="email" type="email" placeholder="you@company.com" />
                <pi-input [(value)]="password" type="password" placeholder="Password" />
                <pi-checkbox [(checked)]="rememberMe">Keep me signed in for 30 days</pi-checkbox>
                <button pi-button type="button" variant="primary" block (click)="onSubmit()">
                    {{ mode() === 'signin' ? 'Sign In' : 'Create Account' }}
                </button>
                <pi-divider text="or continue with" />
                <button pi-button type="button" variant="default" block icon="github">
                    Continue with GitHub
                </button>
            </div>
        </pi-card>
    \`,
})
export class AuthBlockComponent {
    protected readonly mode = signal('signin');
    protected readonly email = signal('elena@acme.dev');
    protected readonly password = signal('');
    protected readonly rememberMe = signal(true);
    protected readonly submittedMessage = signal('');

    protected onSubmit(): void {
        this.submittedMessage.set(
            this.mode() === 'signin'
                ? \`Signed in as \${this.email()}\`
                : \`Account created for \${this.email()}\`
        );
    }
}`;

export const ADMIN_CRUD_BLOCK_CODE = `import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    PiDescriptionsComponent,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import {
    IPiTableColumn,
    IPiTableSort,
    PI_TABLE_ROW_KEY,
    PiTable,
    PiTableCellDirective,
    PiTableExpandDirective,
} from '@ng-pi/data-display/table';
import { TagComponent } from '@ng-pi/data-display/tag';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSelect } from '@ng-pi/data-entry/select';

interface IAccountRow extends Record<string, unknown> {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly role: string;
    readonly region: string;
    readonly status: 'Active' | 'Invited' | 'Suspended';
}

@Component({
    selector: 'app-admin-crud-block',
    imports: [
        ButtonComponent,
        InputComponent,
        PiDescriptionsComponent,
        PiDescriptionsItemComponent,
        PiSelect,
        PiTable,
        PiTableCellDirective,
        PiTableExpandDirective,
        TagComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: \`
        <pi-table
            [columns]="columns"
            [data]="rows()"
            [serverSide]="true"
            [trackBy]="trackById"
            [loading]="loading()"
            [showPagination]="false"
            [scrollHeight]="320"
            [stickyHeader]="true"
            [sort]="true"
            expandable
            [(expandedRowKeys)]="expandedKeys"
            (sortChange)="onServerSort($event)"
            (loadMore)="onLoadMore()"
        >
            <ng-template piTableCell="status" let-value>
                <pi-tag size="sm" bordered [variant]="value === 'Active' ? 'success' : 'warning'">
                    {{ value }}
                </pi-tag>
            </ng-template>
            <ng-template piTableExpand let-row>
                <pi-descriptions bordered size="sm" [column]="{ xs: 1, sm: 3 }">
                    <pi-descriptions-item label="Email">{{ row['email'] }}</pi-descriptions-item>
                    <pi-descriptions-item label="Region">{{ row['region'] }}</pi-descriptions-item>
                    <pi-descriptions-item label="Role">{{ row['role'] }}</pi-descriptions-item>
                </pi-descriptions>
            </ng-template>
        </pi-table>
    \`,
})
export class AdminCrudBlockComponent {
    private readonly _destroyRef = inject(DestroyRef);
    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Member', sortable: true },
        { key: 'role', title: 'Role', sortable: true },
        { key: 'status', title: 'Status', sortable: true },
    ];
    protected readonly rows = signal<readonly IAccountRow[]>([]);
    protected readonly loading = signal(false);
    protected readonly expandedKeys = signal<readonly PI_TABLE_ROW_KEY[]>([]);
    protected readonly trackById = (_index: number, item: IAccountRow) => item.id;

    protected onServerSort(sorts: readonly IPiTableSort[]): void {
        // Trigger your API request with sort params and replace rows()
        console.log('Server sort:', sorts);
    }

    protected onLoadMore(): void {
        if (this.loading()) return;
        this.loading.set(true);
        // Append next page from API; existing <tr> DOM nodes stay mounted via trackBy
    }
}`;

export const SETTINGS_BLOCK_CODE = `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { PiCard } from '@ng-pi/data-display/card';
import {
    PiDescriptionsComponent,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import { PiSegmented } from '@ng-pi/data-display/segmented';
import { TagComponent } from '@ng-pi/data-display/tag';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSelect } from '@ng-pi/data-entry/select';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { PiTextareaComponent } from '@ng-pi/data-entry/textarea';

@Component({
    selector: 'app-settings-block',
    imports: [
        ButtonComponent,
        DividerComponent,
        InputComponent,
        PiCard,
        PiDescriptionsComponent,
        PiDescriptionsItemComponent,
        PiSegmented,
        PiSelect,
        PiSwitch,
        PiTextareaComponent,
        TagComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: \`
        <pi-card title="Workspace Settings">
            <div class="space-y-5">
                <pi-descriptions bordered size="sm" [column]="{ xs: 1, sm: 2 }">
                    <pi-descriptions-item label="Workspace ID">ws_ngpi_prod</pi-descriptions-item>
                    <pi-descriptions-item label="Plan">
                        <pi-tag variant="primary" size="sm" bordered>{{ plan() }}</pi-tag>
                    </pi-descriptions-item>
                </pi-descriptions>
                <div class="grid gap-4 sm:grid-cols-2">
                    <pi-input [(value)]="workspaceName" placeholder="Workspace name" />
                    <pi-select [options]="timezones" [(value)]="timezone" />
                </div>
                <pi-textarea [(value)]="bio" [rows]="3" showCount [maxLength]="240" />
                <pi-divider />
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <pi-switch [(checked)]="enforceSso" size="sm">Enforce SSO login</pi-switch>
                    <button pi-button type="button" variant="primary" (click)="saved.set(true)">
                        Save Settings
                    </button>
                </div>
            </div>
        </pi-card>
    \`,
})
export class SettingsBlockComponent {
    protected readonly workspaceName = signal('ng-pi Core');
    protected readonly timezone = signal<string | readonly string[] | null>('Asia/Ho_Chi_Minh');
    protected readonly bio = signal('Signal-first Angular 22+ design system workspace.');
    protected readonly plan = signal('pro');
    protected readonly enforceSso = signal(true);
    protected readonly saved = signal(false);
    protected readonly timezones = [
        { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (UTC+7)' },
        { value: 'UTC', label: 'UTC (UTC+0)' },
    ];
}`;
