import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { InputComponent } from '@ng-pi/data-entry/input';
import {
    PI_SPACE_ALIGN,
    PI_SPACE_PRESET_SIZE,
    SpaceCompactComponent,
    SpaceComponent,
    SpaceItemDirective,
} from '@ng-pi/base/space';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface ISpaceSizeSample {
    readonly size: PI_SPACE_PRESET_SIZE;
    readonly badge: string;
}

@Component({
    selector: 'docs-space-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        SpaceComponent,
        SpaceCompactComponent,
        SpaceItemDirective,
        ButtonComponent,
        InputComponent,
    ],
    templateUrl: './space-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class SpaceDemoPageComponent {
    protected readonly searchQuery = signal('');

    protected readonly sizeSamples: readonly ISpaceSizeSample[] = [
        { size: 'sm', badge: 'sm · 8px' },
        { size: 'md', badge: 'md · 16px' },
        { size: 'lg', badge: 'lg · 24px' },
    ];

    protected readonly alignModes: readonly PI_SPACE_ALIGN[] = [
        'start',
        'center',
        'end',
        'baseline',
    ];

    protected readonly wrapTags: readonly string[] = [
        'Tag 1',
        'Tag 2',
        'Tag 3',
        'Tag 4',
        'Tag 5',
        'Tag 6',
        'Tag 7',
        'Tag 8',
        'Tag 9',
        'Tag 10',
    ];

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { SpaceComponent } from '@ng-pi/base/space';

@Component({
    selector: 'app-space-sizes',
    standalone: true,
    imports: [SpaceComponent, ButtonComponent],
    template: \`
        <pi-space size="md">
            <button pi-button variant="primary" size="lg">Primary</button>
            <button pi-button size="lg">Default</button>
            <button pi-button size="lg">Default</button>
        </pi-space>

        <pi-space direction="vertical" [size]="12">
            <button pi-button variant="primary">Top Action</button>
            <button pi-button>Middle Action</button>
            <button pi-button>Bottom Action</button>
        </pi-space>
    \`,
})
export class SpaceSizesComponent {}`;

    protected readonly alignWrapCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { SpaceComponent } from '@ng-pi/base/space';

@Component({
    selector: 'app-space-wrap',
    standalone: true,
    imports: [SpaceComponent, ButtonComponent],
    template: \`
        <pi-space align="center" size="sm">
            <button pi-button variant="primary" size="sm">Primary</button>
            <span>Label</span>
            <div class="h-11 w-12">Block</div>
        </pi-space>

        <pi-space size="sm" wrap>
            @for (tag of wrapTags; track tag) {
                <button pi-button size="sm">{{ tag }}</button>
            }
        </pi-space>
    \`,
})
export class SpaceWrapComponent {
    protected readonly wrapTags = ['Angular', 'Signals', 'Zoneless', 'SSR'];
}`;

    protected readonly splitCompactCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { SpaceCompactComponent, SpaceComponent, SpaceItemDirective } from '@ng-pi/base/space';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-space-compact',
    standalone: true,
    imports: [SpaceComponent, SpaceCompactComponent, SpaceItemDirective, ButtonComponent, PiInput],
    template: \`
        <pi-space [size]="12" split="|">
            <button *piSpaceItem type="button">Profile</button>
            <button *piSpaceItem type="button">Security</button>
            <button *piSpaceItem type="button">Billing</button>
        </pi-space>

        <pi-space-compact>
            <button pi-button size="lg" icon="copy">Copy</button>
            <button pi-button size="lg" icon="pencil">Edit</button>
            <button pi-button size="lg" icon="share-2">Share</button>
        </pi-space-compact>

        <pi-space-compact block>
            <pi-input [(value)]="searchQuery" prefixIcon="search" placeholder="Search workspace..." />
            <button pi-button variant="primary" size="lg">Search</button>
        </pi-space-compact>
    \`,
})
export class SpaceCompactExampleComponent {
    protected readonly searchQuery = signal('');
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'direction',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'BASE.SPACE.API.DIRECTION',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg' | number",
            defaultValue: "'sm'",
            description: 'BASE.SPACE.API.SIZE',
        },
        {
            name: 'align',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'baseline'",
            defaultValue: "'center'",
            description: 'BASE.SPACE.API.ALIGN',
        },
        {
            name: 'wrap',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.SPACE.API.WRAP',
        },
        {
            name: 'split',
            kind: 'input',
            type: 'string | TemplateRef<unknown> | undefined',
            defaultValue: 'undefined',
            description: 'BASE.SPACE.API.SPLIT',
        },
        {
            name: '[piSpaceItem]',
            kind: 'slot',
            type: 'ng-template',
            defaultValue: '—',
            description: 'BASE.SPACE.API.ITEM',
        },
        {
            name: 'pi-space-compact',
            kind: 'slot',
            type: 'component',
            defaultValue: '—',
            description: 'BASE.SPACE.API.COMPACT',
        },
        {
            name: 'block (compact)',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.SPACE.API.COMPACT_BLOCK',
        },
    ];
}
