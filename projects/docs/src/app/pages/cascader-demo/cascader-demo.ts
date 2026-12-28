import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    computed,
    inject,
    signal,
} from '@angular/core';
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
    protected readonly partialPath = signal<readonly string[] | null>(['vn', 'hn']);

    protected readonly locationLabel = computed(() => (this.location() ?? []).join(' / ') || '—');
    protected readonly partialLabel = computed(() => (this.partialPath() ?? []).join(' > ') || '—');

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
                        { value: 'cg', label: 'Cau Giay', disabled: true },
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
        {
            value: 'eu',
            label: 'Europe (Unavailable)',
            disabled: true,
        },
    ];

    protected readonly lazyOptions: readonly IPiCascaderOption[] = [
        { value: 'cloud', label: 'Cloud Infrastructure', isLeaf: false },
        { value: 'data', label: 'Data & Analytics', isLeaf: false },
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

    protected readonly loadChildren = async (
        opt: IPiCascaderOption
    ): Promise<readonly IPiCascaderOption[]> => {
        await new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
                this._pendingTimers.delete(timer);
                resolve();
            }, 350);
            this._pendingTimers.add(timer);
        });
        return [
            { value: `${opt.value}-us`, label: `${opt.label} — US East`, isLeaf: true },
            { value: `${opt.value}-ap`, label: `${opt.label} — Asia Pacific`, isLeaf: true },
        ];
    };

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiCascaderOption, PiCascader } from '@ng-pi/data-entry/cascader';

@Component({
    selector: 'app-cascader-basic',
    imports: [PiCascader],
    template: \`
        <pi-cascader
            [(value)]="location"
            [options]="options"
            searchable
            clearable
            placeholder="Select location"
        />
        <pi-cascader [(value)]="hoverPath" [options]="options" expandTrigger="hover" />
        <pi-cascader [(value)]="lazyPath" [options]="lazyOptions" [loadData]="loadChildren" />
    \`,
})
export class CascaderBasicComponent {
    readonly location = signal<readonly string[] | null>(['vn', 'hcm', 'd1']);
    readonly hoverPath = signal<readonly string[] | null>(null);
    readonly lazyPath = signal<readonly string[] | null>(null);

    readonly options: readonly IPiCascaderOption[] = [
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
            ],
        },
    ];

    readonly lazyOptions: readonly IPiCascaderOption[] = [
        { value: 'cloud', label: 'Cloud Infrastructure', isLeaf: false },
        { value: 'data', label: 'Data & Analytics', isLeaf: false },
    ];

    readonly loadChildren = async (opt: IPiCascaderOption): Promise<readonly IPiCascaderOption[]> => [
        { value: \`\${opt.value}-us\`, label: \`\${opt.label} — US East\`, isLeaf: true },
        { value: \`\${opt.value}-ap\`, label: \`\${opt.label} — Asia Pacific\`, isLeaf: true },
    ];
}`;

    protected readonly statesCode = `import { Component, signal } from '@angular/core';
import { IPiCascaderOption, PiCascader } from '@ng-pi/data-entry/cascader';

@Component({
    selector: 'app-cascader-states',
    imports: [PiCascader],
    template: \`
        <pi-cascader [(value)]="partialPath" [options]="options" changeOnSelect separator=" > " />
        <pi-cascader [options]="options" size="sm" placeholder="Small (32px)" />
        <pi-cascader [options]="options" size="lg" placeholder="Large (40px)" />
        <pi-cascader [options]="options" disabled placeholder="Disabled" />
        <pi-cascader [options]="options" status="error" placeholder="Error state" />
        <pi-cascader [options]="options" status="warning" placeholder="Warning state" />
    \`,
})
export class CascaderStatesComponent {
    readonly partialPath = signal<readonly string[] | null>(['vn', 'hn']);
    readonly options: readonly IPiCascaderOption[] = [
        {
            value: 'vn',
            label: 'Vietnam',
            children: [{ value: 'hn', label: 'Hanoi', children: [{ value: 'hk', label: 'Hoan Kiem' }] }],
        },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiCascaderOption[]', defaultValue: '[]', description: 'Hierarchical option tree.' },
        { name: 'value', kind: 'model', type: 'readonly string[] | null', defaultValue: 'null', description: 'Selected value path (FormValueControl + CVA).' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Please select'", description: 'Placeholder displayed when no option is selected.' },
        { name: 'separator', kind: 'input', type: 'string', defaultValue: "' / '", description: 'Delimiter used between path labels in the trigger and search results.' },
        { name: 'expandTrigger', kind: 'input', type: "'click' | 'hover'", defaultValue: "'click'", description: 'Interaction that opens child columns.' },
        { name: 'searchable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables flattened path search.' },
        { name: 'searchPlaceholder', kind: 'input', type: 'string', defaultValue: "'Search...'", description: 'Placeholder for the search filter input.' },
        { name: 'emptyText', kind: 'input', type: 'string', defaultValue: "'No matching options'", description: 'Empty-state text when no options or search results match.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows a clear button when a value is selected.' },
        { name: 'changeOnSelect', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Commit intermediate parent selections.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Trigger height on the 4px control scale (32 / 36 / 40px).' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Visual validation status.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables opening and clearing.' },
        { name: 'invalid', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Marks the control invalid (synced with Signal Forms).' },
        { name: 'loadData', kind: 'input', type: '(opt: IPiCascaderOption) => Promise<readonly IPiCascaderOption[]>', defaultValue: 'null', description: 'Async loader for lazy children when isLeaf is false.' },
        { name: 'selectionChange', kind: 'output', type: 'readonly IPiCascaderOption[]', defaultValue: '—', description: 'Emits full option objects for the selected path.' },
        { name: 'touch', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when the user interacts with or dismisses the control (Signal Forms contract).' },
    ];
}
