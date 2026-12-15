import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AvatarComponent, AvatarGroupComponent } from '@ng-pi/data-display/avatar';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-avatar-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, AvatarComponent, AvatarGroupComponent],
    templateUrl: './avatar-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarDemoPageComponent {
    protected readonly sizesShapesCode = `import { Component } from '@angular/core';
import { AvatarComponent } from '@ng-pi/data-display/avatar';

@Component({
    selector: 'app-avatar-sizes',
    standalone: true,
    imports: [AvatarComponent],
    template: \`
        <pi-avatar size="sm" text="JD" tone="primary" />
        <pi-avatar size="md" text="JD" tone="primary" />
        <pi-avatar size="lg" text="JD" tone="primary" />
        <pi-avatar size="xl" text="JD" tone="primary" />

        <pi-avatar size="sm" shape="square" text="AK" tone="info" />
        <pi-avatar size="md" shape="square" text="AK" tone="info" />
        <pi-avatar size="lg" shape="square" text="AK" tone="info" />
        <pi-avatar size="xl" shape="square" text="AK" tone="info" />
    \`,
})
export class AvatarSizesComponent {}`;

    protected readonly typesCode = `import { Component } from '@angular/core';
import { AvatarComponent } from '@ng-pi/data-display/avatar';

@Component({
    selector: 'app-avatar-types',
    standalone: true,
    imports: [AvatarComponent],
    template: \`
        <pi-avatar size="lg" text="MR" tone="primary" />
        <pi-avatar size="lg" text="TS" tone="success" />
        <pi-avatar size="lg" tone="default" />
        <pi-avatar size="lg" shape="square" tone="warning" />
        <pi-avatar size="lg" src="/invalid-avatar.png" text="FB" tone="info" alt="Fallback demo" />
    \`,
})
export class AvatarTypesComponent {}`;

    protected readonly groupCode = `import { Component } from '@angular/core';
import { AvatarComponent, AvatarGroupComponent } from '@ng-pi/data-display/avatar';

@Component({
    selector: 'app-avatar-group',
    standalone: true,
    imports: [AvatarComponent, AvatarGroupComponent],
    template: \`
        <pi-avatar-group [max]="3" size="md">
            <pi-avatar text="JD" tone="primary" />
            <pi-avatar text="AK" tone="info" />
            <pi-avatar text="MR" tone="success" />
            <pi-avatar text="TS" tone="warning" />
            <pi-avatar text="LP" tone="error" />
            <pi-avatar text="NW" />
        </pi-avatar-group>
    \`,
})
export class AvatarGroupExampleComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'src',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.AVATAR.API.SRC',
        },
        {
            name: 'alt',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'DATA_DISPLAY.AVATAR.API.ALT',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.AVATAR.API.TEXT',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: "'user'",
            description: 'DATA_DISPLAY.AVATAR.API.ICON',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg' | 'xl'",
            defaultValue: "'md'",
            description: 'DATA_DISPLAY.AVATAR.API.SIZE',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'circle' | 'square'",
            defaultValue: "'circle'",
            description: 'DATA_DISPLAY.AVATAR.API.SHAPE',
        },
        {
            name: 'tone',
            kind: 'input',
            type: "'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'",
            defaultValue: "'default'",
            description: 'DATA_DISPLAY.AVATAR.API.TONE',
        },
        {
            name: 'max (AvatarGroup)',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'DATA_DISPLAY.AVATAR.API.MAX',
        },
    ];
}
