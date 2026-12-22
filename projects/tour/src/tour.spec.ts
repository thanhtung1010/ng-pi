import { Component, ElementRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { IPiTourStep, PiTour } from './index';

function mockRect(el: HTMLElement, rect: { left: number; top: number; width: number; height: number }): void {
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        x: rect.left,
        y: rect.top,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        right: rect.left + rect.width,
        bottom: rect.top + rect.height,
        toJSON: () => ({}),
    } as DOMRect);
}

function createOutsidePointerDown(): Event {
    if (typeof PointerEvent !== 'undefined') {
        return new PointerEvent('pointerdown', { bubbles: true, cancelable: true });
    }
    return new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
}

@Component({
    imports: [PiTour],
    template: `
        <button id="tour-opener" type="button">Opener</button>
        <pi-tour
            [(open)]="open"
            [(current)]="current"
            [steps]="steps()"
            [mask]="mask()"
            [closable]="closable()"
            [maskClosable]="maskClosable()"
            [keyboard]="keyboard()"
            [spotlightPadding]="spotlightPadding()"
            (stepChange)="stepChanges.push($event)"
            (finished)="finishedCount = finishedCount + 1"
            (closed)="closedCount = closedCount + 1"
        />
    `,
})
class TourHostComponent {
    readonly open = signal(false);
    readonly current = signal(0);
    readonly steps = signal<readonly IPiTourStep[]>([]);
    readonly mask = signal(true);
    readonly closable = signal(true);
    readonly maskClosable = signal(false);
    readonly keyboard = signal(true);
    readonly spotlightPadding = signal(8);
    readonly stepChanges: number[] = [];
    finishedCount = 0;
    closedCount = 0;
}

describe('PiTour', () => {
    const appendedNodes: HTMLElement[] = [];

    function appendTarget(
        id: string,
        rect: { left: number; top: number; width: number; height: number }
    ): HTMLElement {
        const el = document.createElement('button');
        el.id = id;
        el.textContent = id;
        document.body.appendChild(el);
        appendedNodes.push(el);
        mockRect(el, rect);
        return el;
    }

    afterEach(() => {
        while (appendedNodes.length > 0) {
            appendedNodes.pop()?.remove();
        }
    });

    it('should create and remain hidden when closed', () => {
        const fixture = TestBed.createComponent(PiTour);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.querySelector('.pi-tour-layer')).toBeNull();
    });

    it('should navigate prev/next/goTo/finish and emit stepChange and finished outputs', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        host.steps.set([
            { title: 'Welcome', description: 'Step one' },
            { title: 'Explore', description: 'Step two' },
            { title: 'Done', description: 'Step three', nextText: 'Complete' },
        ]);
        host.open.set(true);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-tour-title')?.textContent).toContain('Welcome');
        expect(fixture.nativeElement.querySelector('.pi-tour-step-badge')?.textContent?.trim()).toBe('1 / 3');

        // Previous button hidden on first step
        const actions = () =>
            Array.from(
                fixture.nativeElement.querySelectorAll('.pi-tour-actions button')
            ) as HTMLButtonElement[];
        expect(actions().length).toBe(1);
        expect(actions()[0].textContent?.trim()).toBe('Next');

        // Click Next -> step 1
        actions()[0].click();
        fixture.detectChanges();
        expect(host.current()).toBe(1);
        expect(host.stepChanges).toEqual([1]);
        expect(fixture.nativeElement.querySelector('.pi-tour-title')?.textContent).toContain('Explore');
        expect(actions().length).toBe(2);

        // Click Previous -> step 0
        actions()[0].click();
        fixture.detectChanges();
        expect(host.current()).toBe(0);
        expect(host.stepChanges).toEqual([1, 0]);

        // Click 3rd dot -> step 2 (custom finish label)
        const dots = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-tour-dot')
        ) as HTMLButtonElement[];
        dots[2].click();
        fixture.detectChanges();
        expect(host.current()).toBe(2);
        expect(host.stepChanges).toEqual([1, 0, 2]);
        expect(actions()[1].textContent?.trim()).toBe('Complete');

        // Clicking active dot again does not emit redundant stepChange
        dots[2].click();
        fixture.detectChanges();
        expect(host.stepChanges).toEqual([1, 0, 2]);

        // Click Finish on last step -> closes and emits finished (not closed)
        actions()[1].click();
        fixture.detectChanges();
        expect(host.open()).toBe(false);
        expect(host.finishedCount).toBe(1);
        expect(host.closedCount).toBe(0);

        fixture.destroy();
    });

    it('should position SVG spotlight cutout for selector, ElementRef, HTMLElement, and getter targets', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const selectorEl = appendTarget('tour-target-selector', {
            left: 120,
            top: 80,
            width: 100,
            height: 40,
        });
        const refEl = appendTarget('tour-target-ref', {
            left: 200,
            top: 140,
            width: 80,
            height: 36,
        });
        const getterEl = appendTarget('tour-target-getter', {
            left: 2,
            top: 4,
            width: 60,
            height: 30,
        });

        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        host.spotlightPadding.set(8);
        host.steps.set([
            { title: 'Selector', description: 'By CSS selector', target: '#tour-target-selector' },
            { title: 'ElementRef', description: 'By ElementRef', target: new ElementRef(refEl) },
            { title: 'Getter', description: 'By getter near edge', target: () => getterEl },
            { title: 'Direct', description: 'By HTMLElement', target: selectorEl },
        ]);
        host.open.set(true);
        fixture.detectChanges();

        const getCutout = () =>
            fixture.nativeElement.querySelector('mask rect[fill="black"]') as SVGRectElement | null;
        const getHighlight = () =>
            fixture.nativeElement.querySelector('.pi-tour-highlight') as HTMLElement | null;

        // Step 0: CSS selector (120-8=112, 80-8=72, 100+16=116, 40+16=56)
        expect(getCutout()?.getAttribute('x')).toBe('112');
        expect(getCutout()?.getAttribute('y')).toBe('72');
        expect(getCutout()?.getAttribute('width')).toBe('116');
        expect(getCutout()?.getAttribute('height')).toBe('56');
        expect(getHighlight()?.style.left).toBe('112px');
        expect(fixture.nativeElement.querySelector('.pi-tour-card--centered')).toBeNull();

        // Step 1: ElementRef (200-8=192, 140-8=132, 80+16=96, 36+16=52)
        host.current.set(1);
        fixture.detectChanges();
        expect(getCutout()?.getAttribute('x')).toBe('192');
        expect(getCutout()?.getAttribute('y')).toBe('132');
        expect(getCutout()?.getAttribute('width')).toBe('96');
        expect(getCutout()?.getAttribute('height')).toBe('52');

        // Step 2: Getter near viewport top-left edge (clamped to x=0, y=0 without shifting right/bottom edge)
        // right+pad = 62+8 = 70 => width = 70; bottom+pad = 34+8 = 42 => height = 42
        host.current.set(2);
        fixture.detectChanges();
        expect(getCutout()?.getAttribute('x')).toBe('0');
        expect(getCutout()?.getAttribute('y')).toBe('0');
        expect(getCutout()?.getAttribute('width')).toBe('70');
        expect(getCutout()?.getAttribute('height')).toBe('42');

        // Step 3: Direct HTMLElement
        host.current.set(3);
        fixture.detectChanges();
        expect(getCutout()?.getAttribute('x')).toBe('112');
        expect(getCutout()?.getAttribute('width')).toBe('116');

        fixture.destroy();
    });

    it('should fall back to a centered card without spotlight when target is null, missing, or invalid', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        host.steps.set([
            { title: 'No target', description: 'Centered fallback', target: null },
            { title: 'Missing', description: 'Nonexistent selector', target: '#does-not-exist' },
            { title: 'Invalid', description: 'Invalid selector', target: '###invalid[[[' },
        ]);
        host.open.set(true);
        fixture.detectChanges();

        for (let idx = 0; idx < 3; idx++) {
            host.current.set(idx);
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('mask rect[fill="black"]')).toBeNull();
            expect(fixture.nativeElement.querySelector('.pi-tour-highlight')).toBeNull();
            const card = fixture.nativeElement.querySelector('.pi-tour-card') as HTMLElement;
            expect(card.classList.contains('pi-tour-card--centered')).toBe(true);
        }

        fixture.destroy();
    });

    it('should handle Escape, close button, keyboard arrows, and LIFO overlay stacking', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const overlay = TestBed.inject(PiOverlayService);
        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        host.steps.set([
            { title: 'Step 1', description: 'First' },
            { title: 'Step 2', description: 'Second' },
            { title: 'Step 3', description: 'Third' },
        ]);
        host.open.set(true);
        fixture.detectChanges();

        // Keyboard ArrowRight advances, ArrowLeft goes back
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        fixture.detectChanges();
        expect(host.current()).toBe(1);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
        fixture.detectChanges();
        expect(host.current()).toBe(0);

        // Stack a higher overlay above PiTour -> LIFO Escape dismisses top overlay first & blocks tour arrows
        const topPanel = document.createElement('div');
        document.body.appendChild(topPanel);
        appendedNodes.push(topPanel);
        let topDismissed = false;
        const topRef = overlay.registerOverlay({
            panelEl: topPanel,
            topLayer: false,
            closeOnEscape: true,
            onDismiss: () => {
                topDismissed = true;
                topRef.dispose();
            },
        });

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        fixture.detectChanges();
        expect(host.current()).toBe(0);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(topDismissed).toBe(true);
        expect(host.open()).toBe(true);
        expect(host.closedCount).toBe(0);

        // Now PiTour is top overlay -> Escape closes it when closable=true
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(host.open()).toBe(false);
        expect(host.closedCount).toBe(1);

        // When closable=false, close button is hidden and Escape does not close
        host.closable.set(false);
        host.keyboard.set(false);
        host.open.set(true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-tour-close')).toBeNull();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(host.current()).toBe(0);
        expect(host.open()).toBe(true);
        expect(host.closedCount).toBe(1);

        // Re-enable closable and click close button
        host.closable.set(true);
        fixture.detectChanges();
        (fixture.nativeElement.querySelector('.pi-tour-close') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(host.open()).toBe(false);
        expect(host.closedCount).toBe(2);

        fixture.destroy();
    });

    it('should respect maskClosable on outside pointerdown and mask clicks without closing on card clicks', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        host.steps.set([{ title: 'Mask test', description: 'Testing maskClosable' }]);
        host.maskClosable.set(false);
        host.open.set(true);
        fixture.detectChanges();

        // maskClosable=false -> outside pointerdown & mask click do not close
        const layer = fixture.nativeElement.querySelector('.pi-tour-layer') as HTMLElement;
        layer.dispatchEvent(createOutsidePointerDown());
        layer.click();
        fixture.detectChanges();
        expect(host.open()).toBe(true);
        expect(host.closedCount).toBe(0);

        // maskClosable=true -> clicking inside card does not close
        host.maskClosable.set(true);
        fixture.detectChanges();
        const card = fixture.nativeElement.querySelector('.pi-tour-card') as HTMLElement;
        card.dispatchEvent(createOutsidePointerDown());
        card.click();
        fixture.detectChanges();
        expect(host.open()).toBe(true);

        // Clicking the mask closes once
        const maskLayer = fixture.nativeElement.querySelector('.pi-tour-layer') as HTMLElement;
        maskLayer.dispatchEvent(createOutsidePointerDown());
        maskLayer.click();
        fixture.detectChanges();
        expect(host.open()).toBe(false);
        expect(host.closedCount).toBe(1);

        fixture.destroy();
    });

    it('should apply no-mask layer class when mask=false and safely ignore navigation on empty steps', () => {
        const fixture = TestBed.createComponent(PiTour);
        const tour = fixture.componentInstance;
        let finished = 0;
        let changed = 0;
        tour.finished.subscribe(() => (finished += 1));
        tour.stepChange.subscribe(() => (changed += 1));

        tour.next();
        tour.prev();
        tour.goTo(2);
        expect(finished).toBe(0);
        expect(changed).toBe(0);

        fixture.componentRef.setInput('steps', [{ title: 'No mask', description: 'Floating card' }]);
        fixture.componentRef.setInput('mask', false);
        tour.open.set(true);
        fixture.detectChanges();

        const layer = fixture.nativeElement.querySelector('.pi-tour-layer') as HTMLElement;
        expect(layer.classList.contains('pi-tour-layer--no-mask')).toBe(true);
        expect(fixture.nativeElement.querySelector('.pi-tour-mask')).toBeNull();

        fixture.destroy();
    });

    it('should reposition spotlight on window scroll/resize and restore focus to opener on close', async () => {
        await TestBed.configureTestingModule({
            imports: [TourHostComponent],
        }).compileComponents();

        const targetEl = appendTarget('tour-reposition-target', {
            left: 100,
            top: 100,
            width: 80,
            height: 40,
        });

        const fixture = TestBed.createComponent(TourHostComponent);
        const host = fixture.componentInstance;
        const opener = fixture.nativeElement.querySelector('#tour-opener') as HTMLButtonElement;
        document.body.appendChild(fixture.nativeElement);
        appendedNodes.push(fixture.nativeElement);
        opener.focus();

        const rafCallbacks: FrameRequestCallback[] = [];
        const rafSpy = vi
            .spyOn(window, 'requestAnimationFrame')
            .mockImplementation((cb: FrameRequestCallback) => {
                rafCallbacks.push(cb);
                return rafCallbacks.length;
            });

        host.steps.set([
            { title: 'Move me', description: 'Tracks scroll and resize', target: '#tour-reposition-target' },
            { title: 'Step 2', description: 'Keeps opener focus saved', target: '#tour-reposition-target' },
        ]);
        host.open.set(true);
        fixture.detectChanges();

        const getCutout = () =>
            fixture.nativeElement.querySelector('mask rect[fill="black"]') as SVGRectElement | null;
        expect(getCutout()?.getAttribute('x')).toBe('92');
        expect(getCutout()?.getAttribute('y')).toBe('92');

        // Simulate target moving after scroll and window resize
        mockRect(targetEl, { left: 240, top: 180, width: 80, height: 40 });
        window.dispatchEvent(new Event('resize'));
        while (rafCallbacks.length > 0) {
            rafCallbacks.shift()?.(0);
        }
        fixture.detectChanges();

        expect(getCutout()?.getAttribute('x')).toBe('232');
        expect(getCutout()?.getAttribute('y')).toBe('172');

        // Advance step and then close -> focus restores to opener
        host.current.set(1);
        fixture.detectChanges();
        host.open.set(false);
        fixture.detectChanges();
        expect(document.activeElement).toBe(opener);

        rafSpy.mockRestore();
        fixture.destroy();
    });
});
