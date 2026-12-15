import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCollapse, PiCollapsePanel } from '@ng-pi/data-display/collapse';
import { IconComponent } from '@ng-pi/base/icon';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-collapse-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiCollapse, PiCollapsePanel, PiSwitch, ButtonComponent, IconComponent],
    templateUrl: './collapse-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseDemoPageComponent {
    protected readonly activeKeys = signal<readonly string[]>(['1']);
    protected readonly customActiveKeys = signal<readonly string[]>(['c1']);
    protected readonly animated = signal(true);
    protected readonly actionCount = signal(0);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { PiCollapse, PiCollapsePanel } from '@ng-pi/data-display/collapse';

@Component({
    selector: 'app-collapse-accordion',
    standalone: true,
    imports: [PiCollapse, PiCollapsePanel],
    template: \`
        <pi-collapse [(activeKeys)]="activeKeys" accordion [animated]="animated()">
            <pi-collapse-panel key="1" header="How do I install?">Run npm install -E &#64;pi/data-display</pi-collapse-panel>
            <pi-collapse-panel key="2" header="Does it support SSR?">Yes, full hydration support.</pi-collapse-panel>
        </pi-collapse>
    \`,
})
export class CollapseAccordionComponent {
    protected readonly activeKeys = signal<readonly string[]>(['1']);
    protected readonly animated = signal(true);
}`;

    protected readonly customCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCollapse, PiCollapsePanel } from '@ng-pi/data-display/collapse';

@Component({
    selector: 'app-collapse-custom',
    standalone: true,
    imports: [PiCollapse, PiCollapsePanel, ButtonComponent],
    template: \`
        <pi-collapse [(activeKeys)]="customActiveKeys">
            <pi-collapse-panel key="c1" header="Project Settings" icon="settings">
                <button pi-button size="sm" variant="text" piCollapseActions (click)="onHeaderAction()">Action</button>
                Configure build targets and tokens.
            </pi-collapse-panel>
        </pi-collapse>
    \`,
})
export class CollapseCustomComponent {
    protected readonly customActiveKeys = signal<readonly string[]>(['c1']);

    protected onHeaderAction(): void {
        console.log('Header action clicked');
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeKeys', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'DATA_DISPLAY.COLLAPSE.API.ACTIVE_KEYS' },
        { name: 'accordion', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.COLLAPSE.API.ACCORDION' },
        { name: 'ghost', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_DISPLAY.COLLAPSE.API.GHOST' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_DISPLAY.COLLAPSE.API.ANIMATED' },
        { name: 'icon (panel)', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'DATA_DISPLAY.COLLAPSE.API.ICON' },
        { name: 'actionsTemplate (panel)', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'DATA_DISPLAY.COLLAPSE.API.ACTIONS' },
    ];

    protected onHeaderAction(): void {
        this.actionCount.update((c) => c + 1);
    }
}
