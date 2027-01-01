import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTree, PiTreeNodeDirective } from './tree';
import { IPiTreeNode } from './tree.types';

const SAMPLE_NODES: readonly IPiTreeNode[] = [
    {
        key: 'root',
        title: 'Projects',
        children: [
            {
                key: 'ui',
                title: 'UI Kit',
                children: [
                    { key: 'btn', title: 'Button' },
                    { key: 'inp', title: 'Input' },
                ],
            },
            { key: 'docs', title: 'Docs' },
        ],
    },
    { key: 'design', title: 'Design' },
];

describe('PiTree', () => {
    let fixture: ComponentFixture<PiTree>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTree],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTree);
        fixture.componentRef.setInput('nodes', SAMPLE_NODES);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Projects');
    });

    it('should expand and collapse nodes and emit expandChange', () => {
        const events: unknown[] = [];
        fixture.componentInstance.expandChange.subscribe((e) => events.push(e));

        const expander = fixture.nativeElement.querySelector('.pi-tree-expander') as HTMLButtonElement;
        expander.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.expandedKeys()).toEqual(['root']);
        expect(events.length).toBe(1);

        expander.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.expandedKeys()).toEqual([]);
        expect(events.length).toBe(2);
    });

    it('should expand all non-leaf nodes when defaultExpandAll is true', () => {
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.detectChanges();

        const rootItem = fixture.nativeElement.querySelector('[role="treeitem"]');
        expect(rootItem.getAttribute('aria-expanded')).toBe('true');
    });

    it('should compute tri-state checked and indeterminate states when checkStrictly is false', () => {
        fixture.componentRef.setInput('checkable', true);
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.componentInstance.checkedKeys.set(['btn']);
        fixture.detectChanges();

        const treeItems = Array.from(
            fixture.nativeElement.querySelectorAll('[role="treeitem"]')
        ) as HTMLElement[];
        const uiItem = treeItems.find((el) => el.textContent?.includes('UI Kit'));
        const rootItem = treeItems.find((el) => el.textContent?.includes('Projects'));
        expect(uiItem?.getAttribute('aria-checked')).toBe('mixed');
        expect(rootItem?.getAttribute('aria-checked')).toBe('mixed');

        fixture.componentInstance.checkedKeys.set(['btn', 'inp']);
        fixture.detectChanges();
        expect(uiItem?.getAttribute('aria-checked')).toBe('true');
        expect(rootItem?.getAttribute('aria-checked')).toBe('mixed');
    });

    it('should keep parent and child check states independent when checkStrictly is true', () => {
        fixture.componentRef.setInput('checkable', true);
        fixture.componentRef.setInput('checkStrictly', true);
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.componentInstance.checkedKeys.set(['btn']);
        fixture.detectChanges();

        const treeItems = Array.from(
            fixture.nativeElement.querySelectorAll('[role="treeitem"]')
        ) as HTMLElement[];
        const uiItem = treeItems.find((el) => el.textContent?.includes('UI Kit'));
        expect(uiItem?.getAttribute('aria-checked')).toBe('false');
    });

    it('should filter matching branches, auto-expand ancestors, and highlight matched text', () => {
        fixture.componentRef.setInput('searchValue', 'but');
        fixture.detectChanges();

        const highlight = fixture.nativeElement.querySelector('mark.pi-tree-highlight');
        expect(highlight).toBeTruthy();
        expect(highlight.textContent).toBe('But');
        expect(fixture.nativeElement.textContent).toContain('Projects');
        expect(fixture.nativeElement.textContent).toContain('UI Kit');
        expect(fixture.nativeElement.textContent).not.toContain('Design');
    });

    it('should support multiple selection and emit selectChange and nodeClick', () => {
        const clicks: string[] = [];
        const selects: (readonly string[])[] = [];
        fixture.componentInstance.nodeClick.subscribe((e) => clicks.push(e.node.key));
        fixture.componentInstance.selectChange.subscribe((e) => selects.push(e.selectedKeys));

        fixture.componentRef.setInput('multiple', true);
        fixture.detectChanges();

        const buttons = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-tree-node-btn')
        ) as HTMLButtonElement[];
        const rootBtn = buttons.find((b) => b.textContent?.includes('Projects'));
        const designBtn = buttons.find((b) => b.textContent?.includes('Design'));
        rootBtn?.click();
        designBtn?.click();
        fixture.detectChanges();

        expect(clicks).toEqual(['root', 'design']);
        expect(fixture.componentInstance.selectedKeys()).toEqual(['root', 'design']);
        expect(selects.length).toBe(2);
    });

    it('should support keyboard navigation with ArrowDown, ArrowRight, ArrowLeft, and Enter', () => {
        fixture.componentRef.setInput('defaultExpandAll', false);
        fixture.detectChanges();

        const tree = fixture.nativeElement.querySelector('[role="tree"]') as HTMLElement;
        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
        fixture.detectChanges();

        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.expandedKeys()).toContain('root');

        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        fixture.detectChanges();
        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.selectedKeys()).toEqual(['ui']);

        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
        fixture.detectChanges();
        tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.selectedKeys()).toEqual(['root']);
    });

    it('should lazy-load async children via loadData', async () => {
        const asyncNodes: readonly IPiTreeNode[] = [{ key: 'async-root', title: 'Async Root' }];
        fixture.componentRef.setInput('nodes', asyncNodes);
        fixture.componentRef.setInput('loadData', async () => [
            { key: 'async-child', title: 'Loaded Child', isLeaf: true },
        ]);
        fixture.detectChanges();

        const expander = fixture.nativeElement.querySelector('.pi-tree-expander') as HTMLButtonElement;
        expander.click();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Loaded Child');
    });

    it('should render custom node template when ng-template[piTreeNode] is provided', async () => {
        @Component({
            imports: [PiTree, PiTreeNodeDirective],
            template: `
                <pi-tree [nodes]="nodes()">
                    <ng-template piTreeNode let-node>
                        <span class="custom-node-tpl">Custom: {{ node.title }}</span>
                    </ng-template>
                </pi-tree>
            `,
        })
        class HostComponent {
            readonly nodes = signal<readonly IPiTreeNode[]>([{ key: 'k1', title: 'Alpha' }]);
        }

        const hostFixture = TestBed.createComponent(HostComponent);
        hostFixture.detectChanges();
        const custom = hostFixture.nativeElement.querySelector('.custom-node-tpl');
        expect(custom).toBeTruthy();
        expect(custom.textContent).toContain('Custom: Alpha');
    });

    it('should render via virtual scroll when virtualHeight is set', () => {
        fixture.componentRef.setInput('virtualHeight', 200);
        fixture.detectChanges();

        const virtualEl = fixture.nativeElement.querySelector('pi-virtual-scroll');
        expect(virtualEl).toBeTruthy();
    });

    it('should disable single-node selected highlight on row click when checkable is enabled', () => {
        fixture.componentRef.setInput('checkable', true);
        fixture.componentRef.setInput('defaultExpandAll', true);
        fixture.detectChanges();

        const nodeBtn = fixture.nativeElement.querySelector('.pi-tree-node-btn') as HTMLButtonElement;
        nodeBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.selectedKeys()).toEqual([]);
        expect(fixture.nativeElement.querySelector('.pi-tree-item--selected')).toBeNull();
        const firstItem = fixture.nativeElement.querySelector('[role="treeitem"]') as HTMLElement;
        expect(firstItem.getAttribute('aria-selected')).toBeNull();
    });
});
