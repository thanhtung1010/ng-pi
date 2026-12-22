import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createFocusTrap } from './focus-trap';
import { getFocusableElements } from './focus-trap.util';
import { PiOverlayService } from './overlay.service';

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
    return {
        x: left,
        y: top,
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        toJSON: () => ({}),
    };
}

function dispatchPointerDown(target: EventTarget): void {
    const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
    target.dispatchEvent(new EventCtor('pointerdown', { bubbles: true, cancelable: true }));
}

describe('PiOverlayService', () => {
    let service: PiOverlayService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PiOverlayService);
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.style.overflow = '';
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
        expect(service.isBrowser).toBe(true);
    });

    describe('computePosition (flip & shift collision detection)', () => {
        let trigger: HTMLButtonElement;
        let panel: HTMLDivElement;

        beforeEach(() => {
            trigger = document.createElement('button');
            panel = document.createElement('div');
            document.body.append(trigger, panel);

            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);
            vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
        });

        afterEach(() => {
            trigger.remove();
            panel.remove();
        });

        it('should position on all 4 sides without flipping when space is sufficient', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(400, 350, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 160, 120));

            const bottom = service.computePosition(trigger, panel, 'bottom-start', 8);
            expect(bottom).toMatchObject({
                top: 398,
                left: 400,
                placement: 'bottom-start',
                transformOrigin: 'top left',
                axis: 'y',
                flipped: false,
                shifted: false,
            });

            const top = service.computePosition(trigger, panel, 'top-end', 8);
            expect(top).toMatchObject({
                top: 222,
                left: 340,
                placement: 'top-end',
                transformOrigin: 'bottom right',
                axis: 'y',
                flipped: false,
                shifted: false,
            });

            const right = service.computePosition(trigger, panel, 'right-start', 8);
            expect(right).toMatchObject({
                top: 350,
                left: 508,
                placement: 'right-start',
                transformOrigin: 'left top',
                axis: 'x',
                flipped: false,
                shifted: false,
            });

            const left = service.computePosition(trigger, panel, 'left-end', 8);
            expect(left).toMatchObject({
                top: 270,
                left: 232,
                placement: 'left-end',
                transformOrigin: 'right bottom',
                axis: 'x',
                flipped: false,
                shifted: false,
            });
        });

        it('should flip bottom -> top when near bottom viewport edge', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(400, 740, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 160, 200));

            const pos = service.computePosition(trigger, panel, 'bottom-start', 8);
            expect(pos.placement).toBe('top-start');
            expect(pos.flipped).toBe(true);
            expect(pos.transformOrigin).toBe('bottom left');
            expect(pos.top).toBe(532);
        });

        it('should flip top -> bottom when near top viewport edge', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(400, 20, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 160, 200));

            const pos = service.computePosition(trigger, panel, 'top', 8);
            expect(pos.placement).toBe('bottom');
            expect(pos.flipped).toBe(true);
            expect(pos.transformOrigin).toBe('top center');
            expect(pos.top).toBe(68);
        });

        it('should flip right -> left when near right viewport edge', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(880, 350, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 200, 100));

            const pos = service.computePosition(trigger, panel, 'right', 8);
            expect(pos.placement).toBe('left');
            expect(pos.flipped).toBe(true);
            expect(pos.transformOrigin).toBe('right center');
            expect(pos.left).toBe(672);
        });

        it('should flip left -> right when near left viewport edge', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(20, 350, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 200, 100));

            const pos = service.computePosition(trigger, panel, 'left-start', 8);
            expect(pos.placement).toBe('right-start');
            expect(pos.flipped).toBe(true);
            expect(pos.transformOrigin).toBe('left top');
            expect(pos.left).toBe(128);
        });

        it('should shift cross-axis coordinates to stay within viewport padding near edges', () => {
            // Trigger near right edge -> bottom-start panel overflows right and gets clamped left
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(920, 100, 60, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 240, 120));

            const clampedRight = service.computePosition(trigger, panel, {
                placement: 'bottom-start',
                offset: 8,
                viewportPadding: 12,
            });
            expect(clampedRight.shifted).toBe(true);
            expect(clampedRight.left).toBe(1000 - 240 - 12);

            // Trigger near top-left corner with right-end placement -> panel overflows top and gets clamped down
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(20, 10, 60, 30));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 160, 120));

            const clampedTop = service.computePosition(trigger, panel, {
                placement: 'right-end',
                offset: 8,
                viewportPadding: 10,
            });
            expect(clampedTop.shifted).toBe(true);
            expect(clampedTop.top).toBe(10);
        });

        it('should clamp tall panels that exceed viewport height to top viewportPadding', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(400, 350, 100, 40));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 200, 900));

            const pos = service.computePosition(trigger, panel, {
                placement: 'bottom-start',
                offset: 8,
                viewportPadding: 8,
            });
            expect(pos.top).toBe(8);
            expect(pos.shifted).toBe(true);
        });

        it('should respect flip: false and shift: false options', () => {
            vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(makeRect(920, 760, 60, 30));
            vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(makeRect(0, 0, 200, 150));

            const pos = service.computePosition(trigger, panel, {
                placement: 'bottom-start',
                offset: 8,
                flip: false,
                shift: false,
            });
            expect(pos.placement).toBe('bottom-start');
            expect(pos.flipped).toBe(false);
            expect(pos.shifted).toBe(false);
            expect(pos.top).toBe(798);
            expect(pos.left).toBe(920);
        });
    });

    describe('scroll-parent reposition listeners & cleanup', () => {
        it('should reposition on nested scrollable ancestor scroll, window scroll/resize, and clean up on dispose', () => {
            const outerScroll = document.createElement('div');
            outerScroll.style.overflowY = 'auto';
            const innerScroll = document.createElement('div');
            innerScroll.style.overflow = 'scroll';
            const trigger = document.createElement('button');
            const panel = document.createElement('div');
            const panelChild = document.createElement('div');
            panel.appendChild(panelChild);

            innerScroll.appendChild(trigger);
            outerScroll.appendChild(innerScroll);
            document.body.append(outerScroll, panel);

            const rafQueue: FrameRequestCallback[] = [];
            let nextRafId = 1;
            vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
                rafQueue.push(cb);
                return nextRafId++;
            });
            const cancelSpy = vi
                .spyOn(window, 'cancelAnimationFrame')
                .mockImplementation(() => undefined);

            const flushRaf = (): void => {
                while (rafQueue.length > 0) {
                    const cb = rafQueue.shift();
                    cb?.(performance.now());
                }
            };

            const onReposition = vi.fn();
            const ref = service.registerOverlay({
                panelEl: panel,
                triggerEl: trigger,
                topLayer: false,
                onReposition,
                onDismiss: () => undefined,
            });

            // Nested inner scrollable parent scroll -> triggers reposition once per frame
            innerScroll.dispatchEvent(new Event('scroll'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(1);

            // Outer scrollable ancestor scroll -> triggers reposition
            outerScroll.dispatchEvent(new Event('scroll'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(2);

            // Window scroll & resize -> triggers reposition
            window.dispatchEvent(new Event('scroll'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(3);

            window.dispatchEvent(new Event('resize'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(4);

            // Scroll inside panel itself is ignored
            panelChild.dispatchEvent(new Event('scroll'));
            panel.dispatchEvent(new Event('scroll'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(4);

            // Schedule a pending rAF and dispose before it flushes -> cancels pending rAF and detaches all listeners
            innerScroll.dispatchEvent(new Event('scroll'));
            ref.dispose();
            expect(cancelSpy).toHaveBeenCalled();

            innerScroll.dispatchEvent(new Event('scroll'));
            outerScroll.dispatchEvent(new Event('scroll'));
            window.dispatchEvent(new Event('scroll'));
            window.dispatchEvent(new Event('resize'));
            flushRaf();
            expect(onReposition).toHaveBeenCalledTimes(4);

            outerScroll.remove();
            panel.remove();
        });
    });

    describe('LIFO Escape & outside-click stack', () => {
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
            expect(service.isTopOverlay(outerRef)).toBe(true);

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            expect(dismissed).toEqual(['inner', 'outer']);
            expect(service.stackDepth).toBe(0);

            outerPanel.remove();
            innerPanel.remove();
        });

        it('should dismiss only inner dropdown when clicking inside outer modal, and respect non-dismissible layers', () => {
            const outside = document.createElement('div');
            const modalPanel = document.createElement('div');
            const modalBody = document.createElement('div');
            const dropdownTrigger = document.createElement('button');
            const dropdownPanel = document.createElement('div');
            modalPanel.append(modalBody, dropdownTrigger);
            document.body.append(outside, modalPanel, dropdownPanel);

            const dismissed: string[] = [];
            const modalRef = service.registerOverlay({
                panelEl: modalPanel,
                closeOnOutsideClick: false,
                topLayer: false,
                onDismiss: () => {
                    dismissed.push('modal');
                    modalRef.dispose();
                },
            });
            const dropdownRef = service.registerOverlay({
                panelEl: dropdownPanel,
                triggerEl: dropdownTrigger,
                closeOnOutsideClick: true,
                topLayer: false,
                onDismiss: () => {
                    dismissed.push('dropdown');
                    dropdownRef.dispose();
                },
            });

            // Clicking inside dropdown or on its trigger dismisses nothing
            dispatchPointerDown(dropdownPanel);
            dispatchPointerDown(dropdownTrigger);
            expect(dismissed).toEqual([]);

            // Clicking inside outer modal closes dropdown only
            dispatchPointerDown(modalBody);
            expect(dismissed).toEqual(['dropdown']);
            expect(service.stackDepth).toBe(1);

            // Re-open dropdown, then click completely outside -> closes dropdown, stops at non-dismissible modal
            const dropdownRef2 = service.registerOverlay({
                panelEl: dropdownPanel,
                triggerEl: dropdownTrigger,
                closeOnOutsideClick: true,
                topLayer: false,
                onDismiss: () => {
                    dismissed.push('dropdown-2');
                    dropdownRef2.dispose();
                },
            });
            dispatchPointerDown(outside);
            expect(dismissed).toEqual(['dropdown', 'dropdown-2']);
            expect(service.stackDepth).toBe(1);

            // Clicking outside with only non-dismissible modal open keeps it open
            dispatchPointerDown(outside);
            expect(dismissed).toEqual(['dropdown', 'dropdown-2']);
            expect(service.stackDepth).toBe(1);

            modalRef.dispose();
            outside.remove();
            modalPanel.remove();
            dropdownPanel.remove();
        });

        it('should block outside-click dismissal of underlying dismissible layer when top layer is non-dismissible', () => {
            const outside = document.createElement('div');
            const baseModal = document.createElement('div');
            const blockingConfirm = document.createElement('div');
            document.body.append(outside, baseModal, blockingConfirm);

            const dismissed: string[] = [];
            const baseRef = service.registerOverlay({
                panelEl: baseModal,
                closeOnOutsideClick: true,
                topLayer: false,
                onDismiss: () => {
                    dismissed.push('base');
                    baseRef.dispose();
                },
            });
            const confirmRef = service.registerOverlay({
                panelEl: blockingConfirm,
                closeOnOutsideClick: false,
                topLayer: false,
                onDismiss: () => {
                    dismissed.push('confirm');
                    confirmRef.dispose();
                },
            });

            dispatchPointerDown(outside);
            expect(dismissed).toEqual([]);
            expect(service.stackDepth).toBe(2);

            confirmRef.dispose();
            baseRef.dispose();
            outside.remove();
            baseModal.remove();
            blockingConfirm.remove();
        });

        it('should not allow passive bindPositionTracking (e.g. tooltip) to block Escape or outside-click on underlying modal', () => {
            const outside = document.createElement('div');
            const modalPanel = document.createElement('div');
            const tooltipPanel = document.createElement('div');
            document.body.append(outside, modalPanel, tooltipPanel);

            const onModalDismiss = vi.fn();
            const modalRef = service.registerOverlay({
                panelEl: modalPanel,
                closeOnOutsideClick: true,
                closeOnEscape: true,
                topLayer: false,
                onDismiss: () => {
                    onModalDismiss();
                    modalRef.dispose();
                },
            });
            const unbindTooltip = service.bindPositionTracking({
                panelEl: tooltipPanel,
                onReposition: () => undefined,
            });

            expect(service.stackDepth).toBe(1);
            expect(service.isTopOverlay(modalRef)).toBe(true);

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            expect(onModalDismiss).toHaveBeenCalledTimes(1);

            unbindTooltip();
            outside.remove();
            modalPanel.remove();
            tooltipPanel.remove();
        });

        it('should restore focus on dispose when restoreFocus is enabled and skip when restoreFocus is false', () => {
            const trigger = document.createElement('button');
            const panel1 = document.createElement('div');
            const btn1 = document.createElement('button');
            panel1.appendChild(btn1);

            const panel2 = document.createElement('div');
            const btn2 = document.createElement('button');
            panel2.appendChild(btn2);

            document.body.append(trigger, panel1, panel2);

            // restoreFocus: true (default)
            trigger.focus();
            const ref1 = service.registerOverlay({
                panelEl: panel1,
                topLayer: false,
                trapFocus: true,
                onDismiss: () => undefined,
            });
            btn1.focus();
            expect(document.activeElement).toBe(btn1);
            ref1.dispose();
            expect(document.activeElement).toBe(trigger);

            // restoreFocus: false even with trapFocus: true
            trigger.focus();
            const ref2 = service.registerOverlay({
                panelEl: panel2,
                topLayer: false,
                trapFocus: true,
                restoreFocus: false,
                onDismiss: () => undefined,
            });
            btn2.focus();
            ref2.dispose();
            expect(document.activeElement).not.toBe(trigger);

            trigger.remove();
            panel1.remove();
            panel2.remove();
        });
    });

    describe('focus trap & focusable element detection', () => {
        it('should trap Tab and Shift+Tab cycling and restore focus on deactivate', () => {
            const trigger = document.createElement('button');
            const panel = document.createElement('div');
            const firstBtn = document.createElement('button');
            const hiddenBtn = document.createElement('button');
            hiddenBtn.style.display = 'none';
            const disabledBtn = document.createElement('button');
            disabledBtn.disabled = true;
            const lastBtn = document.createElement('button');
            panel.append(firstBtn, hiddenBtn, disabledBtn, lastBtn);
            document.body.append(trigger, panel);

            const focusables = getFocusableElements(panel);
            expect(focusables).toEqual([firstBtn, lastBtn]);

            trigger.focus();
            const trap = createFocusTrap(panel, { restoreFocusEl: trigger, autoFocus: false });
            trap.activate();
            expect(trap.isActive()).toBe(true);

            trap.focusFirst();
            expect(document.activeElement).toBe(firstBtn);

            // Shift+Tab from first wraps to last
            const shiftTab = new KeyboardEvent('keydown', {
                key: 'Tab',
                shiftKey: true,
                bubbles: true,
                cancelable: true,
            });
            firstBtn.dispatchEvent(shiftTab);
            expect(shiftTab.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(lastBtn);

            // Tab from last wraps to first
            const tab = new KeyboardEvent('keydown', {
                key: 'Tab',
                bubbles: true,
                cancelable: true,
            });
            lastBtn.dispatchEvent(tab);
            expect(tab.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(firstBtn);

            // focusin outside pulls focus back inside
            trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            expect(document.activeElement).toBe(firstBtn);

            trap.deactivate();
            expect(trap.isActive()).toBe(false);
            expect(document.activeElement).toBe(trigger);

            trigger.remove();
            panel.remove();
        });

        it('should allow focus inside nested dropdown while modal focus trap is active', () => {
            const outsideBtn = document.createElement('button');
            const modalPanel = document.createElement('div');
            const modalBtn = document.createElement('button');
            const dropdownPanel = document.createElement('div');
            const dropdownOption = document.createElement('button');
            modalPanel.appendChild(modalBtn);
            dropdownPanel.appendChild(dropdownOption);
            document.body.append(outsideBtn, modalPanel, dropdownPanel);

            const modalRef = service.registerOverlay({
                panelEl: modalPanel,
                trapFocus: true,
                topLayer: false,
                onDismiss: () => undefined,
            });
            const dropdownRef = service.registerOverlay({
                panelEl: dropdownPanel,
                trapFocus: false,
                topLayer: false,
                onDismiss: () => undefined,
            });

            dropdownOption.focus();
            dropdownOption.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            expect(document.activeElement).toBe(dropdownOption);

            // Focusing completely outside both overlays is pulled back into modal
            outsideBtn.focus();
            outsideBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            expect(document.activeElement).toBe(modalBtn);

            dropdownRef.dispose();
            modalRef.dispose();
            outsideBtn.remove();
            modalPanel.remove();
            dropdownPanel.remove();
        });

        it('should delegate trapping to topmost focus trap when modals are nested', () => {
            const outerPanel = document.createElement('div');
            const outerBtn = document.createElement('button');
            const innerPanel = document.createElement('div');
            const innerFirst = document.createElement('button');
            const innerLast = document.createElement('button');
            innerPanel.append(innerFirst, innerLast);
            outerPanel.append(outerBtn, innerPanel);
            document.body.append(outerPanel);

            const outerRef = service.registerOverlay({
                panelEl: outerPanel,
                trapFocus: true,
                topLayer: false,
                onDismiss: () => undefined,
            });
            const innerRef = service.registerOverlay({
                panelEl: innerPanel,
                trapFocus: true,
                topLayer: false,
                onDismiss: () => undefined,
            });

            innerLast.focus();
            const tab = new KeyboardEvent('keydown', {
                key: 'Tab',
                bubbles: true,
                cancelable: true,
            });
            innerLast.dispatchEvent(tab);
            expect(document.activeElement).toBe(innerFirst);

            innerRef.dispose();
            outerRef.dispose();
            outerPanel.remove();
        });

        it('should handle empty container and null container safely in createFocusTrap', () => {
            const nullTrap = createFocusTrap(null);
            expect(() => nullTrap.activate()).not.toThrow();
            expect(nullTrap.focusFirst()).toBe(false);
            expect(nullTrap.isActive()).toBe(false);
            expect(() => nullTrap.deactivate()).not.toThrow();

            const emptyPanel = document.createElement('div');
            document.body.appendChild(emptyPanel);
            const emptyTrap = createFocusTrap(emptyPanel, { autoFocus: false });
            emptyTrap.activate();
            emptyTrap.focusFirst();
            expect(emptyPanel.getAttribute('tabindex')).toBe('-1');
            expect(document.activeElement).toBe(emptyPanel);

            emptyTrap.deactivate();
            expect(emptyPanel.hasAttribute('tabindex')).toBe(false);
            emptyPanel.remove();
        });
    });

    describe('body scroll locking & SSR safety', () => {
        it('should reference-count lockBodyScroll and restore previous overflow when all locks release', () => {
            document.body.style.overflow = 'auto';
            const unlock1 = service.lockBodyScroll();
            const unlock2 = service.lockBodyScroll();
            expect(document.body.style.overflow).toBe('hidden');

            unlock1();
            // Calling unlock1 twice is idempotent
            unlock1();
            expect(document.body.style.overflow).toBe('hidden');

            unlock2();
            expect(document.body.style.overflow).toBe('auto');
        });

        it('should be SSR-safe when PLATFORM_ID is server', () => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({
                providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
            });
            const ssrService = TestBed.inject(PiOverlayService);
            const trigger = document.createElement('button');
            const panel = document.createElement('div');

            expect(ssrService.isBrowser).toBe(false);
            expect(ssrService.computePosition(trigger, panel, 'top-start', 8)).toMatchObject({
                top: 0,
                left: 0,
                placement: 'top-start',
                flipped: false,
                shifted: false,
            });
            expect(ssrService.getFocusableElements(panel)).toEqual([]);

            const ref = ssrService.registerOverlay({
                panelEl: panel,
                onDismiss: () => undefined,
            });
            expect(() => ref.dispose()).not.toThrow();

            const unbind = ssrService.bindPositionTracking({ panelEl: panel });
            expect(() => unbind()).not.toThrow();

            const unlock = ssrService.lockBodyScroll();
            expect(() => unlock()).not.toThrow();

            const trap = ssrService.createFocusTrap(panel);
            expect(trap.focusFirst()).toBe(false);
            expect(trap.isActive()).toBe(false);
        });
    });
});
