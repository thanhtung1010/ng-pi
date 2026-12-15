import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IPiDescriptionItem, PiDescriptions } from '@ng-pi/data-display/descriptions';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-descriptions-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiDescriptions],
    templateUrl: './descriptions-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DescriptionsDemoPageComponent {
    protected readonly items: readonly IPiDescriptionItem[] = [
        { label: 'Product', value: 'Antigravity UI', icon: 'package' },
        { label: 'Version', value: 'v2.4.0', icon: 'tag', iconPosition: 'suffix' },
        { label: 'License', value: 'MIT', icon: 'shield' },
        { label: 'Region', value: 'us-west-2', icon: 'globe', iconPosition: 'suffix' },
    ];

    protected readonly code = `import { Component } from '@angular/core';
import { IPiDescriptionItem, PiDescriptions } from '@ng-pi/data-display/descriptions';

@Component({
    selector: 'app-descriptions-example',
    standalone: true,
    imports: [PiDescriptions],
    template: \`<pi-descriptions title="Service Info" [items]="items" bordered [column]="2" />\`,
})
export class DescriptionsExampleComponent {
    protected readonly items: readonly IPiDescriptionItem[] = [
        { label: 'Product', value: 'Antigravity UI', icon: 'package' },
        { label: 'Version', value: 'v2.4.0', icon: 'tag', iconPosition: 'suffix' },
        { label: 'License', value: 'MIT', icon: 'shield' },
        { label: 'Region', value: 'us-west-2', icon: 'globe', iconPosition: 'suffix' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.DESCRIPTIONS.API.TITLE' },
        { name: 'items', kind: 'input', type: 'readonly IPiDescriptionItem[]', defaultValue: '[]', description: 'DATA_DISPLAY.DESCRIPTIONS.API.ITEMS' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.DESCRIPTIONS.API.BORDERED' },
        { name: 'column', kind: 'input', type: '1 | 2 | 3', defaultValue: '2', description: 'DATA_DISPLAY.DESCRIPTIONS.API.COLUMN' },
        { name: 'layout', kind: 'input', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'DATA_DISPLAY.DESCRIPTIONS.API.LAYOUT' },
        { name: 'item.icon / iconPosition', kind: 'input', type: "string / 'prefix' | 'suffix'", defaultValue: "— / 'prefix'", description: 'DATA_DISPLAY.DESCRIPTIONS.API.ICON' },
    ];
}
