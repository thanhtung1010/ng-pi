import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import { SplitterPanelComponent } from './splitter-panel';
import { PI_SPLITTER_LAYOUT } from './splitter.types';

interface ISplitterRenderItem {
    readonly index: number;
    readonly template: TemplateRef<unknown>;
    readonly flexGrow: number;
    readonly panelClasses: string;
    readonly isCollapsed: boolean;
    readonly showBar: boolean;
    readonly resizable: boolean;
    readonly barClasses: string;
    readonly gripClasses: string;
    readonly showPrevButton: boolean;
    readonly showNextButton: boolean;
    readonly prevButtonLabel: string;
    readonly nextButtonLabel: string;
    readonly ariaOrientation: 'vertical' | 'horizontal';
    readonly ariaValueNow: number;
    readonly prevIcon: string;
    readonly nextIcon: string;
}

@Component({
    selector: 'pi-splitter',
    imports: [NgTemplateOutlet, IconComponent],
    templateUrl: './splitter.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-splitter-host',
    },
})
export class SplitterComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _containerEl = viewChild<ElementRef<HTMLElement>>('containerEl');
    private readonly _panels = contentChildren(SplitterPanelComponent);

    readonly layout = input<PI_SPLITTER_LAYOUT>('horizontal');
    readonly resizeAriaLabel = input<string>('Resize panels');
    readonly restoreNextAriaLabel = input<string>('Restore next panel');
    readonly collapsePrevAriaLabel = input<string>('Collapse previous panel');
    readonly restorePrevAriaLabel = input<string>('Restore previous panel');
    readonly collapseNextAriaLabel = input<string>('Collapse next panel');

    readonly resizeStart = output<readonly number[]>();
    readonly resize = output<readonly number[]>();
    readonly resizeEnd = output<readonly number[]>();

    protected readonly sizes = signal<readonly number[]>([]);
    protected readonly draggingBarIndex = signal<number | null>(null);

    private readonly _savedBeforeCollapse = new Map<number, number>();
    private _cleanupDrag: (() => void) | null = null;

    constructor() {

        effect(() => {
            const panels = this._panels();
            const count = panels.length;
            if (count === 0) {
                this._savedBeforeCollapse.clear();
                this.sizes.set([]);
                return;
            }

            const existing = untracked(() => this.sizes());
            if (existing.length === count) {
                return;
            }

            this._savedBeforeCollapse.clear();
            const totalPx = this._getAvailableTrackSize();
            const parsed: (number | null)[] = panels.map((p) =>
                this._parseSizeToPercent(
                    untracked(() => p.size()),
                    totalPx
                )
            );
            const assignedSum = parsed.reduce<number>((sum, val) => sum + (val ?? 0), 0);
            const autoCount = parsed.filter((v) => v === null).length;
            const autoShare =
                autoCount > 0 ? Math.max(0, 100 - assignedSum) / autoCount : 0;

            let initial = parsed.map((v) => (v !== null ? v : autoShare));
            const sum = initial.reduce((a, b) => a + b, 0);
            if (sum > 0 && Math.abs(sum - 100) > 0.01) {
                initial = initial.map((v) => (v / sum) * 100);
            } else if (sum === 0) {
                initial = Array.from({ length: count }, () => 100 / count);
            }

            this.sizes.set(initial);
        });

        this._destroyRef.onDestroy(() => {
            this._cleanupDrag?.();
        });
    }

    protected readonly isVertical = computed(() => this.layout() === 'vertical');

    protected readonly containerClasses = computed(() =>
        this.isVertical() ? 'pi-splitter pi-splitter--vertical' : 'pi-splitter'
    );

    protected readonly renderedItems = computed<readonly ISplitterRenderItem[]>(() => {
        const panels = this._panels();
        const currentSizes = this.sizes();
        const vertical = this.isVertical();
        const activeIdx = this.draggingBarIndex();
        const count = panels.length;

        return panels.map((panel, index) => {
            const nextPanel = panels[index + 1];
            const showBar = index < count - 1;
            const resizable = showBar && panel.resizable() && (nextPanel?.resizable() ?? true);
            const isDragging = activeIdx === index;
            const pct = currentSizes[index] ?? 100 / Math.max(1, count);
            const nextPct = showBar ? (currentSizes[index + 1] ?? 100 / Math.max(1, count)) : 0;
            const prevCollapsed = pct <= 0.5;
            const nextCollapsed = showBar && nextPct <= 0.5;
            const canCollapsePrev = showBar && panel.collapsible();
            const canCollapseNext = showBar && (nextPanel?.collapsible() ?? false);
            const hasButtons = canCollapsePrev || canCollapseNext;
            const showPrevButton =
                showBar && ((canCollapsePrev && !prevCollapsed) || (canCollapseNext && nextCollapsed));
            const showNextButton =
                showBar && ((canCollapseNext && !nextCollapsed) || (canCollapsePrev && prevCollapsed));

            const barClasses = [
                'pi-splitter-bar',
                hasButtons ? 'pi-splitter-bar--with-buttons' : '',
                resizable ? 'pi-splitter-bar--resizable' : 'pi-splitter-bar--fixed',
                isDragging ? 'pi-splitter-bar--dragging' : '',
            ]
                .filter(Boolean)
                .join(' ');

            const gripClasses = isDragging
                ? 'pi-splitter-grip pi-splitter-grip--dragging'
                : 'pi-splitter-grip';

            return {
                index,
                template: panel.panelTemplate(),
                flexGrow: Math.max(0, pct),
                panelClasses: prevCollapsed
                    ? 'pi-splitter-pane pi-splitter-pane--collapsed'
                    : 'pi-splitter-pane',
                isCollapsed: prevCollapsed,
                showBar,
                resizable,
                barClasses,
                gripClasses,
                showPrevButton,
                showNextButton,
                prevButtonLabel: nextCollapsed ? this.restoreNextAriaLabel() : this.collapsePrevAriaLabel(),
                nextButtonLabel: prevCollapsed ? this.restorePrevAriaLabel() : this.collapseNextAriaLabel(),
                ariaOrientation: vertical ? 'horizontal' : 'vertical',
                ariaValueNow: Math.round(pct),
                prevIcon: vertical ? 'chevron-up' : 'chevron-left',
                nextIcon: vertical ? 'chevron-down' : 'chevron-right',
            };
        });
    });

    protected onStopProp(event: Event): void {
        event.stopPropagation();
    }

    protected onBarPointerDown(event: PointerEvent, barIndex: number): void {
        if (!isPlatformBrowser(this._platformId)) return;
        if (event.button !== undefined && event.button !== 0) return;
        const panels = this._panels();
        if (!panels[barIndex]?.resizable() || !panels[barIndex + 1]?.resizable()) return;

        this._cleanupDrag?.();
        this._cleanupDrag = null;

        event.preventDefault();
        const barEl = event.currentTarget as HTMLElement | null;
        const pointerId = event.pointerId;
        let captured = false;
        if (barEl && typeof barEl.setPointerCapture === 'function') {
            try {
                barEl.setPointerCapture(pointerId);
                captured = true;
            } catch {
                // Ignore synthetic events without active pointerId.
            }
        }

        const totalPx = this._getAvailableTrackSize();
        if (totalPx <= 0) {
            if (captured && barEl && typeof barEl.releasePointerCapture === 'function') {
                try {
                    barEl.releasePointerCapture(pointerId);
                } catch {
                    // Ignore if not captured.
                }
            }
            return;
        }

        const vertical = this.isVertical();
        const startPos = vertical ? event.clientY : event.clientX;
        const startSizes = [...this.sizes()];
        const win = this._document.defaultView;

        this.draggingBarIndex.set(barIndex);
        this.resizeStart.emit([...startSizes]);

        let ended = false;
        let lastMoveEvent: PointerEvent | null = null;

        const onMove = (moveEvent: PointerEvent) => {
            if (ended || moveEvent === lastMoveEvent) return;
            if (
                pointerId !== undefined &&
                pointerId !== 0 &&
                moveEvent.pointerId !== undefined &&
                moveEvent.pointerId !== 0 &&
                moveEvent.pointerId !== pointerId
            ) {
                return;
            }
            lastMoveEvent = moveEvent;
            const currentPos = vertical ? moveEvent.clientY : moveEvent.clientX;
            const deltaPct = ((currentPos - startPos) / totalPx) * 100;
            this._applyDelta(barIndex, startSizes, deltaPct, totalPx);
        };

        const onUp = () => {
            if (ended) return;
            ended = true;
            this._cleanupDrag?.();
            this._cleanupDrag = null;
            this.draggingBarIndex.set(null);
            this._syncPanelModels();
            this.resizeEnd.emit([...this.sizes()]);
        };

        if (barEl) {
            barEl.addEventListener('pointermove', onMove as EventListener);
            barEl.addEventListener('pointerup', onUp as EventListener);
            barEl.addEventListener('pointercancel', onUp as EventListener);
            barEl.addEventListener('lostpointercapture', onUp as EventListener);
        }
        if (win) {
            win.addEventListener('pointermove', onMove as EventListener);
            win.addEventListener('pointerup', onUp as EventListener);
            win.addEventListener('pointercancel', onUp as EventListener);
        }

        this._cleanupDrag = () => {
            if (barEl) {
                barEl.removeEventListener('pointermove', onMove as EventListener);
                barEl.removeEventListener('pointerup', onUp as EventListener);
                barEl.removeEventListener('pointercancel', onUp as EventListener);
                barEl.removeEventListener('lostpointercapture', onUp as EventListener);
                if (captured && typeof barEl.releasePointerCapture === 'function') {
                    captured = false;
                    try {
                        barEl.releasePointerCapture(pointerId);
                    } catch {
                        // Ignore if already released.
                    }
                }
            }
            if (win) {
                win.removeEventListener('pointermove', onMove as EventListener);
                win.removeEventListener('pointerup', onUp as EventListener);
                win.removeEventListener('pointercancel', onUp as EventListener);
            }
        };
    }

    protected onBarKeyDown(event: KeyboardEvent, barIndex: number): void {
        if (event.target !== event.currentTarget) return;
        const panels = this._panels();
        if (!panels[barIndex]?.resizable() || !panels[barIndex + 1]?.resizable()) return;

        const vertical = this.isVertical();
        const decKey = vertical ? 'ArrowUp' : 'ArrowLeft';
        const incKey = vertical ? 'ArrowDown' : 'ArrowRight';
        if (event.key !== decKey && event.key !== incKey) return;

        event.preventDefault();
        const step = event.shiftKey ? 10 : 2;
        const deltaPct = event.key === incKey ? step : -step;
        const totalPx = this._getAvailableTrackSize();
        const startSizes = [...this.sizes()];

        this.resizeStart.emit(startSizes);
        this._applyDelta(barIndex, startSizes, deltaPct, totalPx);
        this._syncPanelModels();
        this.resizeEnd.emit([...this.sizes()]);
    }

    protected onCollapsePrev(barIndex: number): void {
        const nextIdx = barIndex + 1;
        const current = [...this.sizes()];
        if (barIndex < 0 || nextIdx >= current.length) return;
        const prevSize = current[barIndex] ?? 0;
        const nextSize = current[nextIdx] ?? 0;
        const pairTotal = prevSize + nextSize;

        if (nextSize <= 0.5) {
            const fallback = Math.min(30, pairTotal / 2);
            const restore = Math.min(this._savedBeforeCollapse.get(nextIdx) ?? fallback, pairTotal);
            this._savedBeforeCollapse.delete(nextIdx);
            current[nextIdx] = restore;
            current[barIndex] = Math.max(0, pairTotal - restore);
        } else if (prevSize > 0.5) {
            this._savedBeforeCollapse.set(barIndex, prevSize);
            current[barIndex] = 0;
            current[nextIdx] = pairTotal;
        } else {
            return;
        }

        this.sizes.set(current);
        this._syncPanelModels();
        this.resize.emit([...current]);
        this.resizeEnd.emit([...current]);
    }

    protected onCollapseNext(barIndex: number): void {
        const nextIdx = barIndex + 1;
        const current = [...this.sizes()];
        if (barIndex < 0 || nextIdx >= current.length) return;
        const prevSize = current[barIndex] ?? 0;
        const nextSize = current[nextIdx] ?? 0;
        const pairTotal = prevSize + nextSize;

        if (prevSize <= 0.5) {
            const fallback = Math.min(30, pairTotal / 2);
            const restore = Math.min(this._savedBeforeCollapse.get(barIndex) ?? fallback, pairTotal);
            this._savedBeforeCollapse.delete(barIndex);
            current[barIndex] = restore;
            current[nextIdx] = Math.max(0, pairTotal - restore);
        } else if (nextSize > 0.5) {
            this._savedBeforeCollapse.set(nextIdx, nextSize);
            current[barIndex] = pairTotal;
            current[nextIdx] = 0;
        } else {
            return;
        }

        this.sizes.set(current);
        this._syncPanelModels();
        this.resize.emit([...current]);
        this.resizeEnd.emit([...current]);
    }

    private _applyDelta(
        barIndex: number,
        startSizes: readonly number[],
        deltaPct: number,
        totalPx: number
    ): void {
        const panels = this._panels();
        const pA = panels[barIndex];
        const pB = panels[barIndex + 1];
        if (!pA || !pB) return;

        const pairTotal = (startSizes[barIndex] ?? 0) + (startSizes[barIndex + 1] ?? 0);
        const minA = this._parseSizeToPercent(pA.min(), totalPx) ?? 0;
        const maxA = this._parseSizeToPercent(pA.max(), totalPx) ?? pairTotal;
        const minB = this._parseSizeToPercent(pB.min(), totalPx) ?? 0;
        const maxB = this._parseSizeToPercent(pB.max(), totalPx) ?? pairTotal;

        const lowerA = Math.max(minA, pairTotal - maxB);
        const upperA = Math.min(maxA, pairTotal - minB);

        const rawA = (startSizes[barIndex] ?? 0) + deltaPct;
        const clampedA =
            lowerA <= upperA ? Math.min(upperA, Math.max(lowerA, rawA)) : rawA;
        const clampedB = Math.max(0, pairTotal - clampedA);

        const nextSizes = [...startSizes];
        nextSizes[barIndex] = clampedA;
        nextSizes[barIndex + 1] = clampedB;

        if (clampedA > 0.5) {
            this._savedBeforeCollapse.delete(barIndex);
        }
        if (clampedB > 0.5) {
            this._savedBeforeCollapse.delete(barIndex + 1);
        }

        this.sizes.set(nextSizes);
        this.resize.emit([...nextSizes]);
    }

    private _syncPanelModels(): void {
        const panels = this._panels();
        const current = this.sizes();
        panels.forEach((panel, idx) => {
            const pct = current[idx];
            if (pct !== undefined) {
                panel.size.set(Math.round(pct * 10) / 10);
            }
        });
    }

    private _getAvailableTrackSize(): number {
        if (!isPlatformBrowser(this._platformId)) return 1000;
        const el = this._containerEl()?.nativeElement;
        if (!el) return 1000;
        const vertical = this.isVertical();
        const rect = el.getBoundingClientRect();
        const containerDim = vertical ? rect.height : rect.width;
        if (containerDim <= 0) return 1000;

        let barsDim = 0;
        const separators = el.querySelectorAll<HTMLElement>(':scope > [role="separator"]');
        separators.forEach((sep) => {
            const sepRect = sep.getBoundingClientRect();
            barsDim += vertical ? sepRect.height : sepRect.width;
        });

        const available = containerDim - barsDim;
        return available > 0 ? available : containerDim;
    }

    private _parseSizeToPercent(
        raw: number | string | undefined,
        totalPx: number
    ): number | null {
        if (raw === undefined || raw === null || raw === '') return null;
        if (typeof raw === 'number') return Number.isNaN(raw) ? null : Math.max(0, raw);
        const trimmed = raw.trim();
        if (trimmed.endsWith('%')) {
            const num = Number.parseFloat(trimmed.slice(0, -1));
            return Number.isNaN(num) ? null : Math.max(0, num);
        }
        if (trimmed.endsWith('px')) {
            const px = Number.parseFloat(trimmed.slice(0, -2));
            return Number.isNaN(px) || totalPx <= 0 ? null : Math.max(0, (px / totalPx) * 100);
        }
        const num = Number.parseFloat(trimmed);
        return Number.isNaN(num) ? null : Math.max(0, num);
    }
}

export { SplitterComponent as PiSplitter };
