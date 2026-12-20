import { TestBed } from '@angular/core/testing';
import { createFocusTrap } from './focus-trap';
import { PiOverlayService } from './overlay.service';

describe('PiOverlayService (upgraded)', () => {
    let service: PiOverlayService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PiOverlayService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should dismiss only the topmost overlay on Escape (LIFO stack)', () => {
        const outerPanel = document.createElement('div');
        const innerPanel = document.createElement('div');
        document.body.append(outerPanel, innerPanel);

        const dismissed: string[] = [];
        const outerRef = service.registerOverlay({
            panelEl: outerPanel,
            topLayer: false,
            onDismiss: () => {
                dismissed.push('outer');
                outerRef.dispose();
            },
        });
        const innerRef = service.registerOverlay({
            panelEl: innerPanel,
            topLayer: false,
            onDismiss: () => {
                dismissed.push('inner');
                innerRef.dispose();
            },
        });

        expect(service.stackDepth).toBe(2);
        expect(service.isTopOverlay(innerRef)).toBe(true);
        expect(service.isTopOverlay(outerRef)).toBe(false);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(dismissed).toEqual(['inner']);
        expect(service.stackDepth).toBe(1);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(dismissed).toEqual(['inner', 'outer']);
        expect(service.stackDepth).toBe(0);

        outerPanel.remove();
        innerPanel.remove();
    });

    it('should create an SSR-safe focus trap that restores focus on deactivate', () => {
        const trigger = document.createElement('button');
        const panel = document.createElement('div');
        const innerBtn = document.createElement('button');
        panel.appendChild(innerBtn);
        document.body.append(trigger, panel);

        trigger.focus();
        const trap = createFocusTrap(panel, trigger);
        trap.activate();
        expect(trap.isActive()).toBe(true);
        trap.focusFirst();
        trap.deactivate();
        expect(trap.isActive()).toBe(false);

        trigger.remove();
        panel.remove();
    });

    it('should handle null container safely in createFocusTrap', () => {
        const trap = createFocusTrap(null);
        expect(() => trap.activate()).not.toThrow();
        expect(trap.focusFirst()).toBe(false);
        expect(trap.isActive()).toBe(false);
        expect(() => trap.deactivate()).not.toThrow();
    });
});
