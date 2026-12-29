import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    computed,
    inject,
    signal,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { FlexComponent } from '@ng-pi/base/flex';
import { IconComponent } from '@ng-pi/base/icon';
import { TypographyComponent } from '@ng-pi/base/typography';
import { PiCard } from '@ng-pi/data-display/card';
import {
    PiDescriptionsComponent,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import { PiSegmented } from '@ng-pi/data-display/segmented';
import {
    IPiTableSort,
    PI_TABLE_ROW_KEY,
    PiTable,
    PiTableCellDirective,
    PiTableExpandDirective,
} from '@ng-pi/data-display/table';
import { TagComponent } from '@ng-pi/data-display/tag';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSelect } from '@ng-pi/data-entry/select';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { PiTextareaComponent } from '@ng-pi/data-entry/textarea';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';
import { DemoCardComponent } from '../../components/demo-card/demo-card';
import {
    ADMIN_CRUD_BLOCK_CODE,
    ADMIN_SEED_DATASET,
    ADMIN_STATUS_OPTIONS,
    ADMIN_TABLE_COLUMNS,
    AUTH_BLOCK_CODE,
    BLOCK_FILTER_OPTIONS,
    SETTINGS_BLOCK_CODE,
    SETTINGS_PLAN_OPTIONS,
    SETTINGS_TIMEZONE_OPTIONS,
} from './docs-blocks.constant';
import {
    DOCS_BLOCK_SECTION,
    DocsBlockSection,
    IAdminAccountRow,
    isDocsBlockSection,
} from './docs-blocks.types';

@Component({
    selector: 'docs-blocks-page',
    imports: [
        AlertComponent,
        ButtonComponent,
        DemoCardComponent,
        DividerComponent,
        FlexComponent,
        IconComponent,
        InputComponent,
        PiCard,
        PiCheckbox,
        PiDescriptionsComponent,
        PiDescriptionsItemComponent,
        PiSegmented,
        PiSelect,
        PiSwitch,
        PiTabPane,
        PiTable,
        PiTableCellDirective,
        PiTableExpandDirective,
        PiTabs,
        PiTextareaComponent,
        TagComponent,
        TypographyComponent,
    ],
    templateUrl: './docs-blocks.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DocsBlocksPageComponent {
    private readonly _destroyRef = inject(DestroyRef);
    private _loadMoreTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly sectionFilter = signal<DocsBlockSection>(DOCS_BLOCK_SECTION.ALL);
    protected readonly filterOptions = BLOCK_FILTER_OPTIONS;

    protected readonly showAuth = computed(
        () =>
            this.sectionFilter() === DOCS_BLOCK_SECTION.ALL ||
            this.sectionFilter() === DOCS_BLOCK_SECTION.AUTH
    );
    protected readonly showAdminCrud = computed(
        () =>
            this.sectionFilter() === DOCS_BLOCK_SECTION.ALL ||
            this.sectionFilter() === DOCS_BLOCK_SECTION.ADMIN_CRUD
    );
    protected readonly showSettings = computed(
        () =>
            this.sectionFilter() === DOCS_BLOCK_SECTION.ALL ||
            this.sectionFilter() === DOCS_BLOCK_SECTION.SETTINGS
    );

    // Block 1: Auth state
    protected readonly authTab = signal('signin');
    protected readonly authEmail = signal('elena@acme.dev');
    protected readonly authPassword = signal('••••••••••••');
    protected readonly authRemember = signal(true);
    protected readonly authBanner = signal('');
    protected readonly authCode = AUTH_BLOCK_CODE;

    // Block 2: Admin CRUD Table (serverSide + trackBy + loadMore + expandable rows)
    protected readonly adminColumns = ADMIN_TABLE_COLUMNS;
    protected readonly adminStatusOptions = ADMIN_STATUS_OPTIONS;
    protected readonly adminQuery = signal('');
    protected readonly adminStatus = signal<string | readonly string[] | null>('all');
    protected readonly adminSort = signal<readonly IPiTableSort[]>([]);
    protected readonly adminLoadedCount = signal(5);
    protected readonly adminLoading = signal(false);
    protected readonly adminExpandedKeys = signal<readonly PI_TABLE_ROW_KEY[]>(['usr-101']);
    protected readonly adminSelectedKeys = signal<readonly string[]>([]);
    protected readonly adminCrudCode = ADMIN_CRUD_BLOCK_CODE;

    protected readonly trackByAccountId = (_index: number, item: IAdminAccountRow): string =>
        item.id;

    protected readonly filteredRemoteDataset = computed<readonly IAdminAccountRow[]>(() => {
        const q = this.adminQuery().trim().toLowerCase();
        const status = this.adminStatus();
        const sorts = this.adminSort();

        let list = ADMIN_SEED_DATASET.filter((row) => {
            if (typeof status === 'string' && status !== 'all' && row.status !== status) {
                return false;
            }
            if (!q) return true;
            return (
                row.name.toLowerCase().includes(q) ||
                row.email.toLowerCase().includes(q) ||
                row.role.toLowerCase().includes(q)
            );
        });

        if (sorts.length > 0) {
            const sort = sorts[0];
            list = [...list].sort((a, b) => {
                const cmp = String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''));
                return sort.direction === 'asc' ? cmp : -cmp;
            });
        }

        return list;
    });

    protected readonly adminVisibleRows = computed<readonly IAdminAccountRow[]>(() =>
        this.filteredRemoteDataset().slice(0, this.adminLoadedCount())
    );

    protected readonly adminHasMore = computed(
        () => this.adminVisibleRows().length < this.filteredRemoteDataset().length
    );

    protected readonly adminCountSummary = computed(
        () =>
            `Showing ${this.adminVisibleRows().length} of ${this.filteredRemoteDataset().length} records`
    );

    // Block 3: Settings state
    protected readonly workspaceName = signal('ng-pi Enterprise');
    protected readonly workspaceSlug = signal('ng-pi-core');
    protected readonly timezone = signal<string | readonly string[] | null>('Asia/Ho_Chi_Minh');
    protected readonly timezoneOptions = SETTINGS_TIMEZONE_OPTIONS;
    protected readonly planOptions = SETTINGS_PLAN_OPTIONS;
    protected readonly activePlan = signal('enterprise');
    protected readonly workspaceBio = signal(
        'Signal-first Angular 22+ UI platform with zero-Tailwind pure native CSS custom properties.'
    );
    protected readonly enforceSso = signal(true);
    protected readonly auditLogs = signal(true);
    protected readonly settingsSaved = signal(false);
    protected readonly settingsCode = SETTINGS_BLOCK_CODE;

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._loadMoreTimer !== null) {
                clearTimeout(this._loadMoreTimer);
                this._loadMoreTimer = null;
            }
        });
    }

    protected onSectionFilterChange(value: string): void {
        if (isDocsBlockSection(value)) {
            this.sectionFilter.set(value);
        }
    }

    protected onAuthSubmit(): void {
        this.authBanner.set(
            this.authTab() === 'signin'
                ? `Signed in as ${this.authEmail() || 'guest@acme.dev'}`
                : `Workspace account created for ${this.authEmail() || 'guest@acme.dev'}`
        );
    }

    protected onAdminSortChange(next: readonly IPiTableSort[]): void {
        this.adminSort.set(next);
    }

    protected onAdminLoadMore(): void {
        if (this.adminLoading() || !this.adminHasMore()) return;
        this.adminLoading.set(true);
        if (this._loadMoreTimer !== null) {
            clearTimeout(this._loadMoreTimer);
        }
        this._loadMoreTimer = setTimeout(() => {
            this._loadMoreTimer = null;
            this.adminLoadedCount.update((n) => n + 4);
            this.adminLoading.set(false);
        }, 450);
    }

    protected onAdminResetStream(): void {
        if (this._loadMoreTimer !== null) {
            clearTimeout(this._loadMoreTimer);
            this._loadMoreTimer = null;
        }
        this.adminLoading.set(false);
        this.adminQuery.set('');
        this.adminStatus.set('all');
        this.adminSort.set([]);
        this.adminLoadedCount.set(5);
    }

    protected onSaveSettings(): void {
        this.settingsSaved.set(true);
    }

    protected onResetSettings(): void {
        this.workspaceName.set('ng-pi Enterprise');
        this.workspaceSlug.set('ng-pi-core');
        this.timezone.set('Asia/Ho_Chi_Minh');
        this.activePlan.set('enterprise');
        this.enforceSso.set(true);
        this.auditLogs.set(true);
        this.settingsSaved.set(false);
    }
}
