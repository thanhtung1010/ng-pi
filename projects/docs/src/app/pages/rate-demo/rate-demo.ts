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
    protected readonly quarterValue = signal(2.75);
    protected readonly heartValue = signal(4.25);
    protected readonly boltValue = signal(3.5);
    protected readonly hoveredValue = signal(0);

    protected readonly ratingTooltips: readonly string[] = [
        'Terrible',
        'Bad',
        'Normal',
        'Good',
        'Wonderful',
    ];

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiRate } from '@ng-pi/data-entry/rate';

@Component({
    selector: 'app-rate-basic',
    imports: [PiRate],
    template: \`
        <pi-rate
            [(value)]="basicValue"
            [tooltips]="ratingTooltips"
            showTooltipLabel
            (hoverChange)="hoveredValue.set($event)"
        />
    \`,
})
export class RateBasicComponent {
    readonly basicValue = signal(3);
    readonly hoveredValue = signal(0);
    readonly ratingTooltips: readonly string[] = [
        'Terrible',
        'Bad',
        'Normal',
        'Good',
        'Wonderful',
    ];
}`;

    protected readonly precisionCode = `import { Component, signal } from '@angular/core';
import { PiRate } from '@ng-pi/data-entry/rate';

@Component({
    selector: 'app-rate-precision',
    imports: [PiRate],
    template: \`
        <pi-rate [(value)]="basicValue" [step]="1" size="md" />
        <pi-rate [(value)]="halfValue" [step]="0.5" size="lg" />
        <pi-rate [(value)]="quarterValue" [step]="0.25" size="lg" />
    \`,
})
export class RatePrecisionComponent {
    readonly basicValue = signal(3);
    readonly halfValue = signal(3.5);
    readonly quarterValue = signal(2.75);
}`;

    protected readonly iconsCode = `import { Component, signal } from '@angular/core';
import { PiRate } from '@ng-pi/data-entry/rate';

@Component({
    selector: 'app-rate-icons',
    imports: [PiRate],
    template: \`
        <pi-rate [(value)]="heartValue" icon="heart" [step]="0.25" size="lg" />
        <pi-rate [(value)]="boltValue" icon="bolt" [step]="0.5" size="md" />
        <pi-rate [value]="4" readonly size="sm" />
        <pi-rate [value]="3" disabled />
    \`,
})
export class RateIconsComponent {
    readonly heartValue = signal(4.25);
    readonly boltValue = signal(3.5);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'number', defaultValue: '0', description: 'Current rating value (FormValueControl + CVA).' },
        { name: 'count', kind: 'input', type: 'number', defaultValue: '5', description: 'Total number of rating items (1–20).' },
        { name: 'step', kind: 'input', type: '1 | 0.5 | 0.25', defaultValue: '1', description: 'Selection and keyboard stepping precision rendered via CSS clip-path.' },
        { name: 'allowHalf', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Backward-compatible alias that sets effective step to 0.5 when step is 1.' },
        { name: 'allowClear', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Allows clicking the active value again to clear back to 0.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Visual icon size on the 4px scale.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status accent color.' },
        { name: 'icon', kind: 'input', type: 'string', defaultValue: "'star'", description: 'Name of the @ng-pi/base/icon glyph used for base and active layers.' },
        { name: 'character', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional custom glyph/character override instead of pi-icon.' },
        { name: 'tooltips', kind: 'input', type: 'readonly string[]', defaultValue: '[]', description: 'Per-item tooltip labels.' },
        { name: 'showTooltipLabel', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders the active or hovered tooltip label inline beside the items.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables pointer and keyboard interaction.' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays rating in read-only mode.' },
        { name: 'hoverChange', kind: 'output', type: 'number', defaultValue: '—', description: 'Emitted when pointer hovers across rating items (0 on leave).' },
        { name: 'touch', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted on blur or value commit for Signal Forms touched sync.' },
    ];
}
