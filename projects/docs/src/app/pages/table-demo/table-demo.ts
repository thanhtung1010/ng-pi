import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { IPiTableColumn, IPiTableSort, PiTable } from '@ng-pi/data-display/table';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IDemoMemberRow extends Record<string, unknown> {
    readonly id: string;
    readonly name: string;
    readonly role: string;
    readonly score: number;
    readonly department: string;
    readonly region: string;
    readonly status: string;
    readonly updated: string;
}

const STATUS_PRIORITY: Record<string, number> = {
    Active: 1,
    Pending: 2,
    Suspended: 3,
};

@Component({
    selector: 'docs-table-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTable, ButtonComponent, PiSwitch, TranslatePipe],
    templateUrl: './table-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDemoPageComponent {
    protected readonly loading = signal(false);
    protected readonly multiSort = signal(false);
    protected readonly showPagination = signal(true);
    protected readonly selectedKeys = signal<readonly string[]>(['1']);
    protected readonly page = signal(1);
    protected readonly pageSize = signal(5);
    protected readonly sortState = signal<readonly IPiTableSort[]>([]);

    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', sortable: true, fixed: 'left', width: '160px' },
        { key: 'role', title: 'Role', sortable: true, width: '170px' },
        { key: 'department', title: 'Department', sortable: false, width: '150px' },
        { key: 'region', title: 'Region', sortable: false, width: '140px' },
        { key: 'score', title: 'Score', sortable: true, width: '120px' },
        { key: 'status', title: 'Status', sortable: true, width: '130px' },
        { key: 'updated', title: 'Last Active', sortable: false, fixed: 'right', width: '140px' },
    ];

    private readonly _rawData: readonly IDemoMemberRow[] = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer', department: 'Core UI', region: 'us-west-2', score: 98, status: 'Active', updated: '2 mins ago' },
        { id: '2', name: 'Marcus Chen', role: 'Product Designer', department: 'Design Systems', region: 'ap-southeast-1', score: 91, status: 'Pending', updated: '1 hour ago' },
        { id: '3', name: 'Priya Nair', role: 'Release Manager', department: 'Platform Ops', region: 'eu-central-1', score: 84, status: 'Suspended', updated: '3 days ago' },
        { id: '4', name: 'Lucas Weber', role: 'Frontend Lead', department: 'Docs & DX', region: 'eu-west-1', score: 95, status: 'Active', updated: '5 hours ago' },
        { id: '5', name: 'Sofia Alvarez', role: 'QA Architect', department: 'Reliability', region: 'us-east-1', score: 89, status: 'Active', updated: '12 mins ago' },
        { id: '6', name: 'Kenji Sato', role: 'Security Lead', department: 'AppSec', region: 'ap-northeast-1', score: 96, status: 'Active', updated: '35 mins ago' },
        { id: '7', name: 'Hannah Brooks', role: 'Tech Writer', department: 'Documentation', region: 'us-west-1', score: 82, status: 'Pending', updated: '2 days ago' },
        { id: '8', name: 'Noah Patel', role: 'Systems Engineer', department: 'Runtime', region: 'eu-west-2', score: 88, status: 'Active', updated: '4 hours ago' },
    ];

    protected readonly sortedData = computed(() => {
        const sorts = this.sortState();
        const list = [...this._rawData];
        if (sorts.length === 0) return list;

        return list.sort((a, b) => {
            for (const s of sorts) {
                const factor = s.direction === 'asc' ? 1 : -1;
                let cmp = 0;
                if (s.key === 'score') {
                    cmp = a.score - b.score;
                } else if (s.key === 'status') {
                    cmp = (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99);
                } else {
                    cmp = String(a[s.key] ?? '').localeCompare(String(b[s.key] ?? ''));
                }
                if (cmp !== 0) return cmp * factor;
            }
            return 0;
        });
    });

    protected readonly sortStateLabel = computed(() => {
        const sorts = this.sortState();
        return sorts.length > 0
            ? JSON.stringify(sorts)
            : '[]';
    });

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiTableColumn, IPiTableSort, PiTable } from '@ng-pi/data-display/table';

@Component({
    selector: 'app-table-example',
    standalone: true,
    imports: [PiTable],
    template: \`
        <pi-table
            [columns]="columns"
            [data]="data"
            selectable
            [(selectedKeys)]="selectedKeys"
            [loading]="loading()"
            [showPagination]="true"
            [sort]="true"
            [multiSort]="true"
            [(sortState)]="sortState"
            [(page)]="page"
            [(pageSize)]="pageSize"
        />
    \`,
})
export class TableExampleComponent {
    protected readonly loading = signal(false);
    protected readonly selectedKeys = signal<readonly string[]>(['1']);
    protected readonly page = signal(1);
    protected readonly pageSize = signal(5);
    protected readonly sortState = signal<readonly IPiTableSort[]>([]);
    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', sortable: true, fixed: 'left', width: '160px' },
        { key: 'role', title: 'Role', sortable: true, width: '170px' },
        { key: 'score', title: 'Score', sortable: true, width: '120px' },
    ];
    protected readonly data = [
        { id: '1', name: 'Ava Chen', role: 'Staff Engineer', score: 98 },
        { id: '2', name: 'Liam Patel', role: 'Product Designer', score: 92 },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'columns', kind: 'input', type: 'readonly IPiTableColumn[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_COLUMNS' },
        { name: 'data', kind: 'input', type: 'readonly Record<string, unknown>[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_DATA' },
        { name: 'selectable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_SELECTABLE' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_LOADING' },
        { name: 'page / pageSize', kind: 'model', type: 'number / number', defaultValue: '1 / 10', description: 'DATA_DISPLAY.TABLE.API_PAGE' },
        { name: 'showPagination', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.TABLE.API_SHOW_PAGINATION' },
        { name: 'sort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_SORT' },
        { name: 'multiSort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_MULTI_SORT' },
        { name: 'sortState', kind: 'model', type: 'readonly IPiTableSort[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_SORT_STATE' },
        { name: 'sortChange', kind: 'output', type: 'readonly IPiTableSort[]', defaultValue: '—', description: 'DATA_DISPLAY.TABLE.API_SORT_CHANGE' },
    ];

    protected onMultiSortChange(enabled: boolean): void {
        this.multiSort.set(enabled);
        if (!enabled && this.sortState().length > 1) {
            this.sortState.set(this.sortState().slice(0, 1));
        }
    }

    protected readonly enterpriseCode = `import { Component, signal } from '@angular/core';
import {
    PiTable,
    PiTableCellDirective,
    PiTableHeaderDirective,
    IPiTablePageEvent,
} from '@ng-pi/data-display/table';

@Component({
    selector: 'app-enterprise-table',
    imports: [PiTable, PiTableCellDirective, PiTableHeaderDirective],
    template: \`
        <pi-table
            [columns]="columns"
            [data]="rows()"
            [serverSide]="true"
            [total]="totalRows()"
            (paginationChange)="onPage($event)"
        >
            <ng-template piTableHeader="status" let-col>
                <span class="font-semibold text-pi-primary">{{ col.title }}</span>
            </ng-template>
            <ng-template piTableCell="status" let-val>
                <span class="font-mono">{{ val }}</span>
            </ng-template>
        </pi-table>
    \`,
})
export class EnterpriseTableComponent {
    readonly rows = signal([]);
    readonly totalRows = signal(250);
    onPage(event: IPiTablePageEvent): void {
        console.log('Fetch page', event.page, event.pageSize);
    }
}`;
}
