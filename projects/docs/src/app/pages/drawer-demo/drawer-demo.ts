import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@pi/base/button';
import { PiDrawer, PiDrawerFooterDirective } from '@pi/feedback/drawer';
import { IconComponent } from '@pi/base/icon';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-drawer-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiDrawer, PiDrawerFooterDirective, ButtonComponent, IconComponent, TranslatePipe],
    templateUrl: './drawer-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerDemoPageComponent {
    protected readonly rightOpen = signal(false);
    protected readonly leftOpen = signal(false);
    protected readonly customOpen = signal(false);

    protected readonly code = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@pi/base/button';
import { PiDrawer, PiDrawerFooterDirective } from '@pi/feedback/drawer';

@Component({
    selector: 'app-drawer-example',
    standalone: true,
    imports: [PiDrawer, PiDrawerFooterDirective, ButtonComponent],
    template: \`
        <pi-drawer [(open)]="rightOpen" title="Inspect Deployment" placement="right">
            Scrollable drawer body content.
            <div piDrawerFooter class="flex justify-end gap-2">
                <button pi-button (click)="rightOpen.set(false)">Close</button>
            </div>
        </pi-drawer>
    \`,
})
export class DrawerExampleComponent {
    protected readonly rightOpen = signal(false);
}`;

    protected readonly customCode = `import { Component, signal } from '@angular/core';
import { PiDrawer } from '@pi/feedback/drawer';

@Component({
    selector: 'app-drawer-custom',
    standalone: true,
    imports: [PiDrawer],
    template: \`
        <pi-drawer
            [(open)]="customOpen"
            [headerTemplate]="drawerHeaderTpl"
            [contentTemplate]="drawerBodyTpl"
            [footerTemplate]="drawerFooterTpl"
        />
    \`,
})
export class DrawerCustomComponent {
    protected readonly customOpen = signal(false);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'FEEDBACK.DRAWER.API_OPEN' },
        { name: 'placement', kind: 'input', type: "'left' | 'right'", defaultValue: "'right'", description: 'FEEDBACK.DRAWER.API_PLACEMENT' },
        { name: 'width', kind: 'input', type: 'string', defaultValue: "'400px'", description: 'FEEDBACK.DRAWER.API_WIDTH' },
        { name: 'headerTemplate / contentTemplate / footerTemplate', kind: 'input', type: 'TemplateRef<unknown> | null', defaultValue: 'null', description: 'FEEDBACK.DRAWER.API_TEMPLATES' },
    ];
}
