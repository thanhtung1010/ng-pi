import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiRate } from '@ng-pi/data-entry/rate';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-rate-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiRate],
    templateUrl: './rate-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class RateDemoPageComponent {
    protected readonly basicValue = signal(3);
    protected readonly halfValue = signal(3.5);
    protected readonly customCharValue = signal(4);
    protected readonly hoveredValue = signal(0);

    protected readonly ratingTooltips: readonly string[] = [
        'Terrible',
        'Bad',
        'Normal',
        'Good',
        'Wonderful',
    ];

    protected readonly basicCode = `<pi-rate
    [(value)]="basicValue"
    [tooltips]="['Terrible', 'Bad', 'Normal', 'Good', 'Wonderful']"
    showTooltipLabel
    (hoverChange)="hoveredValue.set($event)"
/>`;

    protected readonly halfAndSizesCode = `<pi-rate [(value)]="halfValue" allowHalf size="lg" />
<pi-rate [(value)]="customCharValue" character="♥" size="md" />
<pi-rate [value]="4" readonly size="sm" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'number', defaultValue: '0', description: 'Current rating value (FormValueControl + CVA).' },
        { name: 'count', kind: 'input', type: 'number', defaultValue: '5', description: 'Total number of rating items (1–20).' },
        { name: 'allowHalf', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables 0.5-step half-star selection and keyboard stepping.' },
        { name: 'allowClear', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Allows clicking the active value again to clear back to 0.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Visual star size on the 4px scale.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status accent color.' },
        { name: 'character', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional custom glyph/character instead of the default SVG star.' },
        { name: 'tooltips', kind: 'input', type: 'readonly string[]', defaultValue: '[]', description: 'Per-star tooltip labels.' },
        { name: 'showTooltipLabel', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders the active or hovered tooltip label inline beside the stars.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables pointer and keyboard interaction.' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays rating in read-only mode.' },
        { name: 'hoverChange', kind: 'output', type: 'number', defaultValue: '—', description: 'Emitted when pointer hovers across rating items (0 on leave).' },
        { name: 'touch', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted on blur or value commit for Signal Forms touched sync.' },
    ];
}
