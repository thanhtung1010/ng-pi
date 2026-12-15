import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DividerComponent } from '@ng-pi/base/divider';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-divider-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, DividerComponent],
    templateUrl: './divider-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DividerDemoPageComponent {
    protected readonly variantsCode = `import { Component } from '@angular/core';
import { DividerComponent } from '@ng-pi/base/divider';

@Component({
    selector: 'app-divider-variants',
    standalone: true,
    imports: [DividerComponent],
    template: \`
        <pi-divider />
        <pi-divider variant="dashed" />
        <pi-divider variant="dotted" />
    \`,
})
export class DividerVariantsComponent {}`;

    protected readonly labelsCode = `import { Component } from '@angular/core';
import { DividerComponent } from '@ng-pi/base/divider';

@Component({
    selector: 'app-divider-labels',
    standalone: true,
    imports: [DividerComponent],
    template: \`
        <pi-divider text="Left Text" orientation="left" />
        <pi-divider text="Center Text" orientation="center" />
        <pi-divider text="Right Text" orientation="right" />
        <pi-divider text="Plain Text (Secondary)" plain />
    \`,
})
export class DividerLabelsComponent {}`;

    protected readonly verticalCode = `import { Component } from '@angular/core';
import { DividerComponent } from '@ng-pi/base/divider';

@Component({
    selector: 'app-divider-vertical',
    standalone: true,
    imports: [DividerComponent],
    template: \`
        <div class="flex items-center gap-3">
            <span>Text</span>
            <pi-divider type="vertical" />
            <button type="button">Link</button>
            <pi-divider type="vertical" />
            <button type="button">Action</button>
        </div>
    \`,
})
export class DividerVerticalComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'BASE.DIVIDER.API.TYPE',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'solid' | 'dashed' | 'dotted'",
            defaultValue: "'solid'",
            description: 'BASE.DIVIDER.API.VARIANT',
        },
        {
            name: 'orientation',
            kind: 'input',
            type: "'left' | 'center' | 'right'",
            defaultValue: "'center'",
            description: 'BASE.DIVIDER.API.ORIENTATION',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'BASE.DIVIDER.API.TEXT',
        },
        {
            name: 'plain',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.DIVIDER.API.PLAIN',
        },
        {
            name: 'dashed',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.DIVIDER.API.DASHED',
        },
    ];
}
