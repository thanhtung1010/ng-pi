import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { PiCascader } from './cascader';
import { IPiCascaderOption } from './cascader.types';

const SAMPLE_OPTIONS: readonly IPiCascaderOption[] = [
    {
        value: 'vn',
        label: 'Vietnam',
        children: [
            {
                value: 'hcm',
                label: 'Ho Chi Minh City',
                children: [
                    { value: 'd1', label: 'District 1' },
                    { value: 'td', label: 'Thu Duc City', disabled: true },
                ],
            },
            {
                value: 'hn',
                label: 'Hanoi',
                children: [{ value: 'hk', label: 'Hoan Kiem' }],
            },
        ],
    },
    {
        value: 'jp',
        label: 'Japan',
        children: [
            {
                value: 'tokyo',
                label: 'Tokyo',
                children: [{ value: 'shibuya', label: 'Shibuya' }],
            },
        ],
    },
    {
        value: 'eu',
        label: 'Europe',
        disabled: true,
        children: [{ value: 'fr', label: 'France' }],
    },
];

function dispatchPointerDown(target: EventTarget): void {
    const EventCtor = typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
    target.dispatchEvent(new EventCtor('pointerdown', { bubbles: true, cancelable: true }));
}

@Component({
    imports: [ReactiveFormsModule, PiCascader],
    template: `<pi-cascader [formControl]="ctrl" [options]="options" />`,
})
class CascaderReactiveFormHost {
    readonly ctrl = new FormControl<readonly string[] | null>(null);
    readonly options = SAMPLE_OPTIONS;
}

@Component({
    imports: [FormField, PiCascader],
    template: `<pi-cascader [formField]="cascaderForm.path" [options]="options" />`,
})
class CascaderSignalFormHost {
    readonly model = signal<{ path: readonly string[] | null }>({ path: null });
    readonly cascaderForm = form(this.model, (schema) => {
        required(schema.path);
    });
    readonly options = SAMPLE_OPTIONS;
}

describe('PiCascader', () => {
    it('should create with placeholder and format written values with default or custom separator', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Please select');

        fixture.componentInstance.writeValue(['vn', 'hcm', 'd1']);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain(
            'Vietnam / Ho Chi Minh City / District 1'
        );

        fixture.componentRef.setInput('separator', ' > ');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain(
            'Vietnam > Ho Chi Minh City > District 1'
        );

        // Falls back to raw value segment when option is unresolved
        fixture.componentInstance.writeValue(['unknown-root', 'unknown-leaf']);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('unknown-root > unknown-leaf');
    });

    it('should perform multi-level hierarchical selection via click and emit selectionChange and touch once', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        const selectionSpy = vi.fn();
        const touchSpy = vi.fn();
        fixture.componentInstance.selectionChange.subscribe(selectionSpy);
        fixture.componentInstance.touch.subscribe(touchSpy);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        // Column 0 renders root options
        let cols = fixture.nativeElement.querySelectorAll('.pi-cascader-column');
        expect(cols.length).toBe(1);

        // Click Vietnam -> opens column 1 without committing
        const vnBtn = cols[0].querySelectorAll('button')[0] as HTMLButtonElement;
        vnBtn.click();
        fixture.detectChanges();

        cols = fixture.nativeElement.querySelectorAll('.pi-cascader-column');
        expect(cols.length).toBe(2);
        expect(fixture.componentInstance.value()).toBeNull();
        expect(selectionSpy).not.toHaveBeenCalled();

        // Click Ho Chi Minh City -> opens column 2
        const hcmBtn = cols[1].querySelectorAll('button')[0] as HTMLButtonElement;
        hcmBtn.click();
        fixture.detectChanges();

        cols = fixture.nativeElement.querySelectorAll('.pi-cascader-column');
        expect(cols.length).toBe(3);

        // Click District 1 (leaf) -> commits, emits selectionChange + single touch, closes panel
        const d1Btn = cols[2].querySelectorAll('button')[0] as HTMLButtonElement;
        d1Btn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['vn', 'hcm', 'd1']);
        expect(selectionSpy).toHaveBeenCalledTimes(1);
        expect(selectionSpy.mock.calls[0][0].map((o: IPiCascaderOption) => o.value)).toEqual([
            'vn',
            'hcm',
            'd1',
        ]);
        expect(touchSpy).toHaveBeenCalledTimes(1);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
    });

    it('should commit intermediate selections when changeOnSelect is enabled', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.componentRef.setInput('changeOnSelect', true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        const rootBtn = fixture.nativeElement.querySelector(
            '.pi-cascader-column button'
        ) as HTMLButtonElement;
        rootBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['vn']);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeTruthy();
    });

    it('should respect expandTrigger click vs hover', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        // Default click trigger: mouseenter does NOT expand column 1
        const rootBtn = fixture.nativeElement.querySelector(
            '.pi-cascader-column button'
        ) as HTMLButtonElement;
        rootBtn.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.pi-cascader-column').length).toBe(1);

        // Hover trigger: mouseenter expands child column without committing
        fixture.componentRef.setInput('expandTrigger', 'hover');
        fixture.detectChanges();
        rootBtn.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();

        const cols = fixture.nativeElement.querySelectorAll('.pi-cascader-column');
        expect(cols.length).toBe(2);
        expect(fixture.componentInstance.value()).toBeNull();

        // Hover second column then click leaf commits and closes
        const hnBtn = cols[1].querySelectorAll('button')[1] as HTMLButtonElement;
        hnBtn.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();

        const leafCol = fixture.nativeElement.querySelectorAll('.pi-cascader-column')[2];
        const hkBtn = leafCol.querySelector('button') as HTMLButtonElement;
        hkBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['vn', 'hn', 'hk']);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
    });

    it('should filter flattened paths when searchable, select filtered result, and show empty state', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.componentRef.setInput('searchable', true);
        fixture.componentRef.setInput('emptyText', 'Nothing found');
        const touchSpy = vi.fn();
        fixture.componentInstance.touch.subscribe(touchSpy);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        const searchInput = fixture.nativeElement.querySelector(
            '.pi-cascader-search-input'
        ) as HTMLInputElement;
        expect(searchInput).toBeTruthy();

        // Non-matching query displays empty state
        searchInput.value = 'atlantis';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.pi-cascader-search-item').length).toBe(0);
        expect(fixture.nativeElement.textContent).toContain('Nothing found');

        // Disabled branch appears disabled in search results and cannot be selected
        searchInput.value = 'france';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        const disabledResult = fixture.nativeElement.querySelector(
            '.pi-cascader-search-item'
        ) as HTMLButtonElement;
        expect(disabledResult.disabled).toBe(true);
        disabledResult.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBeNull();

        // Matching enabled path selects and closes panel
        searchInput.value = 'shibuya';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();

        const items = fixture.nativeElement.querySelectorAll('.pi-cascader-search-item');
        expect(items.length).toBe(1);
        expect(items[0].textContent).toContain('Japan / Tokyo / Shibuya');

        (items[0] as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['jp', 'tokyo', 'shibuya']);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
        expect(touchSpy).toHaveBeenCalledTimes(1);
    });

    it('should reset selection when clearable button is clicked without opening panel', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.componentInstance.writeValue(['vn', 'hcm', 'd1']);
        const selectionSpy = vi.fn();
        const onChangeSpy = vi.fn();
        fixture.componentInstance.selectionChange.subscribe(selectionSpy);
        fixture.componentInstance.registerOnChange(onChangeSpy);
        fixture.detectChanges();

        const clearBtn = fixture.nativeElement.querySelector(
            '.pi-cascader-clear'
        ) as HTMLButtonElement;
        expect(clearBtn).toBeTruthy();

        clearBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBeNull();
        expect(onChangeSpy).toHaveBeenCalledWith(null);
        expect(selectionSpy).toHaveBeenCalledWith([]);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();

        // Clear button is hidden when clearable=false
        fixture.componentInstance.writeValue(['vn', 'hcm', 'd1']);
        fixture.componentRef.setInput('clearable', false);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-cascader-clear')).toBeNull();
    });

    it('should ignore disabled options, block opening when disabled, and auto-close if disabled while open', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        // Disabled root option Europe cannot be clicked to expand
        const euBtn = fixture.nativeElement.querySelectorAll(
            '.pi-cascader-column button'
        )[2] as HTMLButtonElement;
        expect(euBtn.disabled).toBe(true);
        euBtn.click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.pi-cascader-column').length).toBe(1);

        // Disabling control while open closes panel and updates tabindex/aria-disabled
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
        expect(trigger.getAttribute('aria-disabled')).toBe('true');
        expect(trigger.getAttribute('tabindex')).toBe('-1');

        trigger.click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
    });

    it('should support keyboard navigation across columns skipping disabled options', async () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        // Open with Enter
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeTruthy();

        // ArrowDown from Vietnam (0) -> Japan (1) -> wraps past disabled Europe (2) to Vietnam (0)
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        fixture.detectChanges();
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        fixture.detectChanges();

        // ArrowRight expands Vietnam -> moves focus to column 1
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        await Promise.resolve();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.pi-cascader-column').length).toBe(2);

        // ArrowRight expands Ho Chi Minh City -> moves focus to column 2 (District 1)
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        await Promise.resolve();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.pi-cascader-column').length).toBe(3);

        // Enter selects District 1 and closes
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await Promise.resolve();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual(['vn', 'hcm', 'd1']);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
    });

    it('should register overlay once across column expansions and dismiss LIFO on Escape and outside click', () => {
        const overlay = TestBed.inject(PiOverlayService);
        const bindSpy = vi.spyOn(overlay, 'bindDismiss');

        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', SAMPLE_OPTIONS);
        fixture.detectChanges();

        // Register a lower overlay (e.g. a modal) beneath the cascader
        const modalEl = document.createElement('div');
        document.body.appendChild(modalEl);
        const modalDismissSpy = vi.fn();
        const modalRef = overlay.registerOverlay({
            panelEl: modalEl,
            closeOnEscape: true,
            closeOnOutsideClick: false,
            onDismiss: modalDismissSpy,
        });

        try {
            const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
            trigger.click();
            fixture.detectChanges();

            expect(overlay.stackDepth).toBe(2);
            expect(bindSpy).toHaveBeenCalledTimes(1);

            // Expanding columns must NOT re-register the overlay
            const vnBtn = fixture.nativeElement.querySelector(
                '.pi-cascader-column button'
            ) as HTMLButtonElement;
            vnBtn.click();
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelectorAll('.pi-cascader-column').length).toBe(2);
            expect(bindSpy).toHaveBeenCalledTimes(1);
            expect(overlay.stackDepth).toBe(2);

            // Escape closes ONLY the top-most cascader (LIFO), not the modal underneath
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
            expect(modalDismissSpy).not.toHaveBeenCalled();
            expect(overlay.stackDepth).toBe(1);

            // Re-open and dismiss via outside pointerdown
            trigger.click();
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeTruthy();

            dispatchPointerDown(document.body);
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();
        } finally {
            modalRef.dispose();
            modalEl.remove();
        }
    });

    it('should support lazy loading via loadData including empty and rejected results', async () => {
        let resolveLoad!: (children: readonly IPiCascaderOption[]) => void;
        const loader = vi.fn(
            (opt: IPiCascaderOption) =>
                new Promise<readonly IPiCascaderOption[]>((resolve, reject) => {
                    if (opt.value === 'fail') {
                        reject(new Error('network error'));
                        return;
                    }
                    if (opt.value === 'empty') {
                        resolve([]);
                        return;
                    }
                    resolveLoad = resolve;
                })
        );

        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', [
            { value: 'cloud', label: 'Cloud', isLeaf: false },
            { value: 'empty', label: 'Empty Branch', isLeaf: false },
            { value: 'fail', label: 'Failing Branch', isLeaf: false },
        ]);
        fixture.componentRef.setInput('loadData', loader);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        // Click Cloud -> starts lazy load
        const buttons = fixture.nativeElement.querySelectorAll(
            '.pi-cascader-column button'
        ) as NodeListOf<HTMLButtonElement>;
        buttons[0].click();
        fixture.detectChanges();
        expect(loader).toHaveBeenCalledTimes(1);

        resolveLoad([{ value: 'us-east', label: 'US East', isLeaf: true }]);
        await Promise.resolve();
        await Promise.resolve();
        fixture.detectChanges();

        const cols = fixture.nativeElement.querySelectorAll('.pi-cascader-column');
        expect(cols.length).toBe(2);
        (cols[1].querySelector('button') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual(['cloud', 'us-east']);

        // Re-open and test empty lazy response -> commits as leaf and closes
        trigger.click();
        fixture.detectChanges();
        const emptyBtn = fixture.nativeElement.querySelectorAll(
            '.pi-cascader-column button'
        )[1] as HTMLButtonElement;
        emptyBtn.click();
        await Promise.resolve();
        await Promise.resolve();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual(['empty']);
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeNull();

        // Re-open and test rejected loadData -> handles cleanly without throwing
        trigger.click();
        fixture.detectChanges();
        const failBtn = fixture.nativeElement.querySelectorAll(
            '.pi-cascader-column button'
        )[2] as HTMLButtonElement;
        failBtn.click();
        await Promise.resolve();
        await Promise.resolve();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-cascader-panel')).toBeTruthy();
    });

    it('should implement ControlValueAccessor and sync with Reactive Forms', () => {
        const fixture = TestBed.createComponent(CascaderReactiveFormHost);
        fixture.detectChanges();

        fixture.componentInstance.ctrl.setValue(['jp', 'tokyo', 'shibuya']);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Japan / Tokyo / Shibuya');

        // Clear via UI updates FormControl to null and marks touched
        const clearBtn = fixture.nativeElement.querySelector(
            '.pi-cascader-clear'
        ) as HTMLButtonElement;
        clearBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.ctrl.value).toBeNull();
        expect(fixture.componentInstance.ctrl.touched).toBe(true);

        // Disabled state propagates via CVA setDisabledState
        fixture.componentInstance.ctrl.disable();
        fixture.detectChanges();
        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        expect(trigger.getAttribute('aria-disabled')).toBe('true');
    });

    it('should synchronize value, validation, and touched state with Angular Signal Forms', async () => {
        const fixture = TestBed.createComponent(CascaderSignalFormHost);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        expect(fixture.componentInstance.cascaderForm.path().invalid()).toBe(true);
        expect(trigger.getAttribute('aria-invalid')).toBe('true');

        // Select Japan -> Tokyo -> Shibuya via UI
        trigger.click();
        fixture.detectChanges();
        const jpBtn = fixture.nativeElement.querySelectorAll(
            '.pi-cascader-column button'
        )[1] as HTMLButtonElement;
        jpBtn.click();
        fixture.detectChanges();

        const tokyoBtn = fixture.nativeElement
            .querySelectorAll('.pi-cascader-column')[1]
            .querySelector('button') as HTMLButtonElement;
        tokyoBtn.click();
        fixture.detectChanges();

        const shibuyaBtn = fixture.nativeElement
            .querySelectorAll('.pi-cascader-column')[2]
            .querySelector('button') as HTMLButtonElement;
        shibuyaBtn.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance.model().path).toEqual(['jp', 'tokyo', 'shibuya']);
        expect(fixture.componentInstance.cascaderForm.path().valid()).toBe(true);
        expect(fixture.componentInstance.cascaderForm.path().touched()).toBe(true);
        expect(trigger.getAttribute('aria-invalid')).toBeNull();

        // Programmatic model update reflects in trigger display text
        fixture.componentInstance.model.set({ path: ['vn', 'hn', 'hk'] });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Vietnam / Hanoi / Hoan Kiem');
    });
});
