import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@pi/base/button';
import { TagComponent } from '@pi/data-display/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tag-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, TagComponent, ButtonComponent, TranslatePipe],
    templateUrl: './tag-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagDemoPageComponent {
    protected readonly tags = signal<readonly string[]>(['Angular', 'Signals', 'Tailwind v4']);
    protected readonly selectedFilter = signal(true);
    protected readonly unselectedFilter = signal(false);

    protected readonly variantsHtml = `<!-- Subtle -->
<pi-tag variant="default">Default</pi-tag>
<pi-tag variant="primary">Primary</pi-tag>
<pi-tag variant="success">Success</pi-tag>
<pi-tag variant="warning">Warning</pi-tag>
<pi-tag variant="error">Error</pi-tag>
<pi-tag variant="info">Info</pi-tag>

<!-- Bordered -->
<pi-tag variant="default" bordered>Default</pi-tag>
<pi-tag variant="primary" bordered>Primary</pi-tag>
<pi-tag variant="success" bordered>Success</pi-tag>
<pi-tag variant="warning" bordered>Warning</pi-tag>
<pi-tag variant="error" bordered>Error</pi-tag>
<pi-tag variant="info" bordered>Info</pi-tag>`;

    protected readonly statesHtml = `<pi-tag variant="primary" bordered icon="sparkles">With Icon</pi-tag>
<pi-tag variant="info" bordered closable (closed)="onRemove(tag)">Closable</pi-tag>
<pi-tag checkable [(checked)]="selectedFilter">Selected</pi-tag>
<pi-tag checkable [(checked)]="unselectedFilter">Unchecked</pi-tag>
<pi-tag bordered disabled>Disabled</pi-tag>`;

    protected readonly sizesHtml = `<pi-tag size="sm" variant="primary" bordered>Small (24px)</pi-tag>
<pi-tag size="md" variant="primary" bordered>Medium (28px)</pi-tag>
<pi-tag size="sm" variant="default" bordered closable>Remove sm</pi-tag>
<pi-tag size="md" variant="default" bordered closable>Remove md</pi-tag>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'",
            defaultValue: "'default'",
            description: 'DATA_DISPLAY.TAG.API_VARIANT',
        },
        {
            name: 'appearance',
            kind: 'input',
            type: "'subtle' | 'bordered'",
            defaultValue: "'subtle'",
            description: 'DATA_DISPLAY.TAG.API_APPEARANCE',
        },
        {
            name: 'bordered',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.TAG.API_BORDERED',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'DATA_DISPLAY.TAG.API_SIZE',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.TAG.API_ICON',
        },
        {
            name: 'closable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.TAG.API_CLOSABLE',
        },
        {
            name: 'checkable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.TAG.API_CHECKABLE',
        },
        {
            name: 'checked',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.TAG.API_CHECKED',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.TAG.API_DISABLED',
        },
        {
            name: 'closed',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'DATA_DISPLAY.TAG.API_CLOSED',
        },
    ];

    protected onRemoveTag(tag: string): void {
        this.tags.update((list) => list.filter((item) => item !== tag));
    }

    protected onResetTags(): void {
        this.tags.set(['Angular', 'Signals', 'Tailwind v4']);
    }
}
