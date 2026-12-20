import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    PiSplitter,
    PiSplitterPanel,
    SplitterComponent,
    SplitterPanelComponent,
} from './index';

function createPointerEvent(
    type: string,
    init: {
        clientX?: number;
        clientY?: number;
        pointerId?: number;
        button?: number;
        bubbles?: boolean;
    } = {}
): Event {
    const bubbles = init.bubbles ?? true;
    const button = init.button ?? 0;
    const clientX = init.clientX ?? 0;
    const clientY = init.clientY ?? 0;
    const pointerId = init.pointerId ?? 1;

    if (typeof PointerEvent !== 'undefined') {
        return new PointerEvent(type, {
            bubbles,
            cancelable: true,
            button,
            clientX,
            clientY,
            pointerId,
        });
    }

    const event = new MouseEvent(type, {
        bubbles,
        cancelable: true,
        button,
        clientX,
        clientY,
    });
    Object.defineProperty(event, 'pointerId', { value: pointerId });
    return event;
}

function mockTrackGeometry(
    hostEl: HTMLElement,
    containerDim: { width: number; height: number },
    barDim = { width: 8, height: 8 }
): void {
    const container = hostEl.querySelector('.pi-splitter') as HTMLElement;
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: containerDim.width,
        bottom: containerDim.height,
        width: containerDim.width,
        height: containerDim.height,
        toJSON: () => ({}),
    } as DOMRect);

    const separators = container.querySelectorAll<HTMLElement>(':scope > [role="separator"]');
    separators.forEach((sep) => {
        vi.spyOn(sep, 'getBoundingClientRect').mockReturnValue({
            x: 0,
            y: 0,
            top: 0,
            left: 0,
            right: barDim.width,
            bottom: barDim.height,
            width: barDim.width,
            height: barDim.height,
            toJSON: () => ({}),
        } as DOMRect);
    });
}

@Component({
    imports: [SplitterComponent, SplitterPanelComponent],
    template: `
        <div class="h-48 w-96">
            <pi-splitter
                layout="horizontal"
                (resizeStart)="starts.push($event)"
                (resize)="moves.push($event)"
                (resizeEnd)="ends.push($event)"
            >
                <pi-splitter-panel [(size)]="sizeA" [min]="minA()" [max]="maxA()" collapsible>
                    Pane A
                </pi-splitter-panel>
                <pi-splitter-panel [(size)]="sizeB" [min]="minB()" [max]="maxB()">
                    Pane B
                </pi-splitter-panel>
            </pi-splitter>
        </div>
    `,
})
class SplitterHostComponent {
    readonly sizeA = signal<number | string | undefined>(40);
    readonly sizeB = signal<number | string | undefined>(60);
    readonly minA = signal<number | string | undefined>(undefined);
    readonly maxA = signal<number | string | undefined>(undefined);
    readonly minB = signal<number | string | undefined>(undefined);
    readonly maxB = signal<number | string | undefined>(undefined);
    readonly starts: (readonly number[])[] = [];
    readonly moves: (readonly number[])[] = [];
    readonly ends: (readonly number[])[] = [];
}

@Component({
    imports: [SplitterComponent, SplitterPanelComponent],
    template: `
        <div class="h-48 w-96">
            <pi-splitter layout="horizontal">
                <pi-splitter-panel [size]="35" collapsible>Pane A</pi-splitter-panel>
                <pi-splitter-panel [size]="65" collapsible>Pane B</pi-splitter-panel>
            </pi-splitter>
        </div>
    `,
})
class DualCollapsibleSplitterHostComponent {}

@Component({
    imports: [PiSplitter, PiSplitterPanel],
    template: `
        <div class="h-96 w-96">
            <pi-splitter
                layout="vertical"
                (resizeStart)="starts.push($event)"
                (resize)="moves.push($event)"
                (resizeEnd)="ends.push($event)"
            >
                <pi-splitter-panel [size]="50" min="80px" max="320px" collapsible>
                    Top Pane
                </pi-splitter-panel>
                <pi-splitter-panel [size]="50" min="80px">Bottom Pane</pi-splitter-panel>
            </pi-splitter>
        </div>
    `,
})
class VerticalAliasSplitterHostComponent {
    readonly starts: (readonly number[])[] = [];
    readonly moves: (readonly number[])[] = [];
    readonly ends: (readonly number[])[] = [];
}

@Component({
    imports: [SplitterComponent, SplitterPanelComponent],
    template: `
        <pi-splitter layout="horizontal" (resize)="moves.push($event)">
            <pi-splitter-panel [size]="30" [resizable]="false">Fixed Pane</pi-splitter-panel>
            <pi-splitter-panel [size]="70">Fluid Pane</pi-splitter-panel>
        </pi-splitter>
    `,
})
class NonResizableSplitterHostComponent {
    readonly moves: (readonly number[])[] = [];
}

describe('SplitterComponent', () => {
    it('should export PiSplitter and PiSplitterPanel aliases matching component classes', () => {
        expect(PiSplitter).toBe(SplitterComponent);
        expect(PiSplitterPanel).toBe(SplitterPanelComponent);
    });

    it('should create and render panels with interactive resize separator and collapsible toggle', async () => {
        await TestBed.configureTestingModule({
            imports: [SplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SplitterHostComponent);
        fixture.detectChanges();

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(separator).toBeTruthy();
        expect(separator.getAttribute('aria-orientation')).toBe('vertical');
        expect(separator.getAttribute('tabindex')).toBe('0');
        expect(separator.classList.contains('pi-splitter-bar')).toBe(true);

        const collapseBtn = separator.querySelector(
            'button[aria-label="Collapse previous panel"]'
        ) as HTMLButtonElement;
        expect(collapseBtn).toBeTruthy();
        collapseBtn.click();
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('0');
        expect(fixture.componentInstance.sizeA()).toBe(0);
        expect(fixture.componentInstance.sizeB()).toBe(100);
        expect(fixture.componentInstance.moves.length).toBe(1);
        expect(fixture.componentInstance.ends.length).toBe(1);

        const restoreBtn = separator.querySelector(
            'button[aria-label="Restore previous panel"]'
        ) as HTMLButtonElement;
        expect(restoreBtn).toBeTruthy();
        restoreBtn.click();
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('40');
        expect(fixture.componentInstance.sizeA()).toBe(40);
        expect(fixture.componentInstance.sizeB()).toBe(60);
    });

    it('should restore saved size on opposite arrow click instead of collapsing the other pane', async () => {
        await TestBed.configureTestingModule({
            imports: [DualCollapsibleSplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(DualCollapsibleSplitterHostComponent);
        fixture.detectChanges();

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(separator.getAttribute('aria-valuenow')).toBe('35');

        // Collapse left pane -> 0 / 100
        (
            separator.querySelector(
                'button[aria-label="Collapse previous panel"]'
            ) as HTMLButtonElement
        ).click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('0');
        expect(separator.querySelector('button[aria-label="Collapse previous panel"]')).toBeNull();

        // Click opposite arrow -> restore left pane to 35 / 65 (not 100 / 0)
        const restorePrevBtn = separator.querySelector(
            'button[aria-label="Restore previous panel"]'
        ) as HTMLButtonElement;
        expect(restorePrevBtn).toBeTruthy();
        restorePrevBtn.click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('35');

        // Both expanded -> collapse right pane -> 100 / 0
        (
            separator.querySelector('button[aria-label="Collapse next panel"]') as HTMLButtonElement
        ).click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('100');
        expect(separator.querySelector('button[aria-label="Collapse next panel"]')).toBeNull();

        // Click opposite arrow -> restore right pane to 35 / 65 (not 0 / 100)
        const restoreNextBtn = separator.querySelector(
            'button[aria-label="Restore next panel"]'
        ) as HTMLButtonElement;
        expect(restoreNextBtn).toBeTruthy();
        restoreNextBtn.click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('35');
    });

    it('should resize horizontally via pointer drag with pointer capture and % min/max clamping', async () => {
        await TestBed.configureTestingModule({
            imports: [SplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SplitterHostComponent);
        fixture.componentInstance.minA.set(20);
        fixture.componentInstance.maxA.set(75);
        fixture.componentInstance.minB.set(15);
        fixture.detectChanges();

        // Available horizontal track = 1008 - 8 = 1000px (10px per 1%)
        mockTrackGeometry(fixture.nativeElement, { width: 1008, height: 300 });

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        const setCapture = vi.fn();
        const releaseCapture = vi.fn();
        separator.setPointerCapture = setCapture;
        separator.releasePointerCapture = releaseCapture;

        // Right-click should be ignored
        separator.dispatchEvent(createPointerEvent('pointerdown', { button: 2, clientX: 400 }));
        expect(setCapture).not.toHaveBeenCalled();

        // Primary pointer down starts drag
        separator.dispatchEvent(createPointerEvent('pointerdown', { clientX: 400, pointerId: 7 }));
        fixture.detectChanges();

        expect(setCapture).toHaveBeenCalledWith(7);
        expect(separator.classList.contains('pi-splitter-bar--dragging')).toBe(true);
        expect(fixture.componentInstance.starts).toEqual([[40, 60]]);

        // Drag +200px (+20%) -> 60 / 40
        separator.dispatchEvent(createPointerEvent('pointermove', { clientX: 600, pointerId: 7 }));
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('60');
        expect(fixture.componentInstance.moves.at(-1)).toEqual([60, 40]);

        // Drag +500px (+50% -> raw 90%, clamped to maxA = 75%)
        separator.dispatchEvent(createPointerEvent('pointermove', { clientX: 900, pointerId: 7 }));
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('75');

        // Drag -400px (-40% -> raw 0%, clamped to minA = 20%)
        separator.dispatchEvent(createPointerEvent('pointermove', { clientX: 0, pointerId: 7 }));
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('20');

        // Pointer up cleans up and emits resizeEnd once
        separator.dispatchEvent(createPointerEvent('pointerup', { clientX: 0, pointerId: 7 }));
        fixture.detectChanges();

        expect(releaseCapture).toHaveBeenCalledWith(7);
        expect(separator.classList.contains('pi-splitter-bar--dragging')).toBe(false);
        expect(fixture.componentInstance.sizeA()).toBe(20);
        expect(fixture.componentInstance.sizeB()).toBe(80);
        expect(fixture.componentInstance.ends).toEqual([[20, 80]]);
    });

    it('should clean up drag state on lostpointercapture without emitting duplicate resizeEnd', async () => {
        await TestBed.configureTestingModule({
            imports: [SplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SplitterHostComponent);
        fixture.detectChanges();
        mockTrackGeometry(fixture.nativeElement, { width: 1008, height: 300 });

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        const setCapture = vi.fn();
        const releaseCapture = vi.fn();
        separator.setPointerCapture = setCapture;
        separator.releasePointerCapture = releaseCapture;

        separator.dispatchEvent(createPointerEvent('pointerdown', { clientX: 400, pointerId: 3 }));
        separator.dispatchEvent(createPointerEvent('pointermove', { clientX: 500, pointerId: 3 }));
        separator.dispatchEvent(createPointerEvent('lostpointercapture', { pointerId: 3 }));
        separator.dispatchEvent(createPointerEvent('pointerup', { clientX: 500, pointerId: 3 }));
        fixture.detectChanges();

        expect(separator.classList.contains('pi-splitter-bar--dragging')).toBe(false);
        expect(fixture.componentInstance.ends.length).toBe(1);
        expect(fixture.componentInstance.ends[0]).toEqual([50, 50]);
    });

    it('should support vertical layout with PiSplitter aliases, px min/max clamping, and vertical pointer drag', async () => {
        await TestBed.configureTestingModule({
            imports: [VerticalAliasSplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(VerticalAliasSplitterHostComponent);
        fixture.detectChanges();

        const container = fixture.nativeElement.querySelector('.pi-splitter') as HTMLElement;
        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(container.classList.contains('pi-splitter--vertical')).toBe(true);
        expect(separator.getAttribute('aria-orientation')).toBe('horizontal');

        // Available vertical track = 408 - 8 = 400px (min="80px" => 20%, max="320px" => 80%)
        mockTrackGeometry(fixture.nativeElement, { width: 300, height: 408 });

        separator.dispatchEvent(createPointerEvent('pointerdown', { clientY: 200, pointerId: 5 }));
        // +160px = +40% -> raw 90%, clamped to max 80% (320px)
        separator.dispatchEvent(createPointerEvent('pointermove', { clientY: 360, pointerId: 5 }));
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('80');

        // -200px = -50% -> raw 0%, clamped to min 20% (80px)
        separator.dispatchEvent(createPointerEvent('pointermove', { clientY: 0, pointerId: 5 }));
        separator.dispatchEvent(createPointerEvent('pointerup', { clientY: 0, pointerId: 5 }));
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('20');
        expect(fixture.componentInstance.starts).toEqual([[50, 50]]);
        expect(fixture.componentInstance.ends).toEqual([[20, 80]]);
    });

    it('should resize with keyboard ArrowLeft/Right and Shift+Arrow in horizontal layout and ArrowUp/Down in vertical layout', async () => {
        await TestBed.configureTestingModule({
            imports: [SplitterHostComponent],
        }).compileComponents();

        const hFixture = TestBed.createComponent(SplitterHostComponent);
        hFixture.componentInstance.minA.set(30);
        hFixture.detectChanges();

        const hSeparator = hFixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(hSeparator.getAttribute('aria-valuenow')).toBe('40');

        // ArrowRight -> +2% (42%)
        hSeparator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        hFixture.detectChanges();
        expect(hSeparator.getAttribute('aria-valuenow')).toBe('42');

        // Shift+ArrowRight -> +10% (52%)
        hSeparator.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true })
        );
        hFixture.detectChanges();
        expect(hSeparator.getAttribute('aria-valuenow')).toBe('52');

        // Shift+ArrowLeft twice -> 42%, then 32%, then clamped at min 30%
        hSeparator.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true })
        );
        hSeparator.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true })
        );
        hSeparator.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true })
        );
        hFixture.detectChanges();
        expect(hSeparator.getAttribute('aria-valuenow')).toBe('30');

        // Keydown originating on child collapse button should not resize
        const collapseBtn = hSeparator.querySelector('.pi-splitter-collapse-btn') as HTMLButtonElement;
        collapseBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        hFixture.detectChanges();
        expect(hSeparator.getAttribute('aria-valuenow')).toBe('30');

        // Vertical layout uses ArrowUp / ArrowDown
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [VerticalAliasSplitterHostComponent],
        }).compileComponents();

        const vFixture = TestBed.createComponent(VerticalAliasSplitterHostComponent);
        vFixture.detectChanges();
        mockTrackGeometry(vFixture.nativeElement, { width: 300, height: 408 });

        const vSeparator = vFixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        vSeparator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        vFixture.detectChanges();
        expect(vSeparator.getAttribute('aria-valuenow')).toBe('52');

        vSeparator.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true })
        );
        vFixture.detectChanges();
        expect(vSeparator.getAttribute('aria-valuenow')).toBe('42');

        // Horizontal keys are ignored in vertical layout
        vSeparator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        vFixture.detectChanges();
        expect(vSeparator.getAttribute('aria-valuenow')).toBe('42');
    });

    it('should disable pointer and keyboard resizing when a panel has resizable=false', async () => {
        await TestBed.configureTestingModule({
            imports: [NonResizableSplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(NonResizableSplitterHostComponent);
        fixture.detectChanges();

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(separator.getAttribute('tabindex')).toBeNull();
        expect(separator.classList.contains('pi-splitter-bar--fixed')).toBe(true);

        separator.dispatchEvent(createPointerEvent('pointerdown', { clientX: 300 }));
        separator.dispatchEvent(createPointerEvent('pointermove', { clientX: 500 }));
        separator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('30');
        expect(fixture.componentInstance.moves.length).toBe(0);
    });
});
