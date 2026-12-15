import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiSegmentedOption, PiSegmented } from '@ng-pi/data-display/segmented';
import { IPiTreeSvgNode, PI_TREE_SVG_ORIENTATION, PiTreeSvgComponent } from '@ng-pi/data-display/tree-svg';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IOrgMemberData {
    readonly code: string;
    readonly department: string;
}

@Component({
    selector: 'docs-tree-svg-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTreeSvgComponent, PiSegmented, TranslatePipe],
    templateUrl: './tree-svg-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeSvgDemoPageComponent {
    protected readonly orientation = signal<PI_TREE_SVG_ORIENTATION>('vertical');
    protected readonly selectedId = signal<string | null>('vp-eng');
    protected readonly hoveredNode = signal<IPiTreeSvgNode | null>(null);
    protected readonly lastClicked = signal<string>('Elena Vance (VP Engineering)');

    protected readonly orientationOptions: readonly IPiSegmentedOption[] = [
        { value: 'vertical', label: 'Vertical' },
        { value: 'horizontal', label: 'Horizontal' },
    ];

    protected readonly orgNodes: readonly IPiTreeSvgNode<IOrgMemberData>[] = [
        {
            id: 'ceo',
            label: 'Clara Lin',
            subtitle: 'Chief Executive Officer',
            badge: 'ORG-001',
            status: 'ACTIVE',
            data: { code: 'EXEC', department: 'Executive' },
            children: [
                {
                    id: 'vp-eng',
                    label: 'Elena Vance',
                    subtitle: 'VP Engineering',
                    badge: 'ENG-101',
                    status: 'ACTIVE',
                    data: { code: 'ENG', department: 'Engineering' },
                    children: [
                        {
                            id: 'fe-lead',
                            label: 'Lucas Weber',
                            subtitle: 'Frontend Lead',
                            badge: 'ENG-201',
                            status: 'ACTIVE',
                            data: { code: 'UI', department: 'Core UI' },
                        },
                        {
                            id: 'sec-lead',
                            label: 'Kenji Sato',
                            subtitle: 'Security Architect',
                            badge: 'SEC-204',
                            status: 'ACTIVE',
                            data: { code: 'SEC', department: 'AppSec' },
                        },
                    ],
                },
                {
                    id: 'vp-design',
                    label: 'Marcus Chen',
                    subtitle: 'Head of Design',
                    badge: 'DES-102',
                    status: 'ACTIVE',
                    data: { code: 'DES', department: 'Design Systems' },
                    children: [
                        {
                            id: 'dx-lead',
                            label: 'Priya Nair',
                            subtitle: 'Design Ops',
                            badge: 'DES-210',
                            status: 'REMOTE',
                            data: { code: 'OPS', department: 'Tooling' },
                        },
                    ],
                },
            ],
        },
    ];

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiTreeSvgNode, PI_TREE_SVG_ORIENTATION, PiTreeSvgComponent } from '@ng-pi/data-display/tree-svg';

@Component({
    selector: 'app-tree-svg-example',
    standalone: true,
    imports: [PiTreeSvgComponent],
    template: \`
        <pi-tree-svg
            [nodes]="orgNodes"
            [orientation]="orientation()"
            [(selectedId)]="selectedId"
            [nodeTemplate]="orgCardTpl"
            (nodeClick)="onNodeClick(\$event)"
            (nodeHover)="hoveredNode.set(\$event)"
        />
    \`,
})
export class TreeSvgExampleComponent {
    protected readonly orientation = signal<PI_TREE_SVG_ORIENTATION>('vertical');
    protected readonly selectedId = signal<string | null>('vp-eng');
    protected readonly hoveredNode = signal<IPiTreeSvgNode | null>(null);
    protected readonly orgNodes: readonly IPiTreeSvgNode[] = [];

    protected onNodeClick(node: IPiTreeSvgNode): void {
        console.log('Clicked:', node.label);
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeSvgNode[]', defaultValue: '[]', description: 'DATA_DISPLAY.TREE_SVG.API_NODES' },
        { name: 'nodeWidth / nodeHeight', kind: 'input', type: 'number / number', defaultValue: '180 / 96', description: 'DATA_DISPLAY.TREE_SVG.API_NODE_SIZE' },
        { name: 'horizontalGap / verticalGap', kind: 'input', type: 'number / number', defaultValue: '24 / 48', description: 'DATA_DISPLAY.TREE_SVG.API_GAP' },
        { name: 'orientation', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'DATA_DISPLAY.TREE_SVG.API_ORIENTATION' },
        { name: 'zoomable / pannable', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / true', description: 'DATA_DISPLAY.TREE_SVG.API_ZOOM_PAN' },
        { name: 'nodeTemplate', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'DATA_DISPLAY.TREE_SVG.API_NODE_TEMPLATE' },
        { name: 'selectedId', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'DATA_DISPLAY.TREE_SVG.API_SELECTED_ID' },
        { name: 'nodeClick / nodeHover', kind: 'output', type: 'IPiTreeSvgNode / IPiTreeSvgNode | null', defaultValue: '—', description: 'DATA_DISPLAY.TREE_SVG.API_EVENTS' },
    ];

    protected onOrientationChange(val: string): void {
        if (val === 'vertical' || val === 'horizontal') {
            this.orientation.set(val);
        }
    }

    protected onNodeClick(node: IPiTreeSvgNode): void {
        this.lastClicked.set(`${node.label} (${node.subtitle ?? node.id})`);
    }
}
