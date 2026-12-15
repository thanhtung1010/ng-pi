import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiTooltip } from '@ng-pi/data-display/tooltip';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tooltip-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTooltip, ButtonComponent, TranslatePipe],
    templateUrl: './tooltip-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipDemoPageComponent {
    protected readonly code = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiTooltip } from '@ng-pi/data-display/tooltip';

@Component({
    selector: 'app-tooltip-example',
    standalone: true,
    imports: [PiTooltip, ButtonComponent],
    template: \`
        <pi-tooltip text="Tooltip on top" placement="top">
            <button pi-button size="sm" type="button">Top</button>
        </pi-tooltip>
    \`,
})
export class TooltipExampleComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'text', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.TOOLTIP.API_TEXT' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'top'", description: 'DATA_DISPLAY.TOOLTIP.API_PLACEMENT' },
    ];
}
