import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IPiTreeSelectNode, PiTreeSelect } from '@ng-pi/data-entry/tree-select';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tree-select-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTreeSelect],
    templateUrl: './tree-select-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class TreeSelectDemoPageComponent {
    protected readonly singleNode = signal<string | readonly string[] | null>('fe-angular');
    protected readonly checkedNodes = signal<string | readonly string[] | null>(['fe-angular', 'fe-css']);
    protected readonly limitedNodes = signal<string | readonly string[] | null>([
        'fe-angular',
        'fe-css',
        'be-api',
    ]);

    protected readonly checkedSummary = computed(() => {
        const val = this.checkedNodes();
        return Array.isArray(val) && val.length > 0 ? val.join(', ') : '—';
    });

    protected readonly treeNodes: readonly IPiTreeSelectNode[] = [
        {
            key: 'eng',
            title: 'Engineering',
            children: [
                {
                    key: 'fe',
                    title: 'Frontend',
                    children: [
                        { key: 'fe-angular', title: 'Angular Core' },
                        { key: 'fe-css', title: 'Design Tokens' },
                    ],
                },
                {
                    key: 'be',
                    title: 'Backend',
                    children: [
                        { key: 'be-api', title: 'API Gateway' },
                        { key: 'be-db', title: 'Database', disabled: true },
                    ],
                },
            ],
        },
        {
            key: 'design',
            title: 'Design Systems',
            children: [
                { key: 'ds-figma', title: 'Component Specs' },
                { key: 'ds-a11y', title: 'Accessibility' },
            ],
        },
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiTreeSelectNode, PiTreeSelect } from '@ng-pi/data-entry/tree-select';

@Component({
    selector: 'app-tree-select-basic',
    imports: [PiTreeSelect],
    template: \`
        <pi-tree-select
            [(value)]="checkedNodes"
            [nodes]="treeNodes"
            checkable
            searchable
            defaultExpandAll
            placeholder="Select teams..."
        />
    \`,
})
export class TreeSelectBasicComponent {
    readonly checkedNodes = signal<string | readonly string[] | null>(['fe-angular', 'fe-css']);
    readonly treeNodes: readonly IPiTreeSelectNode[] = [
        {
            key: 'eng',
            title: 'Engineering',
            children: [
                {
                    key: 'fe',
                    title: 'Frontend',
                    children: [
                        { key: 'fe-angular', title: 'Angular Core' },
                        { key: 'fe-css', title: 'Design Tokens' },
                    ],
                },
            ],
        },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeSelectNode[]', defaultValue: '[]', description: 'Hierarchical tree data.' },
        { name: 'value', kind: 'model', type: 'string | readonly string[] | null', defaultValue: 'null', description: 'Selected key or array of keys (FormValueControl + CVA).' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allow selecting multiple nodes.' },
        { name: 'checkable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Show cascading checkboxes with indeterminate states.' },
        { name: 'checkStrictly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Keep parent and child check states independent.' },
        { name: 'searchable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Filter tree nodes while preserving matching ancestors.' },
        { name: 'maxTagCount', kind: 'input', type: 'number | undefined', defaultValue: 'undefined', description: 'Collapse extra selected tags into a +N overflow indicator.' },
        { name: 'virtualHeight', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Enable @ng-pi/base/virtual-scroll inside dropdown panel.' },
        { name: 'defaultExpandAll', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Expand all branches by default.' },
        { name: 'openChange / cleared', kind: 'output', type: 'boolean / void', defaultValue: '—', description: 'Emitted when dropdown toggles or selection is cleared.' },
    ];
}
