import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    FlexComponent,
    PI_FLEX_ALIGN,
    PI_FLEX_GAP_PRESET,
    PI_FLEX_JUSTIFY,
} from '@ng-pi/base/flex';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IJustifySample {
    readonly label: string;
    readonly justify: PI_FLEX_JUSTIFY;
}

interface IAlignSample {
    readonly label: string;
    readonly align: PI_FLEX_ALIGN;
}

interface IGapPresetSample {
    readonly gap: PI_FLEX_GAP_PRESET;
    readonly badge: string;
}

@Component({
    selector: 'docs-flex-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, FlexComponent, ButtonComponent],
    templateUrl: './flex-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class FlexDemoPageComponent {
    protected readonly justifySamples: readonly IJustifySample[] = [
        { label: 'justify="start"', justify: 'start' },
        { label: 'justify="center"', justify: 'center' },
        { label: 'justify="end"', justify: 'end' },
        { label: 'justify="space-between"', justify: 'space-between' },
    ];

    protected readonly alignSamples: readonly IAlignSample[] = [
        { label: 'align="start"', align: 'start' },
        { label: 'align="center"', align: 'center' },
        { label: 'align="end"', align: 'end' },
    ];

    protected readonly gapPresets: readonly IGapPresetSample[] = [
        { gap: 'sm', badge: 'gap="sm" (8px)' },
        { gap: 'md', badge: 'gap="md" (16px)' },
        { gap: 'lg', badge: 'gap="lg" (24px)' },
    ];

    protected readonly wrapActions: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    protected readonly directionCode = `import { Component } from '@angular/core';
import { FlexComponent } from '@ng-pi/base/flex';

@Component({
    selector: 'app-flex-direction',
    standalone: true,
    imports: [FlexComponent],
    template: \`
        <pi-flex gap="sm">
            <div>1</div>
            <div>2</div>
            <div>3</div>
            <div>4</div>
        </pi-flex>
        <pi-flex reverse gap="sm">...</pi-flex>
        <pi-flex vertical gap="sm">...</pi-flex>
    \`,
})
export class FlexDirectionComponent {}`;

    protected readonly justifyAlignCode = `import { Component } from '@angular/core';
import { FlexComponent } from '@ng-pi/base/flex';

@Component({
    selector: 'app-flex-align',
    standalone: true,
    imports: [FlexComponent],
    template: \`
        <pi-flex justify="start" align="center" gap="sm">...</pi-flex>
        <pi-flex justify="center" align="center" gap="sm">...</pi-flex>
        <pi-flex justify="end" align="center" gap="sm">...</pi-flex>
        <pi-flex justify="space-between" align="center" gap="sm">...</pi-flex>
    \`,
})
export class FlexAlignComponent {}`;

    protected readonly gapWrapCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { FlexComponent } from '@ng-pi/base/flex';

@Component({
    selector: 'app-flex-wrap',
    standalone: true,
    imports: [FlexComponent, ButtonComponent],
    template: \`
        <pi-flex gap="sm">
            <button pi-button size="lg" variant="primary" type="button">Primary</button>
            <button pi-button size="lg" type="button">Default</button>
        </pi-flex>

        <pi-flex wrap="wrap" gap="sm">
            @for (n of wrapActions; track n) {
                <button pi-button size="sm" type="button">Action {{ n }}</button>
            }
        </pi-flex>
    \`,
})
export class FlexWrapComponent {
    protected readonly wrapActions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'vertical',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.FLEX.API.VERTICAL',
        },
        {
            name: 'reverse',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.FLEX.API.REVERSE',
        },
        {
            name: 'justify',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' | 'space-between'",
            defaultValue: "'start'",
            description: 'BASE.FLEX.API.JUSTIFY',
        },
        {
            name: 'align',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'",
            defaultValue: "'stretch'",
            description: 'BASE.FLEX.API.ALIGN',
        },
        {
            name: 'gap',
            kind: 'input',
            type: "'sm' | 'md' | 'lg' | number",
            defaultValue: "'md'",
            description: 'BASE.FLEX.API.GAP',
        },
        {
            name: 'wrap',
            kind: 'input',
            type: "boolean | 'nowrap' | 'wrap' | 'wrap-reverse'",
            defaultValue: 'false',
            description: 'BASE.FLEX.API.WRAP',
        },
    ];
}
