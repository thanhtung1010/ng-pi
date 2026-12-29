import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    computed,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import {
    IPiTableColumn,
    IPiTableColumnResizeEvent,
    IPiTableExpandEvent,
    IPiTableSort,
    PI_TABLE_ROW_KEY,
    PiTable,
    PiTableExpandDirective,
} from '@ng-pi/data-display/table';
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
    readonly bio: string;
}

const STATUS_PRIORITY: Record<string, number> = {
    Active: 1,
    Pending: 2,
    Suspended: 3,
};

const DEPARTMENTS = ['Core UI', 'Design Systems', 'Platform Ops', 'Docs & DX', 'Reliability', 'AppSec'];
const REGIONS = ['us-west-2', 'ap-southeast-1', 'eu-central-1', 'eu-west-1', 'us-east-1', 'ap-northeast-1'];
const STATUSES = ['Active', 'Pending', 'Suspended'];

@Component({
    selector: 'docs-table-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        PiTable,
        PiTableExpandDirective,
        ButtonComponent,
        PiSwitch,
        TranslatePipe,
    ],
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

    // Expandable rows demo state
    protected readonly expandRowByClick = signal(false);
    protected readonly expandedRowKeys = signal<readonly PI_TABLE_ROW_KEY[]>(['1']);
    protected readonly lastExpandSummary = signal('Row 1 expanded');

    // Resizable + Pinned + CSV Export demo state
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _resizeExportTable = viewChild<PiTable>('resizeExportTable');
    protected readonly lastResizeSummary = signal('Drag any column edge to resize');
    protected readonly exportSelectedKeys = signal<readonly string[]>(['1', '3']);
    protected readonly lastExportCount = signal<number | null>(null);

    // Server-side infinite scroll + trackBy demo state
    private _infiniteTimer: ReturnType<typeof setTimeout> | null = null;
    protected readonly infiniteRows = signal<readonly IDemoMemberRow[]>([]);
    protected readonly infiniteLoading = signal(false);
    protected readonly infinitePage = signal(1);
    protected readonly trackByMemberId = (_index: number, item: IDemoMemberRow): string => item.id;

    protected readonly infiniteHasMore = computed(() => this.infiniteRows().length < 24);

    constructor() {
        this.infiniteRows.set(this.rawData.slice(0, 4));
        this._destroyRef.onDestroy(() => {
            if (this._infiniteTimer !== null) {
                clearTimeout(this._infiniteTimer);
                this._infiniteTimer = null;
            }
        });
    }

    protected onInfiniteLoadMore(): void {
        if (this.infiniteLoading() || !this.infiniteHasMore()) return;
        this.infiniteLoading.set(true);
        if (this._infiniteTimer !== null) {
            clearTimeout(this._infiniteTimer);
        }
        this._infiniteTimer = setTimeout(() => {
            this._infiniteTimer = null;
            const current = this.infiniteRows();
            const nextPage = this.infinitePage() + 1;
            const batch: IDemoMemberRow[] = Array.from({ length: 4 }, (_, idx) => {
                const n = current.length + idx + 1;
                const template = this.rawData[(n - 1) % this.rawData.length];
                return {
                    ...template,
                    id: `srv-${n}`,
                    name: `${template.name} #${n}`,
                };
            });
            this.infinitePage.set(nextPage);
            this.infiniteRows.set([...current, ...batch]);
            this.infiniteLoading.set(false);
        }, 500);
    }

    protected onResetInfinite(): void {
        if (this._infiniteTimer !== null) {
            clearTimeout(this._infiniteTimer);
            this._infiniteTimer = null;
        }
        this.infiniteLoading.set(false);
        this.infinitePage.set(1);
        this.infiniteRows.set(this.rawData.slice(0, 4));
    }

    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', sortable: true, fixed: 'left', width: '160px' },
        { key: 'role', title: 'Role', sortable: true, width: '170px' },
        { key: 'department', title: 'Department', sortable: false, width: '150px' },
        { key: 'region', title: 'Region', sortable: false, width: '140px' },
        { key: 'score', title: 'Score', sortable: true, width: '120px' },
        { key: 'status', title: 'Status', sortable: true, width: '130px' },
        { key: 'updated', title: 'Last Active', sortable: false, fixed: 'right', width: '140px' },
    ];

    protected readonly virtualColumns: readonly IPiTableColumn[] = [
        { key: 'id', title: 'ID', fixed: 'left', width: '90px' },
        { key: 'name', title: 'Engineer', width: '180px' },
        { key: 'department', title: 'Department', width: '160px' },
        { key: 'region', title: 'Region', width: '150px' },
        { key: 'score', title: 'Score', width: '100px' },
        { key: 'status', title: 'Status', fixed: 'right', width: '120px' },
    ];

    protected readonly resizableColumns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', fixed: 'left', width: '160px', minWidth: 110, maxWidth: 280 },
        { key: 'role', title: 'Role', width: '180px', minWidth: 120, maxWidth: 320 },
        { key: 'department', title: 'Department', width: '160px', minWidth: 100 },
        { key: 'region', title: 'Region', width: '150px' },
        { key: 'score', title: 'Score', width: '110px', minWidth: 80, maxWidth: 180 },
        { key: 'status', title: 'Status', width: '130px' },
        { key: 'updated', title: 'Last Active', fixed: 'right', width: '140px', minWidth: 100 },
    ];

    protected readonly rawData: readonly IDemoMemberRow[] = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer', department: 'Core UI', region: 'us-west-2', score: 98, status: 'Active', updated: '2 mins ago', bio: 'Leads zero-dependency Angular component architecture and design token governance.' },
        { id: '2', name: 'Marcus Chen', role: 'Product Designer', department: 'Design Systems', region: 'ap-southeast-1', score: 91, status: 'Pending', updated: '1 hour ago', bio: 'Owns typography scales, spacing rhythm, and accessible contrast palettes.' },
        { id: '3', name: 'Priya Nair', role: 'Release Manager', department: 'Platform Ops', region: 'eu-central-1', score: 84, status: 'Suspended', updated: '3 days ago', bio: 'Coordinates automated publishing, changelog generation, and semver releases.' },
        { id: '4', name: 'Lucas Weber', role: 'Frontend Lead', department: 'Docs & DX', region: 'eu-west-1', score: 95, status: 'Active', updated: '5 hours ago', bio: 'Maintains static prerendered docs, interactive playgrounds, and AI indexes.' },
        { id: '5', name: 'Sofia Alvarez', role: 'QA Architect', department: 'Reliability', region: 'us-east-1', score: 89, status: 'Active', updated: '12 mins ago', bio: 'Builds Vitest suites, visual regressions, and SSR hydration smoke tests.' },
        { id: '6', name: 'Kenji Sato', role: 'Security Lead', department: 'AppSec', region: 'ap-northeast-1', score: 96, status: 'Active', updated: '35 mins ago', bio: 'Audits DOM sanitization, CSP compliance, and third-party dependency hygiene.' },
        { id: '7', name: 'Hannah Brooks', role: 'Tech Writer', department: 'Documentation', region: 'us-west-1', score: 82, status: 'Pending', updated: '2 days ago', bio: 'Authors migration guides, API references, and accessibility checklists.' },
        { id: '8', name: 'Noah Patel', role: 'Systems Engineer', department: 'Runtime', region: 'eu-west-2', score: 88, status: 'Active', updated: '4 hours ago', bio: 'Optimizes zoneless signal reactivity, virtual scrolling, and bundle budgets.' },
    ];

    protected readonly expandableData: readonly IDemoMemberRow[] = this.rawData.slice(0, 5);

    protected readonly virtualData: readonly Record<string, unknown>[] = Array.from(
        { length: 10000 },
        (_, i) => ({
            id: `#${i + 1}`,
            name: `Engineer ${i + 1}`,
            department: DEPARTMENTS[i % DEPARTMENTS.length],
            region: REGIONS[i % REGIONS.length],
            score: 70 + (i % 31),
            status: STATUSES[i % STATUSES.length],
        })
    );

    protected readonly sortedData = computed(() => {
        const sorts = this.sortState();
        const list = [...this.rawData];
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
        return sorts.length > 0 ? JSON.stringify(sorts) : '[]';
    });

    protected onExpandChange(event: IPiTableExpandEvent): void {
        const name = String(event.row['name'] ?? '');
        this.lastExpandSummary.set(
            `${name} ${event.expanded ? 'expanded' : 'collapsed'} (${event.keys.length} open)`
        );
    }

    protected onColumnResize(event: IPiTableColumnResizeEvent): void {
        this.lastResizeSummary.set(`Resized "${event.key}" to ${event.width}px`);
    }

    protected exportCsv(onlySelected = false): void {
        const table = this._resizeExportTable();
        if (!table) return;
        const csv = table.exportCsv({
            filename: onlySelected ? 'ng-pi-selected-members.csv' : 'ng-pi-members.csv',
            onlySelected,
        });
        const lineCount = Math.max(0, csv.split('\r\n').length - 1);
        this.lastExportCount.set(lineCount);
    }

    protected onMultiSortChange(enabled: boolean): void {
        this.multiSort.set(enabled);
        if (!enabled && this.sortState().length > 1) {
            this.sortState.set(this.sortState().slice(0, 1));
        }
    }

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

    protected readonly virtualCode = `import { Component } from '@angular/core';
import { IPiTableColumn, PiTable } from '@ng-pi/data-display/table';

@Component({
    selector: 'app-table-virtual',
    imports: [PiTable],
    template: \`
        <pi-table
            [columns]="virtualColumns"
            [data]="virtualData"
            [virtualScroll]="true"
            [stickyHeader]="true"
            [rowHeight]="44"
            [scrollHeight]="360"
            [showPagination]="false"
        />
    \`,
})
export class TableVirtualComponent {
    readonly virtualColumns: readonly IPiTableColumn[] = [
        { key: 'id', title: 'ID', width: '90px' },
        { key: 'name', title: 'Member', width: '200px' },
        { key: 'department', title: 'Department', width: '160px' },
    ];
    readonly virtualData = Array.from({ length: 10000 }, (_, i) => ({
        id: \`#\${i + 1}\`,
        name: \`Engineer \${i + 1}\`,
        department: i % 2 === 0 ? 'Core UI' : 'Platform Ops',
    }));
}`;

    protected readonly expandCode = `import { Component, signal } from '@angular/core';
import {
    IPiTableColumn,
    IPiTableExpandEvent,
    PI_TABLE_ROW_KEY,
    PiTable,
    PiTableExpandDirective,
} from '@ng-pi/data-display/table';

@Component({
    selector: 'app-table-expand',
    imports: [PiTable, PiTableExpandDirective],
    template: \`
        <pi-table
            [columns]="columns"
            [data]="rows"
            [(expandedRowKeys)]="expandedRowKeys"
            [expandRowByClick]="expandRowByClick()"
            (expandChange)="onExpandChange($event)"
        >
            <ng-template piTableExpand let-row let-index="index">
                <div class="text-xs text-pi-text-secondary">
                    <strong>#{{ index + 1 }} {{ row['name'] }}</strong> — {{ row['bio'] }}
                </div>
            </ng-template>
        </pi-table>
    \`,
})
export class TableExpandComponent {
    readonly expandedRowKeys = signal<readonly PI_TABLE_ROW_KEY[]>([]);
    readonly expandRowByClick = signal(true);
    readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name' },
        { key: 'role', title: 'Role' },
    ];
    readonly rows = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer', bio: 'Core UI architecture.' },
    ];

    onExpandChange(event: IPiTableExpandEvent): void {
        console.log(event.row['name'], event.expanded, event.keys);
    }
}`;

    protected readonly resizeExportCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiTableColumn,
    IPiTableColumnResizeEvent,
    PiTable,
} from '@ng-pi/data-display/table';

@Component({
    selector: 'app-table-resize-export',
    imports: [ButtonComponent, PiTable],
    template: \`
        <button pi-button size="sm" type="button" (click)="tableRef.exportCsv({ filename: 'members.csv' })">
            Export CSV
        </button>
        <pi-table
            #tableRef
            [columns]="resizableColumns"
            [data]="rows"
            selectable
            [(selectedKeys)]="selectedKeys"
            [resizableColumns]="true"
            [stickyHeader]="true"
            [showPagination]="false"
            (columnResize)="onColumnResize($event)"
        />
    \`,
})
export class TableResizeExportComponent {
    readonly selectedKeys = signal<readonly string[]>([]);
    readonly resizableColumns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Member', resizable: true, width: '200px', fixed: 'left' },
        { key: 'role', title: 'Role', resizable: true, width: '180px' },
    ];
    readonly rows = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer' },
        { id: '2', name: 'Marcus Chen', role: 'Product Designer' },
    ];

    onColumnResize(event: IPiTableColumnResizeEvent): void {
        console.log(\`Resized \${event.key} to \${event.width}px\`);
    }
}`;

    protected readonly enterpriseCode = `import { Component, signal } from '@angular/core';
import {
    PiTable,
    PiTableCellDirective,
    PiTableExpandDirective,
    PiTableHeaderDirective,
    IPiTablePageEvent,
    IPiTableSort,
} from '@ng-pi/data-display/table';

interface IUserRow extends Record<string, unknown> {
    readonly id: string;
    readonly name: string;
    readonly status: string;
}

@Component({
    selector: 'app-enterprise-table',
    imports: [PiTable, PiTableCellDirective, PiTableExpandDirective, PiTableHeaderDirective],
    template: \`
        <pi-table
            [columns]="columns"
            [data]="rows()"
            [serverSide]="true"
            [trackBy]="trackById"
            [loading]="loading()"
            [total]="totalRows()"
            [scrollHeight]="320"
            [stickyHeader]="true"
            expandable
            (pageChange)="onPage($event)"
            (paginationChange)="onPagination($event)"
            (sortChange)="onSort($event)"
            (loadMore)="onLoadMore()"
        >
            <ng-template piTableHeader="status" let-col>
                <span class="font-semibold text-pi-primary">{{ col.title }}</span>
            </ng-template>
            <ng-template piTableCell="status" let-val>
                <span class="font-mono">{{ val }}</span>
            </ng-template>
            <ng-template piTableExpand let-row>
                <div>Details for {{ row['name'] }}</div>
            </ng-template>
        </pi-table>
    \`,
})
export class EnterpriseTableComponent {
    readonly rows = signal<readonly IUserRow[]>([]);
    readonly loading = signal(false);
    readonly totalRows = signal(250);
    readonly trackById = (_index: number, item: IUserRow) => item.id;
    onPage(page: number): void {
        console.log('Fetch page', page);
    }
    onPagination(event: IPiTablePageEvent): void {
        console.log('Fetch page', event.page, event.pageSize);
    }
    onSort(sorts: readonly IPiTableSort[]): void {
        console.log('Fetch sorted', sorts);
    }
    onLoadMore(): void {
        // Append next batch while loading() shows compact bottom spinner
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'columns', kind: 'input', type: 'readonly IPiTableColumn[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_COLUMNS' },
        { name: 'data', kind: 'input', type: 'readonly T[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_DATA' },
        { name: 'serverSide', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'When false, slices/sorts/filters [data] internally; when true, renders [data] as-is for API pagination, sorting, and infinite scroll.' },
        { name: 'trackBy', kind: 'input', type: 'keyof T | ((index: number, item: T) => unknown)', defaultValue: 'undefined', description: 'Tracks row identity in @for so mounted <tr> nodes and scroll position stay intact when appending infinite-scroll batches.' },
        { name: 'loadMore', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted by an SSR-safe IntersectionObserver sentinel at the bottom of <tbody> when loading() is false.' },
        { name: 'selectable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_SELECTABLE' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Smart loading: renders skeletons when data is empty, or keeps rows mounted with a compact bottom spinner when data has rows.' },
        { name: 'loadingMoreText', kind: 'input', type: 'string', defaultValue: "'Loading more...'", description: 'Label shown inside the compact bottom spinner row when loading() is true with mounted rows.' },
        { name: 'page / pageSize', kind: 'model', type: 'number / number', defaultValue: '1 / 10', description: 'Two-way pagination models exposing (pageChange) and (pageSizeChange); resets scrollTop = 0 on change.' },
        { name: 'paginationChange', kind: 'output', type: 'IPiTablePageEvent', defaultValue: '—', description: 'Emitted with { page, pageSize } on page or pageSize updates; resets scrollTop = 0.' },
        { name: 'filterChange', kind: 'output', type: 'IPiTableFilterState', defaultValue: '—', description: 'Emitted when setFilter(...) updates active filters; resets scrollTop = 0.' },
        { name: 'showPagination', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.TABLE.API_SHOW_PAGINATION' },
        { name: 'sort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_SORT' },
        { name: 'multiSort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TABLE.API_MULTI_SORT' },
        { name: 'sortState', kind: 'model', type: 'readonly IPiTableSort[]', defaultValue: '[]', description: 'DATA_DISPLAY.TABLE.API_SORT_STATE' },
        { name: 'sortChange', kind: 'output', type: 'readonly IPiTableSort[]', defaultValue: '—', description: 'DATA_DISPLAY.TABLE.API_SORT_CHANGE' },
        { name: 'virtualScroll', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables zero-CDK signal-driven virtual window scrolling.' },
        { name: 'rowHeight', kind: 'input', type: 'number', defaultValue: '44', description: 'Row height in pixels used by virtual scrolling (falls back to virtualItemSize).' },
        { name: 'scrollHeight', kind: 'input', type: 'number | string | null', defaultValue: 'null', description: 'Maximum vertical scroll height (px or CSS length) for virtual/sticky tables.' },
        { name: 'stickyHeader', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Keeps the table header pinned to the top during vertical scrolling.' },
        { name: 'expandable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables the expandable detail row toggle column.' },
        { name: 'expandedRowKeys', kind: 'model', type: 'readonly (string | number)[]', defaultValue: '[]', description: 'Two-way bound keys of currently expanded detail rows.' },
        { name: 'expandRowByClick', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Toggles row expansion when clicking anywhere on the row.' },
        { name: 'expandChange', kind: 'output', type: 'IPiTableExpandEvent', defaultValue: '—', description: 'Emitted when a row expands or collapses with { row, expanded, keys }.' },
        { name: 'resizableColumns', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables pointer-drag resize handles on header cells (clamped by minWidth/maxWidth).' },
        { name: 'columnResize', kind: 'output', type: 'IPiTableColumnResizeEvent', defaultValue: '—', description: 'Emitted when a column resize ends with { key, width }.' },
        { name: 'piTableExpand', kind: 'slot', type: 'ng-template[piTableExpand]', defaultValue: '—', description: 'Detail row template with context { $implicit: row, row, index }.' },
        { name: 'exportCsv(options?)', kind: 'method', type: '(options?: IPiTableCsvExportOptions) => string', defaultValue: '—', description: 'RFC 4180 CSV exporter with UTF-8 BOM, column filtering, onlySelected, and browser download guard.' },
    ];
}
