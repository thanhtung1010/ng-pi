import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiVirtualForDirective } from './virtual-for.directive';
import { PiVirtualScrollComponent } from './virtual-scroll';
import { createVirtualScrollWindow } from './virtual-scroll.util';

@Component({
    imports: [PiVirtualScrollComponent, PiVirtualForDirective],
    template: `
        <pi-virtual-scroll [itemSize]="40" [viewportHeight]="200" [overscan]="2">
            <div *piVirtualFor="let item of items(); let i = index" class="row">{{ i }}:{{ item }}</div>
        </pi-virtual-scroll>
    `,
})
class VirtualScrollHostComponent {
    readonly items = signal(Array.from({ length: 1000 }, (_, i) => `Item ${i}`));
}

describe('PiVirtualScrollComponent', () => {
    it('should create and slice visible window instead of rendering all items', () => {
        const fixture = TestBed.createComponent(VirtualScrollHostComponent);
        fixture.detectChanges();

        const rows = fixture.nativeElement.querySelectorAll('.row');
        expect(rows.length).toBeGreaterThan(0);
        expect(rows.length).toBeLessThan(30);
    });

    it('should compute accurate virtual window ranges on scroll', () => {
        const items = signal(Array.from({ length: 500 }, (_, i) => i));
        const win = createVirtualScrollWindow({
            items,
            itemSize: signal(40),
            overscan: signal(2),
            viewportHeight: signal(200),
        });

        expect(win.totalHeight()).toBe(20000);
        expect(win.range()).toEqual({ start: 0, end: 7 });

        win.scrollTop.set(400);
        expect(win.range()).toEqual({ start: 8, end: 17 });
        expect(win.offsetTop()).toBe(320);
    });
});
