import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiDescriptionItem,
    PiDescriptionsComponent,
    PiDescriptionsExtraDirective,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import { TagComponent } from '@ng-pi/data-display/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-descriptions-demo-page',
    imports: [
        TranslatePipe,
        ButtonComponent,
        DemoCardComponent,
        ApiTableComponent,
        PiDescriptionsComponent,
        PiDescriptionsExtraDirective,
        PiDescriptionsItemComponent,
        TagComponent,
    ],
    templateUrl: './descriptions-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DescriptionsDemoPageComponent {
    protected readonly items: readonly IPiDescriptionItem[] = [
        { label: 'Product', value: 'ng-pi UI', icon: 'package' },
        { label: 'Version', value: 'v1.10.1', icon: 'tag', iconPosition: 'suffix' },
        { label: 'License', value: 'MIT', icon: 'shield' },
        { label: 'Region', value: 'ap-southeast-1', icon: 'globe', iconPosition: 'suffix' },
    ];

    protected readonly code = `import { Component } from '@angular/core';
import {
    PiDescriptionsComponent,
    PiDescriptionsExtraDirective,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import { TagComponent } from '@ng-pi/data-display/tag';

@Component({
    selector: 'app-descriptions-example',
    imports: [
        PiDescriptionsComponent,
        PiDescriptionsExtraDirective,
        PiDescriptionsItemComponent,
        TagComponent,
    ],
    template: \`
        <pi-descriptions
            title="Cluster Metadata"
            bordered
            [column]="{ xs: 1, sm: 2, lg: 3 }"
        >
            <pi-descriptions-item label="Service" icon="server">ng-pi-edge</pi-descriptions-item>
            <pi-descriptions-item label="Status" icon="activity">
                <pi-tag variant="success" size="sm" bordered>Healthy</pi-tag>
            </pi-descriptions-item>
            <pi-descriptions-item label="Region" icon="globe">ap-southeast-1</pi-descriptions-item>
            <pi-descriptions-item label="Endpoint" [span]="2" icon="link">
                https://ng-pi.tfe.id.vn
            </pi-descriptions-item>
        </pi-descriptions>
    \`,
})
export class DescriptionsExampleComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.DESCRIPTIONS.API.TITLE' },
        { name: 'items', kind: 'input', type: 'readonly IPiDescriptionItem[]', defaultValue: '[]', description: 'DATA_DISPLAY.DESCRIPTIONS.API.ITEMS' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.DESCRIPTIONS.API.BORDERED' },
        { name: 'column', kind: 'input', type: 'number | { xs?, sm?, md?, lg?, xl? }', defaultValue: '2', description: 'Responsive column count or breakpoint map (1–6 columns).' },
        { name: 'layout', kind: 'input', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'DATA_DISPLAY.DESCRIPTIONS.API.LAYOUT' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Padding and typography density variant.' },
        { name: 'colon', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Appends a colon after labels in borderless mode.' },
        { name: 'pi-descriptions-item', kind: 'slot', type: 'PiDescriptionsItemComponent', defaultValue: '—', description: 'Declarative item child with [label], [span], [icon], [iconPosition] and rich projected value content.' },
        { name: '[piDescriptionsExtra]', kind: 'slot', type: 'PiDescriptionsExtraDirective', defaultValue: '—', description: 'Optional action slot rendered aligned with the descriptions title.' },
    ];
}
