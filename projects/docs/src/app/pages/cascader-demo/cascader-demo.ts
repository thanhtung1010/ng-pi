import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IPiCascaderOption, PiCascader } from '@ng-pi/data-entry/cascader';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-cascader-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCascader],
    templateUrl: './cascader-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class CascaderDemoPageComponent {
    protected readonly location = signal<readonly string[] | null>(['vn', 'hcm', 'd1']);
    protected readonly hoverPath = signal<readonly string[] | null>(null);
    protected readonly lazyPath = signal<readonly string[] | null>(null);

    protected readonly locationLabel = computed(() => (this.location() ?? []).join(' / ') || '—');

    protected readonly options: readonly IPiCascaderOption[] = [
        {
            value: 'vn',
            label: 'Vietnam',
            children: [
                {
                    value: 'hcm',
                    label: 'Ho Chi Minh City',
                    children: [
                        { value: 'd1', label: 'District 1' },
                        { value: 'td', label: 'Thu Duc City' },
                    ],
                },
                {
                    value: 'hn',
                    label: 'Hanoi',
                    children: [
                        { value: 'hk', label: 'Hoan Kiem' },
                        { value: 'cg', label: 'Cau Giay' },
                    ],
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
                    children: [
                        { value: 'shibuya', label: 'Shibuya' },
                        { value: 'shinjuku', label: 'Shinjuku' },
                    ],
                },
            ],
        },
    ];

    protected readonly lazyOptions: readonly IPiCascaderOption[] = [
        { value: 'cloud', label: 'Cloud Infrastructure', isLeaf: false },
        { value: 'data', label: 'Data & Analytics', isLeaf: false },
    ];

    protected readonly loadChildren = async (
        opt: IPiCascaderOption
    ): Promise<readonly IPiCascaderOption[]> => {
        await new Promise((resolve) => setTimeout(resolve, 350));
        return [
            { value: `${opt.value}-us`, label: `${opt.label} — US East`, isLeaf: true },
            { value: `${opt.value}-ap`, label: `${opt.label} — Asia Pacific`, isLeaf: true },
        ];
    };

    protected readonly basicCode = `<pi-cascader
    [(value)]="location"
    [options]="options"
    searchable
    clearable
    placeholder="Select location"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiCascaderOption[]', defaultValue: '[]', description: 'Hierarchical option tree.' },
        { name: 'value', kind: 'model', type: 'readonly string[] | null', defaultValue: 'null', description: 'Selected value path (FormValueControl + CVA).' },
        { name: 'expandTrigger', kind: 'input', type: "'click' | 'hover'", defaultValue: "'click'", description: 'Interaction that opens child columns.' },
        { name: 'searchable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables flattened path search.' },
        { name: 'loadData', kind: 'input', type: '(opt: IPiCascaderOption) => Promise<readonly IPiCascaderOption[]>', defaultValue: 'null', description: 'Async loader for lazy children when isLeaf is false.' },
        { name: 'changeOnSelect', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Commit intermediate parent selections.' },
        { name: 'selectionChange', kind: 'output', type: 'readonly IPiCascaderOption[]', defaultValue: '—', description: 'Emits full option objects for the selected path.' },
    ];
}
