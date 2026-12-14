import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { PiOverlayService } from './overlay.service';

describe('PiOverlayService', () => {
    let service: PiOverlayService;
    let doc: Document;
    const cleanupEls: HTMLElement[] = [];

    function createEl(tag = 'div'): HTMLElement {
        const el = doc.createElement(tag);
        doc.body.appendChild(el);
        cleanupEls.push(el);
        return el;
    }

    beforeEach(() => {
        service = TestBed.inject(PiOverlayService);
        doc = TestBed.inject(DOCUMENT);
        doc.body.style.overflow = '';
    });

    afterEach(() => {
        while (cleanupEls.length > 0) {
            cleanupEls.pop()?.remove();
        }
        doc.body.style.overflow = '';
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('assigns monotonic z-index values and resets to 1000 when stack empties', () => {
        const b1 = createEl();
        const p1 = createEl();
        const b2 = createEl();
        const p2 = createEl();
        const b3 = createEl();
        const p3 = createEl();

        const r1 = service.registerOverlay({ panelEl: p1, backdropEl: b1, onDismiss: () => undefined });
        const r2 = service.registerOverlay({ panelEl: p2, backdropEl: b2, onDismiss: () => undefined });
        const r3 = service.registerOverlay({ panelEl: p3, backdropEl: b3, onDismiss: () => undefined });

        expect(r1.backdropZIndex).toBe(1000);
        expect(r1.panelZIndex).toBe(1001);
        expect(b1.style.zIndex).toBe('1000');
        expect(p1.style.zIndex).toBe('1001');

        expect(r2.backdropZIndex).toBe(1002);
        expect(r2.panelZIndex).toBe(1003);
        expect(b2.style.zIndex).toBe('1002');
        expect(p2.style.zIndex).toBe('1003');

        expect(r3.backdropZIndex).toBe(1004);
        expect(r3.panelZIndex).toBe(1005);
        expect(b3.style.zIndex).toBe('1004');
        expect(p3.style.zIndex).toBe('1005');

        r3.dispose();
        r2.dispose();
        r1.dispose();

        const pNext = createEl();
        const rNext = service.registerOverlay({ panelEl: pNext, onDismiss: () => undefined });
        expect(rNext.backdropZIndex).toBe(1000);
        expect(rNext.panelZIndex).toBe(1001);
        rNext.dispose();
    });

    it('dismisses only the top-most overlay on Escape', () => {
        const closed: number[] = [];
        const p1 = createEl();
        const p2 = createEl();
        const p3 = createEl();

        const r1 = service.registerOverlay({ panelEl: p1, onDismiss: () => { closed.push(1); r1.dispose(); } });
        const r2 = service.registerOverlay({ panelEl: p2, onDismiss: () => { closed.push(2); r2.dispose(); } });
        const r3 = service.registerOverlay({ panelEl: p3, onDismiss: () => { closed.push(3); r3.dispose(); } });

        doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(closed).toEqual([3]);

        doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(closed).toEqual([3, 2]);

        doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(closed).toEqual([3, 2, 1]);
    });

    it('dismisses only overlays above the clicked layer on pointerdown', () => {
        const closed: number[] = [];
        const p1 = createEl();
        const p2 = createEl();
        const p3 = createEl();
        const outside = createEl();

        const r1 = service.registerOverlay({ panelEl: p1, onDismiss: () => { closed.push(1); r1.dispose(); } });
        const r2 = service.registerOverlay({ panelEl: p2, onDismiss: () => { closed.push(2); r2.dispose(); } });
        const r3 = service.registerOverlay({ panelEl: p3, onDismiss: () => { closed.push(3); r3.dispose(); } });

        // Click inside #3: keeps #1, #2, #3 open
        p3.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        expect(closed).toEqual([]);

        // Click inside #2: closes #3, keeps #1 and #2 open
        p2.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        expect(closed).toEqual([3]);

        // Click outside all remaining panels (#1 and #2): closes #2 and #1
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        expect(closed).toEqual([3, 2, 1]);
    });

    it('permits focus inside self or descendant overlays via isInsideTopOrDescendantOverlay', () => {
        const p1 = createEl();
        const p2 = createEl();
        const p3 = createEl();
        const outside = createEl();
        const inputInP3 = createEl('input');
        p3.appendChild(inputInP3);

        const r1 = service.registerOverlay({ panelEl: p1, onDismiss: () => undefined });
        const r2 = service.registerOverlay({ panelEl: p2, onDismiss: () => undefined });
        const r3 = service.registerOverlay({ panelEl: p3, onDismiss: () => undefined });

        expect(service.isInsideTopOrDescendantOverlay(r1, p1)).toBe(true);
        expect(service.isInsideTopOrDescendantOverlay(r1, p2)).toBe(true);
        expect(service.isInsideTopOrDescendantOverlay(r1, inputInP3)).toBe(true);
        expect(service.isInsideTopOrDescendantOverlay(r2, p1)).toBe(false);
        expect(service.isInsideTopOrDescendantOverlay(r1, outside)).toBe(false);

        r3.dispose();
        r2.dispose();
        r1.dispose();
    });

    it('reference-counts body scroll lock until the last locking overlay closes', () => {
        const p1 = createEl();
        const p2 = createEl();

        const r1 = service.registerOverlay({ panelEl: p1, lockScroll: true, onDismiss: () => undefined });
        expect(doc.body.style.overflow).toBe('hidden');

        const r2 = service.registerOverlay({ panelEl: p2, lockScroll: true, onDismiss: () => undefined });
        expect(doc.body.style.overflow).toBe('hidden');

        r1.dispose();
        expect(doc.body.style.overflow).toBe('hidden');

        r2.dispose();
        expect(doc.body.style.overflow).toBe('');
    });
});
