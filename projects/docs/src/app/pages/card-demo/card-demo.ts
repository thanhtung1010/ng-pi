import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCard, PiCardCoverDirective, PiCardFooterDirective } from '@ng-pi/data-display/card';
import { TagComponent } from '@ng-pi/data-display/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-card-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiCard, PiCardCoverDirective, PiCardFooterDirective, ButtonComponent, TagComponent],
    templateUrl: './card-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDemoPageComponent {
    protected readonly code = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCard } from '@ng-pi/data-display/card';

@Component({
    selector: 'app-card-example',
    standalone: true,
    imports: [PiCard, ButtonComponent],
    template: \`
        <pi-card title="Project Summary" extra="More" hoverable>
            Unified component library built with Angular 22 Signals.
            <div piCardFooter class="flex justify-end gap-2">
                <button pi-button size="sm" variant="primary" type="button">Open</button>
            </div>
        </pi-card>
    \`,
})
export class CardExampleComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.CARD.API.TITLE' },
        { name: 'extra', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_DISPLAY.CARD.API.EXTRA' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.CARD.API.BORDERED' },
        { name: 'hoverable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.CARD.API.HOVERABLE' },
        { name: 'size', kind: 'input', type: "'md' | 'sm'", defaultValue: "'md'", description: 'DATA_DISPLAY.CARD.API.SIZE' },
    ];
}
