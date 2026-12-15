import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { IPiTreeNode, PiTree } from '@ng-pi/data-display/tree';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tree-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTree, PiSwitch, TranslatePipe],
    templateUrl: './tree-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDemoPageComponent {
    protected readonly expandedKeys = signal<readonly string[]>(['projects', 'ui']);
    protected readonly checkedKeys = signal<readonly string[]>(['button']);
    protected readonly selectedKey = signal('button');
    protected readonly animated = signal(true);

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

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiTreeNode, PiTree } from '@ng-pi/data-display/tree';

@Component({
    selector: 'app-tree-example',
    standalone: true,
    imports: [PiTree],
    template: \`
        <pi-tree
            [nodes]="nodes"
            checkable
            [animated]="animated()"
            [(expandedKeys)]="expandedKeys"
            [(checkedKeys)]="checkedKeys"
            [(selectedKey)]="selectedKey"
        />
    \`,
})
export class TreeExampleComponent {
    protected readonly expandedKeys = signal<readonly string[]>(['projects', 'ui']);
    protected readonly checkedKeys = signal<readonly string[]>(['button']);
    protected readonly selectedKey = signal('button');
    protected readonly animated = signal(true);
    protected readonly nodes: readonly IPiTreeNode[] = [
        {
            key: 'projects',
            title: 'projects',
            children: [
                { key: 'button', title: 'button.ts' },
                { key: 'tabs', title: 'tabs.ts' },
            ],
        },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeNode[]', defaultValue: '[]', description: 'DATA_DISPLAY.TREE.API_NODES' },
        { name: 'checkable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.TREE.API_CHECKABLE' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.TREE.API_ANIMATED' },
        { name: 'expandedKeys / checkedKeys / selectedKey', kind: 'model', type: 'Signal models', defaultValue: '[]', description: 'DATA_DISPLAY.TREE.API_CONTROLLED' },
    ];
}
