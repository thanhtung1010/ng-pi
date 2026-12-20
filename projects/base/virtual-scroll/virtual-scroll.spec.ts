import { Component, PLATFORM_ID, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiVirtualForDirective, PiVirtualItemDirective } from './virtual-for.directive';
import { PiVirtualScrollComponent } from './virtual-scroll';
import { IPiVirtualScrollRange } from './virtual-scroll.types';
import { createVirtualScrollWindow } from './virtual-scroll.util';

@Component({
    imports: [PiVirtualScrollComponent, PiVirtualForDirective],
    template: `
        <pi-virtual-scroll
            #vs
            [itemSize]="itemSize()"
            [viewportHeight]="viewportHeight()"
            [overscan]="overscan()"
            role="list"
            ariaLabel="Virtual items"
            (rangeChange)="onRangeChange($event)"
        >
            <div
                *piVirtualFor="
                    let item of items();
                    let i = index;
                    let f = first;
                    let l = last;
                    let e = even;
                    let o = odd;
                    let c = count
                "
                class="row"
                [attr.data-index]="i"
                [attr.data-first]="f"
                [attr.data-last]="l"
                [attr.data-even]="e"
                [attr.data-odd]="o"
                [attr.data-count]="c"
            >
                {{ i }}:{{ item }}
            </div>
        </pi-virtual-scroll>
    `,
})
class VirtualForHostComponent {
    readonly items = signal(Array.from({ length: 1000 }, (_, i) => `Item ${i}`));
    readonly itemSize = signal(40);
    readonly viewportHeight = signal<number | string>(200);
    readonly overscan = signal(2);
    readonly ranges: IPiVirtualScrollRange[] = [];
    readonly virtualScroll = viewChild.required<PiVirtualScrollComponent<string>>('vs');

    onRangeChange(range: IPiVirtualScrollRange): void {
        this.ranges.push(range);
    }
}

@Component({
    imports: [PiVirtualScrollComponent, PiVirtualItemDirective],
    template: `
        <pi-virtual-scroll [items]="items()" [itemSize]="40" [viewportHeight]="160" [overscan]="1">
            <ng-template piVirtualItem let-item let-idx="index">
                <span class="tpl-row">{{ idx }}-{{ item }}</span>
            </ng-template>
        </pi-virtual-scroll>
    `,
})
class VirtualItemTemplateHostComponent {
    readonly items = signal(Array.from({ length: 100 }, (_, i) => `Row ${i}`));
}

interface IMockResizeObserverRecord {
    readonly callback: ResizeObserverCallback;
    readonly observe: ReturnType<typeof vi.fn>;
    readonly unobserve: ReturnType<typeof vi.fn>;
    readonly disconnect: ReturnType<typeof vi.fn>;
}

describe('PiVirtualScrollComponent & createVirtualScrollWindow', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('should slice visible window using *piVirtualFor instead of rendering all items', () => {
        const fixture = TestBed.createComponent(VirtualForHostComponent);
        fixture.detectChanges();

        // viewportHeight = 200, itemSize = 40 -> 5 visible + 2 overscan = 7 rows
        const rows = fixture.nativeElement.querySelectorAll('.row') as NodeListOf<HTMLElement>;
        expect(rows.length).toBe(7);
        expect(rows[0].textContent?.trim()).toBe('0:Item 0');
        expect(rows[0].getAttribute('data-first')).toBe('true');
        expect(rows[0].getAttribute('data-even')).toBe('true');
        expect(rows[0].getAttribute('data-count')).toBe('1000');
        expect(rows[1].getAttribute('data-odd')).toBe('true');

        const viewport = fixture.nativeElement.querySelector('.pi-virtual-scroll') as HTMLElement;
        expect(viewport.getAttribute('role')).toBe('list');
        expect(viewport.getAttribute('aria-label')).toBe('Virtual items');

        const spacer = fixture.nativeElement.querySelector(
            '.pi-virtual-scroll-spacer'
        ) as HTMLElement;
        expect(spacer.style.height).toBe('40000px');
    });

    it('should update rendered slice and transform offset on scroll events and programmatic scroll', () => {
        const fixture = TestBed.createComponent(VirtualForHostComponent);
        fixture.detectChanges();

        const viewport = fixture.nativeElement.querySelector('.pi-virtual-scroll') as HTMLElement;
        viewport.scrollTop = 400; // index 10
        viewport.dispatchEvent(new Event('scroll'));
        fixture.detectChanges();

        // start = 10 - 2 = 8, end = 15 + 2 = 17 -> 9 rows
        const rows = fixture.nativeElement.querySelectorAll('.row') as NodeListOf<HTMLElement>;
        expect(rows.length).toBe(9);
        expect(rows[0].getAttribute('data-index')).toBe('8');
        expect(rows[rows.length - 1].getAttribute('data-index')).toBe('16');

        const content = fixture.nativeElement.querySelector(
            '.pi-virtual-scroll-content'
        ) as HTMLElement;
        expect(content.style.transform).toBe('translate3d(0, 320px, 0)');
        expect(fixture.componentInstance.ranges.at(-1)).toEqual({ start: 8, end: 17 });

        // Programmatic scrollToIndex
        fixture.componentInstance.virtualScroll().scrollToIndex(50);
        fixture.detectChanges();
        expect(fixture.componentInstance.virtualScroll().visibleRange()).toEqual({
            start: 48,
            end: 57,
        });

        // Programmatic scrollToOffset
        fixture.componentInstance.virtualScroll().scrollToOffset(0);
        fixture.detectChanges();
        expect(fixture.componentInstance.virtualScroll().visibleRange()).toEqual({
            start: 0,
            end: 7,
        });

        // ensureIndexVisible scrolls down when target index is below viewport
        fixture.componentInstance.virtualScroll().ensureIndexVisible(20);
        fixture.detectChanges();
        const rangeAfterEnsure = fixture.componentInstance.virtualScroll().visibleRange();
        expect(rangeAfterEnsure.start).toBeLessThanOrEqual(20);
        expect(rangeAfterEnsure.end).toBeGreaterThan(20);
    });

    it('should support explicit ng-template[piVirtualItem] with [items] input', () => {
        const fixture = TestBed.createComponent(VirtualItemTemplateHostComponent);
        fixture.detectChanges();

        // viewportHeight = 160, itemSize = 40 -> 4 visible + 1 overscan = 5 rows
        const rows = fixture.nativeElement.querySelectorAll('.tpl-row') as NodeListOf<HTMLElement>;
        expect(rows.length).toBe(5);
        expect(rows[0].textContent?.trim()).toBe('0-Row 0');
        expect(rows[4].textContent?.trim()).toBe('4-Row 4');
    });

    it('should handle empty items cleanly without errors', () => {
        const fixture = TestBed.createComponent(VirtualForHostComponent);
        fixture.componentInstance.items.set([]);
        fixture.detectChanges();

        const vs = fixture.componentInstance.virtualScroll();
        expect(vs.totalHeight()).toBe(0);
        expect(vs.visibleRange()).toEqual({ start: 0, end: 0 });
        expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(0);

        expect(() => vs.scrollToIndex(10)).not.toThrow();
        expect(() => vs.ensureIndexVisible(5)).not.toThrow();
    });

    it('should observe viewport with ResizeObserver, update slice on resize, and disconnect on destroy', () => {
        const records: IMockResizeObserverRecord[] = [];
        class MockResizeObserver {
            readonly observe = vi.fn();
            readonly unobserve = vi.fn();
            readonly disconnect = vi.fn();
            constructor(readonly callback: ResizeObserverCallback) {
                records.push({
                    callback,
                    observe: this.observe,
                    unobserve: this.unobserve,
                    disconnect: this.disconnect,
                });
            }
        }
        vi.stubGlobal('ResizeObserver', MockResizeObserver);

        const fixture = TestBed.createComponent(VirtualForHostComponent);
        fixture.detectChanges();

        expect(records.length).toBe(1);
        expect(records[0].observe).toHaveBeenCalledTimes(1);
        expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(7);

        // Simulate ResizeObserver firing with taller viewport (400px -> 10 visible + 2 overscan = 12 rows)
        records[0].callback(
            [
                {
                    contentRect: { height: 400 } as DOMRectReadOnly,
                } as ResizeObserverEntry,
            ],
            records[0] as unknown as ResizeObserver
        );
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(12);

        fixture.destroy();
        expect(records[0].disconnect).toHaveBeenCalledTimes(1);
    });

    it('should render safely under SSR (PLATFORM_ID = server) without touching ResizeObserver', () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
        });

        const fixture = TestBed.createComponent(VirtualForHostComponent);
        fixture.detectChanges();

        // Fallback height (200px) / itemSize (40px) + overscan (2) = 7 rows rendered on server
        expect(fixture.nativeElement.querySelectorAll('.row').length).toBe(7);
        expect(() => fixture.componentInstance.virtualScroll().scrollToIndex(5)).not.toThrow();
        expect(() => fixture.destroy()).not.toThrow();
    });

    describe('createVirtualScrollWindow utility', () => {
        it('should compute accurate ranges, overscan, and offsets on scroll', () => {
            const items = signal(Array.from({ length: 500 }, (_, i) => i));
            const overscan = signal(2);
            const win = createVirtualScrollWindow({
                items,
                itemSize: signal(40),
                overscan,
                viewportHeight: signal(200),
            });

            expect(win.totalHeight()).toBe(20000);
            expect(win.range()).toEqual({ start: 0, end: 7 });
            expect(win.offsetTop()).toBe(0);
            expect(win.offsetBottom()).toBe((500 - 7) * 40);

            win.scrollTop.set(400);
            expect(win.range()).toEqual({ start: 8, end: 17 });
            expect(win.offsetTop()).toBe(320);

            // Zero overscan with partial scroll offset includes partially visible bottom row
            overscan.set(0);
            win.scrollTop.set(20);
            expect(win.range()).toEqual({ start: 0, end: 6 });
        });

        it('should clamp range cleanly when items shrink while scrolled deep down', () => {
            const items = signal(Array.from({ length: 1000 }, (_, i) => i));
            const win = createVirtualScrollWindow({
                items,
                itemSize: signal(40),
                overscan: signal(2),
                viewportHeight: signal(200),
            });

            win.scrollTop.set(36000);
            expect(win.range().start).toBeGreaterThan(800);

            // Shrink list to 5 items (total height = 200 <= viewportHeight)
            items.set([0, 1, 2, 3, 4]);
            expect(win.range()).toEqual({ start: 0, end: 5 });
            expect(win.visibleItems().length).toBe(5);
            expect(win.offsetTop()).toBe(0);
        });
    });
});
