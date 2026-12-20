import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChild,
    contentChildren,
    effect,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';
import { IconComponent } from '@ng-pi/base/icon';
import { PaginationComponent } from '@ng-pi/data-display/pagination';
import { ResultComponent } from '@ng-pi/base/result';
import { createVirtualScrollWindow } from '@ng-pi/base/virtual-scroll';
import {
    IPiTableCellContext,
    IPiTableColumn,
    IPiTableExpandContext,
    IPiTableFilterState,
    IPiTableHeaderContext,
    IPiTablePageEvent,
    IPiTableSort,
    PI_TABLE_SORT_DIRECTION,
} from './table.types';

@Directive({ selector: 'ng-template[piTableCell]' })
export class PiTableCellDirective {
    readonly piTableCell = input.required<string>();
    readonly templateRef = inject(TemplateRef<IPiTableCellContext>);
}

@Directive({ selector: 'ng-template[piTableHeader]' })
export class PiTableHeaderDirective {
    readonly piTableHeader = input.required<string>();
    readonly templateRef = inject(TemplateRef<IPiTableHeaderContext>);
}

@Directive({ selector: 'ng-template[piTableExpand]' })
export class PiTableExpandDirective {
    readonly templateRef = inject(TemplateRef<IPiTableExpandContext>);
}

const DEFAULT_FIXED_COL_WIDTH_PX = 140;
const SELECTION_COL_WIDTH_PX = 48;

function parsePixelWidth(width: string | undefined): number {
    if (!width) return DEFAULT_FIXED_COL_WIDTH_PX;
    const parsed = Number.parseFloat(width);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_FIXED_COL_WIDTH_PX;
}

@Component({
    selector: 'pi-table',
    imports: [IconComponent, NgTemplateOutlet, PaginationComponent, PiCheckbox, ResultComponent],
    templateUrl: './table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-table-host',
    },
})
export class PiTable {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly columns = input<readonly IPiTableColumn[]>([]);
    readonly data = input<readonly Record<string, unknown>[]>([]);
    readonly rowKey = input<string>('id');
    readonly selectable = input(false, { transform: booleanAttribute });
    readonly selectedKeys = model<readonly string[]>([]);
    readonly loading = input(false, { transform: booleanAttribute });
    readonly emptyText = input<string>('No matching records');
    readonly totalPrefixText = input<string>('Total');
    readonly totalSuffixText = input<string>('items');
    readonly page = model<number>(1);
    readonly pageSize = model<number>(10);
    readonly showPagination = input(true, { transform: booleanAttribute });
    readonly sort = input(false, { transform: booleanAttribute });
    readonly multiSort = input(false, { transform: booleanAttribute });
    readonly sortState = model<readonly IPiTableSort[]>([]);
    readonly serverSide = input(false, { transform: booleanAttribute });
    readonly total = input<number | undefined>(undefined);
    readonly expandable = input(false, { transform: booleanAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly stickyHeader = input(false, { transform: booleanAttribute });
    readonly filters = model<IPiTableFilterState>({});
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly virtualItemSize = input(44, { transform: numberAttribute });
    readonly virtualHeight = input(420, { transform: numberAttribute });
    readonly virtualOverscan = input(5, { transform: numberAttribute });

    readonly sortChange = output<readonly IPiTableSort[]>();
    readonly paginationChange = output<IPiTablePageEvent>();
    readonly filterChange = output<IPiTableFilterState>();
    readonly rowClick = output<Record<string, unknown>>();

    private readonly _cellTemplates = contentChildren(PiTableCellDirective);
    private readonly _headerTemplates = contentChildren(PiTableHeaderDirective);
    private readonly _expandDirective = contentChild(PiTableExpandDirective);

    protected readonly expandTemplate = computed(
        () => this._expandDirective()?.templateRef ?? null
    );
    protected readonly hasExpandColumn = computed(
        () => this.expandable() || Boolean(this.expandTemplate())
    );
    protected readonly totalColSpan = computed(
        () =>
            this.columns().length +
            (this.selectable() ? 1 : 0) +
            (this.hasExpandColumn() ? 1 : 0)
    );
    protected readonly theadClasses = computed(() =>
        this.stickyHeader() || this.virtualScroll()
            ? 'pi-table-thead pi-table-thead--sticky'
            : 'pi-table-thead'
    );

    private readonly _cellTemplateMap = computed(() => {
        const map = new Map<string, TemplateRef<IPiTableCellContext>>();
        for (const dir of this._cellTemplates()) {
            map.set(dir.piTableCell(), dir.templateRef);
        }
        return map;
    });

    private readonly _headerTemplateMap = computed(() => {
        const map = new Map<string, TemplateRef<IPiTableHeaderContext>>();
        for (const dir of this._headerTemplates()) {
            map.set(dir.piTableHeader(), dir.templateRef);
        }
        return map;
    });

    protected readonly scrollRef = viewChild<ElementRef<HTMLElement>>('scrollRef');
    protected readonly tableRef = viewChild<ElementRef<HTMLTableElement>>('tableRef');
    protected readonly selectionHeaderCell =
        viewChild<ElementRef<HTMLTableCellElement>>('selectionHeaderCell');
    protected readonly headerCells = viewChildren<ElementRef<HTMLTableCellElement>>('headerCell');

    private readonly _virtualViewportHeight = signal(420);

    private readonly _measuredWidths = signal<{
        selection: number;
        cols: readonly number[];
    } | null>(null);

    protected readonly hasLeftFixed = computed(() =>
        this.columns().some((col) => col.fixed === 'left')
    );

    protected readonly selectionHeaderClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-selection-th pi-table-sticky-left-th'
            : 'pi-table-selection-th'
    );

    protected readonly selectionCellBaseClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-selection-td pi-table-sticky-left-td'
            : 'pi-table-selection-td'
    );

    protected readonly columnMeta = computed(() => {
        const cols = this.columns();
        const masterSort = this.sort();
        const sortMap = new Map<string, PI_TABLE_SORT_DIRECTION>();
        for (const s of this.sortState()) {
            sortMap.set(s.key, s.direction);
        }

        const measured = this._measuredWidths();
        const selectionWidth = measured?.selection ?? SELECTION_COL_WIDTH_PX;
        const selectionPinned = this.selectable() && this.hasLeftFixed();

        const leftOffsets = new Array<number | null>(cols.length).fill(null);
        const rightOffsets = new Array<number | null>(cols.length).fill(null);
        let lastLeftIdx = -1;
        let firstRightIdx = -1;

        let accLeft = selectionPinned ? selectionWidth : 0;
        for (let i = 0; i < cols.length; i++) {
            if (cols[i].fixed === 'left') {
                leftOffsets[i] = accLeft;
                const w = measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accLeft += w;
                lastLeftIdx = i;
            }
        }

        let accRight = 0;
        for (let i = cols.length - 1; i >= 0; i--) {
            if (cols[i].fixed === 'right') {
                rightOffsets[i] = accRight;
                const w = measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accRight += w;
                firstRightIdx = i;
            }
        }

        const headerMap = this._headerTemplateMap();

        return cols.map((col, idx) => {
            const isSortable = masterSort && col.sortable !== false;
            const activeDir = isSortable ? (sortMap.get(col.key) ?? null) : null;
            const ariaSort: 'ascending' | 'descending' | 'none' | null = isSortable
                ? activeDir === 'asc'
                    ? 'ascending'
                    : activeDir === 'desc'
                      ? 'descending'
                      : 'none'
                : null;

            const upIconClasses =
                activeDir === 'asc'
                    ? 'pi-table-sort-up pi-table-sort--active'
                    : activeDir === 'desc'
                      ? 'pi-table-sort-up pi-table-sort--dim'
                      : 'pi-table-sort-up';

            const downIconClasses =
                activeDir === 'desc'
                    ? 'pi-table-sort-down pi-table-sort--active'
                    : activeDir === 'asc'
                      ? 'pi-table-sort-down pi-table-sort--dim'
                      : 'pi-table-sort-down';

            const leftPx = leftOffsets[idx];
            const rightPx = rightOffsets[idx];
            const isFixedLeft = leftPx !== null;
            const isFixedRight = rightPx !== null;
            const isFixed = isFixedLeft || isFixedRight;

            let edgeShadow = '';
            if (idx === lastLeftIdx) {
                edgeShadow = 'pi-table-edge-left';
            } else if (idx === firstRightIdx) {
                edgeShadow = 'pi-table-edge-right';
            }

            const headerClasses = isFixed
                ? `pi-table-th pi-table-sticky-th ${edgeShadow}`.trim()
                : 'pi-table-th';

            const cellStickyClasses = isFixed
                ? `pi-table-td pi-table-sticky-td ${edgeShadow}`.trim()
                : 'pi-table-td';

            return {
                col,
                isSortable,
                ariaSort,
                headerTemplate: headerMap.get(col.key) ?? null,
                headerContext: { $implicit: col, column: col } as IPiTableHeaderContext,
                width: col.width ?? (isFixed ? `${DEFAULT_FIXED_COL_WIDTH_PX}px` : null),
                leftStyle: isFixedLeft ? `${leftPx}px` : null,
                rightStyle: isFixedRight ? `${rightPx}px` : null,
                isFixed,
                upIconClasses,
                downIconClasses,
                headerClasses,
                cellStickyClasses,
            };
        });
    });

    protected readonly totalCount = computed(() => this.total() ?? this.data().length);
    protected readonly totalPages = computed(() =>
        Math.max(1, Math.ceil(this.totalCount() / Math.max(1, this.pageSize())))
    );
    protected readonly currentPage = computed(() =>
        Math.min(Math.max(1, this.page()), this.totalPages())
    );

    protected readonly skeletonRows = computed(() => {
        const count = Math.min(Math.max(this.pageSize(), 1), 5);
        const widths = [
            'pi-table-skeleton-bar--w75',
            'pi-table-skeleton-bar--w66',
            'pi-table-skeleton-bar--w80',
            'pi-table-skeleton-bar--w50',
        ];
        const meta = this.columnMeta();

        return Array.from({ length: count }, (_, rowIdx) => ({
            key: `sk-${rowIdx}`,
            cells: meta.map((m, colIdx) => ({
                key: `${rowIdx}-${m.col.key}`,
                meta: m,
                barClass: `pi-skeleton pi-table-skeleton-bar ${widths[(rowIdx + colIdx) % widths.length]}`,
            })),
        }));
    });

    protected readonly pagedRows = computed(() => {
        const rows =
            this.showPagination() && !this.serverSide()
                ? this.data().slice(
                      (this.currentPage() - 1) * Math.max(1, this.pageSize()),
                      this.currentPage() * Math.max(1, this.pageSize())
                  )
                : this.data();
        const keyField = this.rowKey();
        const selected = new Set(this.selectedKeys());
        const expanded = new Set(this.expandedKeys());
        const meta = this.columnMeta();
        const cellMap = this._cellTemplateMap();

        return rows.map((row, idx) => {
            const rk = String(row[keyField] ?? idx);
            const isSelected = selected.has(rk);
            const isExpanded = expanded.has(rk);
            const stickyBg = isSelected
                ? 'pi-table-sticky-bg--selected'
                : 'pi-table-sticky-bg';

            return {
                key: rk,
                raw: row,
                index: idx,
                selected: isSelected,
                expanded: isExpanded,
                expandContext: { $implicit: row, row, index: idx } as IPiTableExpandContext,
                selectionCellClasses: this.hasLeftFixed()
                    ? `${this.selectionCellBaseClasses()} ${stickyBg}`
                    : this.selectionCellBaseClasses(),
                cells: meta.map((m) => ({
                    key: m.col.key,
                    value: String(row[m.col.key] ?? ''),
                    template: cellMap.get(m.col.key) ?? null,
                    context: {
                        $implicit: row[m.col.key],
                        row,
                        column: m.col,
                        index: idx,
                    } as IPiTableCellContext,
                    meta: m,
                    classes: m.isFixed
                        ? `${m.cellStickyClasses} ${stickyBg}`
                        : m.cellStickyClasses,
                })),
            };
        });
    });

    private readonly _virtualWindow = createVirtualScrollWindow({
        items: this.pagedRows,
        itemSize: this.virtualItemSize,
        overscan: this.virtualOverscan,
        viewportHeight: computed(() =>
            this._virtualViewportHeight() > 0 ? this._virtualViewportHeight() : this.virtualHeight()
        ),
    });

    protected readonly displayedRows = computed(() => {
        if (!this.virtualScroll()) {
            return this.pagedRows();
        }
        return this._virtualWindow.visibleItems().map((v) => v.item);
    });

    protected readonly virtualOffsetTop = computed(() =>
        this.virtualScroll() ? this._virtualWindow.offsetTop() : 0
    );

    protected readonly virtualOffsetBottom = computed(() =>
        this.virtualScroll() ? this._virtualWindow.offsetBottom() : 0
    );

    protected readonly allSelected = computed(() => {
        const rows = this.pagedRows();
        return rows.length > 0 && rows.every((r) => r.selected);
    });

    protected readonly indeterminate = computed(() => {
        const rows = this.pagedRows();
        const count = rows.filter((r) => r.selected).length;
        return count > 0 && count < rows.length;
    });

    constructor() {
        afterRenderEffect(() => {
            this.columns();
            this.selectable();
            this.data();
            this.loading();
            this._measureHeaderWidths();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const tableEl = this.tableRef()?.nativeElement;
            const scrollEl = this.scrollRef()?.nativeElement;
            if (!tableEl && !scrollEl) return;

            const observer = new ResizeObserver(() => {
                this._measureHeaderWidths();
                if (scrollEl && scrollEl.clientHeight > 0) {
                    this._virtualViewportHeight.set(scrollEl.clientHeight);
                }
            });
            if (tableEl) observer.observe(tableEl);
            if (scrollEl) {
                if (scrollEl.clientHeight > 0) {
                    this._virtualViewportHeight.set(scrollEl.clientHeight);
                }
                observer.observe(scrollEl);
            }
            onCleanup(() => observer.disconnect());
        });
    }

    private _measureHeaderWidths(): void {
        if (!this._isBrowser) return;
        const cols = this.columns();
        const ths = this.headerCells();
        if (ths.length !== cols.length) return;

        const selectionWidth =
            this.selectionHeaderCell()?.nativeElement.getBoundingClientRect().width ??
            SELECTION_COL_WIDTH_PX;

        const colWidths = ths.map((ref, idx) => {
            const w = ref.nativeElement.getBoundingClientRect().width;
            return w > 0 ? w : parsePixelWidth(cols[idx].width);
        });

        const prev = this._measuredWidths();
        if (
            prev &&
            Math.abs(prev.selection - selectionWidth) <= 0.25 &&
            prev.cols.length === colWidths.length &&
            prev.cols.every((w, i) => Math.abs(w - colWidths[i]) <= 0.25)
        ) {
            return;
        }

        this._measuredWidths.set({
            selection: selectionWidth,
            cols: colWidths,
        });
    }

    protected toggleSort(col: IPiTableColumn): void {
        if (!this.sort() || col.sortable === false) return;

        const current = this.sortState();
        const existing = current.find((s) => s.key === col.key);
        const nextDir: PI_TABLE_SORT_DIRECTION | null = !existing
            ? 'asc'
            : existing.direction === 'asc'
              ? 'desc'
              : null;

        let next: readonly IPiTableSort[];
        if (!this.multiSort()) {
            next = nextDir ? [{ key: col.key, direction: nextDir }] : [];
        } else if (nextDir === null) {
            next = current.filter((s) => s.key !== col.key);
        } else if (existing) {
            next = current.map((s) =>
                s.key === col.key ? { key: col.key, direction: nextDir } : s
            );
        } else {
            next = [...current, { key: col.key, direction: nextDir }];
        }

        this.sortState.set(next);
        this.sortChange.emit(next);
    }

    protected toggleAll(): void {
        const rowKeys = this.pagedRows().map((r) => r.key);
        if (this.allSelected()) {
            const set = new Set(rowKeys);
            this.selectedKeys.update((cur) => cur.filter((k) => !set.has(k)));
        } else {
            const set = new Set([...this.selectedKeys(), ...rowKeys]);
            this.selectedKeys.set(Array.from(set));
        }
    }

    protected toggleRow(key: string): void {
        const cur = this.selectedKeys();
        this.selectedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }

    protected toggleExpand(key: string, event: Event): void {
        event.stopPropagation();
        const cur = this.expandedKeys();
        this.expandedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }

    protected onRowClick(row: Record<string, unknown>): void {
        this.rowClick.emit(row);
    }

    protected onPageModelChange(nextPage: number): void {
        this.page.set(nextPage);
        this.paginationChange.emit({ page: nextPage, pageSize: this.pageSize() });
    }

    protected onPageSizeModelChange(nextSize: number): void {
        this.pageSize.set(nextSize);
        this.paginationChange.emit({ page: this.page(), pageSize: nextSize });
    }

    protected onVirtualScroll(event: Event): void {
        if (!this.virtualScroll()) return;
        const target = event.target as HTMLElement | null;
        if (!target) return;
        this._virtualWindow.scrollTop.set(target.scrollTop);
    }

    setFilter(key: string, value: unknown): void {
        const next: Record<string, unknown> = { ...this.filters(), [key]: value };
        this.filters.set(next);
        this.filterChange.emit(next);
    }
}
