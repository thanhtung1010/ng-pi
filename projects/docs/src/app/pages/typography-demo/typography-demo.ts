import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
    PI_TYPOGRAPHY_COLOR,
    TypographyComponent,
} from '@ng-pi/base/typography';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IColorRoleSample {
    readonly label: string;
    readonly color: PI_TYPOGRAPHY_COLOR;
    readonly token: string;
}

@Component({
    selector: 'docs-typography-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, TypographyComponent],
    templateUrl: './typography-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypographyDemoPageComponent {
    protected readonly colorSamples: readonly IColorRoleSample[] = [
        { label: 'Primary Text', color: 'primary', token: 'color="primary"' },
        { label: 'Secondary Text', color: 'secondary', token: 'color="secondary"' },
        { label: 'Tertiary Text', color: 'tertiary', token: 'color="tertiary"' },
        { label: 'Disabled Text', color: 'disabled', token: 'color="disabled"' },
        { label: 'Highlight', color: 'highlight', token: 'color="highlight"' },
        { label: 'Success', color: 'success', token: 'color="success"' },
        { label: 'Warning', color: 'warning', token: 'color="warning"' },
        { label: 'Danger', color: 'danger', token: 'color="danger"' },
    ];

    protected readonly scaleCode = `import { Component } from '@angular/core';
import { TextDirective, TypographyDirective } from '@ng-pi/base/typography';

@Component({
    selector: 'app-typography-scale',
    standalone: true,
    imports: [TypographyDirective, TextDirective],
    template: \`
        <h1 pi-typography variant="h1">Heading 1</h1>
        <h2 pi-typography variant="h2">Heading 2 — Display</h2>
        <h3 pi-typography variant="h3">Heading 3 — Section Title</h3>
        <h4 pi-typography variant="h4">Heading 4 — Feature Group</h4>
        <h5 pi-typography variant="h5">Heading 5 — Card Heading</h5>
        <p pi-text variant="s1">s1 · Subtitle 1 — Lead summary introducing a module or workflow.</p>
        <p pi-text variant="s2">s2 · Subtitle 2 — Card heading or group label.</p>
        <p pi-text variant="s3">s3 · Subtitle 3 — Compact section subheader.</p>
        <p pi-text variant="b1" color="secondary">b1 · Body 1 — Comfortable long-form reading copy.</p>
        <p pi-text variant="b2" color="secondary">b2 · Body 2 — Default reading copy styled with secondary ink.</p>
        <p pi-text variant="b3" color="secondary">b3 · Body 3 — Compact body copy for dense regions.</p>
        <span pi-text variant="c1" color="tertiary">c1 · Caption 1 — Helper metadata and timestamps.</span>
        <span pi-text variant="c2" color="tertiary">c2 · Caption 2 — Micro annotations and counters.</span>
    \`,
})
export class TypographyScaleComponent {}`;

    protected readonly formattingCode = `import { Component } from '@angular/core';
import { TextDirective } from '@ng-pi/base/typography';

@Component({
    selector: 'app-typography-formatting',
    standalone: true,
    imports: [TextDirective],
    template: \`
        <span pi-text color="highlight" weight="semibold">Highlight</span>
        <span pi-text weight="bold">Strong (Bold)</span>
        <span pi-text color="highlight" underline>Underlined Link</span>
        <span pi-text color="tertiary" delete>Strikethrough</span>
        <span pi-text code>npm install -E &#64;pi/base</span>
        <span pi-text copyable="pnpm add &#64;pi/base">pnpm add &#64;pi/base</span>
        <p pi-text [ellipsis]="true">Single-line ellipsis truncation keeps full accessible text in the DOM...</p>
    \`,
})
export class TypographyFormattingComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 's1' | 's2' | 's3' | 'b1' | 'b2' | 'b3' | 'c1' | 'c2'",
            defaultValue: "'b2'",
            description: 'BASE.TYPOGRAPHY.API.VARIANT',
        },
        {
            name: 'color',
            kind: 'input',
            type: "'primary' | 'secondary' | 'tertiary' | 'disabled' | 'highlight' | 'success' | 'warning' | 'danger'",
            defaultValue: "'primary'",
            description: 'BASE.TYPOGRAPHY.API.COLOR',
        },
        {
            name: 'weight',
            kind: 'input',
            type: "'normal' | 'medium' | 'semibold' | 'bold' | undefined",
            defaultValue: 'undefined',
            description: 'BASE.TYPOGRAPHY.API.WEIGHT',
        },
        {
            name: 'underline / delete',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.TYPOGRAPHY.API.DECORATION',
        },
        {
            name: 'code',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.TYPOGRAPHY.API.CODE',
        },
        {
            name: 'ellipsis',
            kind: 'input',
            type: 'boolean | number',
            defaultValue: 'false',
            description: 'BASE.TYPOGRAPHY.API.ELLIPSIS',
        },
        {
            name: 'copyable',
            kind: 'input',
            type: 'boolean | string',
            defaultValue: 'false',
            description: 'BASE.TYPOGRAPHY.API.COPYABLE',
        },
    ];
}
