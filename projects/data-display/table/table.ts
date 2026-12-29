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
import { PiSpinComponent } from '@ng-pi/base/loading';
import { PaginationComponent } from '@ng-pi/data-display/pagination';
import { ResultComponent } from '@ng-pi/base/result';
import { createVirtualScrollWindow } from '@ng-pi/base/virtual-scroll';
import {
    CSV_DEFAULT_FILENAME,
    DEFAULT_FIXED_COL_WIDTH_PX,
    DEFAULT_LOADING_MORE_TEXT,
    EXPAND_COL_WIDTH_PX,
    LOAD_MORE_ROOT_MARGIN,
    SELECTION_COL_WIDTH_PX,
    UNSAFE_OBJECT_KEYS,
    UTF8_BOM,
} from './table.constant';
import {
    IPiTableCellContext,
    IPiTableColumn,
    IPiTableColumnResizeEvent,
    IPiTableCsvExportOptions,
    IPiTableExpandContext,
    IPiTableExpandEvent,
    IPiTableFilterState,
    IPiTableHeaderContext,
    IPiTablePageEvent,
    IPiTableSort,
    PI_TABLE_ROW_KEY,
    PI_TABLE_SORT_DIRECTION,
    PiTableTrackBy,
} from './table.types';
import {
    clampColumnWidth,
    escapeCsvCell,
    matchesTableFilters,
    normalizeScrollHeight,
    parseOptionalNumber,
    parsePixelWidth,
    parseViewportPixelHeight,
    readSafeProperty,
    resolveRowTrackKey,
    sanitizeDownloadFilename,
    sortTableRows,
} from './table.util';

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

interface IActiveColumnResize {
    readonly col: IPiTableColumn;
    readonly startX: number;
    readonly startWidth: number;
    readonly pointerId: number;
}

@Component({
    selector: 'pi-table',
    imports: [
        IconComponent,
        NgTemplateOutlet,
        PaginationComponent,
        PiCheckbox,
        PiSpinComponent,
        ResultComponent,
    ],
    templateUrl: './table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-table-host',
    },
})
export class PiTable<T extends Record<string, unknown> = Record<string, unknown>> {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly columns = input<readonly IPiTableColumn[]>([]);
    /**
     * Rows rendered by the table. Keep `<pi-table>` purely presentational:
     * pass already-fetched arrays from your container or store.
     */
    readonly data = input<readonly T[]>([]);
    readonly rowKey = input<string>('id');
    /**
     * Tracks row identity in `@for` so existing `<tr>` DOM nodes remain mounted
     * and scroll position is preserved when appending infinite-scroll batches.
     * Accepts a property key on `T` or a `(index, item) => unknown` track function.
     */
    readonly trackBy = input<PiTableTrackBy<T> | undefined>(undefined);
    readonly selectable = input(false, { transform: booleanAttribute });
    readonly selectedKeys = model<readonly string[]>([]);
    /**
     * Smart single loading indicator:
     * - When `loading()` is `true` and `data().length === 0`, renders table skeleton rows.
     * - When `loading()` is `true` and `data().length > 0`, keeps all mounted `<tr>` rows
     *   in place and appends a single compact spinner row at the bottom of `<tbody>`.
     */
    readonly loading = input(false, { transform: booleanAttribute });
    readonly loadingMoreText = input<string>(DEFAULT_LOADING_MORE_TEXT);
    readonly emptyText = input<string>('No matching records');
    readonly totalPrefixText = input<string>('Total');
    readonly totalSuffixText = input<string>('items');
    /**
     * Current 1-based page number (two-way bindable via `[(page)]`, emits `(pageChange)`).
     * Changing the page resets the table scroll container to `scrollTop = 0`.
     */
    readonly page = model<number>(1);
    readonly pageSize = model<number>(10);
    readonly showPagination = input(true, { transform: booleanAttribute });
    readonly sort = input(false, { transform: booleanAttribute });
    readonly multiSort = input(false, { transform: booleanAttribute });
    readonly sortState = model<readonly IPiTableSort[]>([]);
    /**
     * Controls whether data processing happens locally or externally:
     * - `false` (default): `<pi-table>` filters, sorts, and slices `[data]` internally.
     * - `true`: `<pi-table>` renders `[data]` as-is without re-slicing, re-sorting, or
     *   re-filtering so external API pagination, sorting, and infinite scroll work without
     *   empty-slice bugs.
     */
    readonly serverSide = input(false, { transform: booleanAttribute });
    readonly total = input<number | undefined>(undefined);
    /**
     * Enables the expandable row toggle column even before a custom `ng-template[piTableExpand]`
     * is projected, and pairs with `ng-template[piTableExpand]` for expandable detail rows.
     */
    readonly expandable = input(false, { transform: booleanAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly expandedRowKeys = model<readonly PI_TABLE_ROW_KEY[]>([]);
    readonly expandRowByClick = input(false, { transform: booleanAttribute });
    readonly stickyHeader = input(false, { transform: booleanAttribute });
    readonly resizableColumns = input(false, { transform: booleanAttribute });
    readonly filters = model<IPiTableFilterState>({});
    readonly virtualScroll = input(false, { transform: booleanAttribute });
    readonly rowHeight = input<number | undefined, number | string | undefined>(undefined, {
        transform: parseOptionalNumber,
    });
    readonly scrollHeight = input<number | string | null>(null);
    readonly virtualItemSize = input(44, { transform: numberAttribute });
    readonly virtualHeight = input(420, { transform: numberAttribute });
    readonly virtualOverscan = input(5, { transform: numberAttribute });

    /** Emitted when column sorting changes. Also resets `scrollTop = 0`. */
    readonly sortChange = output<readonly IPiTableSort[]>();
    /** Emitted with `{ page, pageSize }` when page or page size changes. Also resets `scrollTop = 0`. */
    readonly paginationChange = output<IPiTablePageEvent>();
    /** Emitted when active column filters change via `setFilter(...)`. Also resets `scrollTop = 0`. */
    readonly filterChange = output<IPiTableFilterState>();
    /**
     * Emitted when the SSR-safe `IntersectionObserver` sentinel at the bottom of `<tbody>`
     * intersects the scroll viewport while `loading()` is `false`.
     */
    readonly loadMore = output<void>();
    readonly rowClick = output<T>();
    readonly expandChange = output<IPiTableExpandEvent<T>>();
    readonly columnResize = output<IPiTableColumnResizeEvent>();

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
    protected readonly effectivePagination = computed(
        () => this.showPagination() && !this.virtualScroll()
    );
    protected readonly effectiveRowHeight = computed(
        () => this.rowHeight() ?? this.virtualItemSize()
    );
    protected readonly scrollMaxHeight = computed<string | null>(() => {
        const explicit = normalizeScrollHeight(this.scrollHeight());
        if (explicit) return explicit;
        return this.virtualScroll() ? `${this.virtualHeight()}px` : null;
    });
    protected readonly scrollClasses = computed(() =>
        this.stickyHeader() || this.virtualScroll() || this.scrollMaxHeight() !== null
            ? 'pi-table-scroll pi-table-scroll--y'
            : 'pi-table-scroll'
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
    protected readonly loadMoreSentinel = viewChild<ElementRef<HTMLElement>>('loadMoreSentinel');
    protected readonly expandHeaderCell =
        viewChild<ElementRef<HTMLTableCellElement>>('expandHeaderCell');
    protected readonly selectionHeaderCell =
        viewChild<ElementRef<HTMLTableCellElement>>('selectionHeaderCell');
    protected readonly headerCells = viewChildren<ElementRef<HTMLTableCellElement>>('headerCell');

    protected readonly isInitialLoading = computed(
        () => this.loading() && this.data().length === 0
    );
    protected readonly isAppendingLoading = computed(
        () => this.loading() && this.data().length > 0
    );

    private readonly _virtualViewportHeight = signal(0);
    private readonly _resizedWidths = signal<Readonly<Record<string, number>>>({});
    protected readonly resizingColumnKey = signal<string | null>(null);
    protected readonly isScrolledLeft = signal(false);
    protected readonly isScrolledRight = signal(false);
    private _activeResize: IActiveColumnResize | null = null;

    private readonly _measuredWidths = signal<{
        expand: number;
        selection: number;
        cols: readonly number[];
    } | null>(null);

    protected readonly hasLeftFixed = computed(() =>
        this.columns().some((col) => col.fixed === 'left')
    );

    protected readonly expandHeaderClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-expand-th pi-table-sticky-left-th'
            : 'pi-table-expand-th'
    );

    protected readonly expandCellBaseClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-expand-td pi-table-sticky-left-td'
            : 'pi-table-expand-td'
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

    protected readonly selectionLeftOffset = computed<string | null>(() => {
        if (!this.selectable() || !this.hasLeftFixed()) return null;
        if (!this.hasExpandColumn()) return '0px';
        const expandWidth = this._measuredWidths()?.expand ?? EXPAND_COL_WIDTH_PX;
        return `${expandWidth}px`;
    });

    protected readonly columnMeta = computed(() => {
        const cols = this.columns();
        const masterSort = this.sort();
        const masterResizable = this.resizableColumns();
        const resized = this._resizedWidths();
        const scrolledLeft = this.isScrolledLeft();
        const scrolledRight = this.isScrolledRight();
        const sortMap = new Map<string, PI_TABLE_SORT_DIRECTION>();
        for (const s of this.sortState()) {
            sortMap.set(s.key, s.direction);
        }

        const measured = this._measuredWidths();
        const expandWidth = measured?.expand ?? EXPAND_COL_WIDTH_PX;
        const selectionWidth = measured?.selection ?? SELECTION_COL_WIDTH_PX;
        const expandPinned = this.hasExpandColumn() && this.hasLeftFixed();
        const selectionPinned = this.selectable() && this.hasLeftFixed();

        const leftOffsets = new Array<number | null>(cols.length).fill(null);
        const rightOffsets = new Array<number | null>(cols.length).fill(null);
        let lastLeftIdx = -1;
        let firstRightIdx = -1;

        let accLeft = (expandPinned ? expandWidth : 0) + (selectionPinned ? selectionWidth : 0);
        for (let i = 0; i < cols.length; i++) {
            if (cols[i].fixed === 'left') {
                leftOffsets[i] = accLeft;
                const w = resized[cols[i].key] ?? measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accLeft += w;
                lastLeftIdx = i;
            }
        }

        let accRight = 0;
        for (let i = cols.length - 1; i >= 0; i--) {
            if (cols[i].fixed === 'right') {
                rightOffsets[i] = accRight;
                const w = resized[cols[i].key] ?? measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accRight += w;
                firstRightIdx = i;
            }
        }

        const headerMap = this._headerTemplateMap();

        return cols.map((col, idx) => {
            const isSortable = masterSort && col.sortable !== false;
            const isResizable = col.resizable === true || (masterResizable && col.resizable !== false);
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
                edgeShadow = scrolledLeft
                    ? 'pi-table-edge-left pi-table-edge-left--active'
                    : 'pi-table-edge-left';
            } else if (idx === firstRightIdx) {
                edgeShadow = scrolledRight
                    ? 'pi-table-edge-right pi-table-edge-right--active'
                    : 'pi-table-edge-right';
            }

            const headerClasses = isFixed
                ? `pi-table-th pi-table-sticky-th ${edgeShadow}`.trim()
                : 'pi-table-th';

            const cellStickyClasses = isFixed
                ? `pi-table-td pi-table-sticky-td ${edgeShadow}`.trim()
                : 'pi-table-td';

            const explicitWidth = resized[col.key];
            const widthStyle =
                explicitWidth !== undefined
                    ? `${explicitWidth}px`
                    : (col.width ?? (isFixed ? `${DEFAULT_FIXED_COL_WIDTH_PX}px` : null));

            return {
                col,
                isSortable,
                isResizable,
                ariaSort,
                headerTemplate: headerMap.get(col.key) ?? null,
                headerContext: { $implicit: col, column: col } as IPiTableHeaderContext,
                width: widthStyle,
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

    private readonly _filteredRows = computed<readonly T[]>(() => {
        const raw = this.data();
        if (this.serverSide()) return raw;
        const activeFilters = this.filters();
        if (Object.keys(activeFilters).length === 0) return raw;
        return raw.filter((row) => matchesTableFilters(row, activeFilters));
    });

    private readonly _sortedRows = computed<readonly T[]>(() => {
        const rows = this._filteredRows();
        if (this.serverSide()) return rows;
        const sorts = this.sortState();
        if (sorts.length === 0) return rows;
        return sortTableRows(rows, sorts);
    });

    protected readonly totalCount = computed(
        () => this.total() ?? (this.serverSide() ? this.data().length : this._filteredRows().length)
    );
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

    private readonly _sourceRows = computed<readonly T[]>(() => {
        const rows = this._sortedRows();
        if (this.effectivePagination() && !this.serverSide()) {
            const size = Math.max(1, this.pageSize());
            const start = (this.currentPage() - 1) * size;
            return rows.slice(start, start + size);
        }
        return rows;
    });

    private readonly _effectiveExpandedKeySet = computed(() => {
        const set = new Set<string>();
        for (const k of this.expandedKeys()) {
            set.add(String(k));
        }
        for (const k of this.expandedRowKeys()) {
            set.add(String(k));
        }
        return set;
    });

    private readonly _effectiveViewportHeight = computed(() => {
        const measured = this._virtualViewportHeight();
        if (measured > 0) return measured;
        return parseViewportPixelHeight(this.scrollHeight()) ?? this.virtualHeight();
    });

    private readonly _virtualWindow = createVirtualScrollWindow({
        items: this._sourceRows,
        itemSize: this.effectiveRowHeight,
        overscan: this.virtualOverscan,
        viewportHeight: this._effectiveViewportHeight,
    });

    private readonly _visibleEntries = computed(() => {
        if (this.virtualScroll()) {
            return this._virtualWindow.visibleItems().map((v) => ({
                row: v.item,
                index: v.index,
            }));
        }
        return this._sourceRows().map((row, index) => ({ row, index }));
    });

    protected readonly displayedRows = computed(() => {
        const entries = this._visibleEntries();
        const keyField = this.rowKey();
        const trackByFn = this.trackBy();
        const selected = new Set(this.selectedKeys());
        const expanded = this._effectiveExpandedKeySet();
        const meta = this.columnMeta();
        const cellMap = this._cellTemplateMap();
        const hasLeft = this.hasLeftFixed();
        const expandBase = this.expandCellBaseClasses();
        const selectionBase = this.selectionCellBaseClasses();

        return entries.map(({ row, index }) => {
            const trackKey = resolveRowTrackKey(row, index, trackByFn, keyField);
            const rawKeyCandidate = readSafeProperty(row, keyField);
            const resolvedRawKey =
                rawKeyCandidate !== undefined && rawKeyCandidate !== null
                    ? rawKeyCandidate
                    : typeof trackKey === 'string' || typeof trackKey === 'number'
                      ? trackKey
                      : index;
            const rk = String(resolvedRawKey);
            const isSelected = selected.has(rk);
            const isExpanded = expanded.has(rk);
            const stickyBg = isSelected
                ? 'pi-table-sticky-bg--selected'
                : 'pi-table-sticky-bg';

            return {
                trackKey,
                key: rk,
                rawKey: (typeof resolvedRawKey === 'string' || typeof resolvedRawKey === 'number'
                    ? resolvedRawKey
                    : rk) as PI_TABLE_ROW_KEY,
                raw: row,
                index,
                selected: isSelected,
                expanded: isExpanded,
                expandContext: { $implicit: row, row, index } as IPiTableExpandContext<T>,
                expandCellClasses: hasLeft ? `${expandBase} ${stickyBg}` : expandBase,
                selectionCellClasses: hasLeft ? `${selectionBase} ${stickyBg}` : selectionBase,
                cells: meta.map((m) => ({
                    key: m.col.key,
                    value: String(readSafeProperty(row, m.col.key) ?? ''),
                    template: cellMap.get(m.col.key) ?? null,
                    context: {
                        $implicit: readSafeProperty(row, m.col.key),
                        row,
                        column: m.col,
                        index,
                    } as IPiTableCellContext<T>,
                    meta: m,
                    classes: m.isFixed
                        ? `${m.cellStickyClasses} ${stickyBg}`
                        : m.cellStickyClasses,
                })),
            };
        });
    });

    protected readonly virtualOffsetTop = computed(() =>
        this.virtualScroll() ? this._virtualWindow.offsetTop() : 0
    );

    protected readonly virtualOffsetBottom = computed(() =>
        this.virtualScroll() ? this._virtualWindow.offsetBottom() : 0
    );

    protected readonly allSelected = computed(() => {
        const rows = this._sourceRows();
        if (rows.length === 0) return false;
        const selected = new Set(this.selectedKeys());
        const keyField = this.rowKey();
        return rows.every((row, idx) => selected.has(String(row[keyField] ?? idx)));
    });

    protected readonly indeterminate = computed(() => {
        const rows = this._sourceRows();
        if (rows.length === 0) return false;
        const selected = new Set(this.selectedKeys());
        const keyField = this.rowKey();
        let count = 0;
        for (let i = 0; i < rows.length; i++) {
            if (selected.has(String(rows[i][keyField] ?? i))) {
                count++;
            }
        }
        return count > 0 && count < rows.length;
    });

    constructor() {
        afterRenderEffect(() => {
            this.columns();
            this.selectable();
            this.hasExpandColumn();
            this.data();
            this.loading();
            this._resizedWidths();
            this._measureHeaderWidths();
            this._updateScrollShadows();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const tableEl = this.tableRef()?.nativeElement;
            const scrollEl = this.scrollRef()?.nativeElement;
            if (!tableEl && !scrollEl) return;

            const observer = new ResizeObserver(() => {
                this._measureHeaderWidths();
                if (scrollEl) {
                    if (scrollEl.clientHeight > 0) {
                        this._virtualViewportHeight.set(scrollEl.clientHeight);
                    }
                    this._updateScrollShadows(scrollEl);
                }
            });
            if (tableEl) observer.observe(tableEl);
            if (scrollEl) {
                if (scrollEl.clientHeight > 0) {
                    this._virtualViewportHeight.set(scrollEl.clientHeight);
                }
                this._updateScrollShadows(scrollEl);
                observer.observe(scrollEl);
            }
            onCleanup(() => observer.disconnect());
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof IntersectionObserver === 'undefined') return;
            const sentinelEl = this.loadMoreSentinel()?.nativeElement;
            if (!sentinelEl) return;

            const hasScrollContainer =
                this.scrollMaxHeight() !== null || this.stickyHeader() || this.virtualScroll();
            const root = hasScrollContainer ? (this.scrollRef()?.nativeElement ?? null) : null;

            const observer = new IntersectionObserver(
                (entries) => {
                    if (!this.loading() && entries.some((entry) => entry.isIntersecting)) {
                        this.loadMore.emit();
                    }
                },
                {
                    root,
                    rootMargin: LOAD_MORE_ROOT_MARGIN,
                    threshold: 0,
                }
            );

            observer.observe(sentinelEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _resetScrollTop(): void {
        if (!this._isBrowser) return;
        const scrollEl = this.scrollRef()?.nativeElement;
        if (scrollEl) {
            scrollEl.scrollTop = 0;
        }
        if (this.virtualScroll()) {
            this._virtualWindow.scrollTop.set(0);
        }
    }

    private _updateScrollShadows(el?: HTMLElement): void {
        if (!this._isBrowser) return;
        const scrollEl = el ?? this.scrollRef()?.nativeElement;
        if (!scrollEl) return;

        const left = scrollEl.scrollLeft > 0;
        const right = scrollEl.scrollLeft + scrollEl.clientWidth < scrollEl.scrollWidth - 1;
        if (this.isScrolledLeft() !== left) {
            this.isScrolledLeft.set(left);
        }
        if (this.isScrolledRight() !== right) {
            this.isScrolledRight.set(right);
        }
    }

    private _measureHeaderWidths(): void {
        if (!this._isBrowser) return;
        const cols = this.columns();
        const ths = this.headerCells();
        if (ths.length !== cols.length) return;

        const rawExpandWidth =
            this.expandHeaderCell()?.nativeElement.getBoundingClientRect().width ?? 0;
        const expandWidth = rawExpandWidth > 0 ? rawExpandWidth : EXPAND_COL_WIDTH_PX;

        const rawSelectionWidth =
            this.selectionHeaderCell()?.nativeElement.getBoundingClientRect().width ?? 0;
        const selectionWidth =
            rawSelectionWidth > 0 ? rawSelectionWidth : SELECTION_COL_WIDTH_PX;

        const colWidths = ths.map((ref, idx) => {
            const w = ref.nativeElement.getBoundingClientRect().width;
            return w > 0 ? w : parsePixelWidth(cols[idx].width);
        });

        const prev = this._measuredWidths();
        if (
            prev &&
            Math.abs(prev.expand - expandWidth) <= 0.25 &&
            Math.abs(prev.selection - selectionWidth) <= 0.25 &&
            prev.cols.length === colWidths.length &&
            prev.cols.every((w, i) => Math.abs(w - colWidths[i]) <= 0.25)
        ) {
            return;
        }

        this._measuredWidths.set({
            expand: expandWidth,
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
        this._resetScrollTop();
    }

    protected toggleAll(): void {
        const keyField = this.rowKey();
        const rowKeys = this._sourceRows().map((row, idx) => String(row[keyField] ?? idx));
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

    private _setExpanded(key: string, rawKey: PI_TABLE_ROW_KEY, row: T): void {
        const isCurrentlyExpanded = this._effectiveExpandedKeySet().has(key);
        const nextExpanded = !isCurrentlyExpanded;

        const nextLegacyKeys = nextExpanded
            ? Array.from(new Set([...this.expandedKeys(), key]))
            : this.expandedKeys().filter((k) => String(k) !== key);

        const nextRowKeys = nextExpanded
            ? this.expandedRowKeys().some((k) => String(k) === key)
                ? this.expandedRowKeys()
                : [...this.expandedRowKeys(), rawKey]
            : this.expandedRowKeys().filter((k) => String(k) !== key);

        this.expandedKeys.set(nextLegacyKeys);
        this.expandedRowKeys.set(nextRowKeys);
        this.expandChange.emit({
            row,
            expanded: nextExpanded,
            keys: nextRowKeys,
        });
    }

    protected toggleExpand(
        key: string,
        rawKey: PI_TABLE_ROW_KEY,
        row: T,
        event: Event
    ): void {
        event.stopPropagation();
        this._setExpanded(key, rawKey, row);
    }

    protected onRowClick(key: string, rawKey: PI_TABLE_ROW_KEY, row: T): void {
        this.rowClick.emit(row);
        if (this.expandRowByClick() && this.hasExpandColumn()) {
            this._setExpanded(key, rawKey, row);
        }
    }

    protected onRowKeydown(
        key: string,
        rawKey: PI_TABLE_ROW_KEY,
        row: T,
        event: KeyboardEvent
    ): void {
        if (!this.expandRowByClick() || !this.hasExpandColumn()) return;
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this._setExpanded(key, rawKey, row);
        }
    }

    protected onResizeStart(event: PointerEvent, col: IPiTableColumn): void {
        if (!this._isBrowser) return;
        event.preventDefault();
        event.stopPropagation();

        const handle = event.currentTarget as HTMLElement | null;
        const th = handle?.closest('th');
        const measuredWidth = th?.getBoundingClientRect().width ?? 0;
        const startWidth =
            measuredWidth > 0
                ? measuredWidth
                : (this._resizedWidths()[col.key] ?? parsePixelWidth(col.width));

        try {
            handle?.setPointerCapture?.(event.pointerId);
        } catch {
            // Synthetic events in tests may not support pointer capture
        }

        this._activeResize = {
            col,
            startX: event.clientX,
            startWidth,
            pointerId: event.pointerId,
        };
        this.resizingColumnKey.set(col.key);
    }

    protected onResizeMove(event: PointerEvent): void {
        const active = this._activeResize;
        if (!active || active.pointerId !== event.pointerId) return;

        const nextWidth = clampColumnWidth(
            active.startWidth + (event.clientX - active.startX),
            active.col
        );
        this._resizedWidths.update((prev) =>
            prev[active.col.key] === nextWidth
                ? prev
                : { ...prev, [active.col.key]: nextWidth }
        );
    }

    protected onResizeEnd(event: PointerEvent): void {
        const active = this._activeResize;
        if (!active || active.pointerId !== event.pointerId) return;

        const handle = event.currentTarget as HTMLElement | null;
        try {
            if (handle?.hasPointerCapture?.(event.pointerId)) {
                handle.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Ignore pointer release errors on synthetic events
        }

        const finalWidth =
            this._resizedWidths()[active.col.key] ??
            clampColumnWidth(active.startWidth, active.col);

        this._activeResize = null;
        this.resizingColumnKey.set(null);
        this.columnResize.emit({ key: active.col.key, width: finalWidth });
    }

    protected onPageModelChange(nextPage: number): void {
        this.page.set(nextPage);
        this.paginationChange.emit({ page: nextPage, pageSize: this.pageSize() });
        this._resetScrollTop();
    }

    protected onPageSizeModelChange(nextSize: number): void {
        this.pageSize.set(nextSize);
        this.paginationChange.emit({ page: this.page(), pageSize: nextSize });
        this._resetScrollTop();
    }

    protected onScroll(event: Event): void {
        const target = event.target as HTMLElement | null;
        if (!target) return;
        this._updateScrollShadows(target);
        if (this.virtualScroll()) {
            this._virtualWindow.scrollTop.set(target.scrollTop);
        }
    }

    setFilter(key: string, value: unknown): void {
        if (UNSAFE_OBJECT_KEYS.has(key)) {
            return;
        }
        const next: Record<string, unknown> = { ...this.filters(), [key]: value };
        this.filters.set(next);
        this.filterChange.emit(next);
        this._resetScrollTop();
    }

    exportCsv(options?: IPiTableCsvExportOptions): string {
        const filename = sanitizeDownloadFilename(options?.filename ?? CSV_DEFAULT_FILENAME);
        const includeHeaders = options?.includeHeaders ?? true;
        const onlySelected = options?.onlySelected ?? false;
        const includeBom = options?.includeBom ?? true;
        const sanitizeFormulas = options?.sanitizeFormulas ?? true;
        const requestedCols = options?.columns;

        const allCols = this.columns();
        const exportCols = requestedCols
            ? requestedCols
                  .map((key) => allCols.find((c) => c.key === key))
                  .filter((c): c is IPiTableColumn => Boolean(c))
            : allCols;

        const keyField = this.rowKey();
        const allRows = this.data();
        const rows = onlySelected
            ? (() => {
                  const selectedSet = new Set(this.selectedKeys());
                  return allRows.filter((row, idx) =>
                      selectedSet.has(String(readSafeProperty(row, keyField) ?? idx))
                  );
              })()
            : allRows;

        const lines: string[] = [];
        if (includeHeaders) {
            lines.push(
                exportCols.map((col) => escapeCsvCell(col.title, sanitizeFormulas)).join(',')
            );
        }
        for (const row of rows) {
            lines.push(
                exportCols
                    .map((col) => escapeCsvCell(readSafeProperty(row, col.key), sanitizeFormulas))
                    .join(',')
            );
        }

        const csvContent = `${includeBom ? UTF8_BOM : ''}${lines.join('\r\n')}`;

        if (
            this._isBrowser &&
            typeof Blob !== 'undefined' &&
            typeof URL !== 'undefined' &&
            typeof URL.createObjectURL === 'function' &&
            typeof document !== 'undefined'
        ) {
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            try {
                const link = document.createElement('a');
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } finally {
                URL.revokeObjectURL(url);
            }
        }

        return csvContent;
    }
}
