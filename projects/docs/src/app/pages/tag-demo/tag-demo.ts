import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { TagComponent } from '@ng-pi/data-display/tag';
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

    protected readonly variantsCode = `import { Component } from '@angular/core';
import { TagComponent } from '@ng-pi/data-display/tag';

@Component({
    selector: 'app-tag-variants',
    standalone: true,
    imports: [TagComponent],
    template: \`
        <pi-tag variant="default">Default</pi-tag>
        <pi-tag variant="primary">Primary</pi-tag>
        <pi-tag variant="success">Success</pi-tag>
        <pi-tag variant="warning">Warning</pi-tag>
        <pi-tag variant="error">Error</pi-tag>
        <pi-tag variant="info">Info</pi-tag>

        <pi-tag variant="primary" bordered>Bordered Primary</pi-tag>
    \`,
})
export class TagVariantsComponent {}`;

    protected readonly statesCode = `import { Component, signal } from '@angular/core';
import { TagComponent } from '@ng-pi/data-display/tag';

@Component({
    selector: 'app-tag-states',
    standalone: true,
    imports: [TagComponent],
    template: \`
        <pi-tag variant="primary" bordered icon="sparkles">With Icon</pi-tag>
        <pi-tag variant="info" bordered closable (closed)="onRemove('Angular')">Angular</pi-tag>
        <pi-tag checkable [(checked)]="selectedFilter">Selected</pi-tag>
        <pi-tag bordered disabled>Disabled</pi-tag>
    \`,
})
export class TagStatesComponent {
    protected readonly selectedFilter = signal(true);

    protected onRemove(tag: string): void {
        console.log('Removed:', tag);
    }
}`;

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { TagComponent } from '@ng-pi/data-display/tag';

@Component({
    selector: 'app-tag-sizes',
    standalone: true,
    imports: [TagComponent],
    template: \`
        <pi-tag size="sm" variant="primary" bordered>Small (24px)</pi-tag>
        <pi-tag size="md" variant="primary" bordered>Medium (28px)</pi-tag>
        <pi-tag size="sm" variant="default" bordered closable>Remove sm</pi-tag>
        <pi-tag size="md" variant="default" bordered closable>Remove md</pi-tag>
    \`,
})
export class TagSizesComponent {}`;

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
