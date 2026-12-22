import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiWatermark } from '@ng-pi/feedback/watermark';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-watermark-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiWatermark],
    templateUrl: './watermark-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class WatermarkDemoPageComponent {
    protected readonly multiLines: readonly string[] = ['@ng-pi Confidential', '2026-12-20'];
    protected readonly customRotate = signal(-18);

    protected readonly basicCode = `import { Component } from '@angular/core';
import { PiWatermark } from '@ng-pi/feedback/watermark';

@Component({
    selector: 'app-watermark-basic',
    imports: [PiWatermark],
    template: \`
        <pi-watermark content="@ng-pi UI">
            <div class="h-52 rounded-lg border border-pi-border bg-pi-bg-subtle p-6">
                Protected report preview content...
            </div>
        </pi-watermark>
    \`,
})
export class WatermarkBasicComponent {}`;

    protected readonly multiLineCode = `import { Component, signal } from '@angular/core';
import { PiWatermark } from '@ng-pi/feedback/watermark';

@Component({
    selector: 'app-watermark-multi-line',
    imports: [PiWatermark],
    template: \`
        <pi-watermark
            [content]="multiLines"
            [rotate]="customRotate()"
            [gap]="[90, 80]"
            [opacity]="0.22"
            antiTamper
        >
            <div class="h-56 rounded-lg border border-pi-border bg-pi-surface p-6">
                Try deleting .pi-watermark-layer in DevTools — MutationObserver restores it immediately!
            </div>
        </pi-watermark>
    \`,
})
export class WatermarkMultiLineComponent {
    readonly multiLines: readonly string[] = ['@ng-pi Confidential', '2026-12-20'];
    readonly customRotate = signal(-18);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'content', kind: 'input', type: 'string | readonly string[]', defaultValue: "''", description: 'Single-line or multi-line watermark text rendered as a crisp staggered SVG tile.' },
        { name: 'image', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional logo/image URL rendered via HiDPI canvas tile (falls back to text on error).' },
        { name: 'width / height', kind: 'input', type: 'number', defaultValue: '120 / 64', description: 'Base tile width and height in pixels.' },
        { name: 'rotate', kind: 'input', type: 'number', defaultValue: '-22', description: 'Watermark rotation angle in degrees.' },
        { name: 'zIndex', kind: 'input', type: 'number', defaultValue: '9', description: 'Overlay z-index above projected content.' },
        { name: 'gap', kind: 'input', type: 'readonly [number, number]', defaultValue: '[100, 100]', description: 'Horizontal and vertical spacing between staggered tiles.' },
        { name: 'offset', kind: 'input', type: 'readonly [number, number] | null', defaultValue: 'null', description: 'Optional background-position offset in pixels.' },
        { name: 'font', kind: 'input', type: 'IPiWatermarkFont', defaultValue: '{}', description: 'Optional color, fontSize, fontWeight, and fontFamily overrides (defaults to theme --pi-text).' },
        { name: 'opacity', kind: 'input', type: 'number', defaultValue: '0.18', description: 'Watermark fill opacity (0.02–1).' },
        { name: 'antiTamper', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Uses MutationObserver to restore the watermark layer if removed or mutated in DevTools.' },
    ];
}
