import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tabs-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiTabs, PiTabPane, PiSwitch],
    templateUrl: './tabs-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsDemoPageComponent {
    protected readonly activeTab = signal('overview');
    protected readonly animated = signal(true);

    protected readonly lineCode = `import { Component, signal } from '@angular/core';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';

@Component({
    selector: 'app-tabs-line',
    standalone: true,
    imports: [PiTabs, PiTabPane],
    template: \`
        <pi-tabs [(activeKey)]="activeTab" [animated]="animated()">
            <pi-tab-pane key="overview" label="Overview" icon="layers">Overview content</pi-tab-pane>
            <pi-tab-pane key="members" label="Members" badge="12">Members content</pi-tab-pane>
            <pi-tab-pane key="audit" label="Audit" disabled>Disabled</pi-tab-pane>
        </pi-tabs>
    \`,
})
export class TabsLineComponent {
    protected readonly activeTab = signal('overview');
    protected readonly animated = signal(true);
}`;

    protected readonly cardVerticalCode = `import { Component } from '@angular/core';
import { PiTabPane, PiTabs } from '@ng-pi/navigation/tabs';

@Component({
    selector: 'app-tabs-card',
    standalone: true,
    imports: [PiTabs, PiTabPane],
    template: \`
        <pi-tabs type="card" orientation="vertical">
            <pi-tab-pane key="general" label="General">General settings</pi-tab-pane>
            <pi-tab-pane key="billing" label="Billing">Billing details</pi-tab-pane>
        </pi-tabs>
    \`,
})
export class TabsCardComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeKey', kind: 'model', type: 'string', defaultValue: "''", description: 'NAV_DEMO.TABS.API.ACTIVE_KEY' },
        { name: 'type', kind: 'input', type: "'line' | 'card'", defaultValue: "'line'", description: 'NAV_DEMO.TABS.API.TYPE' },
        { name: 'orientation', kind: 'input', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'NAV_DEMO.TABS.API.ORIENTATION' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'NAV_DEMO.TABS.API.SIZE' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'NAV_DEMO.TABS.API.ANIMATED' },
    ];
}
