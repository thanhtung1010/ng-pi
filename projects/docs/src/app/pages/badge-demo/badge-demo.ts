import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AvatarComponent } from '@ng-pi/data-display/avatar';
import { BadgeComponent } from '@ng-pi/data-display/badge';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-badge-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, BadgeComponent, AvatarComponent],
    templateUrl: './badge-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDemoPageComponent {
    protected readonly attachedCode = `import { Component } from '@angular/core';
import { AvatarComponent } from '@ng-pi/data-display/avatar';
import { BadgeComponent } from '@ng-pi/data-display/badge';

@Component({
    selector: 'app-badge-attached',
    standalone: true,
    imports: [BadgeComponent, AvatarComponent],
    template: \`
        <pi-badge [count]="5">
            <pi-avatar shape="square" size="lg" text="PI" />
        </pi-badge>
        <pi-badge [count]="24">
            <pi-avatar shape="square" size="lg" text="PI" />
        </pi-badge>
        <pi-badge [count]="128" [overflowCount]="99">
            <pi-avatar shape="square" size="lg" text="PI" />
        </pi-badge>
        <pi-badge dot>
            <pi-avatar shape="square" size="lg" text="PI" />
        </pi-badge>
    \`,
})
export class BadgeAttachedComponent {}`;

    protected readonly statusCode = `import { Component } from '@angular/core';
import { BadgeComponent } from '@ng-pi/data-display/badge';

@Component({
    selector: 'app-badge-status',
    standalone: true,
    imports: [BadgeComponent],
    template: \`
        <pi-badge status="default" text="Default" />
        <pi-badge status="processing" text="Processing" />
        <pi-badge status="success" text="Success" />
        <pi-badge status="warning" text="Warning" />
        <pi-badge status="error" text="Error" />
    \`,
})
export class BadgeStatusComponent {}`;

    protected readonly standaloneCode = `import { Component } from '@angular/core';
import { BadgeComponent } from '@ng-pi/data-display/badge';

@Component({
    selector: 'app-badge-standalone',
    standalone: true,
    imports: [BadgeComponent],
    template: \`
        <pi-badge standalone [count]="12" variant="default" />
        <pi-badge standalone [count]="8" variant="primary" />
        <pi-badge standalone [count]="120" [overflowCount]="99" variant="subtle" />
    \`,
})
export class BadgeStandaloneComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'count',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.BADGE.API.COUNT',
        },
        {
            name: 'overflowCount',
            kind: 'input',
            type: 'number',
            defaultValue: '99',
            description: 'DATA_DISPLAY.BADGE.API.OVERFLOW',
        },
        {
            name: 'showZero',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.BADGE.API.SHOW_ZERO',
        },
        {
            name: 'dot',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.BADGE.API.DOT',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'processing' | 'success' | 'warning' | 'error' | undefined",
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.BADGE.API.STATUS',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.BADGE.API.TEXT',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'default' | 'primary' | 'subtle'",
            defaultValue: "'default'",
            description: 'DATA_DISPLAY.BADGE.API.VARIANT',
        },
        {
            name: 'standalone',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.BADGE.API.STANDALONE',
        },
    ];
}
