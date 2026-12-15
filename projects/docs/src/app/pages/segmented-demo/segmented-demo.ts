import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiSegmentedOption, PiSegmented } from '@ng-pi/data-display/segmented';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-segmented-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSegmented, PiSwitch, TranslatePipe],
    templateUrl: './segmented-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedDemoPageComponent {
    protected readonly period = signal('weekly');
    protected readonly view = signal('grid');
    protected readonly animated = signal(true);

    protected readonly periodOptions: readonly IPiSegmentedOption[] = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly', disabled: true },
    ];

    protected readonly iconOptions: readonly IPiSegmentedOption[] = [
        { value: 'list', icon: 'file-text' },
        { value: 'grid', icon: 'layers' },
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiSegmentedOption, PiSegmented } from '@ng-pi/data-display/segmented';

@Component({
    selector: 'app-segmented-example',
    standalone: true,
    imports: [PiSegmented],
    template: \`
        <pi-segmented [options]="periodOptions" [(value)]="period" size="sm" [animated]="animated()" />
        <pi-segmented [options]="periodOptions" [(value)]="period" size="md" [animated]="animated()" />
        <pi-segmented [options]="periodOptions" [(value)]="period" size="lg" [animated]="animated()" />
        <pi-segmented [options]="iconOptions" [(value)]="view" size="md" [animated]="animated()" />
    \`,
})
export class SegmentedExampleComponent {
    protected readonly period = signal('weekly');
    protected readonly view = signal('grid');
    protected readonly animated = signal(true);
    protected readonly periodOptions: readonly IPiSegmentedOption[] = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly', disabled: true },
    ];
    protected readonly iconOptions: readonly IPiSegmentedOption[] = [
        { value: 'list', icon: 'file-text' },
        { value: 'grid', icon: 'layers' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiSegmentedOption[]', defaultValue: '[]', description: 'DATA_DISPLAY.SEGMENTED.API_OPTIONS' },
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.SEGMENTED.API_VALUE' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'DATA_DISPLAY.SEGMENTED.API_SIZE' },
        { name: 'block', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.SEGMENTED.API_BLOCK' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.SEGMENTED.API_ANIMATED' },
    ];
}
