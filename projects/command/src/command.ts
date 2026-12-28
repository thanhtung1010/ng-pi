import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { createRovingKeyManager } from '@ng-pi/base/a11y';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { PiCommandService } from './command.service';
import { IPiCommandGroup, IPiCommandItem } from './command.types';
import { scoreCommandItem } from './command.util';

@Component({
    selector: 'pi-command',
    imports: [IconComponent],
    templateUrl: './command.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-command-host',
    },
})
export class PiCommand {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _commandService = inject(PiCommandService);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly open = model<boolean>(false);
    readonly items = input<readonly IPiCommandItem[]>([]);
    readonly groups = input<readonly IPiCommandGroup[]>([]);
    readonly useService = input(false, { transform: booleanAttribute });
    readonly placeholder = input<string>('Type a command or search...');
    readonly emptyText = input<string>('No matching commands found');
    readonly globalShortcut = input(true, { transform: booleanAttribute });
    readonly closeOnSelect = input(true, { transform: booleanAttribute });
    readonly clearOnClose = input(true, { transform: booleanAttribute });
    readonly ariaLabel = input<string>('Command palette');

    readonly itemSelect = output<IPiCommandItem>();
    readonly searchChange = output<string>();

    protected readonly query = signal('');
    private readonly _activeIndex = signal(0);

    protected readonly backdropRef = viewChild<ElementRef<HTMLElement>>('backdropRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly bodyRef = viewChild<ElementRef<HTMLElement>>('bodyRef');
    protected readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInputRef');

    private readonly _allItems = computed<readonly IPiCommandItem[]>(() => {
        const mergedGroups = this.useService()
            ? [...this.groups(), ...this._commandService.registeredGroups()]
            : this.groups();
        const mergedItems = this.useService()
            ? [...this.items(), ...this._commandService.registeredItems()]
            : this.items();
        const fromGroups = mergedGroups.flatMap((g) =>
            g.items.map((item) => ({
                ...item,
                group: item.group ?? g.label,
            }))
        );
        return [...mergedItems, ...fromGroups];
    });

    protected readonly flatFilteredItems = computed(() => {
        const q = this.query().trim();
        const scored = this._allItems()
            .map((item) => ({ item, score: scoreCommandItem(item, q) }))
            .filter((entry) => entry.score > 0);

        if (q) {
            scored.sort((a, b) => b.score - a.score);
        }

        const activeIdx = this._activeIndex();
        return scored.map((entry, flatIndex) => ({
            ...entry.item,
            flatIndex,
            active: flatIndex === activeIdx,
            disabled: Boolean(entry.item.disabled),
        }));
    });

    protected readonly groupedView = computed(() => {
        const flat = this.flatFilteredItems();
        const groupMap = new Map<string, Array<(typeof flat)[number]>>();
        for (const item of flat) {
            const groupKey = item.group ?? '';
            const existing = groupMap.get(groupKey);
            if (existing) {
                existing.push(item);
            } else {
                groupMap.set(groupKey, [item]);
            }
        }
        return Array.from(groupMap.entries()).map(([label, items]) => ({
            key: label || '__default__',
            label,
            items,
        }));
    });

    protected readonly keyManager = createRovingKeyManager({
        items: this.flatFilteredItems,
        orientation: 'vertical',
        wrap: true,
        typeahead: false,
        isDisabled: (item) => item.disabled,
        getLabel: (item) => item.label,
        onActiveIndexChange: (idx) => this._activeIndex.set(idx),
    });

    constructor() {
        this._destroyRef.onDestroy(() => this.keyManager.destroy());

        effect(() => {
            if (!this.useService()) return;
            const serviceOpen = this._commandService.isOpen();
            if (untracked(() => this.open()) !== serviceOpen) {
                this.open.set(serviceOpen);
            }
            if (serviceOpen) {
                const serviceQuery = this._commandService.query();
                if (serviceQuery && untracked(() => this.query()) !== serviceQuery) {
                    this.query.set(serviceQuery);
                }
            }
        });

        effect((onCleanup) => {
            if (!this._isBrowser || !this.globalShortcut()) return;
            const onGlobalKeyDown = (event: KeyboardEvent): void => {
                if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                    event.preventDefault();
                    this.toggle();
                }
            };
            this._document.addEventListener('keydown', onGlobalKeyDown);
            onCleanup(() => {
                this._document.removeEventListener('keydown', onGlobalKeyDown);
            });
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const panelEl = this.panelRef()?.nativeElement;
            const backdropEl = this.backdropRef()?.nativeElement ?? null;
            if (!panelEl) return;

            untracked(() => this.keyManager.moveFirst());

            const overlayRef = this._overlay.registerOverlay({
                panelEl,
                backdropEl,
                closeOnOutsideClick: true,
                closeOnEscape: true,
                lockScroll: true,
                trapFocus: true,
                restoreFocus: true,
                portal: true,
                topLayer: false,
                onDismiss: () => this.close(),
            });

            if (this._isBrowser) {
                queueMicrotask(() => {
                    this.searchInputRef()?.nativeElement.focus();
                });
            }

            onCleanup(() => overlayRef.dispose());
        });
    }

    toggle(): void {
        if (this.useService()) {
            this._commandService.toggle();
            return;
        }
        this.open.update((v) => !v);
    }

    close(): void {
        if (this.useService()) {
            this._commandService.close();
        }
        this.open.set(false);
        if (this.clearOnClose()) {
            this.query.set('');
        }
        this.keyManager.reset();
    }

    protected clearQuery(): void {
        this.query.set('');
        if (this.useService()) {
            this._commandService.setQuery('');
        }
        this.searchChange.emit('');
        this.keyManager.moveFirst();
        if (this._isBrowser) {
            this.searchInputRef()?.nativeElement.focus();
        }
    }

    protected onSearchInput(event: Event): void {
        const val = (event.target as HTMLInputElement).value;
        this.query.set(val);
        if (this.useService()) {
            this._commandService.setQuery(val);
        }
        this.searchChange.emit(val);
        this.keyManager.moveFirst();
    }

    protected onInputKeyDown(event: KeyboardEvent): void {
        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp':
            case 'Home':
            case 'End':
                this.keyManager.onKeyDown(event);
                this._scrollActiveItemIntoView();
                return;

            case 'Enter': {
                const list = this.flatFilteredItems();
                const idx = this._activeIndex();
                const active = idx >= 0 && idx < list.length ? list[idx] : list[0];
                if (active && !active.disabled) {
                    event.preventDefault();
                    this.selectItem(active);
                }
                return;
            }
        }
    }

    protected onItemHover(flatIndex: number): void {
        this.keyManager.setActiveIndex(flatIndex);
    }

    protected selectItem(item: IPiCommandItem): void {
        if (item.disabled) return;
        if (this.closeOnSelect()) {
            this.close();
        }
        if (this.useService()) {
            this._commandService.execute(item);
        } else {
            item.action?.();
        }
        this.itemSelect.emit(item);
    }

    private _scrollActiveItemIntoView(): void {
        if (!this._isBrowser) return;
        queueMicrotask(() => {
            const container = this.bodyRef()?.nativeElement;
            if (!container) return;
            const active = container.querySelector<HTMLElement>('.pi-command-item--active');
            if (active && typeof active.scrollIntoView === 'function') {
                active.scrollIntoView({ block: 'nearest' });
            }
        });
    }
}
