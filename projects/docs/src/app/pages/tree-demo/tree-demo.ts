import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { IPiTreeNode, PiTree, PiTreeNodeDirective } from '@ng-pi/data-display/tree';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tree-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        PiTree,
        PiTreeNodeDirective,
        PiSwitch,
        TranslatePipe,
    ],
    templateUrl: './tree-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDemoPageComponent {
    protected readonly expandedKeys = signal<readonly string[]>(['projects', 'ui']);
    protected readonly checkedKeys = signal<readonly string[]>(['button']);
    protected readonly selectedKeys = signal<readonly string[]>(['button']);
    protected readonly animated = signal(true);
    protected readonly showLine = signal(true);
    protected readonly showIcon = signal(true);
    protected readonly checkStrictly = signal(false);
    protected readonly searchValue = signal('');

    protected readonly nodes: readonly IPiTreeNode[] = [
        {
            key: 'projects',
            title: 'projects',
            children: [
                {
                    key: 'ui',
                    title: 'ui',
                    children: [
                        { key: 'button', title: 'button.ts' },
                        { key: 'tabs', title: 'tabs.ts' },
                    ],
                },
                {
                    key: 'docs',
                    title: 'docs',
                    children: [{ key: 'app', title: 'app.routes.ts' }],
                },
            ],
        },
        { key: 'design', title: 'design' },
    ];

    protected readonly asyncNodes: readonly IPiTreeNode[] = [
        { key: 'lazy-root', title: 'Lazy Root (click expand)' },
    ];

    private readonly _destroyRef = inject(DestroyRef);
    private readonly _pendingTimers = new Set<ReturnType<typeof setTimeout>>();

    constructor() {
        this._destroyRef.onDestroy(() => {
            for (const timer of this._pendingTimers) {
                clearTimeout(timer);
            }
            this._pendingTimers.clear();
        });
    }

    protected readonly loadChildren = async (node: IPiTreeNode): Promise<readonly IPiTreeNode[]> =>
        new Promise((resolve) => {
            const timer = setTimeout(() => {
                this._pendingTimers.delete(timer);
                resolve([
                    { key: `${node.key}-1`, title: `${node.title} / Child A`, isLeaf: true },
                    { key: `${node.key}-2`, title: `${node.title} / Child B`, isLeaf: true },
                ]);
            }, 300);
            this._pendingTimers.add(timer);
        });

    protected readonly virtualNodes: readonly IPiTreeNode[] = Array.from({ length: 200 }, (_, i) => ({
        key: `v-${i}`,
        title: `Virtual Node #${i + 1}`,
        isLeaf: true,
    }));

    protected onSearchInput(event: Event): void {
        this.searchValue.set((event.target as HTMLInputElement).value);
    }

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiTreeNode, PiTree } from '@ng-pi/data-display/tree';

@Component({
    selector: 'app-tree-basic',
    imports: [PiTree],
    template: \`
        <pi-tree
            [nodes]="nodes"
            checkable
            [checkStrictly]="checkStrictly()"
            [showLine]="showLine()"
            [showIcon]="showIcon()"
            [animated]="animated()"
            [searchValue]="searchValue()"
            [(expandedKeys)]="expandedKeys"
            [(checkedKeys)]="checkedKeys"
            [(selectedKeys)]="selectedKeys"
        />
    \`,
})
export class TreeBasicComponent {
    readonly expandedKeys = signal<readonly string[]>(['projects', 'ui']);
    readonly checkedKeys = signal<readonly string[]>(['button']);
    readonly selectedKeys = signal<readonly string[]>(['button']);
    readonly checkStrictly = signal(false);
    readonly showLine = signal(true);
    readonly showIcon = signal(true);
    readonly animated = signal(true);
    readonly searchValue = signal('');

    readonly nodes: readonly IPiTreeNode[] = [
        {
            key: 'projects',
            title: 'projects',
            children: [
                {
                    key: 'ui',
                    title: 'ui',
                    children: [
                        { key: 'button', title: 'button.ts' },
                        { key: 'tabs', title: 'tabs.ts' },
                    ],
                },
            ],
        },
        { key: 'design', title: 'design' },
    ];
}`;

    protected readonly lazyCode = `import { Component } from '@angular/core';
import { IPiTreeNode, PiTree, PiTreeNodeDirective } from '@ng-pi/data-display/tree';

@Component({
    selector: 'app-tree-lazy',
    imports: [PiTree, PiTreeNodeDirective],
    template: \`
        <pi-tree [nodes]="asyncNodes" [loadData]="loadChildren" showIcon>
            <ng-template piTreeNode let-node let-loading="loading">
                <span class="font-medium">{{ node.title }}</span>
                @if (loading) {
                    <span class="ml-2 text-xs">Loading...</span>
                }
            </ng-template>
        </pi-tree>
    \`,
})
export class TreeLazyComponent {
    protected readonly asyncNodes: readonly IPiTreeNode[] = [
        { key: 'lazy-root', title: 'Lazy Root (click expand)' },
    ];

    protected readonly loadChildren = async (
        node: IPiTreeNode
    ): Promise<readonly IPiTreeNode[]> =>
        new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    { key: \`\${node.key}-1\`, title: \`\${node.title} / Child A\`, isLeaf: true },
                    { key: \`\${node.key}-2\`, title: \`\${node.title} / Child B\`, isLeaf: true },
                ]);
            }, 300);
        });
}`;

    protected readonly virtualCode = `import { Component } from '@angular/core';
import { IPiTreeNode, PiTree } from '@ng-pi/data-display/tree';

@Component({
    selector: 'app-tree-virtual',
    imports: [PiTree],
    template: \`
        <pi-tree [nodes]="virtualNodes" [virtualHeight]="200" showIcon />
    \`,
})
export class TreeVirtualComponent {
    protected readonly virtualNodes: readonly IPiTreeNode[] = Array.from(
        { length: 200 },
        (_, i) => ({
            key: \`v-\${i}\`,
            title: \`Virtual Node #\${i + 1}\`,
            isLeaf: true,
        })
    );
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeNode[]', defaultValue: '[]', description: 'DATA_DISPLAY.TREE.API_NODES' },
        { name: 'checkable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TREE.API_CHECKABLE' },
        { name: 'checkStrictly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Decouple parent and child check states.' },
        { name: 'showLine / showIcon', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Toggle tree guide lines and node icons.' },
        { name: 'searchValue', kind: 'input', type: 'string', defaultValue: "''", description: 'Filter matching branches, auto-expand ancestors, and highlight matches.' },
        { name: 'virtualHeight', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Enable @ng-pi/base/virtual-scroll when set.' },
        { name: 'loadData', kind: 'input', type: '(node) => Promise<readonly IPiTreeNode[]>', defaultValue: 'undefined', description: 'Async lazy loader for child nodes.' },
        { name: 'expandedKeys / checkedKeys / selectedKeys', kind: 'model', type: 'Signal models', defaultValue: '[]', description: 'DATA_DISPLAY.TREE.API_CONTROLLED' },
    ];
}
