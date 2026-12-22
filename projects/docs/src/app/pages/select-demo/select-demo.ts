import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-select-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiSelect],
    templateUrl: './select-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectDemoPageComponent {
    protected readonly singleVal = signal<string | null>('ng');
    protected readonly multiVal = signal<readonly string[]>(['ng', 'tw']);
    protected readonly noIconVal = signal<string | null>('tw');
    protected readonly autoSelectVal = signal<string | null>(null);

    protected readonly options: readonly IPiSelectOption[] = [
        { value: 'ng', label: 'Angular 22' },
        { value: 'tw', label: 'Tailwind CSS v4' },
        { value: 'ts', label: 'TypeScript 5.8' },
        { value: 'legacy', label: 'Legacy Mode', disabled: true },
    ];

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';

@Component({
    selector: 'app-select-example',
    standalone: true,
    imports: [PiSelect],
    template: \`
        <pi-select [options]="options" [(value)]="singleVal" searchable clearable />
        <pi-select [options]="options" [(value)]="multiVal" multiple searchable clearable />
    \`,
})
export class SelectExampleComponent {
    protected readonly singleVal = signal<string | null>('ng');
    protected readonly multiVal = signal<readonly string[]>(['ng', 'tw']);
    protected readonly options: readonly IPiSelectOption[] = [
        { value: 'ng', label: 'Angular 22' },
        { value: 'tw', label: 'Tailwind CSS v4' },
        { value: 'ts', label: 'TypeScript 5.8' },
        { value: 'legacy', label: 'Legacy Mode', disabled: true },
    ];
}`;

    protected readonly uxOptionsCode = `import { Component, signal } from '@angular/core';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';

@Component({
    selector: 'app-select-ux-example',
    imports: [PiSelect],
    template: \`
        <pi-select
            [options]="options"
            [(value)]="noIconVal"
            [showSelectedIcon]="false"
            clearable
        />
        <pi-select
            [options]="options"
            [(value)]="autoSelectVal"
            [autoSelectFirst]="true"
            clearable
            placeholder="Click to auto-select first"
        />
    \`,
})
export class SelectUxExampleComponent {
    protected readonly noIconVal = signal<string | null>('tw');
    protected readonly autoSelectVal = signal<string | null>(null);
    protected readonly options: readonly IPiSelectOption[] = [
        { value: 'ng', label: 'Angular 22' },
        { value: 'tw', label: 'Tailwind CSS v4' },
        { value: 'ts', label: 'TypeScript 5.8' },
        { value: 'legacy', label: 'Legacy Mode', disabled: true },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiSelectOption[]', defaultValue: '[]', description: 'DATA_ENTRY.SELECT.API.OPTIONS' },
        { name: 'value', kind: 'model', type: 'string | readonly string[] | null', defaultValue: 'null', description: 'DATA_ENTRY.SELECT.API.VALUE' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.SELECT.API.MULTIPLE' },
        { name: 'searchable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.SELECT.API.SEARCHABLE' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.SELECT.API.CLEARABLE' },
        { name: 'showSelectedIcon', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Show or hide the checkmark icon next to selected options.' },
        { name: 'autoSelectFirst', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'In single-select mode, auto-select the first enabled option when opening an empty select while keeping the panel open.' },
    ];
}
