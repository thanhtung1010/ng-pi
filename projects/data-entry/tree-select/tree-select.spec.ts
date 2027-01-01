import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { PiTreeSelect } from './tree-select';
import { IPiTreeSelectNode } from './tree-select.types';

const SAMPLE_NODES: readonly IPiTreeSelectNode[] = [
    {
        key: 'eng',
        title: 'Engineering',
        children: [
            {
                key: 'fe',
                title: 'Frontend',
                children: [
                    { key: 'fe-ang', title: 'Angular Core' },
                    { key: 'fe-css', title: 'Design Tokens' },
                ],
            },
            { key: 'be', title: 'Backend' },
        ],
    },
    { key: 'design', title: 'Design' },
];

describe('PiTreeSelect', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should display selected node title via writeValue', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentInstance.writeValue('fe');
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Frontend');
    });

    it('should open panel, select single node, emit openChange, and close', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('defaultExpandAll', true);
        const openEvents: boolean[] = [];
        fixture.componentInstance.openChange.subscribe((v) => openEvents.push(v));
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();
        expect(openEvents).toEqual([true]);

        const rows = Array.from(
            fixture.nativeElement.querySelectorAll('[role="treeitem"]')
        ) as HTMLElement[];
        const designRow = rows.find((el) => el.textContent?.trim() === 'Design');
        designRow?.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('design');
        expect(openEvents).toEqual([true, false]);
    });

    it('should support multiple selection with maxTagCount overflow and clear', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('multiple', true);
        fixture.componentRef.setInput('maxTagCount', 1);
        fixture.componentInstance.writeValue(['fe-ang', 'fe-css', 'design']);
        let clearedCount = 0;
        fixture.componentInstance.cleared.subscribe(() => clearedCount++);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Angular Core');
        expect(fixture.nativeElement.textContent).toContain('+2');

        const clearBtn = fixture.nativeElement.querySelector(
            '.pi-tree-select-clear'
        ) as HTMLButtonElement;
        clearBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual([]);
        expect(clearedCount).toBe(1);
    });

    it('should support checkable tri-state cascade and checkStrictly', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('checkable', true);
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.componentInstance.writeValue(['fe-ang']);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        const getRow = (label: string) =>
            (
                Array.from(
                    fixture.nativeElement.querySelectorAll('[role="treeitem"]')
                ) as HTMLElement[]
            ).find((el) => el.textContent?.includes(label));

        expect(getRow('Frontend')?.getAttribute('aria-checked')).toBe('mixed');

        fixture.componentRef.setInput('checkStrictly', true);
        fixture.detectChanges();
        expect(getRow('Frontend')?.getAttribute('aria-checked')).toBe('false');
    });

    it('should filter rows when searchable is true', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('searchable', true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        const searchInput = fixture.nativeElement.querySelector(
            '.pi-tree-select-search-input'
        ) as HTMLInputElement;
        searchInput.value = 'Tokens';
        searchInput.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        const text = fixture.nativeElement.querySelector('.pi-tree-select-list')?.textContent ?? '';
        expect(text).toContain('Design Tokens');
        expect(text).not.toContain('Backend');
    });

    it('should wire ControlValueAccessor callbacks and disabled state', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('defaultExpandAll', true);

        let changedValue: string | readonly string[] | null = null;
        let touched = false;
        fixture.componentInstance.registerOnChange((v) => (changedValue = v));
        fixture.componentInstance.registerOnTouched(() => (touched = true));
        fixture.componentInstance.setDisabledState(true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        expect(trigger.getAttribute('aria-disabled')).toBe('true');

        fixture.componentInstance.setDisabledState(false);
        fixture.detectChanges();
        trigger.click();
        fixture.detectChanges();

        const rows = Array.from(
            fixture.nativeElement.querySelectorAll('[role="treeitem"]')
        ) as HTMLElement[];
        rows.find((el) => el.textContent?.trim() === 'Design')?.click();
        fixture.detectChanges();

        expect(changedValue).toBe('design');
        expect(touched).toBe(true);
    });

    it('should work with Angular 21 Signal Forms [formField]', () => {
        @Component({
            imports: [PiTreeSelect, FormField],
            template: `
                <pi-tree-select
                    [nodes]="nodes"
                    defaultExpandAll
                    [formField]="deptForm.dept"
                />
            `,
        })
        class SignalFormHostComponent {
            readonly nodes = SAMPLE_NODES;
            readonly model = signal<{ dept: string | readonly string[] | null }>({
                dept: 'fe-ang',
            });
            readonly deptForm = form(this.model);
        }

        const fixture = TestBed.createComponent(SignalFormHostComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Angular Core');
    });

    it('should collapse expanded parent nodes cleanly even with defaultExpandAll enabled', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Angular Core');

        const engExpander = fixture.nativeElement.querySelector(
            '.pi-tree-select-expander'
        ) as HTMLButtonElement;
        engExpander.click();
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).not.toContain('Angular Core');
        expect(fixture.componentInstance.expandedKeys()).not.toContain('eng');
    });

    it('should toggle expand/collapse on parent click by default and select parent only when allowSelectParent is true', () => {
        const fixture = TestBed.createComponent(PiTreeSelect);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        const getRow = (label: string) =>
            (
                Array.from(
                    fixture.nativeElement.querySelectorAll('[role="treeitem"]')
                ) as HTMLElement[]
            ).find((el) => el.textContent?.includes(label));

        // Default allowSelectParent=false: clicking parent expands instead of selecting
        getRow('Engineering')?.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBeNull();
        expect(fixture.componentInstance.expandedKeys()).toContain('eng');
        expect(getRow('Frontend')).toBeTruthy();

        // Clicking expanded parent again collapses it
        getRow('Engineering')?.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.expandedKeys()).not.toContain('eng');
        expect(getRow('Frontend')).toBeUndefined();

        // Opt-in allowSelectParent=true selects parent node and closes
        fixture.componentRef.setInput('allowSelectParent', true);
        fixture.detectChanges();
        getRow('Engineering')?.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('eng');
    });
});
